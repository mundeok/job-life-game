'use strict';
(()=>{
  // 숨은 융합 직업은 두 도구를 한 쌍으로 표시한다.
  const pairs={sportsdoc:[0,12],sportsdata:[55,12],aqua:[56,31],forest:[11,8],
    foodstylist:[48,43],translator:[56,8],gameplanner:[17,13]};
  const actions=['childDream','childDreamPick','capJob','dreamSel','expPick','bookJob','yaDay','wkFirst','wkSwitch','tasteJob','yaFailPick'];
  const selector=actions.map(a=>'[data-a="'+a+'"][data-v]:not([data-v=""])').join(',');
  // ID로 찾는다. 꿈 카드의 유형별 정렬, 도감 순서와 그림 순서는 다르다.
  const portraits=[
    'athlete police firefighter smartfarm doctor biologist ai gamer creator webtoon',
    'chef teacher nurse socialworker ceo lawyer travel politician civil librarian',
    'drone idol vet attendant gamedev baker profiler voice pettrainer makeup',
    'astronaut pilot designer actor musician architect robot announcer reporter pharmacist',
    'counselor zookeeper soldier hairdresser animator weather climate magician novelist store'
  ].join(' ').split(' ');
  const aliases={athlete:'축구선수 야구선수',teacher:'선생님',gamer:'이스포츠 e스포츠',
    creator:'유튜버 유튜브',ai:'인공지능개발자',baker:'빵집 파티시에',pilot:'파일럿',
    smartfarm:'농부',hairdresser:'미용사',pettrainer:'반려견훈련사 동물조련사 강아지훈련사',
    pharmacist:'약국',store:'가게 점장',novelist:'소설가 동화작가',ceo:'사업가 사장님'};
  const fold=s=>s.toLowerCase().replace(/[\s·()]/g,'');
  const terms=new Map(JOBS.map(j=>[j.id,[fold(j.name),...(aliases[j.id]||'').split(' ').map(fold)]]));
  const image=new Image();
  // 일반 직업의 신입 장면은 직업 선택 카드와 같은 그림을 쓴다.
  const extra=['baseball','office','coach','commentator','gymceo','peteacher','front','caster','escoach'];
  function cover(slot,page,x,y){
    slot.classList.add('gi-cover');
    slot.dataset.page=page;
    slot.style.setProperty('--gi-pos',x+'% '+y+'%');
  }
  window.gCareerPicture=(id,band)=>{
    const n=portraits.indexOf(id),k=extra.indexOf(id);
    if((n<0&&k<0)||![0,1,2].includes(band))return null;
    const picture=document.createElement('span');
    picture.className='gw-picture';
    if(n>=0)cover(picture,band*5+Math.floor(n/10),n%5*25,n%10<5?0:100);
    else cover(picture,15+band,k%3*50,Math.floor(k/3)*50);
    return picture;
  };
  function portrait(el,slot,id){
    if(!slot||!el.matches('.choice-grid>.choice,.job-list>.job')||el.classList.contains('unknown'))return;
    const n=portraits.indexOf(id);
    if(n<0)return;
    el.parentElement.classList.add('gi-grid');
    el.classList.add('gi-picture','gi-card');
    for(const tag of el.querySelectorAll(':scope > .tag'))slot.append(tag);
    cover(slot,Math.floor(n/10),n%5*25,n%10<5?0:100);
    if(['childDream','capJob','dreamSel'].includes(el.dataset.a))
      el.setAttribute('aria-pressed',el.classList.contains('on'));
  }
  function paint(el,id){
    if(!el || el.querySelector('.gi-art'))return;
    const slot=el.querySelector(':scope > .ic');
    portrait(el,slot,id);
    if(!image.naturalWidth)return;
    const keys=pairs[id] || [window.gToolIndex?.(id)];
    if(keys[0]==null)return;
    const art=document.createElement('span');
    art.className='gi-art';
    art.setAttribute('aria-hidden','true');
    for(const k of keys){
      const tile=document.createElement('i');
      tile.style.backgroundPosition=(k%8*100/7)+'% '+(Math.floor(k/8)*100/7)+'%';
      art.append(tile);
    }
    if(slot)slot.replaceChildren(art,...slot.querySelectorAll('.tag'));
    else if(el.matches('.mic,.ic'))el.replaceChildren(art);
    else {
      const icon=JOBS.find(j=>j.id===id)?.icon;
      const node=[...el.childNodes].find(n=>n.nodeType===3 && icon && n.data.includes(icon));
      if(!node)return;
      const at=node.data.indexOf(icon);
      node.replaceWith(node.data.slice(0,at),art,node.data.slice(at+icon.length));
    }
    if(el.matches('button,.job'))el.classList.add('gi-card');
  }
  // 한 화면 안에서 고른 카드가 다시 그려지는 동안만 검색어를 잇는다.
  let pending;
  $app.addEventListener('click',e=>{
    const btn=e.target.closest('button[data-a]');
    const field=btn?.closest('.card')?.querySelector('.gi-find input');
    if(!field||field.dataset.for!==btn.dataset.a)return;
    pending={action:btn.dataset.a,query:btn.matches('.gi-picture')?field.value:''};
    requestAnimationFrame(()=>{pending=null});
  },true);
  function finder(group){
    if(group.dataset.giSearch)return;
    const buttons=[...group.querySelectorAll('.gi-picture')];
    const action=buttons[0]?.dataset.a;
    if(!['childDream','capJob','dreamSel'].includes(action)||buttons.length<12)return;
    group.dataset.giSearch=action;
    const bar=document.createElement('div');
    bar.className='gi-find';
    bar.innerHTML='<label><input type="search" placeholder="직업 찾기" aria-label="직업 이름으로 찾기" autocomplete="off" maxlength="24"><span role="status"></span></label>';
    const input=bar.querySelector('input'),count=bar.querySelector('span');
    const empty=document.createElement('p');
    empty.className='gi-empty';
    empty.textContent='찾는 직업이 없어요. 이름을 더 짧게 써 볼까요?';
    const fallback=group.querySelector('[data-a="childDream"][data-v="none"]');
    if(fallback){
      bar.append(fallback);
      fallback.setAttribute('aria-pressed',fallback.classList.contains('on'));
    }
    group.before(bar,empty);
    input.dataset.for=action;
    const selecting=pending?.action===action;
    if(selecting){input.value=pending.query;pending=null;}
    const sections=group.querySelectorAll('.job-type');
    function filter(){
      const q=fold(input.value);
      let total=0;
      for(const b of buttons){
        b.hidden=!!q&&!terms.get(b.dataset.v)?.some(t=>t.includes(q));
        if(!b.hidden)total++;
      }
      for(const section of sections)section.hidden=!section.querySelector('.gi-picture:not([hidden])');
      const result=total+'개';
      if(count.textContent!==result)count.textContent=result;
      empty.hidden=total>0;
    }
    input.addEventListener('input',filter);
    filter();
    const selected=buttons.find(b=>b.classList.contains('on'))||(fallback?.classList.contains('on')&&fallback);
    if(!selected)return;
    const card=group.parentElement;
    if(action==='childDream'){
      const row=card.querySelector('[data-a="setupNext"]')?.parentElement;
      if(row){
        const name=document.createElement('strong');
        name.textContent=job(selected.dataset.v)?.name||'아직 몰라요';
        row.classList.add('gi-next');
        row.prepend(name);
      }
    }else if(action==='capJob'){
      const label=card.querySelector('label[for="capText"]');
      if(label)label.dataset.job=job(selected.dataset.v).name;
    }else if(selecting){
      const detail=card.querySelector('.job-detail');
      if(detail){
        detail.tabIndex=-1;
        detail.focus({preventScroll:true});
        detail.scrollIntoView({block:'nearest'});
      }
    }
  }
  function draw(root){
    for(const el of root.querySelectorAll(selector))paint(el,el.dataset.v.replace(/^alt:/,''));
    for(const group of root.querySelectorAll('.choice-grid.gi-grid,.job-types'))finder(group);
    paint(root.querySelector('.book-pop-card .mic'),UI.bookSel);
    paint(root.querySelector('.job-detail h3'),UI.dreamSel);
    if(S?.phase==='quiz')paint(root.querySelector('.event-card > .ic'),S.cur?.job);
  }
  image.onload=image.onerror=()=>{
    draw($app);
    new MutationObserver(records=>{
      const roots=new Set();
      for(const r of records)for(const n of r.addedNodes){
        if(n.nodeType===1 && !n.matches('.gi-art') && n.isConnected)roots.add(n.parentElement);
      }
      roots.forEach(draw);
    }).observe($app,{childList:true,subtree:true});
  };
  image.src='assets/g-tools.webp';
})();
