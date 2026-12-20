// node tests/feedback.cjs — 선택 결과와 다음 화면의 조작을 함께 확인
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
function init(chef){
 newGame({name:'하늘',gender:'남자',childDream:'chef',cards:[]});
 B.tutOff=true;UI.screen='game';S.titleGot=TITLES.map(t=>t.id);S.rep=newRep();
 S.dream='chef';S.life={health:23,happy:50,social:57};
 if(chef){
   S.turn=23;
   S.wk={job:'chef',t:22,ev:'',jobs:['chef'],level:2,years:{chef:34},perf:2,done:[],hand:[],evFriend:0,skill:0,since:26};
   S.rt={t:0,base:60,step:3,done:[],give:0,second:null,learn:0,vol:0};
   S.careerTale={id:'chef',first:0,end:1};S.phase='rtIntro';
 }else{
   OPT.fast=false;S.turn=12;S.phase='event';S.cur={kind:'event',id:'fight',friend:0};
 }
 renderGame();
}
(async()=>{
 const b=await chromium.launch();
 try{
  for(const [file,width] of [['index.html',320],['artifact-page.html',360],['index.html',1160],['artifact-page.html',1160]]){
   const p=await b.newPage({viewport:{width,height:740},reducedMotion:width>600?'reduce':'no-preference'});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(4000);
   await p.clock.install();
   await p.goto('file://'+path.resolve(__dirname,'..',file));
   const pop=p.locator('.board-main>.choice-reply.pop');
   async function check(){
     assert.equal(await pop.count(),1);
     assert.equal(await pop.locator('.ga-face,.gx-face,.gx-mini,.gf-icon').count(),0);
     const rect=await pop.boundingBox(),play=await p.locator('#play').boundingBox();
     assert.ok(rect.x>=0&&rect.x+rect.width<=width&&rect.y+rect.height<=play.y+1,JSON.stringify({rect,play}));
     assert.ok(await pop.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
     return rect.height;
   }
   await p.evaluate(init,true);
   await p.locator('[data-a=ldPick][data-v="0"]').click();
   assert.ok(await check()<150);
   assert.match(await pop.innerText(),/오래 쓴 칼.*잘 쓸게요/s);
   assert.deepEqual(await pop.locator('.gf-gain').allTextContents(),['행복 +3','인간관계 +5']);
   const next=p.locator('#play [data-a=rgPick]').first(),key=await next.getAttribute('data-v');
   await next.click();
   assert.equal(await p.evaluate(()=>S.rt.goal2.k),key);
   await p.evaluate(()=>popClose(true));
   await p.evaluate(init,false);
   await p.locator('#play [data-a=choose]').first().click();
   await check();
   assert.ok(await pop.locator('.gf-gain').count()>0);
   assert.ok(!await pop.locator('.grow-talk').isVisible());
   await pop.locator('summary').click();
   await p.waitForFunction(()=>document.querySelector('.choice-reply details[open]'));
   await p.clock.fastForward(16000);
   assert.ok(await pop.locator('.grow-talk').isVisible());
   await check();
   await pop.locator('summary').click();
   await p.waitForFunction(()=>!document.querySelector('.choice-reply details[open]'));
   await p.clock.fastForward(16000);await p.clock.fastForward(500);
   assert.equal(await pop.count(),0);
   assert.ok(await p.locator('.gs-view .gs-portrait').isVisible());
   // 99에서 상한 100까지 오른 실제 값과 감소, 변하지 않은 수치 제외
   const saved=await p.evaluate(()=>{
     S.life={health:42,happy:99,social:81};
     const before=growSnapNow();
     S.life.happy=100;S.life.health=39;
     UI.growLine=growLine(before);UI.choiceReply='몸이 조금 지쳤어요.';
     renderGame();return JSON.stringify(S);
   });
   await check();
   assert.equal(await pop.locator('.gf-gain').innerText(),'행복 +1');
   assert.equal(await pop.locator('.gf-loss').innerText(),'건강 -3');
   await pop.getByRole('button',{name:'결과 닫기'}).press('Enter');
   await p.clock.fastForward(550);
   assert.equal(await pop.count(),0);
   assert.equal(await p.evaluate(()=>JSON.stringify(S)),saved);
   assert.deepEqual(errors,[]);
   console.log('PASS',file,width,'요리사 은퇴 · 다음 선택 · 조언 · 자동 닫기 · 증감');
   await p.close();
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
