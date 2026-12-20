// node tests/growth.cjs
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const file of ['index.html','artifact-page.html']){
   const p=await browser.newPage({viewport:{width:320,height:640},reducedMotion:'reduce'});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(7000);
   await p.goto('file://'+path.resolve(__dirname,'..',file));
   await p.locator('[data-a=growthDemo]').click();
   const book=p.locator('.ga-dialog');
   const frames=await book.evaluate(async d=>{
    const pic=d.querySelector('.ga-face'),src=getComputedStyle(pic).backgroundImage;
    const img=new Image();img.src=src.slice(5,-2);await img.decode();
    if(!img.src.includes('g-leads.webp')||img.width!==960||img.height!==960)throw Error(src);
    const found=new Set(),sex=d.querySelector('.ga-tools select');
    for(const g of ['여자','남자']){
     sex.value=g;sex.onchange();
     for(const page of d.querySelectorAll('.ga-track button')){
      page.click();
      const face=d.querySelector('.ga-hero .ga-face');
      found.add(face.dataset.portrait);
      for(const emotion of d.querySelectorAll('.gf-list button')){
       emotion.click();
       const mark=face.querySelector('.gx-face');
       if(!mark||mark.getAttribute('aria-label')!==emotion.textContent||face.querySelectorAll('.gx-face').length!==1)throw Error('emotion');
      }
     }
    }
    return found.size;
   });
   assert.equal(frames,16);
   await book.locator('.ga-tools select+select').selectOption('pettrainer');
   await book.locator('.gw-photos').waitFor();
   const fits=()=>book.evaluate(d=>{
    const r=d.getBoundingClientRect();
    if(d.scrollWidth>d.clientWidth||r.left<0||r.right>innerWidth)return 'dialog';
    for(const list of d.querySelectorAll('.gf-list,.ga-tools,.ga-track,.gw-photos')){
     const b=list.getBoundingClientRect();
     for(const el of list.children){
      const a=el.getBoundingClientRect();
      if(a.right>b.right+1||a.left<b.left-1||el.scrollWidth>el.clientWidth+1)return list.className+' '+el.textContent;
     }
    }
    return '';
   });
   for(const width of [320,360,390,580,621,740,960,1180]){
    await p.setViewportSize({width,height:710});
    assert.equal(await fits(),'',file+' '+width);
   }
   await p.setViewportSize({width:320,height:620});
   await book.locator('.gm-demo summary').click();
   await book.locator('.gm-output .gm-emblem').waitFor();
   assert.equal(await fits(),'');
   const large=await p.addStyleTag({content:'.gf-list button,.ga-track button{font-size:16px!important}.ga-dialog{scrollbar-gutter:stable}'});
   assert.equal(await fits(),'');
   await large.evaluate(e=>e.remove());
   await book.locator('[data-a=growthClose]').click();
   await p.locator('[data-a=start]').first().click();
   assert.deepEqual(await p.locator('[data-a=gender] .ga-face').evaluateAll(els=>els.map(e=>e.dataset.portrait)),['2','10']);
   await p.fill('#nm','하늘');
   await p.locator('[data-a=gender][data-v="남자"]').click();
   assert.equal(await p.inputValue('#nm'),'하늘');
   const count=await p.evaluate(()=>{
    newGame({name:'하늘',gender:'남자',childDream:'teacher',cards:[]});
    UI.screen='game';S.turn=23;S.titleGot=TITLES.map(t=>t.id);S.dream='teacher';
    const all=[...new Set([...JOBS,OFFICE,...Object.values(SIDE_JOBS)].map(j=>j.id))];
    const box=document.createElement('div');
    for(const g of ['여자','남자']){
     S.gender=g;
     for(const id of all)for(const age of [8,14,21,32,51,73]){
      box.innerHTML=gLifePortrait(age,id);
      const shirt=box.querySelector('.ga-shirt');
      if(age<20||age>=60){if(shirt)throw Error(id+' age '+age);continue}
      if(shirt?.dataset.uniform!==id||!shirt.querySelector('svg')||/NaN|undefined/.test(box.innerHTML))throw Error(id+' '+age);
     }
    }
    S.ya={t:3,path:'work',job:'teacher',workYears:1,values:[],done:[],log:[]};S.phase='yaValues';
    const check=(n,id)=>{
     const before=JSON.stringify(S);box.innerHTML=hud();
     if(box.querySelector('.ga-face')?.dataset.portrait!==String(n)||box.querySelector('.ga-shirt')?.dataset.uniform!==id)throw Error('age '+n+' '+id);
     if(JSON.stringify(S)!==before)throw Error('state');
    };
    check(12,'teacher');S.ya.mil={years:[3]};check(12,'soldier');
    S.wk={job:'teacher',t:15,ev:'wk_job',jobs:['teacher'],level:2,years:{teacher:20},perf:0,done:[],hand:[],evFriend:0,skill:0,since:26};
    S.rep=newRep();S.phase='wkPlan';S.careerTale={id:'teacher',first:0,end:1};UI.wkPick=[];jpDeal();
    check(14,'teacher');S.wk.paused=true;check(14);S.wk.paused=false;
    S.wk.t=22;check(15,'teacher');
    S.wk.t=27;S.wk.job='doctor';check(15,'doctor');
    S.phase='rtIntro';
    for(const [job,base,n] of [['soldier',56,14],['teacher',62,15],['doctor',70,15]]){
     S.wk.job=job;S.rt={t:0,base,step:(81-base)/7,done:[]};check(n);
     if(!box.querySelector('.gl-pin'))throw Error(job+' retirement');
     S.rt.t=5;check(15);
    }
    S.rt=null;S.wk.job='teacher';S.phase='wkPlan';S.wk.t=15;renderGame();
    return all.length;
   });
   assert.equal(count,58);
   await p.setViewportSize({width:960,height:810});
   assert.ok(await p.locator('.hud .when').evaluate(e=>e.offsetWidth>=140));
   const state=await p.evaluate(()=>JSON.stringify(S));
   await p.locator('[data-a=myGrowth]:visible').first().click();
   assert.equal(await book.locator('.ga-track button').count(),7);
   assert.equal(await book.locator('.ga-hero .ga-face').getAttribute('data-portrait'),'14');
   await book.locator('[data-a=growthPage][data-v="2"]').click();
   assert.equal(await book.locator('.ga-hero .ga-shirt').count(),0);
   await book.locator('[data-a=growthClose]').click();
   assert.equal(await p.evaluate(()=>JSON.stringify(S)),state);
   await p.evaluate(()=>{
    S.rt={t:7,base:62,step:19/7,lastAge:93,done:[],give:0,vol:0,learn:0};S.phase='lifeLast';renderGame();
   });
   await p.locator('[data-a=myGrowth]:visible').first().click();
   assert.match(await book.locator('.ga-hero b').innerText(),/93살/);
   assert.equal(await book.locator('.ga-hero .gl-pin').count(),1);
   assert.deepEqual(errors,[]);
   await p.close();console.log('PASS',file,'16 portraits, 58 career outfits, 8 viewport widths');
  }
 }finally{await browser.close()}
})();
