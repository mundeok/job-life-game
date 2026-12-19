// node tests/live.cjs  — PC/phone, both entry points and reduced motion
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const [file,width] of [['index.html',360],['artifact-page.html',1180]]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:width===1180?'reduce':'no-preference'});
   p.setDefaultTimeout(4500);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto('file://'+path.resolve(__dirname,'..',file));
   const count=await p.evaluate(async()=>{
    newGame({name:'하늘',gender:'여자',childDream:'teacher',cards:[]});
    UI.screen='game';S.turn=23;S.titleGot=TITLES.map(t=>t.id);
    const scenes=new Set(),ranks=new Set();
    const wait=async()=>{await Promise.resolve();await Promise.resolve();await Promise.resolve()};
    for(const [job,k,level] of [...JOBS.map(j=>[j.id,0,0]),['drone',1,1],['drone',2,2],['athlete',3,3],['athlete',1,2],['athlete',1,1],['teacher',2,2]]){
     S.flags.sportSoccer=true;
     S.wk={job,t:4,ev:'wk_job',jobs:[job],level,years:{[job]:4},perf:0,done:[],hand:[],evFriend:0,skill:0,since:26};
     S.wp={[job]:{k,n:2,hist:[k],ev:[0,0]}};
     S.rep=newRep();S.phase='wkPlan';S.careerTale={id:job,end:1};UI.wkPick=[];jpDeal();renderGame();
     const before=JSON.stringify(S);
     await wait();
     const scene=document.querySelector('.gs-view');
     if(scene?.querySelectorAll('.gl-art').length!==1)throw Error('scene '+job);
     const shirt=scene.querySelector('.ga-shirt');
     if(!shirt||shirt.dataset.level!==String(level))throw Error('uniform '+job);
     if(job==='drone')scenes.add(scene.querySelector('.gl-art').innerHTML);
     if(job==='athlete')ranks.add(shirt.innerHTML);
     if(before!==JSON.stringify(S))throw Error('state '+job);
    }
    if(scenes.size!==3||ranks.size!==4)throw Error('missing artwork');
    const teacher=S.wk;
    S.wk={...teacher,job:'escoach',jobs:['gamer','escoach'],level:0,ev:'gmil',gmilChain:true,secondName:'코치'};
    S.phase='wkEvent';renderGame();await wait();
    if(!document.querySelector('.gs-view [data-uniform=soldier]')||S.wk.job!=='escoach')throw Error('military scene');
    S.wk.ev='wk_job';S.phase='wkPlan';renderGame();await wait();
    if(!document.querySelector('.gs-view [data-uniform=escoach]'))throw Error('second career');
    S.wk=teacher;
    UI.growLine='집중력이 올랐어요! · 건강이 조금 줄었어요';
    UI.choiceReply='몸이 좋아졌어요.';renderGame();
    await wait();
    return JOBS.length;
   });
   assert.equal(count,50);
   assert.equal(await p.locator('.choice-reply .gf-gain').count(),1);
   assert.equal(await p.locator('.choice-reply .gf-loss').count(),1);
   assert.equal(await p.locator('.gs-view').getAttribute('data-feeling'),'hop');
   if(width===1180)assert.equal(await p.locator('.gl-art').evaluate(el=>el.getAnimations({subtree:true}).length),0);
   const before=await p.evaluate(()=>{
    popClose(true);S.titleGot=['gMini_teacher'];S.gMini={jobs:{teacher:{stars:6}}};
    S.works={teacher:{rec:{classes:4,students:95},list:[{n:'<우리들의 교실>',age:29}]}};
    S.forkHist=[{job:'teacher',t:'작은 학교에서 가르치기',age:40,kind:'fork'}];
    document.querySelector('[data-a=gRoom]').click();
    return JSON.stringify(S);
   });
   for(const [name,word] of [['도전 트로피','별 6개'],['일할 때 입은 옷','교감'],['나의 대표작','<우리들의 교실>']]){
    await p.getByRole('button',{name,exact:true}).click();
    assert.ok((await p.innerText('dialog.grm')).includes(word));
   }
   await p.locator('[data-a=gRoomClose]').click();
   assert.equal(await p.evaluate(()=>JSON.stringify(S)),before);
   await p.evaluate(()=>{
    S.rt={t:1,base:60,step:3,done:[],give:0,vol:2,learn:1,lastAge:81};S.phase='rtIntro';UI.rtPick=[];renderGame();
   });
   assert.equal(await p.locator('.gs-view .gl-pin').count(),1);
   await p.evaluate(()=>{delete S.careerTale;finish()});
   const reel=await p.locator('.gl-reel').innerText();
   for(const part of ['어릴 적 꿈','<우리들의 교실>','작은 학교에서 가르치기','인생 2막'])assert.ok(reel.includes(part),part);
   assert.ok(reel.indexOf('29살')<reel.indexOf('40살'));
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(process.env.LIVE_SHOTS){
    await p.locator('.title-pop').evaluateAll(nodes=>nodes.forEach(node=>node.remove()));
    for(const [sel,prefix] of [['.gl-reel','film'],['section.grm','room']]){
     await p.locator(sel).screenshot({path:path.join(process.env.LIVE_SHOTS,prefix+width+'.png'),animations:'disabled'});
    }
   }
   assert.deepEqual(errors,[]);
   console.log('PASS',file,count,'jobs');await p.close();
  }
 }finally{await browser.close()}
})();
