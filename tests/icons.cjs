const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
 for(const [file,width] of [['index.html',360],['artifact-page.html',1366]]){
  const p=await browser.newPage({viewport:{width,height:840}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(3000);
  await p.goto('file://'+require('path').resolve(__dirname,'..',file));
  await p.evaluate(()=>{ACTIONS.start();UI.setup.step=1;renderSetup()});
  const drone=p.locator('[data-v="drone"]');
  await drone.click();
  await drone.locator('.gi-art').waitFor();
  assert.equal(await drone.evaluate(e=>e.classList.contains('on')),true);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.equal(await p.locator('.gi-art').count(),await p.evaluate(()=>JOBS.length));
  await p.evaluate(()=>{B.jobs={};UI.bookTab='jobs';renderBook()});
  assert.equal(await p.locator('.gi-art').count(),0);
  await p.evaluate(()=>{for(const j of [...JOBS,...HIDDEN_JOBS])B.jobs[j.id]=true;renderBook()});
  assert.equal(await p.locator('.job .gi-art').count(),await p.evaluate(()=>JOBS.length+HIDDEN_JOBS.length));
  await p.evaluate(()=>{S={cur:{jobs:['teacher','drone']}};$app.innerHTML=PHASES.jobexp()});
  assert.equal(await p.locator('.gi-art').count(),2);
  assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await browser.close()}
})();
