const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
 for(const [file,width] of [['index.html',360],['artifact-page.html',1366]]){
  const p=await browser.newPage({viewport:{width,height:800}});
  p.setDefaultTimeout(3500);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'..',file));
  const click=(a,v)=>p.locator('[data-a="'+a+'"]'+(v===undefined?'':'[data-v="'+v+'"]')).click();
  assert.equal(await p.title(),'직업의 세계');
  for(const sel of ['.home-brand','#life-title']) assert.ok((await p.innerText(sel)).endsWith('직업의 세계'));
  await click('galleryTour');await click('tourPage',1);await click('tourClose');
  await click('growthDemo');await click('growthPage',1);await click('growthFeeling',0);await click('growthClose');
  await p.evaluate(()=>{B.tales=Object.fromEntries(Object.keys(CareerTales.db).flatMap(id=>[0,1,2,3,4].map(i=>[id+':'+i,true])))});
  await click('book');await click('bookTab','titles');
  assert.doesNotMatch(await p.innerText('#app'),/\/\s*255/);
  await click('bookTab','gg');
  assert.match(await p.innerText('.gg-header'),/255\s*\/\s*255/);
  assert.equal(await p.locator('.gg-tile').count(),51);
  await click('endingDetail','teacher');await click('endingClose');
  assert.deepEqual(errors,[]);console.log('PASS',file);await p.close();
 }
 }finally{await browser.close()}
})();
