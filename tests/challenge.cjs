// node tests/challenge.cjs — 실제 조작과 저장 복원, 직업별 기록·칭호, 두 진입 화면
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const b=await chromium.launch();
 try{
  for(const [file,width] of [['index.html',360],['artifact-page.html',1180]]){
   const p=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.clock.install();
   await p.goto('file://'+path.resolve(__dirname,'..',file));
   await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1200)));
   const click=(a,v=0)=>p.evaluate(([a,v])=>document.querySelectorAll('[data-a="'+a+'"]')[v].click(),[a,v]);
   const next=(job,t)=>p.evaluate(([job,t])=>{
     if(!S){newGame({name:'서연',gender:'여자',childDream:'teacher',cards:[]});UI.screen='game';S.turn=23;}
     S.wk={job,t,level:0,perf:0,skill:0,mentor:0,vol:0,filial:0,years:{[job]:4},jobs:[job],tryDone:[job],done:[],since:26};
     S.rep=newRep();wkStartTurn();
     if(S.phase!=='mini'||!document.querySelector('[data-a=miniGo]'))throw Error(job+' no challenge '+S.phase);
   },[job,t]);
   await next('chef',2);
   await click('gChallenge');await click('gpExit');
   assert.equal(await p.evaluate(()=>!S.gMini&&S.phase==='mini'),true);
   await click('gChallenge');
   for(let i=0;i<3;i++){
    await p.evaluate(()=>{
      const d=document.querySelector('.gp-modal');
      for(const item of d.querySelectorAll('.gp-order span')){
        [...d.querySelectorAll('[data-a=gpFood]')].find(b=>b.textContent===item.textContent).click();
      }
    });
    await p.clock.runFor(1150);
   }
   const verify=()=>p.evaluate(()=>[S.wk.perf,S.gMini.jobs.chef.stars,!!S.gMini.pending?.extra,document.querySelectorAll('[data-a=miniEnd]').length,!!document.querySelector('.gp-modal')]);
   assert.deepEqual(await verify(),[0.9,3,true,2,false]);
   await p.reload();await p.evaluate(()=>ACTIONS.continue());
   assert.deepEqual(await verify(),[0.9,3,true,2,false]);
   await p.evaluate(()=>{ACTIONS.miniSkip();miniFinish()});
   assert.deepEqual(await verify(),[0.9,3,true,2,false]);
   await click('miniEnd',1);
   assert.equal(await p.evaluate(()=>{
     const old=JSON.stringify(S);ACTIONS.miniEnd('1');
     return S.phase!=='mini'&&S.gMini.jobs.chef.memory.includes('아이들과')&&old===JSON.stringify(S)&&!loadSave().gMini.pending;
   }),true);
   await next('chef',5);
   await click('miniGo');
   for(let n=0;n<3;n++)await p.evaluate(()=>{UI.mini.pos=UI.mini.zone+3;ACTIONS.miniTap()});
   assert.deepEqual(await verify(),[0.9,6,false,1,false]);
   await click('miniEnd');
   assert.equal(await p.evaluate(async()=>{
     const earned=[];titleChecks(id=>earned.push(id));
     $app.innerHTML=legacyAlbum('rt');await Promise.resolve();
     return earned.includes('gMini_chef')&&!!document.querySelector('.gc-memory')&&S.gMini.jobs.chef.stars===6;
   }),true);
   await next('teacher',8);
   await click('miniSkip');
   assert.equal(await p.evaluate(()=>S.wk.perf===0&&!S.gMini.jobs.teacher&&S.phase!=='mini'),true);
   await next('teacher',11);await click('miniGo');
   for(let n=0;n<3;n++){
     await p.evaluate(n=>{ACTIONS.miniPick('L'+n);ACTIONS.miniPick('R'+n)},n);
   }
   assert.deepEqual(await p.evaluate(()=>[S.wk.perf,S.gMini.jobs.teacher.stars,S.gMini.jobs.chef.stars]),[1.5,3,6]);
   await click('miniEnd');
   const count=await p.evaluate(()=>{
     const check=(ok,key)=>{if(!ok)throw Error(key)};
     S.flags.sportBaseball=true;
     check(miniNew('athlete').title.includes('도루'),'baseball');
     delete S.flags.sportBaseball;
     S.wp={drone:{k:2}};check(miniNew('drone').title.includes('드론 쇼'),'drone light show');
     S.wp.drone.k=1;check(miniNew('drone').title.includes('논밭'),'farm');
     S.titleGot=[];const all=[...JOBS,...Object.values(SIDE_JOBS),OFFICE];
     const titles=new Set();
     for(const j of all){
       for(const score of [0,1,2,3]){
         S.gMini=undefined;S.phase='mini';S.miniFor=14;S.wk.job=j.id;S.wk.t=14;S.wk.perf=0;S.stats[j.main]=score===2?100:20;
         UI.mini=miniNew(j.id);refreshPlay();
         const first=document.querySelector('.gc-card');
         check(first&&first.scrollWidth<=first.clientWidth+1,'intro '+j.id);
         const base=S.stats[j.main];
         UI.mini.score=score;miniFinish();
         const r=S.gMini.pending,card=document.querySelector('.gc-card');
         check(r.score===score&&r.stat===S.stats[j.main]-base&&r.perf===S.wk.perf,'values '+j.id);
         check((score!==0||(!r.stat&&!r.perf))&&(score!==2||(!r.stat&&r.full)),'zero/cap '+j.id);
         check(card.scrollWidth<=card.clientWidth+1&&card.querySelectorAll('[data-a=miniEnd]').length===(score===3?2:1),'result '+j.id);
         const state=JSON.stringify(S);miniFinish();check(state===JSON.stringify(S),'duplicate '+j.id);
       }
       const tid='gMini_'+j.id,t=TITLES.find(t=>t.id===tid);
       check(t&&!titles.has(t.name),'title '+j.id);titles.add(t.name);
       const earned=[];titleChecks(id=>earned.push(id));
       check(earned.includes(tid)===(j.id==='gamer'),'threshold '+j.id);
     }
     UI.bookTab='titles';renderBook();
     check($app.querySelectorAll('.gc-book .title-item').length===all.length,'book');
     return all.length;
   });
   assert.deepEqual(errors,[]);await p.close();console.log('PASS',file,count,'jobs x 4 scores');
  }
 }finally{await b.close()}
})();
