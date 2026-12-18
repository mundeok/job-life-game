const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser = await chromium.launch();
 try{
  for(const [file,width] of [['index.html',360],['artifact-page.html',1180]]){
   const p=await browser.newPage({viewport:{width,height:740}});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.clock.install();
   await p.goto('file://'+require('path').resolve(__dirname,'..',file));
   await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1500)));
   for(const job of ['athlete','profiler','chef']){
    const before=await p.evaluate(job=>{
     S={phase:'wkEvent',flags:{sportSoccer:true},wk:{job,ev:'wk_job',t:3},friends:[],wallet:{cash:0}};
     UI.growLine='keep';UI.choiceReply='keep';
     wkEventDef=()=>({icon:'',title:'시험',choices:[]});
     $app.innerHTML=PHASES.wkEvent();
     return JSON.stringify(S);
    },job);
    const click=a=>p.evaluate(a=>document.querySelector('[data-a='+a+']').click(),a);
    await click('gPractice');
    assert.ok(await p.evaluate(()=>{const d=document.querySelector('.gp-modal');return d.open && d.scrollWidth<=d.clientWidth+1}));
    for(let i=0;i<3;i++){
     await p.evaluate(job=>{
      const d=document.querySelector('.gp-modal');
      if(job==='athlete')d.querySelector('[aria-label*="빈 곳"]').click();
      if(job==='profiler'){
        const code=d.querySelector('.gp-sample svg').getAttribute('aria-label');
        d.querySelector('.gp-row svg[aria-label="'+code+'"]').closest('button').click();
      }
      if(job==='chef')for(const item of d.querySelectorAll('.gp-order span')){
        [...d.querySelectorAll('[data-a=gpFood]')].find(b=>b.textContent===item.textContent).click();
      }
     },job);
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
    return [regular,baseball].every(html=>html.includes('시험') && !html.includes('gPractice'));
   }));
   assert.deepEqual(errors,[]);console.log('PASS',file);await p.close();
  }
 }finally{await browser.close()}
})();
