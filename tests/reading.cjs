// node tests/reading.cjs — 성장기 일정과 반복 안내를 실제 화면 두 곳에서 확인한다.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const [file,width] of [['index.html',1180],['artifact-page.html',360]]){
   const p=await browser.newPage({viewport:{width,height:800}});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto('file://'+require('path').resolve(__dirname,'..',file));
   await p.evaluate(()=>ACTIONS.start());
   const opt=p.locator('#g-money-scenes');
   assert.equal(await opt.isChecked(),false);
   await opt.check();
   await p.evaluate(()=>ACTIONS.gender('여자'));
   assert.equal(await opt.isChecked(),true);
   const count=await p.evaluate(()=>{
    const check=(ok,key)=>{if(!ok)throw Error(key);};
    const st={name:'하늘',gender:'여자',childDream:'teacher',cards:[]};
    check(document.documentElement.scrollWidth<=innerWidth,'setup width');
    newGame({...UI.setup,...st});
    UI.screen='game';
    check(loadSave().flags.gMoneyScenes,'save option');
    check(SCENE_AT[3]==='shop'&&SCENE_AT[9]==='budget','opt in');
    check(calendarOf(3).join().includes('문구점')&&calendarOf(9).join().includes('용돈 계획'),'calendar opt in');
    S.turn=9;S.rep=newRep();pickEvent();
    check(S.scene?.id==='budget','budget');
    newGame(st);
    check(!SCENE_AT[3]&&!SCENE_AT[9]&&SCENE_AT[15]==='jobSteps'&&SCENE_AT[21]==='interview','default scenes');
    check(!/문구점|용돈 계획/.test(calendarOf(3).concat(calendarOf(9)).join()),'calendar');
    S.turn=3;S.rep=newRep();startScene('shop');S=loadSave();renderGame();
    check($app.querySelector('#play [data-a=sc]'),'active shop');
    check(!CHILDHOOD.at(-1).plays.some(c=>c.name.includes('사회')),'kindergarten');
    check(feChoices(0)[2].t.includes('우리 반을 소개'),'first grade');
    S.festa={k:2};
    check(!JSON.stringify(feChoices(1)).includes('사회')&&feChoices(1)[1].msg.includes('작년'),'second grade');
    newGame(st);
    OPT.fast=true;OPT.hold=true;
    S.phase='event';S.turn=2;hdSet('sem',['그리기']);
    const first=hdBar();
    check(first.includes('언제든')&&hdBar()===first,'first hint');
    S.turn++;Object.assign(S.hold,{tag:fpTurnTag(),n:1,left:1});
    const next=hdBar();
    check(next.includes('holdStop')&&next.includes('<details>')&&next.includes('그리기')&&next.includes('1회 남음'),'short hint');
    S.hold=null;
    S.wk={job:'teacher',t:14,jobs:['teacher'],ev:null,years:{teacher:10},perf:0,level:1,hand:WK_CARDS.map(c=>c.id),lsSeen:true,done:[],evFriend:0};
    S.wp={teacher:{k:0,hist:[0],n:3,ev:[0,0]}};
    S.careerTale={id:'teacher',end:1};S.phase='wkPlan';S.rep=newRep();UI.wkPick=[];jpDeal();
    const fast=PHASES.wkPlan();
    check(fast.includes('jpPick')&&fast.includes('2년')&&!fast.includes('wkPlanGo')&&fast.includes('wkManual'),'fast plan');
    UI.wkManual=true;
    check(PHASES.wkPlan().includes('wkPlanGo'),'manual cards');
    UI.wkManual=false;OPT.fast=false;
    check(PHASES.wkPlan().includes('wkPlanGo'),'slow plan');
    OPT.fast=true;
    // 중학교 졸업 앨범을 고른 직후, 다른 필수 장면이 후보에 있어도 진학을 직접 고른다.
    for(const j of JOBS){
     newGame(st);S.turn=17;S.rep=newRep();S.dream=j.id;S.phase='plan';
     pickEvent();
     check(S.cur?.id==='grad_m','middle graduation '+j.id);
     choose(1);
     check(S.cur?.id==='highSchoolPick'&&S.seen.highSchoolPick===1&&curEvent().choices.length===6,'school '+j.id);
    }
    return JOBS.length;
   });
   assert.deepEqual(errors,[]);
   await p.close();console.log('PASS',file,count,'school paths');
  }
 }finally{await browser.close();}
})();
