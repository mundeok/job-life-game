// node tests/school-art.cjs
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const scenes=[
  ['plan',0,null,'gate'],['event',0,'desk_0','deskmate'],['event',1,'festa_0','stage'],
  ['event',2,'fight','quarrel'],['event',2,'hwSeed','homework'],['capsule',4,null,'capsule'],
  ['event',4,'sports_0','relay'],['dream',6,null,'dream'],['event',12,'middleStart','middle'],
  ['event',12,'fight','distance'],['event',13,'freeSemester','fair'],['event',17,'highSchoolPick','schools'],
  ['event',22,'lastFestival','festival'],['yaPath',23,null,'paths'],['yaUni',23,null,'campus'],
  ['yaEvent',23,'ya_sasu','mentor'],['wkEvent',23,'ss','mentor'],
  ['event',3,'festa_1'],['event',6,'sports_1'],['dream',6,'change'],['yaValues',23],['plan',12]
];
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const [file,width] of [['artifact-page.html',320],['index.html',768],['index.html',1180]]){
   const p=await browser.newPage({viewport:{width,height:830},reducedMotion:'reduce'});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto('file://'+path.resolve(__dirname,'..',file));
   await p.evaluate(()=>{
     newGame({name:'하늘',gender:'여자',childDream:'teacher',cards:[]});
     UI.screen='game';S.titleGot=TITLES.map(t=>t.id);
   });
   for(const row of scenes){
    const result=await p.evaluate(async ([phase,turn,id,expected])=>{
      S.turn=turn;S.phase=phase;S.ya=null;S.wk=null;S.rep=newRep();
      S.dream=turn>6||id==='change'?'teacher':null;
      S.cur=phase==='event'?{kind:'event',id,friend:0}:id==='change'?{reason:'다른 꿈',optional:true}:null;
      if(phase==='plan'){S.hand=deal();prepareTermMission();UI.plan=[];}
      if(id==='festa_1')S.festa={k:1};
      if(id==='sports_1')S.sports={k:1,ok:true};
      if(phase.startsWith('ya'))S.ya={t:0,path:null,values:[],job:null,major:'교육학과',done:[],log:[],ev:id};
      if(expected==='mentor'){
        ssMake('teacher',26);
        if(phase==='wkEvent')S.wk={job:'teacher',ev:id,level:0,t:0,jobs:['teacher'],done:[],years:{},perf:0,evFriend:0};
        else Object.assign(S.ya,{job:'teacher',evFriend:0,t:1});
      }
      renderGame();
      const play=document.querySelector('#play');
      const choices=()=>[...play.querySelectorAll('button')].map(b=>[b.dataset.a,b.dataset.v,b.disabled,b.textContent.replace(/[^가-힣A-Za-z0-9]/g,'')]);
      const before=JSON.stringify([S,choices()]);
      await new Promise(requestAnimationFrame);
      const art=play.querySelector('.g-school');
      if(!choices().length||before!==JSON.stringify([S,choices()]))throw Error('changed choices or state '+phase+' '+id);
      if(!expected)return art?.dataset.schoolArt||null;
      if(innerWidth<=960&&document.querySelector('.hud .grow')?.offsetHeight)throw Error('duplicate art '+id);
      if(!art||play.querySelectorAll('.g-frame').length!==1||art.offsetHeight<45||!art.getAttribute('aria-label')||
        document.querySelector('.gs-view').offsetHeight||!document.querySelector('.hud .ga-me').offsetWidth)
        throw Error('frame '+phase+' '+id+' '+art?.offsetHeight);
      const image=new Image();
      image.src=getComputedStyle(art).backgroundImage.slice(5,-2);
      if(!image.src.endsWith('/assets/g-school-'+expected+'.webp'))throw Error(image.src);
      await image.decode();
      if(image.naturalWidth<700||document.documentElement.scrollWidth>innerWidth+1)throw Error('width '+expected);
      return art.dataset.schoolArt;
    },row);
    assert.equal(result,row[3]||null,row.join('/'));
   }
   assert.deepEqual(errors,[]);await p.close();console.log('PASS',file,scenes.length);
  }
 }finally{await browser.close()}
})();
