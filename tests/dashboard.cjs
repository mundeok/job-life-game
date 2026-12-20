// node tests/dashboard.cjs
'use strict';
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
const setup=()=>{
 newGame({name:'별하늘빛나는하루',gender:'여자',childDream:'chef',cards:[]});
 UI.screen='game';B.tutOff=true;S.titleGot=TITLES.map(t=>t.id);
 S.turn=12;S.phase='plan';S.rep=newRep();S.dream='chef';
 S.life={health:21,happy:83,social:100};
 Object.assign(S.wallet,{cash:38500,savings:350000,house:300000000,debt:80000000});
 S.flags.bank=true;S.hand=deal();prepareTermMission();UI.plan=[];
 S.feed.push({age:14,label:'중학교',lines:['중학교에 입학했다.']});
 renderGame();
};
const state=()=>JSON.stringify([S,UI.plan,UI.keep,UI.wkPick,UI.capsule,
 [...document.querySelectorAll('#play [data-a]')].map(el=>[el.dataset.a,el.dataset.v,el.disabled,el.value,el.textContent])]);
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const file of ['index.html','artifact-page.html']){
   const p=await browser.newPage({viewport:{width:320,height:740},reducedMotion:'reduce'});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5200);
   await p.goto('file://'+path.resolve(__dirname,'..',file));
   await p.evaluate(setup);
   const main=p.getByRole('button',{name:'내 수첩',exact:true});
   const book=p.locator('#life-journal');
   const checkLayout=()=>p.evaluate(()=>{
    const hud=document.querySelector('.gj-hud'),r=hud.getBoundingClientRect();
    return [...hud.querySelectorAll('.who,.when,.hud-where,.hud-btn,.gj-status,.gj-status>span,.dream-mini')].filter(el=>{
     const b=el.getBoundingClientRect();
     return el.clientWidth&&(b.left<r.left||b.right>r.right+1||el.scrollWidth>el.clientWidth+1);
    }).map(e=>e.className);
   });
   assert.equal(await main.locator('.gj-cash b').textContent(),'388,500원');
   assert.deepEqual(await main.locator('.gj-life b').allTextContents(),['21','83','100']);
   assert.equal(await main.locator('.gj-low b').textContent(),'21');
   assert.equal(await p.locator('.hud .grow').isVisible(),false);
   assert.equal(await p.locator('.board>.side .gj-skills li').count(),6);
   await p.locator('#play [data-a=card]:enabled').first().click();
   assert.equal(await p.evaluate(()=>UI.plan.length),1);
   const plan=await p.evaluate(state);
   await main.click();
   await book.locator('.gj-chart summary').click();
   assert.ok(await book.locator('.gj-chart svg').isVisible());
   await book.locator('[data-v=history]').click();
   assert.match(await book.innerText(),/중학교에 입학했다/);
   assert.equal(await p.locator('#feed').count(),1);
   await book.locator('[data-v=status]').click();
   assert.equal(await book.locator('.gj-skills li').count(),6);
   assert.ok(await book.evaluate(d=>d.scrollWidth<=d.clientWidth+1));
   await book.locator('[data-a=bondOpen]').click();
   assert.ok(await p.locator('dialog.bond-book[open]').isVisible());
   await p.locator('[data-a=bondClose]').click();
   await book.locator('[data-a=journalClose]').click();
   await book.waitFor({state:'detached'});
   assert.equal(await p.evaluate(state),plan);
   assert.ok(await main.evaluate(e=>e===document.activeElement));
   await p.evaluate(()=>{S.phase='capsule';S.turn=4;UI.capsule=null;renderGame()});
   await p.fill('#capText','나만의 식당을 열자');
   const letter=await p.evaluate(state);
   await main.click();await p.keyboard.press('Escape');await book.waitFor({state:'detached'});
   assert.equal(await p.evaluate(state),letter);
   await p.evaluate(()=>{
    S.turn=23;S.phase='wkEvent';S.rep=newRep();
    S.wk={job:'chef',t:10,ev:'wk_job',jobEvKey:'chef:1',jobs:['chef'],level:1,years:{chef:10},perf:2,done:[],hand:[],evFriend:0,skill:0,since:26};
    S.wallet.cash=39977820111;S.wallet.savings=120000000;
    S.careerTale={id:'chef',first:0,end:1};UI.wkPick=[];renderGame();
   });
   assert.equal(await main.locator('.gj-cash b').textContent(),'40,097,820,111원');
   assert.deepEqual(await p.locator('.board>.side .gj-skills li>span').allTextContents(),await p.evaluate(()=>STATS.map(s=>s.short)));
   const widths=[320,360,390,600,741,768,960,1160];
   for(const width of widths){
    await p.setViewportSize({width,height:780});
    assert.deepEqual(await checkLayout(),[],file+' '+width);
    if(width===390)assert.ok(await p.locator('#play').evaluate(e=>e.getBoundingClientRect().top<355));
   }
   await p.setViewportSize({width:320,height:780});
   await p.evaluate(()=>{S.wallet.cash=0;S.wallet.savings=0;S.life.health=66;S.stats.detail=79;refreshPlay()});
   assert.equal(await p.locator('.board>.side .gj-skills li:last-child b').innerText(),'79');
   assert.match(await p.locator('.board>.side .gj-chart svg').textContent(),/79/);
   assert.equal(await main.locator('.gj-cash b').textContent(),'0원');
   assert.equal(await main.locator('.gj-low').count(),0);
   assert.equal(await p.locator('#play [data-a=wkChoose]').count(),3);
   await p.locator('#play [data-a=wkChoose]').first().click();
   assert.ok(await p.evaluate(()=>S.phase!=='wkEvent'||S.wk.ev!=='wk_job'));
   await p.evaluate(()=>{
    S.moments=[];S.wk=null;S.turn=13;S.phase='event';S.cur={kind:'event',id:'rViral',friend:0};renderGame();
   });
   await p.locator('#play .gm-illustrated').waitFor();
   assert.ok(await p.locator('.hud .ga-me').isVisible());
   assert.deepEqual(errors,[]);
   await p.close();
   console.log('PASS',file,'320–1160px, stats, journal, letters, cards, work');
  }
 }finally{await browser.close()}
})();
