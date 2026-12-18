'use strict';
(()=>{
  // 숨은 융합 직업은 두 도구를 한 쌍으로 표시한다.
  const pairs={sportsdoc:[0,12],sportsdata:[55,12],aqua:[56,31],forest:[11,8],
    foodstylist:[48,43],translator:[56,8],gameplanner:[17,13]};
  const actions=['childDream','childDreamPick','capJob','dreamSel','expPick','bookJob','yaDay','wkFirst','wkSwitch','tasteJob','yaFailPick'];
  const selector=actions.map(a=>'[data-a="'+a+'"][data-v]:not([data-v=""])').join(',');
  const image=new Image();
  function paint(el,id){
    if(!el || el.querySelector('.gi-art'))return;
    const keys=pairs[id] || [window.gToolIndex(id)];
    if(keys[0]==null)return;
    const art=document.createElement('span');
    art.className='gi-art';
    art.setAttribute('aria-hidden','true');
    for(const k of keys){
      const tile=document.createElement('i');
      tile.style.backgroundPosition=(k%8*100/7)+'% '+(Math.floor(k/8)*100/7)+'%';
      art.append(tile);
    }
    const slot=el.querySelector(':scope > .ic');
    if(slot || el.matches('.mic,.ic')) (slot||el).replaceChildren(art);
    else {
      const icon=JOBS.find(j=>j.id===id)?.icon;
      const node=[...el.childNodes].find(n=>n.nodeType===3 && icon && n.data.includes(icon));
      if(!node)return;
      const at=node.data.indexOf(icon);
      node.replaceWith(node.data.slice(0,at),art,node.data.slice(at+icon.length));
    }
    if(el.matches('button,.job'))el.classList.add('gi-card');
  }
  function draw(root){
    for(const el of root.querySelectorAll(selector))paint(el,el.dataset.v.replace(/^alt:/,''));
    paint(root.querySelector('.book-pop-card .mic'),UI.bookSel);
    paint(root.querySelector('.job-detail h3'),UI.dreamSel);
    if(S?.phase==='quiz')paint(root.querySelector('.event-card > .ic'),S.cur?.job);
  }
  image.onload=()=>{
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
