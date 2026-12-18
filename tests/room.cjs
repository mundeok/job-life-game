const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser = await chromium.launch();
 try{
  for(const [file,width] of [['index.html',360],['artifact-page.html',1180]]){
   const page=await browser.newPage({viewport:{width,height:820}});
   page.setDefaultTimeout(2500);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto('file://'+require('path').resolve(__dirname,'..',file));
   await page.evaluate(()=>{
    newGame({name:'하늘',gender:'여자',childDream:'teacher',cards:[]});
    UI.screen='game';S.phase='child';S.childStep=1;$app.innerHTML='<div class="life-game">'+hud()+'</div>';
   });
   const open=()=>page.locator('[data-a=gRoom]').click();
   await open();
   assert.match(await page.innerText('.grm-top'),/유년기/);
   assert.equal(await page.locator('[aria-label="행운의 별"]').count(),0);
   await page.keyboard.press('Escape');
   await page.waitForSelector('dialog.grm',{state:'detached'});
   const before=await page.evaluate(()=>{
    Object.assign(S,{phase:'wkPlan',counts:{science:7},wk:{t:14,job:'office',jobs:['teacher','office']},
      titles:['dreamDone'],rare:{got:['invent']},pet:'보리',works:{teacher:{list:[{age:30,n:'<우리 반>'}]}},
      grad:{pick:{e:{school:'초등학교',age:13,t:'함께 웃자'}}}});
    S.log.push({age:26,t:'💌 첫 월급 100만 원: 절반은 적금'});
    return JSON.stringify(S);
   });
   await open();
   const dialog=page.locator('dialog.grm');
   assert.match(await dialog.innerText(),/중년기/);
   for(const [name,word] of [['나의 대표작','<우리 반>'],['행운의 별','발명'],['즐겨 한 활동','7번'],['졸업 앨범','함께 웃자'],['일터의 추억','회사원'],['첫 월급 기념품','적금']]){
    await dialog.getByRole('button',{name,exact:true}).click();
    assert.ok((await dialog.innerText()).includes(word));
   }
   if(process.env.ROOM_SHOTS)await dialog.screenshot({path:process.env.ROOM_SHOTS+'/room-'+width+'.png'});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.locator('[data-a=gRoomClose]').click();
   assert.equal(await page.evaluate(()=>JSON.stringify(S)),before);
   assert.deepEqual(errors,[]);await page.close();console.log('PASS',file);
  }
 }finally{await browser.close()}
})();
