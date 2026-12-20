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
    const seen=new Set(),illustrated=new Set(),sheets=new Map(),cells=new Set();
    function checkScene(card){
      const id=card.dataset.forkId,buttons=[...card.querySelectorAll('.choice')].filter(b=>/^(choose|wkChoose|yaChoose|proYaChoose)$/.test(b.dataset.a));
      const art=[...card.querySelectorAll('.gca-scene')];
      const [,job,stage]=id.split('.');
      const album=card.dataset.gtStep==='fork';
      if(card.classList.contains('gt-album')!==album)throw Error('portrait scope '+id);
      if(album){
        const face=card.querySelector('.gt-banner .ga-face');
        const sport=job==='baseball'||job==='soccer';
        if(!face||!card.querySelector('.gt-banner .gw-world')||
          (stage!=='youth'&&!face.querySelector('[data-uniform="'+(sport?'athlete':job)+'"]')))throw Error('portrait '+id);
        const row=(sport?['youth','rookie','vet']:job==='gamer'?['rookie','vet']:['early','mid','vet']).indexOf(stage);
        const dronePlace=job==='drone'&&stage==='early'?S.wp?.drone?.k:null;
        for(const [i,el] of art.entries()){
          const style=getComputedStyle(el,'::after');
          const {sheet,cell}=el.dataset;
          sheets.set(sheet,style.backgroundImage.slice(5,-2));
          cells.add(sheet+'/'+cell);
          const y=sheet==='gamer'?[.6,99.4]:sheet==='work4'?[50]:[.4,50,99.6];
          const extra=i===2||stage==='mid'&&S.fork?.biz?.[job]?.from==='wp'&&FL_BIZ[job]?.mo&&FL_BIZ[job].m===i;
          if(!sheet||!cell||!style.backgroundImage.includes('g-choice-'+sheet+'.webp')||
             (extra?!sheet.startsWith('work'):sheet!==(dronePlace!=null?'drone-work':job)||+cell!==(dronePlace??row)*2+i)||
             parseFloat(style.backgroundPositionX)!==(+cell%2?99.4:.6)||parseFloat(style.backgroundPositionY)!==y[Math.floor(+cell/2)]||
             (i<2&&el.clientWidth<buttons[i].clientWidth-2)||el.clientHeight<90)throw Error('album art '+id+' '+i+' '+sheet+' '+cell);
        }
      }
      if(card.dataset.gtStep!=='fork'){
        if(art.length)throw Error('unexpected illustration '+id);
        return;
      }
      if(buttons.length<2||buttons.length!==art.length||new Set(art.map(a=>a.dataset.scene)).size!==art.length||
        art.some((el,i)=>el.closest('button')!==buttons[i]||el.getAttribute('aria-hidden')!=='true'||!el.querySelector('svg')||
        /undefined|NaN/.test(el.innerHTML)||el.clientWidth<65||buttons[i].scrollWidth>buttons[i].clientWidth+1)){
        throw Error('art '+id+' '+buttons.length+' buttons, '+art.length+' images '+buttons.map(b=>b.dataset.a));
      }
      const expected={
        'fork.soccer.rookie':'coach.train athlete.match',
        'fork.baseball.rookie':'diamond.train diamond.match',
        'fork.teacher.mid':'teacher.class teacher.group',
        'fork.teacher.vet':'coast.school teacher.mentor',
        'fork.gamedev.mid':'ceo.crew gamedev.indie',
        'fork.gamedev.vet':'teacher.lecture gamedev.party',
        'fork.gamer.rookie':'escoach.train gamer.match',
        'fork.gamer.vet':'escoach.coach commentator.cast'
      }[id];
      if(expected&&art.map(el=>el.dataset.scene).join(' ')!==expected)throw Error('wrong stage '+id);
      illustrated.add(id);
    }
    newGame({name:'하늘',gender:'여자',childDream:'chef',cards:[]});
    UI.screen='game';S.phase='wkEvent';S.turn=23;
    for(const job of Object.keys(F2)){
     for(const key of ['e','eb','eg','m','mb','v','vb']){
      if(!F2[job][key[0]])continue; // 교사·게임 개발자 F2는 중년·베테랑만(초년은 forks.js)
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
       checkScene(card);seen.add(id);
       if(!card||card.dataset.gtStep!==({b:'back',g:'gone'}[key[1]]||'fork')||
         card.querySelectorAll('.gt-banner>svg,.gt-banner>.gt-emblem,.gt-banner>.ga-face').length!==1||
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
      checkScene(card);seen.add(card.dataset.forkId);
    }
    // 프로게이머는 첫해가 진로 준비 중일 수도 있다. 두 시기의 선택과 양쪽 후속 장면을 확인한다.
    for(const ev of ['fg:r','fg:rb','fg:x','fg:xb','fg_r','fg_rb']){
      const ya=ev[2]==='_',back=ev.endsWith('b'),rookie=ev[3]==='r';
      const titles=new Set();
      for(const k of back?[0,1]:[0]){
        S.phase=ya?'yaEvent':'wkEvent';
        S.fork={gr:{k,age:21,t:0},gx:{k,age:28,t:2},gm:{p:'서연',q:'민재'}};
        S.ya=ya?{job:'gamer',ev,t:2,evFriend:0,done:[]}:null;
        S.wk=ya?null:{job:'gamer',t:3,ev,jobs:['gamer'],level:0,done:[],years:{},perf:0,evFriend:0};
        renderGame();
        const before=JSON.stringify(S);
        await Promise.resolve();
        const card=$app.querySelector('#play .gt-gamer');
        const id='fork.gamer.'+(rookie?'rookie':'vet');
        const btn=[...$app.querySelectorAll('#play .gt-option')];
        if(card?.dataset.forkId!==id||card.dataset.gtStep!==(back?'back':'fork')||
          card.querySelectorAll('.gt-stages i').length!==2||!card.querySelector('.gt-banner .gw-world')||
          !card.querySelector('.gt-stages i:nth-child('+(rookie?1:2)+').now')||
          btn.map(b=>b.dataset.v).join()!=='0,1'||btn.some(b=>b.dataset.a!==(ya?'yaChoose':'wkChoose'))||
          card.scrollWidth>card.clientWidth+1||JSON.stringify(S)!==before)throw Error([ev,k,card?.dataset.forkId,btn.length].join('/'));
        titles.add(card.querySelector('.gt-banner strong').textContent);
        checkScene(card);seen.add(id);
      }
      if(back&&titles.size!==2)throw Error('same title '+ev);
    }
    S.ya=null;S.fork={};S.phase='wkEvent';
    // 같은 초년 ID에서 일터에 따라 달라지는 제목과 '남는다' 보기까지 확인한다.
    for(const [job,k,title] of [['drone',0,'응급 배송'],['drone',1,'작물 지도'],['drone',2,'드론 쇼'],['vet',2,'동물병원'],['teacher',0,'우리 반']]){
      S.wp={[job]:{k,n:2,hist:[k],ev:[0,0]}};
      S.fork={j:{[job]:{jid:job,p:'서연',q:'지후'}}};
      S.wk={job,t:3,ev:job==='teacher'?'f2:m':'f2:e',jobs:[job],level:0,done:[],years:{},perf:0,evFriend:0};
      renderGame();
      await Promise.resolve();
      const card=$app.querySelector('#play .gt-'+job);
      checkScene(card);
      if(job==='drone'&&card.querySelector('.gca-scene').dataset.scene!==['city.med','forest.searchDrone','night.searchDrone'][k])throw Error('wrong drone workplace');
      const opts=[...card.querySelectorAll('.gt-option')];
      if(!card.querySelector('.gt-banner strong').textContent.includes(title)||
          opts.map(b=>b.dataset.v).join()!==(job==='vet'?'0,1,2':'0,1')||
          (job==='vet'&&(!opts[2].textContent.includes('남는다')||!getComputedStyle(opts[2],'::before').content.includes('C')))||
          card.scrollWidth>card.clientWidth+1)throw Error('workplace '+job+k);
    }
    // 예전 초년 기록에 wv가 없으면 현재 일터가 있어도 원래 구조·배송 보기를 쓴다.
    S.wp={drone:{k:2,n:2,hist:[2],ev:[0,0]}};
    S.fork={j:{drone:{jid:'drone',p:'서연',q:'지후',e:{k:1,t:1,age:27}}}};
    S.wk={job:'drone',t:3,ev:'f2:e',jobs:['drone'],level:0,done:[],years:{},perf:0,evFriend:0};
    renderGame();await Promise.resolve();
    const old=$app.querySelector('#play .gt-drone');
    if(!old.querySelector('.gt-banner strong').textContent.includes('배송 비행')||
       old.querySelector('.gca-scene').dataset.sheet!=='drone'||
       !old.querySelector('.gt-option[data-v="1"]').textContent.includes('배송'))throw Error('legacy drone');
    // 일터에 남는 세 번째 보기와 내 가게가 있는 경우를 확인한다.
    const variants=new Set();
    for(const [job,codes] of Object.entries(FL_MAP)){
     for(const [k,code] of [...codes].entries()){
      if(!/n/i.test(code))continue;
      S.wp={[job]:{k,n:2,hist:[k],ev:[0,0]}};
      S.fork={j:{[job]:{jid:job,p:'서연',q:'지후'}}};
      S.wk={job,t:3,ev:'f2:e',jobs:[job],level:0,done:[],years:{},perf:0,evFriend:0};
      renderGame();await Promise.resolve();
      const card=$app.querySelector('#play .gt-scene');
      checkScene(card);
      const extra=card.querySelector('.gt-option[data-v="2"] .gca-scene');
      if(!extra)throw Error('no stay '+job+k);
      variants.add(extra.dataset.sheet+'/'+extra.dataset.cell);
     }
    }
    for(const [job,biz] of Object.entries(FL_BIZ)){
     if(!biz.mo)continue;
     const k=biz.own[0];
     S.wp={[job]:{k,n:8,hist:[k],ev:[0,0]}};
     S.fork={biz:{[job]:{from:'wp'}},j:{[job]:{jid:job,p:'서연',q:'지후',e:{k:0,t:1,age:27}}}};
     S.wk={job,t:13,ev:'f2:m',jobs:[job],level:1,done:[],years:{},perf:0,evFriend:0};
     renderGame();await Promise.resolve();
     const card=$app.querySelector('#play .gt-scene');
     checkScene(card);
     const button=card.querySelector('.gt-option[data-v="'+biz.m+'"]');
     if(!button.textContent.includes(biz.mo[0]))throw Error('text '+job);
     const extra=button.querySelector('.gca-scene');
     variants.add(extra.dataset.sheet+'/'+extra.dataset.cell);
    }
    if(variants.size!==26)throw Error('workplace variants '+variants.size);
    S.wp={}; S.fork={biz:{drone:{from:'m',t:6,age:36,b1t:9,b1age:40}}};
    for(const [ev,b1,ok] of [['fl:b1'],['fl:b2',0,true],['fl:b2',0,false],['fl:b2',1,false]]){
      Object.assign(S.fork.biz.drone,{b1,ok});
      S.wk={job:'drone',t:12,ev,jobs:['drone'],level:1,done:[],years:{},perf:0,evFriend:0};
      renderGame();
      await Promise.resolve();
      const card=$app.querySelector('#play .gt-drone');
      if(!card||card.dataset.forkId||card.querySelectorAll('.gt-option').length!==2||
         card.dataset.gtStep!==(ev==='fl:b1'?'business':'back'))throw Error('business '+ev);
    }
    S.fork={};
    const missing=FORK_LIST.filter(x=>!seen.has(x.id));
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
    if(illustrated.size!==FORK_LIST.length)throw Error('missing art '+FORK_LIST.filter(v=>!illustrated.has(v.id)).map(v=>v.id));
    if(sheets.size!==57||cells.size!==336)throw Error('coverage '+sheets.size+'/'+cells.size);
    await Promise.all([...sheets].map(async ([name,src])=>{
      const image=new Image();
      image.src=src;
      await image.decode();
      const rows=name==='gamer'?2:name==='work4'?1:3;
      if(Math.abs(image.naturalWidth/2/(image.naturalHeight/rows)-2.25)>.03)throw Error('sheet ratio '+name);
    }));
    return n;
   });
   assert.equal(total,46*11+2*6);
   assert.deepEqual(errors,[]);await p.close();console.log('PASS',file);
  }
 }finally{await browser.close()}
})();
