// node tests/mobile-reading.cjs — 빠른 진행의 기록 접기와 회전·부분 갱신
'use strict';
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
function setup(){
 newGame({name:'하늘',gender:'여자',childDream:'chef',cards:[]});
 B.tutOff=true;UI.screen='game';OPT.fast=true;S.titleGot=TITLES.map(t=>t.id);
 S.turn=9;S.phase='plan';S.dream='chef';S.rep=newRep();S.lastRep=newRep();
 Object.assign(S.lastRep.st,{body:4,inquiry:3,lead:1});Object.assign(S.lastRep.life,{health:-5,social:1});
 S.hand=deal();prepareTermMission();UI.plan=[];renderGame();
}
function job(first){
 S.turn=23;S.phase='wkPlan';S.rep=newRep();UI.wkPick=[];UI.wkManual=false;
 S.wk={job:'chef',t:14,jobs:['chef'],level:1,years:{chef:14},perf:2,done:[],hand:WK_CARDS.map(c=>c.id),
   evFriend:0,skill:0,since:26,lsSeen:true,slipKey:first?'':'chef|0|10'};
 S.wp={chef:{k:0,n:3,hist:[0],ev:[0,0]}};S.careerTale={id:'chef',first:0,end:1};
 jpDeal();renderGame();
}
const snapshot=()=>JSON.stringify([S,UI.plan,UI.wkPick,...[...document.querySelectorAll('#play [data-a]')].map(e=>[e.dataset.a,e.dataset.v,e.disabled,e.textContent])]);
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const [file,width] of [['index.html',320],['artifact-page.html',360],['index.html',412]]){
   const p=await browser.newPage({viewport:{width,height:740},reducedMotion:'reduce'});
   p.setDefaultTimeout(5500);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto('file://'+path.resolve(__dirname,'..',file));
   const checkWidth=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   const note=p.locator('#play .gr-note'),summary=note.locator(':scope > summary');
   await p.evaluate(setup);
   assert.match(await summary.innerText(),/손재주 \+4/);
   const before=await p.evaluate(snapshot);
   assert.ok(!await p.locator('.tg-row').isVisible());
   await summary.press('Enter');
   assert.ok(await p.locator('.tg-row').isVisible());
   assert.match(await note.innerText(),/건강 -5/);
   await summary.click();await checkWidth();
   assert.equal(await p.evaluate(snapshot),before);
   await p.locator('#play [data-a=card]:enabled').first().click();
   assert.equal(await p.evaluate(()=>UI.plan.length),1);
   assert.equal(await note.count(),1);
   await p.evaluate(job,true);
   assert.ok(await p.locator('.payslip[open]').isVisible());
   assert.equal(await note.count(),0);
   await p.evaluate(job,false);
   const beforeWork=await p.evaluate(snapshot);
   const first=p.locator('[data-a=jpPick]').first();
   assert.ok(await first.isVisible());
   const top=await first.evaluate(n=>n.getBoundingClientRect().top);
   assert.ok(await p.locator('.gr-pay').isVisible());
   assert.ok(await p.locator('[data-a=lsOpen]').isVisible());
   assert.equal(await note.locator('[data-a]').count(),0);
   await summary.click();
   assert.match(await note.innerText(),/호텔 주방/);
   assert.ok(await note.locator('.flow-strip').isVisible());
   assert.ok(await first.evaluate(n=>n.getBoundingClientRect().top)>top);
   await checkWidth();
   await p.locator('.payslip summary').click();
   assert.ok(await p.locator('.ps-bar').isVisible());
   await p.setViewportSize({width:1000,height:740});
   await note.waitFor({state:'detached'});
   assert.ok(await p.locator('.flow-strip').isVisible());
   await p.setViewportSize({width,height:740});
   await note.waitFor();
   assert.equal(await p.evaluate(snapshot),beforeWork);
   await p.locator('[data-a=lsOpen]').click();
   assert.ok(await p.locator('[data-a=lsClose]').isVisible());
   await p.locator('[data-a=lsClose]').click();
   await p.locator('[data-a=wkManual]').click();
   assert.ok(await p.locator('[data-a=wkPlanGo]').isVisible());
   await checkWidth();
   await p.evaluate(()=>{OPT.fast=false;UI.wkManual=false;renderGame()});
   assert.equal(await note.count(),0);
   assert.ok(await p.locator('.flow-strip').isVisible());
   assert.ok(await p.locator('.payslip[open]').isVisible());
   assert.deepEqual(errors,[]);
   console.log('PASS',file,width,'학기 기록, 첫 월급, 바뀐 월급, 일터, 회전, 수동 선택');
   await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
