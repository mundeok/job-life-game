// node tests/journey.cjs
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch();
 try{
  for(const [file,width] of [['index.html',360],['artifact-page.html',1180]]){
   const p=await b.newPage({viewport:{width,height:820},reducedMotion:width===1180?'reduce':'no-preference'});
   p.setDefaultTimeout(6000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto('file://'+path.resolve(__dirname,'..',file));
   assert.equal(await p.locator('.gj-route .gj-town').count(),1);
   await p.locator('[data-a=growthDemo]').click();
   const album=await p.evaluate(()=>{
    const d=document.querySelector('.ga-dialog');
    return [...d.querySelectorAll('[data-a=growthPage]')].map(btn=>{
     btn.click();
     const towns=d.querySelectorAll('.gj-town');
     if(towns.length!==1||!towns[0].querySelector('.gj-step'))throw Error('album map');
     return towns[0].dataset.stage;
    });
   });
   assert.deepEqual(album,['child','child','school','school','prepare','work','work','retired']);
   await p.locator('.gm-demo summary').click();
   for(const [label,kind] of [['취업','letter'],['승진','rank'],['최고 단계','cup'],['올림픽 금메달','medal']]){
    await p.locator('.gm-demo select').selectOption({label});
    assert.equal(await p.locator('.gm-demo .gm-emblem').getAttribute('data-badge'),kind);
   }
   await p.locator('[data-a=growthClose]').click();
   await p.evaluate(async()=>{
    newGame({name:'하늘',gender:'여자',childDream:'athlete',cards:[]});UI.screen='game';S.turn=23;
    S.titleGot=TITLES.map(t=>t.id);
    S.wk={job:'athlete',t:4,ev:'wk_job',jobs:['athlete'],level:1,years:{athlete:4},perf:0,done:[],hand:[],evFriend:0,skill:0};
    S.rep=newRep();S.phase='wkPlan';S.careerTale={id:'athlete',end:1};UI.wkPick=[];jpDeal();
    const v={pid:'f1',name:'하준',age:8,kind:'friend',look:{hair:1,face:3,color:2}};
    const before=JSON.stringify(S),portrait=bondPortrait(v);
    if(!portrait.includes('data-pid="f1"')||!portrait.includes('<svg')||portrait!==bondPortrait(v)||
       portrait===bondPortrait({...v,age:65})||before!==JSON.stringify(S))throw Error('contact');
    for(const [icon,title,flag,kind] of [['🥇','올림픽 금메달!',false,null],['🎉',wkGrowMsg('athlete',1),false,'rank'],['🥇','올림픽 금메달!',true,'medal']]){
     S.flags.gold=flag;S.moments=[{icon,title,sub:'시상대'}];renderGame();
     const saved=JSON.stringify(S);
     await Promise.resolve();await Promise.resolve();
     const badge=document.querySelector('.moment-card .gm-emblem');
     if((badge?.dataset.badge??null)!==kind)throw Error('wrong badge '+title);
     if(saved!==JSON.stringify(S))throw Error('state');
     if(document.querySelectorAll('.hud .gj-town[data-stage=work]').length!==1)throw Error('map');
    }
   });
   const badge=p.locator('.moment-card .gm-emblem');
   if(width===1180)assert.equal(await badge.evaluate(el=>getComputedStyle(el).animationName),'none');
   await p.locator('[data-a=momentOk]').click();
   await p.evaluate(()=>ACTIONS.bondOpen());
   await p.locator('.bond-paper .bond-face svg').first().waitFor();
   await p.evaluate(()=>ACTIONS.bondClose());
   for(const w of [320,360,620,740,768,960,1024,1180]){
    await p.setViewportSize({width:w,height:820});
    const over=await p.evaluate(()=>{
     const hud=document.querySelector('.life-game>.hud');
     return Math.max(hud.scrollWidth-hud.clientWidth,...[...hud.querySelectorAll('button')].map(el=>el.getBoundingClientRect().right-innerWidth));
    });
    assert.ok(over<=1,'HUD overflow '+w+' '+over);
   }
   assert.deepEqual(errors,[]);
   await p.close();console.log('PASS',file);
  }
 }finally{await b.close()}
})();
