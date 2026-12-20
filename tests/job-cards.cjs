// node tests/job-cards.cjs
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const [file,width] of [['artifact-page.html',320],['index.html',390],['artifact-page.html',768],['index.html',1280]]){
   const page=await browser.newPage({viewport:{width,height:810},reducedMotion:'reduce'});
   const errors=[],requests=new Set();
   page.on('pageerror',e=>errors.push(e.message));
   page.on('request',r=>{if(r.url().includes('/assets/g-jobs-'))requests.add(r.url())});
   page.setDefaultTimeout(4000);
   await page.goto('file://'+path.resolve(__dirname,'..',file));
   assert.equal(requests.size,0);
   const input=page.locator('.gi-find input');
   const card=id=>page.locator('.gi-picture[data-v="'+id+'"]');
   const fit=async()=>assert.deepEqual(await page.evaluate(()=>[
    document.documentElement.scrollWidth<=innerWidth+1,
    ...[...document.querySelectorAll('.gi-picture,.sheet-actions .btn')].filter(e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1).map(e=>e.dataset.v||e.dataset.a)
   ]),[true]);
   await page.evaluate(()=>{ACTIONS.start();UI.setup.step=1;renderSetup()});
   await input.waitFor();
   const coords=await page.evaluate(async()=>{
    const tiles={},images=new Set();
    for(const el of document.querySelectorAll('.gi-picture')){
      const bg=getComputedStyle(el.querySelector('.gi-cover'),'::after');
      const src=bg.backgroundImage.slice(5,-2);
      images.add(src);
      tiles[el.dataset.v]=src.split('/').pop()+' '+bg.backgroundPosition;
    }
    for(const src of images){
      const img=new Image();img.src=src;await img.decode();
      if(img.naturalWidth!==1200||img.naturalHeight!==320)throw Error(src);
    }
    return tiles;
   });
   assert.equal(requests.size,5);
   assert.equal(new Set(Object.values(coords)).size,50);
   assert.equal(coords.teacher,'g-jobs-1.webp 25% 0%');
   assert.equal(coords.store,'g-jobs-4.webp 100% 100%');
   assert.equal(await page.locator('.gi-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length>=2),true);
   await fit();
   await input.fill('없는직업');
   assert.ok(await page.locator('.gi-empty').isVisible());
   await input.fill('선생님');
   assert.equal(await page.locator('.gi-picture:visible').count(),1);
   await card('teacher').click();
   assert.equal(await input.inputValue(),'선생님');
   assert.equal(await page.locator('.gi-next strong').textContent(),'교사');
   await page.locator('[data-v="none"][data-a="childDream"]').click();
   assert.equal(await page.evaluate(()=>UI.setup.childDream),'none');
   await input.fill('');
   await card('store').click();
   assert.equal(await page.locator('.gi-next strong').textContent(),'매장 매니저');
   await page.locator('[data-a="setupNext"]').click();
   assert.equal(await page.evaluate(()=>UI.setup.step),'future');
   await page.evaluate(()=>{
    newGame({name:'하늘',gender:'여자',childDream:'teacher',cards:[]});
    S.titleGot=TITLES.map(t=>t.id);UI.screen='game';
    S.phase='capsule';S.turn=4;S.rep=newRep();S.cur=null;renderGame();
   });
   assert.equal(await input.inputValue(),'');
   await fit();
   await page.locator('#capText').fill('멋진 미래');
   await input.fill('ai개발자');
   await card('ai').click();
   assert.equal(await page.locator('#capText').inputValue(),'멋진 미래');
   assert.equal(await page.evaluate(()=>UI.capsule.job),'ai');
   assert.equal(await page.locator('.g-school[data-school-art="capsule"]').count(),1);
   await page.evaluate(()=>{S.turn=6;S.phase='dream';S.dream=null;S.cur=null;UI.dreamSel=null;renderGame()});
   assert.equal(await input.inputValue(),'');
   assert.deepEqual(await page.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.gi-picture')].map(el=>{
    const bg=getComputedStyle(el.querySelector('.gi-cover'),'::after');
    return [el.dataset.v,bg.backgroundImage.slice(5,-2).split('/').pop()+' '+bg.backgroundPosition];
   }))),coords);
   await fit();
   await input.fill('유튜버');
   assert.equal(await page.locator('.job-type:visible').count(),1);
   await card('creator').click();
   assert.equal(await page.evaluate(()=>UI.dreamSel),'creator');
   assert.equal(await page.locator('.g-school[data-school-art="dream"]').count(),1);
   assert.equal(await page.locator('.job-detail:focus').count(),1);
   await page.evaluate(()=>{S.dream='teacher';S.cur={optional:true,reason:'다른 꿈'};B.jobs.teacher=true;UI.dreamSel='teacher';renderGame()});
   await fit();
   assert.equal(await page.locator('.sheet-actions button').count(),2);
   assert.ok(await page.locator('.sheet-actions').evaluate(e=>e.offsetHeight<106));
   assert.ok(await card('teacher').evaluate(btn=>{
     const [a,b]=[...btn.querySelectorAll('.tag')].map(t=>t.getBoundingClientRect());
     return a.right<=b.left&&a.width>0&&b.width>0;
   }));
   await page.evaluate(()=>{UI.screen='book';B.jobs={teacher:true,sportsdoc:true};UI.bookTab='jobs';renderBook()});
   assert.equal(await page.locator('.gi-cover').count(),1);
   assert.equal(await page.locator('.unknown .gi-cover').count(),0);
   assert.equal(await page.locator('[data-v="sportsdoc"] .gi-art i').count(),2);
   assert.deepEqual(errors,[]);
   console.log('PASS',file,width);
   await page.close();
  }
 }finally{await browser.close()}
})();
