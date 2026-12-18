const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser = await chromium.launch();
 try{
  for(const [file,width] of [['index.html',360],['artifact-page.html',1180]]){
   const p=await browser.newPage({viewport:{width,height:740}});
   const errors=[];p.setDefaultTimeout(2500);
   p.on('pageerror',e=>errors.push(e.message));
   await p.clock.install();
   await p.goto('file://'+require('path').resolve(__dirname,'..',file));
   await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1500)));
   for(const job of ['athlete','profiler','chef','baseball','idol','drone','firefighter','gamedev','webtoon','biologist']){
    const before=await p.evaluate(job=>{
     S={phase:'wkEvent',flags:{sportSoccer:true},wk:{job,ev:'wk_job',t:3},friends:[],wallet:{cash:0}};
     if(job==='baseball'){S.wk.job='athlete';S.flags={sportBaseball:true}}
     UI.growLine='keep';UI.choiceReply='keep';
     wkEventDef=()=>({icon:'',title:'시험',choices:[]});
     $app.innerHTML=PHASES.wkEvent();
     return JSON.stringify(S);
    },job);
    const click=a=>p.evaluate(a=>document.querySelector('[data-a='+a+']').click(),a);
    await click('gPractice');
    assert.ok(await p.evaluate(()=>{const d=document.querySelector('.gp-modal');return d.open && d.scrollWidth<=d.clientWidth+1}));
    for(let i=0;i<3;i++){
     if(job==='baseball'||job==='idol')await p.clock.runFor([760,620,500][i]);
     await p.evaluate(job=>{
      const d=document.querySelector('.gp-modal');
      if(job==='baseball'||job==='idol')d.querySelector('.gx-now').click();
      if(job==='drone'){
        for(let n=0;n<5;n++){
          const lane=[...d.querySelector('.gx-air').lastElementChild.children].findIndex(x=>x.querySelector('i'));
          const ahead=d.querySelector('.gx-air').lastElementChild.previousElementSibling;
          if(!ahead)break;
          const side=[0,-1,1].find(dx=>ahead.children[lane+dx]?.textContent==='·');
          d.querySelectorAll('[data-a=gpFly]')[side+1].click();
        }
      }
      if(job==='firefighter'){
        const grid=[...d.querySelectorAll('[data-a=gpWalk]')];
        const queue=[[12]],seen=new Set([12]);
        while(queue.length){
          const route=queue.shift(),last=route.at(-1);
          if(last===3){
            for(const pos of route.slice(1))d.querySelectorAll('[data-a=gpWalk]')[pos].click();
            break;
          }
          for(const next of [last-4,last+4,last-1,last+1]){
            if(!grid[next]||seen.has(next)||grid[next].textContent==='🚧'||Math.abs(next%4-last%4)>1)continue;
            seen.add(next);queue.push([...route,next]);
          }
        }
      }
      if(job==='gamedev'||job==='biologist'){
        const cards=[...d.querySelectorAll('[data-a=gpScan]')];
        cards.find(b=>job==='biologist'?b.querySelector('[aria-label="점 4개"]'):cards.filter(c=>c.textContent===b.textContent).length===1).click();
      }
      if(job==='webtoon'){
        const order=['심었다','싹이','자랐다','밑그림','색을','전시','흔들렸다','갈라졌다','걸었다','얼음을','녹았다','말랐다','샀다','짰다','둘렀다'];
        const rank=b=>order.findIndex(word=>b.textContent.includes(word));
        [...d.querySelectorAll('[data-a=gpPanel]')].sort((a,b)=>rank(a)-rank(b)).forEach(b=>b.click());
      }
      if(job==='athlete')d.querySelector('[aria-label*="빈 곳"]').click();
      if(job==='profiler'){
        const code=d.querySelector('.gp-sample svg').getAttribute('aria-label');
        d.querySelector('.gp-row svg[aria-label="'+code+'"]').closest('button').click();
      }
      if(job==='chef')for(const item of d.querySelectorAll('.gp-order span')){
        [...d.querySelectorAll('[data-a=gpFood]')].find(b=>b.textContent===item.textContent).click();
      }
     },job);
     if(job==='idol'){
      await p.clock.runFor([950,775,625][i]);
      await click('gpHit');
     }
     await p.clock.runFor(1100);
    }
    assert.match(await p.innerText('.gp-end strong'),/^3 /);
    await click('gpReplay');
    if(job==='athlete')await click('gpKick');
    if(job==='chef')await click('gpFood');
    if(job==='profiler')await click('gpPrint');
    await click('gpExit');await p.clock.runFor(1700);
    assert.deepEqual(await p.evaluate(()=>[JSON.stringify(S),UI.growLine,UI.choiceReply,!!document.querySelector('dialog[open]')]),[before,'keep','keep',false]);
   }
   assert.ok(await p.evaluate(()=>{
    S.wk.ev='fp';
    const regular=PHASES.wkEvent();
    S.wk.ev='wk_job';S.wk.job='athlete';S.flags={sportBaseball:true};
    const baseball=PHASES.wkEvent();
    return regular.includes('시험') && !regular.includes('gPractice') && baseball.includes('타격 연습') && !baseball.includes('승부차기');
   }));
   assert.deepEqual(errors,[]);console.log('PASS',file);await p.close();
  }
 }finally{await browser.close()}
})();
