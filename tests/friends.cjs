// node tests/friends.cjs
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
const init=()=>{
 newGame({name:'하늘',gender:'여자',childDream:'teacher',cards:[]});
 UI.screen='game';S.titleGot=TITLES.map(t=>t.id);S.dream='teacher';S.bf=0;S.desk={k:1,fi:0};
 S.friends.forEach((f,i)=>Object.assign(f,{name:['민준','서연','지우'][i],score:[86,50,18][i],moved:i===2,dream:['doctor','chef','teacher'][i]}));
 S.rival={name:'하윤',job:'teacher',stage:3,picks:[{age:12,k:'together'}]};S.sasu={k:1,age:26,jid:'teacher',name:'김도윤',back:true,rk:'수아'};
 S.wk={job:'teacher',t:15,ev:'wk_bondTogether',jobs:['teacher'],level:1,years:{teacher:20},perf:0,done:[],hand:[],evFriend:0,skill:0,since:26};S.rep=newRep();S.phase='wkEvent';S.turn=23;
 S.bond=null;bondSync();S.bond.made=true;S.bond.p.jr.since=34;
 Object.assign(S.bond.p.f0,{job:'doctor',dream:'doctor',life:[{t:'의사로 첫 출근을 했대요.',age:27,k:'job'},{t:'제주도로 이사했대요.',age:36,k:'move'},{t:'동네에 작은 병원을 열었대요.',age:43,k:'shop'}]});S.bond.p.f1.job='chef';
 renderGame();
};
const meeting=()=>{
 S.rt={t:5,base:60,step:3,ev:'rt_bondMeet',done:[],give:0,second:null,learn:0,vol:0};
 S.phase='rtEvent';S.rep=newRep();renderGame();
};
(async()=>{
 const b=await chromium.launch();
 try{
  for(const [file,width] of [['index.html',320],['artifact-page.html',1180]]){
   const p=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce'}),errors=[];
   p.setDefaultTimeout(3500);
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto('file://'+path.resolve(__dirname,'..',file));
   await p.evaluate(init);
   const title=p.locator('#play .event-card h2 .gj-face');
   const before=await p.evaluate(()=>JSON.stringify(S));
   await p.evaluate(()=>ACTIONS.journalOpen());
   const open=p.locator('#life-journal [data-a=bondOpen]');
   await open.click();
   assert.ok(await p.evaluate(()=>document.elementFromPoint(innerWidth/2,innerHeight/2).closest('dialog.bond-book')!==null));
   const faces=await p.locator('.bond-face').evaluateAll(list=>Object.fromEntries(list.map(el=>{
    const now=el.querySelector('.gj-now .gj-face'),first=el.querySelector('.gj-first .gj-face');
    return [el.dataset.pid,[now.dataset.look,now.dataset.ageStep,first?.dataset.look,first?.dataset.ageStep]];
   })));
   assert.equal(new Set(Object.values(faces).map(v=>v[0])).size,6);
   assert.equal(await title.getAttribute('data-look'),faces.f0[0]);
   assert.deepEqual(faces.f0,[faces.f0[0],'3',faces.f0[0],'0']);
   assert.deepEqual(faces.ss,[faces.ss[0],'3',faces.ss[0],'2']);
   assert.equal(faces.jr[1],'2');
   assert.equal(faces.jr[2],undefined);
   assert.equal(await p.locator('.gj-kept').count(),0);
   assert.ok(await p.locator('.bond-paper').evaluate(el=>el.scrollWidth<=el.clientWidth));
   const sheets=await p.locator('.gj-now .gj-face').evaluateAll(async nodes=>{
    const urls=new Set(nodes.map(el=>getComputedStyle(el,'::after').backgroundImage.slice(5,-2)));
    return Promise.all([...urls].map(async url=>{const im=new Image();im.src=url;await im.decode();return [im.width,im.height]}));
   });
   assert.deepEqual(sheets,[[720,720],[720,720]]);
   await p.locator('[data-a=bondClose]').click();
   assert.ok(await open.evaluate(el=>el===document.activeElement));
   await open.click();await p.keyboard.press('Escape');
   await p.locator('.bond-book').waitFor({state:'detached'});
   assert.ok(await open.isVisible());
   await p.evaluate(()=>ACTIONS.journalClose());
   assert.equal(await p.evaluate(()=>JSON.stringify(S)),before);
   await p.evaluate(meeting);
   const names=await p.evaluate(()=>bondPeopleAtMeet().map(v=>v.name));
   assert.equal(names.length,5);
   assert.deepEqual(await p.locator('.gj-meeting .gj-group b').allTextContents(),names);
   assert.equal(await p.locator('.gj-meeting [data-age-step="4"]').count(),5);
   await p.locator('#play [data-a=rtChoose][data-v="1"]').click();
   await p.evaluate(()=>{S.friends[2].score=90;ACTIONS.bondOpen()});
   assert.deepEqual(await p.locator('.gj-kept .gj-group b').allTextContents(),names);
   assert.equal(await p.locator('.gj-kept .gj-face').first().getAttribute('data-look'),faces.f0[0]);
   await p.evaluate(()=>{ACTIONS.bondClose();S.bond.meet.k='talk';ACTIONS.bondOpen()});
   assert.equal(await p.locator('.gj-kept').count(),0);
   await p.evaluate(()=>{
    ACTIONS.bondClose();S.rt.goal2={k:Object.keys(RG)[0],step:0};S.phase='rtBondWith';renderGame();
   });
   const partners=await p.locator('#play [data-a=bondWith]').evaluateAll(list=>list.map(e=>[e.dataset.v,e.querySelector('.gj-face')?.dataset.look]));
   assert.ok(partners.length>1);
   for(const [id,look] of partners)assert.equal(look,faces[id]?.[0]);
   await p.evaluate(()=>{
    S.wk=null;S.rt=null;S.sasu=null;S.rival=null;S.bond=null;S.turn=8;S.phase='event';
    UI.rvPre={name:'하윤',job:'teacher',sp:''};S.cur={kind:'event',id:'rvMeet',friend:0};S.rep=newRep();renderGame();
   });
   assert.equal(await title.getAttribute('data-age-step'),'0');
   assert.equal(await title.getAttribute('data-look'),faces.rv[0]);
   await p.evaluate(()=>{
    S.rival={...UI.rvPre,picks:[{age:12,t:'다시 만나자',k:'together'}],stage:1};
    UI.rvPre=null;S.cur.id='rvMeet2';S.turn=16;renderGame();
   });
   assert.equal(await title.getAttribute('data-age-step'),'1');
   assert.equal(await title.getAttribute('data-look'),faces.rv[0]);
   assert.deepEqual(errors,[]);
   await p.close();
   console.log('PASS',file,width,'인연 수첩 · 생일 사진 · 인생 2막 · 라이벌');
  }
 }finally{await b.close()}
})();
