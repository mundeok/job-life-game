// node tests/career-art.cjs
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const [file,width] of [['artifact-page.html',320],['index.html',1200]]){
   const p=await browser.newPage({viewport:{width,height:810},reducedMotion:'reduce'});
   p.setDefaultTimeout(5000);
   const errors=[],requests=new Set();
   p.on('pageerror',e=>errors.push(e.message));
   p.on('request',r=>{if(r.url().includes('g-career-'))requests.add(r.url())});
   await p.goto('file://'+path.resolve(__dirname,'..',file));
   assert.equal(requests.size,0);
   await p.locator('[data-a="growthDemo"]').click();
   await p.locator('.ga-tools select+select').selectOption('teacher');
   await p.locator('.gw-photos[data-career="teacher"]').waitFor();
   assert.equal(await p.locator('.gw-photos figure').count(),3);
   assert.equal(await p.locator('.ga-dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1),true);
   await p.locator('[data-a="growthPage"][data-v="1"]').click();
   assert.equal(await p.locator('.gw-photos').count(),0);
   await p.locator('[data-a="growthClose"]').click();
   const count=await p.evaluate(async()=>{
    const check=(ok,msg)=>{if(!ok)throw Error(msg)};
    newGame({name:'가나다라마바사아',gender:'남자',childDream:'teacher',cards:[]});
    UI.screen='game';S.turn=23;S.titleGot=TITLES.map(t=>t.id);
    const coords=new Set(),pages=new Set();
    async function show(id,level,years,expected,extra={}){
      const job=id==='baseball'?'athlete':id;
      S.flags.sportBaseball=id==='baseball';S.flags.sportSoccer=id==='athlete';
      S.wk={job,t:years/2,ev:'wk_job',jobs:[job],level,years:{[job]:years},perf:0,done:[],hand:[],evFriend:0,skill:0,since:26,...extra};
      S.wp=WP[job]?{[job]:{k:0,n:2,hist:[0],ev:[0,0]}}:{};
      S.rep=newRep();S.phase=extra.ev==='gmil'?'wkEvent':'wkPlan';S.careerTale={id:job,end:1};UI.wkPick=[];
      if(S.phase==='wkPlan')jpDeal();
      renderGame();
      const state=()=>JSON.stringify([S,[...document.querySelectorAll('#play [data-a]')].map(b=>[b.dataset.a,b.dataset.v,b.disabled])]);
      const before=state();
      await Promise.resolve();await Promise.resolve();await Promise.resolve();
      check(before===state(),'state '+id);
      const scene=document.querySelector('.gs-view');
      const prints=scene.querySelectorAll('.gw-print');
      if(expected===null){check(!prints.length,'unwanted '+id);return}
      const f=prints[0],key=id+' '+level+' '+years;
      if(id==='baseball')check(scene.querySelector('.gtool')?.getAttribute('aria-label')==='야구공',key);
      check(prints.length===1&&f.dataset.career===id&&f.dataset.band===String(expected),key);
      const picture=f.querySelector('.gw-picture'),css=getComputedStyle(picture,'::after');
      check(picture.getAttribute('aria-label')&&css.backgroundImage!=='none','missing '+key);
      const src=css.backgroundImage.slice(5,-2);
      coords.add(src+' '+css.backgroundPosition);
      pages.add(src);
      check(document.documentElement.scrollWidth<=innerWidth+1,'width '+key);
      const boxes=['.gs-name','.gs-portrait','.gm-first','.gw-print','.gw-print figcaption'].map(q=>scene.querySelector(q)?.getBoundingClientRect());
      for(let i=0;i<3;i++)for(let j=i+1;j<5;j++){
        const a=boxes[i],b=boxes[j];
        if(a&&b)check(a.bottom<=b.top||a.top>=b.bottom||a.left>=b.right||a.right<=b.left,'overlap '+key+' '+i+'/'+j);
      }
    }
    const ids=[...JOBS,...Object.values(SIDE_JOBS),OFFICE].map(j=>j.id).concat('baseball');
    for(const id of ids){
      await show(id,0,0,0);
      await show(id,0,6,1);
      await show(id,0,17,2);
    }
    check(pages.size===18&&coords.size===177,'atlas '+pages.size+' '+coords.size);
    for(const src of pages){
      const img=new Image();img.src=src;await img.decode();
      check(img.naturalWidth===1200||img.naturalWidth===720,src);
    }
    await show('teacher',1,2,1);
    await show('gamedev',3,8,2);
    await show('teacher',1,10,null,{paused:true});
    await show('escoach',0,0,null,{ev:'gmil',gmilChain:true,jobs:['gamer','escoach']});
    check(document.querySelector('.gs-view [data-uniform=soldier]'),'service');
    await show('escoach',0,0,0,{t:8,jobs:['gamer','escoach'],years:{gamer:12}});
    return coords.size;
   });
   await p.locator('.gs-view .ga-me').click();
   await p.locator('.gw-photos[data-career=escoach]').waitFor();
   assert.equal(await p.locator('.gw-photos figure').count(),1);
   assert.deepEqual(errors,[]);
   await p.close();
   console.log('PASS',file,width,count);
  }
 }finally{await browser.close()}
})();
