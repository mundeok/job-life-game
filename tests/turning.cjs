const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser = await chromium.launch();
 try{
  for(const [file,width] of [['index.html',1180],['artifact-page.html',360]]){
   const p=await browser.newPage({viewport:{width,height:820}});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto('file://'+require('path').resolve(__dirname,'..',file));
   for(const ev of ['fk:t','fk:tb','fk:g','fk:gb']){
    const actual=await p.evaluate(async ev=>{
     UI.screen='game';
     S={wallet:{cash:0},friends:[],phase:'wkEvent',wk:{ev,job:ev[3]==='t'?'teacher':'gamedev'},fork:{t:{kid:'하준',k:0,age:26},g:{k:1}}};
     const d=fkDef(ev.slice(3));
     const raw='<div id="play"><div class="event-card"><div class="back-tag">'+d.tag+'</div><h2>'+d.title+'</h2><div class="answer-list">'+d.choices.map((c,i)=>'<button class="choice" data-a="wkChoose" data-v="'+i+'">'+c.t+fkGLHtml(c.e.gl)+'</button>').join('')+'</div></div></div>';
     const before=JSON.stringify(S);
     $app.innerHTML=raw;
     await new Promise(requestAnimationFrame);
     const choices=[...document.querySelectorAll('.gt-option')];
     const toast=document.querySelector('#toast');
     toast.textContent='이전 선택 결과를 알려 드려요';toast.classList.add('show');
     return [document.querySelectorAll('.gt-banner').length,choices.map(b=>b.dataset.v).join(),JSON.stringify(S)===before,document.documentElement.scrollWidth<=innerWidth,innerWidth>600||toast.getBoundingClientRect().bottom<choices[0].getBoundingClientRect().top];
    },ev);
    assert.deepEqual(actual,[1,'0,1',true,true,true]);
   }
   const sports=await p.evaluate(async()=>{
    const results=[];
    for(const [phase,id] of [['event','dpFork'],['event','dpForkB'],['yaEvent','fk_b'],['wkEvent','fk:vb'],['proYa','proRookie'],['wkEvent','pro:back'],['wkEvent','regular']]){
     S.phase=phase;S.wk.ev=id;S.cur={id};S.ya={ev:id,proEv:id};S.pro={pend:{id:'proVet'}};
     $app.innerHTML='<div id="play"><div class="event-card"></div></div>';
     await new Promise(requestAnimationFrame);
     results.push(document.querySelector('.event-card').className.split(' ').pop());
    }
    return results;
   });
   assert.deepEqual(sports,['gt-field','gt-ball','gt-ball','gt-ball','gt-field','gt-field','event-card']);
   const total=await p.evaluate(async()=>{
    let n=0;
    const seen=new Set();
    newGame({name:'하늘',gender:'여자',childDream:'chef',cards:[]});
    UI.screen='game';S.phase='wkEvent';S.turn=23;
    for(const job of Object.keys(F2)){
     for(const key of ['e','eb','eg','m','mb','v','vb']){
      if(!F2[job][key[0]])continue; // 교사·게임 개발자 F2는 중년·베테랑만(초년은 forks.js)
      if(['teacher','gamedev'].includes(job))continue; // 2026-12-19 새로 더한 교사·게임 개발자 중년·베테랑 갈림길은 GPT 연출(g-turning.js) 뒤에 검사
      for(const k of key.length===1?[0]:[0,1]){
       const role={k,age:27,t:1};
       S.fork={j:{[job]:{jid:job,p:'하준',e:role,m:role,v:role}}};
       S.wk={job,t:3,ev:'f2:'+key,jobs:[job],level:0,done:[],years:{},perf:0,evFriend:0};
       renderGame();
       const before=JSON.stringify(S);
       await Promise.resolve();
       const card=$app.querySelector('#play .gt-'+job);
       const buttons=[...$app.querySelectorAll('#play .gt-option')];
       const stage={e:'early',m:'mid',v:'vet'}[key[0]];
       const id='fork.'+job+'.'+stage;
       if(card?.dataset.forkId!==id||!card.querySelector('.gt-stages .now'))throw Error(id);
       seen.add(id);
       if(!card||card.dataset.gtStep!==({b:'back',g:'gone'}[key[1]]||'fork')||
         card.querySelectorAll('.gt-banner svg,.gt-banner .gt-emblem').length!==1||
         !card.querySelector('.gt-banner strong')?.textContent.trim()||
         (card.querySelector('.gt-emblem') && (!card.querySelector('.gw-world') || !card.querySelector('.gt-emblem').style.backgroundPosition))||
         buttons.map(b=>b.dataset.v).join()!=='0,1'||buttons.some(b=>b.dataset.a!=='wkChoose')||
         card.scrollWidth>card.clientWidth+1||JSON.stringify(S)!==before)
         throw Error([job,key,k,card?.dataset.gtStep,buttons.length,card?.scrollWidth,card?.clientWidth,JSON.stringify(S)===before].join('/'));
       n++;
      }
     }
    }
    // 46개 직업과 별도 흐름인 교사, 게임 개발자, 축구, 야구도 실제 렌더러로 확인한다.
    for(const [job,event] of [['teacher','fk:t'],['gamedev','fk:g'],['athlete','dpFork'],['athlete','dpForkB'],
        ['athlete','pro:proRookie'],['athlete','pro:proVet'],['athlete','fk:b'],['athlete','fk:v']]){
      const youth=event.startsWith('dp');
      S.phase=youth?'event':'wkEvent';
      S.cur={kind:'event',id:event};
      S.wk=youth?null:{job,t:3,ev:event,jobs:[job],level:0,done:[],years:{},perf:0,evFriend:0};
      renderGame();
      await Promise.resolve();
      const card=$app.querySelector('#play .gt-scene');
      if(!card?.dataset.forkId||card.dataset.gtStep!=='fork'||!card.querySelector('.gt-banner'))throw Error('missing '+event);
      seen.add(card.dataset.forkId);
    }
    const GPT_WAIT=['fork.gamer.rookie','fork.gamer.vet','fork.teacher.mid','fork.teacher.vet','fork.gamedev.mid','fork.gamedev.vet']; // 2026-12-19 새 갈림길: GPT 연출 뒤 이 줄을 지운다
    const missing=FORK_LIST.filter(x=>!seen.has(x.id)&&!GPT_WAIT.includes(x.id));
    if(missing.length)throw Error(missing.map(x=>x.id).join(','));
    for(const k of Object.keys(CR)){
      for(const pick of [null,'yes','no']){
        S.cross={k,pick,age:42,friend:'하준',ok:true,t:'그때의 선택'};
        S.wk={job:'teacher',t:14,ev:'cr',jobs:['teacher'],level:1,done:[],years:{},perf:0,evFriend:0};
        renderGame();
        await Promise.resolve();
        const card=$app.querySelector('#play .gt-scene');
        if(card?.dataset.gtStep!==(pick?'back':'cross')||card.dataset.forkId||!card.querySelector('.gw-world'))throw Error('cr '+k);
      }
    }
    S.wk={job:'gamer',t:4,ev:'second',rtAt:30,jobs:['gamer'],level:1,done:[],years:{gamer:7},perf:0,evFriend:0};
    renderGame();
    await Promise.resolve();
    if($app.querySelectorAll('#play .gt-farewell .rd-banner .gw-world').length!==1||
      !$app.querySelector('[data-a=wkChoose]'))throw Error('gamer');
    return n;
   });
   assert.equal(total,46*11);
   assert.deepEqual(errors,[]);await p.close();console.log('PASS',file);
  }
 }finally{await browser.close()}
})();
