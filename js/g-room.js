'use strict';
(()=>{
  const themes=[
    ['유년기','#ffe2ae','#ffc281','#75b9b3','#77ceed'],
    ['초등학생','#c4eadb','#94d2bf','#ff9971','#84d4ff'],
    ['중고등학생','#d6e6f9','#b0cce3','#4384a8','#fba88c'],
    ['청년기','#ffe4b5','#edbc94','#599e91','#79b4e2'],
    ['중년기','#c6dccb','#96bbae','#c87559','#f5b587'],
    ['노년기','#f6d0ac','#e7b493','#8374a1','#474d88']
  ];
  const ink='#503548', wood='#bb7048', light='#ffce88', paper='#fff8db';
  const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  function box(x,y,w,h,c){
    return rect(x,y,w,h,ink)+rect(x+2,y+2,w-4,h-4,c);
  }
  function decorations(stage,items,leaves){
    const free=(x,y)=>!items.some(a=>a.x===x&&a.y===y);
    const books=(x,y)=>repeat(4,i=>box(x+i*6,y-14-i%3*4,7,15+i%3*4,[light,'#7aa1b9','#fc8071','#92c284'][i]));
    return (free(183,40)?books(170,59):'')+
      (free(271,40)?leaves(260,31)+box(262,48,16,12,wood):'')+
      (free(227,40)?box(212,36,30,24,wood)+rect(215,39,24,18,'#94d4df')+
        rect(230,41,6,6,light)+repeat(5,i=>rect(220-i,45+i*2,4+i*2,3,'#558a75')):'')+
      (free(270,99)?rect(268,96,4,23,ink)+rect(261,116,18,3,ink)+
        repeat(5,i=>rect(263-i,88+i*2,14+i*2,2,'#f6955e')):'')+
      (free(218,99)&&stage>=1?box(201,92,34,23,ink)+rect(204,95,28,16,'#a6e6e1')+
        rect(214,115,7,4,ink)+rect(208,99,14,3,paper)+rect(208,104,20,3,'#429a9c'):'')+
      (free(173,99)?books(160,118):'');
  }
  function room(stage,items){
    const [,wall,stripe,accent,sky]=themes[stage],night=stage===5;
    const shelf=(x,y,w)=>box(x,y,w,9,wood)+rect(x+2,y+2,w-4,2,light);
    function leaves(x,y){
      return repeat(5,i=>rect(x+[0,6,12,4,10][i],y+[6,0,4,10,8][i],8,9,['#468362','#83b854','#59984c','#427451','#75aa4b'][i]));
    }
    return `<svg viewBox="0 0 300 208" aria-hidden="true" shape-rendering="crispEdges">`+
      rect(0,0,300,208,wall)+repeat(20,i=>rect(i*16,0,2,136,stripe))+
      repeat(3,i=>repeat(19,j=>rect(j*16+8,16+i*37,3,3,stripe)))+
      rect(0,120,300,24,stripe)+shelf(-3,139,306)+
      repeat(5,i=>rect(0,148+i*13,300,13,'#b76e51')+repeat(6,j=>rect(j*65-33*(i%2),148+i*13,63,11,(j+i)%3?'#e7a471':'#eeb27b')))+
      // 창 밖의 하늘과 마을
      box(14,10,90,72,paper)+rect(19,15,80,62,sky)+
      rect(70,20,14,14,'#fff6be')+(night?rect(67,18,13,12,sky):'')+
      (night?repeat(12,i=>rect(23+i*6,19+(i*17)%23,2,2,paper)):rect(26,31,28,5,paper)+rect(31,26,15,6,paper))+
      repeat(7,i=>rect(19+i*11,47+i%3*4,11,22,night?'#313761':'#72b6ae'))+
      rect(19,62,80,15,night?'#293853':'#76ad62')+
      rect(36,55,25,19,light)+repeat(5,i=>rect(45-i*3,44+i*2,7+i*6,3,'#b75544'))+
      rect(41,59,5,7,paper)+rect(51,59,5,7,paper)+leaves(70,55)+
      rect(56,13,5,65,paper)+rect(17,41,83,4,paper)+
      repeat(2,i=>repeat(4,k=>rect(10+i*80+k*4,11,5,62-k%2*6,k%2?accent:stripe)))+shelf(7,7,104)+shelf(11,77,97)+
      // 추억 선반
      box(132,67,9,17,wood)+box(268,67,9,17,wood)+shelf(117,60,176)+
      // 둥근 러그
      `<ellipse cx="139" cy="178" rx="79" ry="22" fill="${ink}"/><ellipse cx="139" cy="176" rx="77" ry="21" fill="${accent}"/><ellipse cx="139" cy="176" rx="67" ry="16" fill="none" stroke="${paper}" stroke-width="2"/>`+
      repeat(5,i=>rect(114+i*12,175,5,4,paper))+
      // 침대
      box(5,91,13,72,wood)+box(12,122,100,33,paper)+box(15,114,43,16,paper)+
      box(53,120,61,31,accent)+repeat(4,i=>rect(61+i*13,126,5,5,paper))+
      shelf(5,147,112)+box(103,112,13,51,wood)+
      // 책상과 나이에 따라 달라지는 책·가구
      box(157,126,10,37,wood)+box(245,126,42,37,wood)+
      repeat(2,i=>box(247,128+i*15,38,15,light)+rect(263,133+i*15,8,3,ink))+
      shelf(150,119,144)+box(184,154,10,18,wood)+box(215,154,10,18,wood)+
      box(180,134,48,25,accent)+shelf(177,153,54)+
      (stage===0?repeat(3,i=>box(123+i*8,150-i*8,10,10,[light,accent,'#fb9175'][i])):
        repeat(stage+1,i=>box(120+i*4,118-i*4,8,20+i*4,[accent,light,'#f18269'][i%3])))+
      (stage>=3?rect(205,78,26,5,wood)+rect(211,69,13,10,paper):'')+
      (stage>=4?leaves(260,165)+box(263,181,15,13,wood):'')+
      decorations(stage,items,leaves)+
      (night?box(20,169,26,12,accent)+rect(23,181,4,7,ink)+rect(39,181,4,7,ink):'')+'</svg>';
  }
  function memories(){
    const s=S, log=s.log||[], items=[];
    const age=s.phase==='end'?(s.rt?.lastAge||19):s.phase==='birth'?0:s.phase==='child'?parseInt(CHILDHOOD[s.childStep]?.age)||0:rareAge();
    const stage=[8,14,20,40,60].filter(n=>age>=n).length;
    const add=(x,y,k,name,lines)=>{if(lines.length)items.push({x,y,k,name,lines})};
    const lines=re=>log.filter(e=>re.test(e.t)).map(e=>e.age+'살 · '+e.t);
    const tool=id=>window.gToolIndex?.(id)??59;
    add(30,102,8,'우리 가족',[log[0]?.t||'처음 만난 가족',...lines(/가족이 됨|가족이 늘었어요/)]);
    const dream=job(s.childDream);
    if(dream||s.dream)add(139,40,tool(dream?.id||s.dream),'꿈 상자',[
      ...(dream?['어릴 적 꿈 · '+dream.name]:[]),...lines(/🎯 꿈:|다시 도전하기로/),
      ...(!dream&&s.dream?['내가 고른 꿈 · '+job(s.dream)?.name]:[])]);
    const acts=Object.entries(s.counts||{}).filter(([id,n])=>n>0&&actOf(id)).sort((a,b)=>b[1]-a[1]).slice(0,3);
    const toys={sport:12,run:63,make:53,garden:10,science:31,read:7,coding:54,draw:37,music:40,cook:48,video:36,volunteer:9,help:9,speech:20,council:13,diary:38,budget:55,tidy:58,study:6};
    if(acts.length)add(75,101,toys[acts[0][0]]??6,'즐겨 한 활동',acts.map(([id,n])=>actOf(id).name+' · '+n+'번'));
    else add(75,101,17,'놀이 상자',['학교에 가서 활동을 고르면 가장 자주 한 활동의 소품이 이 자리에 놓여요.']);
    add(183,40,7,'졸업 앨범',Object.values(s.grad?.pick||{}).map(p=>p.age+'살 · '+p.school+' · '+p.t));
    const work=Object.values(s.works||{}).flatMap(w=>w.list||[]).sort((a,b)=>a.age-b.age);
    add(227,40,16,'나의 대표작',work.map(w=>w.age+'살 · 「'+w.n+'」'));
    add(271,40,58,'행운의 별',(s.rare?.got||[]).map(k=>RARE_NAME[k]).filter(Boolean));
    const jobs=[...new Set([...(s.wk?.jobs||[]),s.wk?.job||s.ya?.job].filter(id=>wjob(id)))];
    if(jobs.length)add(173,99,tool(s.wk?.job||jobs.at(-1)),'일터의 추억',jobs.map(id=>wjob(id).name).concat(lines(/은퇴$|두 번째 직업:/)));
    add(218,99,60,'첫 월급 기념품',lines(/^💌 첫 월급/));
    const earned=[...new Set([...(s.titles||[]),...(s.titleGot||[])])];
    const badges=earned.map(id=>TITLES.find(t=>t.id===id)?.name).filter(Boolean);
    const trophies=Object.entries(s.gMini?.jobs||{}).filter(([,d])=>d.stars>0).map(([id,d])=>{
      const title=earned.includes('gMini_'+id)&&TITLES.find(t=>t.id==='gMini_'+id)?.name;
      return (wjob(id)?.name||'직업 체험')+' · 별 '+d.stars+'개'+(title?' · '+title:'');
    });
    add(130,157,16,'도전 트로피',trophies);
    if(s.wk?.job&&wjob(s.wk.job)){
      const id=s.wk.job;
      const at=wpPlace(id,s.wp?.[id]?.k);
      const rank=WK_LEVELS[id]?.[s.wk.level||0];
      add(204,146,tool(id),s.rt?'은퇴 기념 옷':'일할 때 입은 옷',[
        [wjob(id).name,rank!==wjob(id).name&&rank].filter(Boolean).join(' · '),
        ...(at?[s.wp[id].fk?.name||at.name]:[])
      ]);
    }
    add(270,99,63,'나의 칭호',badges);
    if(s.pet)add(67,167,4,'반려동물',['함께한 친구 · '+s.pet]);
    return {age,stage,items};
  }
  function display(host){
    const {age,stage,items}=memories();
    const [label,,,accent]=themes[stage];
    host.classList.add('grm');
    host.style.setProperty('--room-color',accent);
    host.innerHTML=`<div class="grm-top"><div><small>${age}살 · ${label}</small><h2>${esc(S.name)}의 방</h2></div>
      ${host.tagName==='DIALOG'?'<button data-a="gRoomClose" type="button">닫기</button>':''}</div>
      <div class="grm-picture">${room(stage,items)}</div>
      <div class="grm-entry" aria-live="polite"><b>소품을 눌러 추억을 꺼내 보세요.</b><p>내가 고른 꿈과 경험에 따라 방이 달라져요.</p></div>`;
    const picture=host.querySelector('.grm-picture'),entry=host.querySelector('.grm-entry');
    for(const [i,item] of items.entries()){
      const {x,y,k,name,lines}=item;
      const b=document.createElement('button');
      b.type='button';b.dataset.a='gRoomLook';b.dataset.v=i;
      b.setAttribute('aria-label',name);b.title=name;b.setAttribute('aria-pressed','false');
      b.style.left=x/3+'%';b.style.top=y/208*100+'%';
      b.innerHTML=`<span style="background-position:${k%8*100/7}% ${Math.floor(k/8)*100/7}%"></span>`;
      if(name==='도전 트로피'){
        b.innerHTML='<span class="grm-cup"><svg viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges"><path fill="#854722" d="M7 4H25V7H30V14H28V17H23L18 21V25H23V29H9V25H14V21L9 17H4V14H2V7H7Z"/><path fill="#fcb639" d="M8 6H24V14L18 19H14L8 14ZM15 19H17V26H15ZM10 26H22V28H10Z"/><path stroke="#ffce56" fill="none" stroke-width="2" d="M8 9H4V13L8 16M24 9H28V13L24 16"/><path fill="#fff7ca" d="M15 7H17V10H20V12H17V15H15V12H12V10H15Z"/></svg></span>';
      }else if(name==='일할 때 입은 옷'||name==='은퇴 기념 옷'){
        const shirt=document.createElement('span');
        shirt.className='grm-shirt';
        shirt.innerHTML=window.gLifeUniform();
        b.replaceChildren(shirt);
      }
      b.onclick=()=>{
        for(const other of picture.querySelectorAll('button'))other.setAttribute('aria-pressed',String(other===b));
        const title=document.createElement('b');title.textContent=name;
        entry.replaceChildren(title);
        for(const t of lines){const p=document.createElement('p');p.textContent=t;entry.append(p)}
        entry.scrollTop=0;
      };
      picture.append(b);
    }
    const close=host.querySelector('[data-a=gRoomClose]');
    if(close)close.onclick=()=>host.close();
  }
  const oldHud=hud;
  hud=function(){
    return oldHud.apply(this,arguments).replace('</header>','<button class="btn small hud-btn grm-open" type="button" data-a="gRoom">내 방</button></header>');
  };
  const end=renderEnd;
  renderEnd=function(){
    const result=end.apply(this,arguments);
    const title=$app.querySelector('.screen h1');
    if(title){
      const host=document.createElement('section');
      (title.closest('.center')||title).after(host);
      display(host);
    }
    return result;
  };
  window.addEventListener('click',e=>{
    const local=e.target.closest('.grm [data-a=gRoomLook],.grm [data-a=gRoomClose]');
    if(local){e.stopImmediatePropagation();local.onclick();return}
    const el=e.target.closest('[data-a=gRoom]');
    if(!el||!S||!$app.contains(el)||document.querySelector('.moment,dialog[open]'))return;
    e.stopImmediatePropagation();
    const dialog=document.createElement('dialog');
    dialog.setAttribute('aria-label','내 방');
    display(dialog);
    dialog.onclose=()=>dialog.remove();
    document.body.append(dialog);dialog.showModal();
  },true);
})();
