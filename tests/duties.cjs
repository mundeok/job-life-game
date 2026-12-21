// node tests/duties.cjs — 직급과 선택 효과, 전용 훈련, 저장, 다음 턴 및 은퇴 회상
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  for(const [file,width] of [['artifact-page.html',320],['index.html',1180]]){
   const p=await b.newPage({viewport:{width,height:810}});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto('file://'+require('path').resolve(__dirname,'..',file));
   const info=await p.evaluate(async()=>{
    const check=(v,s)=>{if(!v)throw Error(s)};
    const main=()=>document.getElementById('play');
    const groups=G_DUTIES.trim().split(/\n\s*\n/).map(s=>s.split('\n').map(x=>x.split('|')));
    const ids=groups.map(g=>g[0][0]);
    check(new Set(ids).size===50&&JOBS.every(j=>j.id==='teacher'||ids.includes(j.id))&&ids.includes('office'),'coverage');
    const start=(id,level,school=0)=>{
     newGame({name:'하늘',gender:'여자',childDream:id==='office'?'doctor':id,cards:[]});
     B.tutOff=true;OPT.fast=false;OPT.hold=true;
     S.turn=23;S.titleGot=TITLES.map(t=>t.id);S.life={health:80,happy:70,social:70};
     S.wk={job:id,level,t:14,jobs:[id],years:{[id]:18},perf:0,skill:0,mentor:0,vol:0,filial:0,evFriend:0,done:[],since:26,lsSeen:true,hand:[],projAsk:3};
     if(id==='athlete')S.flags.sportSoccer=true;
     if(WP[id])S.wp={[id]:{k:school,n:2,hist:[school],ev:[1,1]}};
     S.careerTale={id,first:0,end:1};S.rep=newRep();UI.screen='game';S.phase='wkPlan';UI.wkPick=[];UI.wkManual=false;
    };
    const fromHTML=h=>{const box=document.createElement('div');box.innerHTML=h;return box};
    let choices=0,checkedPlans=0;
    for(const group of groups){
     const [[id,scene,item],...other]=group,story=other[3];
     check(group.length===5&&story.length===5,'rows '+id);
     start(id,1);
     for(const lv of [1,2,3]){
      S.wk.level=lv;
      const [names,...plans]=group[lv];
      check(plans.length===5&&new Set(plans).size===5&&names.split('/').length===3,'data '+id);
      check(wkTasksNow(id,lv).every(t=>names.includes(t[0])),'tasks '+id);
      if(spOn())continue;
      for(let i=0;i<5;i++){
       const card=jpCard('p.'+i);
       check((id==='vet'&&lv===2&&i===1?card.t.includes('이동장'):card.t===plans[i]+'.')&&card.story.includes(card.t.slice(0,-1)),id+' '+lv+' '+i);
       check(i!==3||card.cash<0&&card.clue[0].includes('💸'),'training cost '+id);
       checkedPlans++;
      }
     }
     for(const pick of [0,1]){
      start(id,2);
      S.hold={kind:'wk',job:id,left:2,n:0,gi:1,names:['예전 계획']};
      wkDeal();
      check(S.phase==='wkPlan'&&!S.hold,'auto '+id);
      const html=PHASES.wkPlan(),box=fromHTML(html);
      check(box.querySelector('.gd-question')?.textContent.includes(story[0]),'question '+id+' '+box.textContent.slice(-235));
      const actions=[...box.querySelectorAll('[data-a=jpPick],[data-a=spPick]')],btn=actions[pick];
      check(btn?.textContent.includes(story[1+pick*2]),'button '+id+' '+btn?.textContent);
      check(actions.length>=3,'rest option '+id);
      const v=btn.dataset.v;
      ACTIONS[btn.dataset.a](v);
      check(!S.wk.gResults,'preview '+id);
      const c=wkCard(v);
      check(c.name.includes(story[1+pick*2])&&!c.cash,'effect '+id);
      ACTIONS.wkPlanGo();
      check(S.wk.gResults?.[id]?.pick===pick&&!S.hold,'record '+id);
      save();S=loadSave();
      const w=S.wk;
      check(w.gResults[id].pick===pick,'restore '+id);
      w.t++;S.rep=newRep();w.ev=null;S.phase='wkPlan';UI.wkPick=[];
      if(spOn())spDeal();else jpDeal();
      const next=fromHTML(PHASES.wkPlan());
      check(next.querySelector('.gd-echo')?.textContent.includes(story[2+pick*2])&&!next.querySelector('.gd-question'),'echo '+id);
      const note=next.querySelector('.gd-note');
      check(note&&!note.open&&note.textContent.includes(G_FIELD_NOTES[id]),'field note '+id);
      note.querySelector('summary').click();check(note.open,'expand '+id);
      S.rt={t:0,base:62,done:[]};S.phase='rtIntro';
      const end=PHASES.rtIntro();
      check(end.includes(scene)&&end.includes(story[2+pick*2]),'retirement '+id);
      if(pick===0){
       S.rt.lastDay={job:id,k:0,gDuty:true};check(ldDef().tag.includes(item),'new memory '+id);
       S.rt.lastDay={job:id,k:0};check(!ldDef().tag.includes('undefined'),'old memory '+id);
      }
      choices++;
     }
    }
    for(const id of ['police','doctor','reporter','soldier','nurse','store','athlete']){
     start(id,3);OPT.fast=true;wkDeal();await Promise.resolve();
     check(main().querySelector('.gd-question')&&main().scrollWidth<=main().clientWidth+1,'layout '+id);
     check(document.documentElement.scrollWidth<=innerWidth+1,'width '+id);
     const btn=main().querySelector('[data-a=jpPick],[data-a=spPick]');
     ACTIONS[btn.dataset.a](btn.dataset.v);check(S.wk.gResults?.[id]?.pick===0,'fast '+id);
    }
    for(const [id,k,name] of [['doctor',1,'의원 원장'],['nurse',2,'방문간호 팀장'],['pharmacist',1,'전문약사'],['vet',2,'전문 수의사']]){
     start(id,2,k);check(wkLevelName()===name&&LX[id][3].name===wkNextName(),'route '+id);
    }
    const notes=Object.keys(G_FIELD_NOTES);
    check(notes.length===51&&[...ids,'teacher'].every(id=>G_FIELD_NOTES[id]?.length>12),'field note coverage');
    for(const j of JOBS){
     const n=fromHTML(jobDetail(j)).querySelector('.job-detail details.gd-note');
     check(n&&!n.open&&n.textContent.includes(G_FIELD_NOTES[j.id]),'dream detail '+j.id);
    }
    start('teacher',2);S.phase='wkEvent';S.wk.ev='f2:mb';
    f2S('teacher').m={k:0,gSchool:true,t:10,age:38};
    check(PHASES.wkEvent().includes(G_FIELD_NOTES.teacher),'teacher mailbox');
    f2S('teacher').m.k=1;
    check(!PHASES.wkEvent().includes(G_FIELD_NOTES.teacher),'teacher outing');
    const veterans=Object.entries(G_DUTY_VETERANS);
    for(const [id,[title,...choices]] of veterans){
     const k=({pilot:2,zookeeper:1,socialworker:2})[id]||0;
     start(id,3,k);S.phase='wkEvent';S.wk.ev='cfv';
     const d=wkEventDef();
     check(d.title===title&&d.choices.length===2,'veteran '+id);
     for(const [i,[t,msg,g,l,rt]] of choices.entries()){
      check(d.choices[i].t===t&&d.choices[i].msg===msg&&g&&l,'veteran option '+id);
      S.cf={vet:{[id]:{age:55,k:i,t}},last:5};
      S.wk.job='office';
      check(CF_VET[id].o[i].rt===rt,'career change '+id);
      S.wk.job=id;S.cf.vet[id].t='이전 선택';
      check(CF_VET[id].title!==title,'old veteran '+id);
     }
    }
    let cases=0;
    for(const row of G_ROLE_EVENTS.trim().split('\n')){
     const [key,title,...opts]=row.split('|'),[id,lv,sites,n]=key.split(' ');
     for(const site of sites==='*'?['0']:[...sites]){
      start(id,+lv,+site);S.phase='wkEvent';S.wk.ev=n==='h'?'wk_hard':'wk_job';S.wk.jobEvKey=id+':'+n;
      const d=wkEventDef();
      check(d.title===title&&d.choices.length===opts.length,'daily '+key);
      opts.forEach((o,i)=>{
       const [t,msg]=o.split('~'),c=d.choices[i];
       check(c.t===t&&c.msg===msg&&c.e&&msg,'daily option '+key+' '+i);
      });
      S.wk.level=0;
      check(wkEventDef().title!==title,'entry level '+key);
      cases++;
     }
    }
    for(const [id,k,label,task] of [['nurse',2,'지역 간호 총괄','방문 조율'],['pharmacist',2,'의약품 안전 책임자','제품 안전'],['reporter',1,'보도국장','영상 점검'],['pilot',2,'헬기 운항 총괄','훈련 조율'],['doctor',2,'지역 의료 협력 대표','방문 진료 계획'],['civil',1,'행정복지센터장','민원 조율']]){
     start(id,3,k);
     check(wkLevelName()===label&&wkTasksNow(id,3).some(t=>t[0]===task)&&LX[id][3].name===label,'responsibility '+id);
    }
    start('athlete',2);S.flags.sportSoccer=false;S.flags.sportBaseball=true;
    wkDeal();check(jpKey()==='athlete'&&PHASES.wkPlan().includes('새로 온 선수'),'baseball');
    start('soldier',2);S.ya={path:'work'};render();check(LX.soldier[3].test.includes('원사'),'nco');
    S.ya.path='uni';render();check(LX.soldier[3].test.includes('영관'),'officer');
    return {jobs:ids.length,choices,checkedPlans,notes:notes.length,veterans:veterans.length,cases};
   });
   assert.deepEqual(errors,[]);console.log('PASS',file,width,info);await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
