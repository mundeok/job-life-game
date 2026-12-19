// 일터 → 내가 붙인 이름 → 은퇴 앨범. 저장된 값과 렌더링된 화면만 읽는다.
'use strict';
(()=>{
  function node(tag,cls,label){
    const el=document.createElement(tag);
    el.className=cls;
    if(label!=null)el.textContent=label;
    return el;
  }
  function postcard(job,caption,heading){
    const box=node('div','gk-photo');
    window.gPaintWorkplace(box,job);
    const copy=node('div','gk-copy');
    copy.append(node('small','',caption),heading);
    const badge=node('span','gk-tool'),i=window.gToolIndex(job);
    badge.setAttribute('aria-hidden','true');
    badge.style.backgroundPosition=(i%8*100/7)+'% '+(Math.floor(i/8)*100/7)+'%';
    box.append(copy,badge);
    return box;
  }
  function workplace(card,job,buttons){
    const moving=buttons[0].dataset.a==='wpMove',title=card.querySelector('h2');
    if(!title)return;
    card.classList.add('gk-place');
    const caption=wjob(job).name+' · '+(moving?'이직 제안':'일터 고르기');
    if(!moving)title.textContent=wpWord(job);
    const note=card.querySelector('p.muted')?.firstChild;
    if(note?.nodeType===3)note.data=note.data.replace('일터마다 월급·시간·사람·배울 것이 달라요. 고른 뒤에 무엇이 자랐는지 알려 줄게요.','월급과 일하는 시간, 함께할 사람을 비교해 봐요.');
    card.prepend(postcard(job,caption,title));
    // 비용·월급·시간·관계 등 기존 단서는 줄이거나 새로 계산하지 않는다.
    for(const btn of buttons){
      const place=WP[job]?.[btn.dataset.v],head=btn.querySelector('b');
      if(!head)continue;
      const icon=place?.icon||'🏠';
      const mark=node('span','gk-mark',icon);
      mark.setAttribute('aria-hidden','true');
      head.textContent=head.textContent.replace(icon,'').trim();
      head.prepend(mark);
      const hint=btn.querySelector('small+small');
      if(hint){
        hint.classList.add('gk-clues');
        hint.replaceChildren(...hint.textContent.split(' · ').map(t=>node('span','',t)));
      }
    }
    // 1차 선택을 가리지 않도록 선택형 미니게임은 장소 목록 다음에 둔다.
    const invite=card.querySelector(':scope > .gp-invite');
    if(invite)card.append(invite);
  }
  function naming(card,job,input){
    const list=card.querySelector('.answer-list'),title=card.querySelector('h2');
    const confirm=list?.querySelector('button[data-a="wkChoose"]:last-of-type');
    if(!confirm||!title||!input.parentElement||!WO[job])return;
    card.classList.add('gk-naming');
    const previous=S.works?.[job]?.list||[],tag=card.querySelector('.back-tag');
    const label=previous.length?'새 이름 짓기':WO[job].what;
    const preview=node('strong','gk-name');
    const cover=postcard(job,wjob(job).name+' · '+label,preview);
    card.prepend(cover);
    if(!previous.length && tag)tag.hidden=true;
    title.textContent=title.textContent.replace(' 아래 칸에 직접 써도 되고, 추천 이름을 골라도 돼요.','');
    const box=input.parentElement;
    box.classList.add('gk-write');
    const prompt=node('label','', '직접 짓기');
    prompt.htmlFor=input.id;
    const counter=node('span','gk-count');
    counter.setAttribute('aria-hidden','true');
    prompt.append(counter);
    box.prepend(prompt);
    confirm.classList.add('gk-confirm');
    for(const button of list.querySelectorAll('button[data-a="wkChoose"]')){
      const text=button.firstChild;
      if(button!==confirm && text?.nodeType===3)text.data=text.data.replace(/^「(.+)」\s*으?로 정한다$/, '$1');
    }
    // 추천 보기를 먼저 보여 주고 직접 입력한 이름의 결정 버튼은 입력칸 바로 아래에 둔다.
    list.before(node('p','gk-suggest','추천 이름을 눌러 정하기'));
    confirm.before(box);
    function update(){
      const value=input.value.trim().replace(/[<>"'`]/g,'').slice(0,input.maxLength);
      preview.textContent=value||'어떤 이름이 좋을까?';
      counter.textContent=input.value.length+' / '+input.maxLength;
      cover.classList.toggle('gk-signed',!!value);
    }
    input.addEventListener('input',update);
    update();
  }
  const legacy=legacyAlbum;
  legacyAlbum=function(){
    const html=legacy.apply(this,arguments);
    if(html||!Object.values(S?.gMini?.jobs||{}).some(j=>j.memory))return html;
    return '<div class="card legacy-album"><h3>🖼️ 첫 만점 앨범</h3><div></div></div>';
  };
  function album(el){
    el.classList.add('gk-album');
    const jobs=S?.wk?.jobs||[];
    // 직업을 일찍 바꿔 이름 짓기 전에 은퇴했다면 실제 경력만 싣는다.
    const grid=el.querySelector('h3 ~ div');
    for(const id of new Set(jobs)){
      const years=S.wk.years?.[id];
      if(!grid||!WO[id]||S.works?.[id]||!(years>0))continue;
      const row=node('div','');
      row.append(node('div',''),node('small','muted',wjob(id).name+'의 기록'),node('div','','일한 기간 '+years+'년'));
      grid.append(row);
    }
    // 이름을 짓지 않았거나 두 번째 진로여도 첫 만점 기억은 남긴다.
    for(const [id,record] of Object.entries(S?.gMini?.jobs||{})){
      if(!record.memory||!wjob(id))continue;
      const label=[...el.querySelectorAll('small.muted')].find(x=>x.textContent===wjob(id).name+'의 기록');
      const text=(label?'':wjob(id).name+' · ')+'첫 만점 · '+record.memory;
      (label?.parentElement||el).append(node('div','gc-memory','⭐ '+text));
    }
    for(const label of el.querySelectorAll('small.muted')){
      const job=jobs.find(id=>WO[id] && label.textContent===wjob(id).name+'의 기록');
      if(!job)continue;
      const row=label.parentElement,body=label.nextElementSibling;
      if(!body)continue;
      const photo=node('div','gk-print');
      photo.innerHTML=window.gGalleryArt(job);
      if(!photo.firstChild)continue;
      row.classList.add('gk-record');
      row.firstElementChild.replaceWith(photo);
      const line=body.textContent,cut=line.lastIndexOf('」 · ');
      if(cut!==-1){
        body.replaceChildren(node('b','gk-titles',line.slice(0,cut+1)),
          node('strong','gk-total',line.slice(cut+4)));
      }
      const forks=(S.forkHist||[]).filter(h=>h.job===job&&h.kind==='fork'&&h.t);
      if(!forks.length)continue;
      const paths=node('details','gk-paths');
      paths.append(node('summary','','내가 고른 길'));
      for(const h of forks){
        const entry=node('div','');
        entry.append(node('b','',h.age+'살'),document.createTextNode(h.t));
        paths.append(entry);
      }
      row.append(paths);
    }
  }
  function scan(){
    if(!S)return;
    const card=$app.querySelector('#play .event-card:not(.gk-place,.gk-naming)');
    if(card){
      const job=S.wk?.job||S.ya?.job;
      if(job && window.gToolIndex?.(job)!=null){
        const buttons=card.querySelectorAll('button[data-a="wpPick"],button[data-a="wpMove"]');
        const input=card.querySelector('#woName');
        if(buttons.length)workplace(card,job,buttons);
        else if(input)naming(card,job,input);
      }
    }
    $app.querySelectorAll('.legacy-album:not(.gk-album)').forEach(album);
  }
  new MutationObserver(scan).observe($app,{childList:true,subtree:true});
  scan();
})();
