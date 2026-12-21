// node tests/teacher-career.cjs
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const [file,width] of [['index.html',1180],['artifact-page.html',320]]){
   const p=await browser.newPage({viewport:{width,height:800}});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto('file://'+require('path').resolve(__dirname,'..',file));
   await p.evaluate(()=>{
    const check=(ok,key)=>{if(!ok)throw Error(key)};
    const screen=()=>document.querySelector('#play').innerText;
    const fits=()=>check(document.documentElement.scrollWidth<=innerWidth+1,'width '+S.phase);
    function set(level=1,t=14,n=1){
     newGame({name:'하늘',gender:'여자',childDream:'teacher',cards:[]});
     B.tutOff=true;UI.screen='game';S.turn=23;S.titleGot=TITLES.map(t=>t.id);S.dream='teacher';
     S.life={health:75,happy:75,social:70};STATS.forEach(s=>S.stats[s.id]=100);
     S.wk={job:'teacher',t,ev:'wk_job',jobEvKey:'teacher:0',jobs:['teacher'],level,years:{teacher:wkAgeAt(t)-26},perf:80,done:[],hand:WK_CARDS.map(c=>c.id),evFriend:0,skill:0,since:26,lsSeen:true,projAsk:3,mentor:0,vol:0,filial:0};
     S.wp={teacher:{k:0,n,hist:[0],ev:[1,1]}};
     S.careerTale={id:'teacher',first:0,end:1};S.rep=newRep();S.phase='wkPlan';UI.wkPick=[];jpDeal();renderGame();
    }
    function reload(){save();S=loadSave();renderGame()}
    function exam(level,i,win){
     check(lxDue()&&S.lx.due.lv===level,'no exam '+JSON.stringify(S.lx));
     S.rep=newRep();S.phase='wkEvent';S.wk.ev='lx';renderGame();
     const key='teacher:'+level;
     if(!S.lx.tries[key]){
       check(screen().includes('자격연수 대상자')&&document.querySelectorAll('[data-a=gTeacherStudy]').length===2,'training');fits();
       ACTIONS.gTeacherStudy(String(i));reload();
       check(S.lx.due.study===i&&screen().includes((level===2?['체육관','학부모']:['도서관','운동장'])[i]),'restore study');
     }else check(!screen().includes('자격연수 대상자'),'repeat');
     check(document.querySelectorAll('[data-a=wkChoose]').length===2,'exam choices');fits();
     const rand=Math.random;
     Math.random=()=>{Math.random=rand;return win?0.99:0};
     try{wkChoose(0)}finally{Math.random=rand}
     check(S.wk.level===(win?level:level-1),'promotion '+level+' '+JSON.stringify(S.lx));
    }
    set(0,5,5);wkStartTurn();reload();
    check(S.phase==='gSchoolMove'&&!screen().includes('남는다'),'must transfer');fits();
    check(document.querySelectorAll('[data-a=gSchoolMove]').length===2,'two choices');
    ACTIONS.gSchoolMove('0');ACTIONS.wpMove('stay');
    check(S.phase==='gSchoolMove'&&S.wp.teacher.n===5,'no stay');
    ACTIONS.gSchoolMove('1');check(S.wp.teacher.k===1&&S.wp.teacher.n===0,'immediate');
    set(1,14,4);wkStartTurn();ACTIONS.gSchoolMove('2');reload();
    check(S.wp.teacher.nextSchool===2&&S.wp.teacher.k===0,'booked transfer');
    const before=S.wallet.received;
    wpYear([],2,60000000);
    check(S.wp.teacher.k===2&&S.wp.teacher.n===1&&S.wp.teacher.age===45,'split');
    check(S.wallet.received-before===4500000,'pay split');
    set(1,14,19);reload();check(screen().includes('전근 희망서'),'legacy overdue');
    ACTIONS.gSchoolMove('2');check(S.wp.teacher.n===0,'legacy move');
    set(1,12);wkEndTurn();check(S.wk.level===1&&!S.lx.due,'too early');
    set(1,14);wkEndTurn();check(S.wk.level===1,'no instant deputy');
    exam(2,0,false);exam(2,0,true);
    check(S.log.some(x=>x.t==='🎉 교감'),'deputy log');
    set(2,18);S.wk.gDeputyYears=0;wkEndTurn();check(!S.lx.due&&S.wk.gDeputyYears===2,'deputy experience');
    wkEndTurn();check(S.wk.level===2&&S.wk.gDeputyYears===4,'still deputy');
    exam(3,1,true);check(S.log.some(x=>x.t==='🎉 교장'),'principal log');
    set(2,21);S.wk.gDeputyYears=5;wkPickEvent();
    check(S.wk.ev==='lx','last review');exam(3,0,true);
    check(!S.rt&&wkAge()===60&&wkLevelName()==='교장','time as principal');
    set(2,21);S.wk.gDeputyYears=5;wkPickEvent();exam(3,1,false);
    check(!S.lx.due&&!S.log.some(x=>x.t.includes('심사 도전 · 다음 해에 다시')),'no retry at retirement');
    set(2,22);S.wk.gDeputyYears=5;wkEndTurn();
    check(S.rt?.base===62&&S.wk.level===2&&!S.lx.due,'no appointment on retirement');
    for(const lv of [2,3]){
     set(lv,18);
     const noClass=/우리 반|반 아이|내 반|활동지|학급 운영|교실 화분|수업 준비|공개 수업|마지막 수업/;
     check(miniNew('teacher').title.includes(wkLevelName()),'mini role');
     const all=[screen(),JP.teacher,WK_TASKS.teacher,WK_FLOW.teacher,MINI_MATCH.teacher,JOB_STAT.teacher,wkProjPick(),LD.teacher,SL5.teacher()];
     for(const k of [0,1,2]){
       S.wp.teacher.k=k;
       for(const ev of ['wp:0','wp:1','wk_job','wk_career','wk_hard','cfv','f2:m','f2:v']){
        S.wk.ev=ev;S.phase='wkEvent';const d=wkEventDef();
        check(d.choices.length>=2&&d.choices.every(c=>c.e&&c.msg),'options '+ev);all.push(d);
       }
     }
     check(!noClass.test(JSON.stringify(all)),'class '+JSON.stringify(all).match(/.{0,30}(우리 반|반 아이|내 반|활동지|학급 운영|교실 화분|수업 준비|공개 수업|마지막 수업).{0,30}/)?.[0]);
     check(!xpDue()&&!woDue()&&!fkDue(),'class scenes');
     S.works={teacher:{rec:{classes:12,students:288},list:[{n:'하늘반'}]}};S.wk.rec={teacher:155};
     wkRecAdd(2);woRecAdd('teacher',2);
     check(S.wk.rec.teacher===155&&S.works.teacher.rec.students===288&&woRecLine('teacher').includes('학교 운영 2년'),'records');
     for(const k of ['m','v']){
      const d=f2Def(k);
      f2Pick(k,d.choices[1],d);reload();
      check(f2Def(k+'b').tag.includes(d.choices[1].t),'fork version '+k);
     }
     S.rt={base:62,t:0,done:[]};S.phase='rtIntro';renderGame();
     check(!noClass.test(screen())&&screen().includes(lv===3?'교장실':'시간표'),'retire');fits();
    }
    set(0,2);check(JSON.stringify(JP.teacher).includes('활동지')&&LD.teacher.scene.includes('마지막 수업'),'class teacher');
    S.wk.level=1;check(JP.teacher[0].t.includes('학년'),'lead teacher');
    f2S('teacher').v={k:0,t:18,age:52,back:false};
    check(f2Def('vb').tag.includes('섬마을 작은 학교로 간다'),'old fork');
    S.wk.job='chef';S.wk.level=3;S.wp.chef={k:0,n:8,hist:[0],ev:[1,1]};
    check(!PHASES.wkPlan().includes('전근 희망서')&&jpKey()==='chef','other job');
   });
   assert.deepEqual(errors,[]);console.log('PASS',file,width);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
