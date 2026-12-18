'use strict';
(() => {
  const prev = PHASES.moment;
  PHASES.moment = function(){
    const html = prev.apply(this,arguments), m=S.moment;
    if(!m?.lim || m.id!=='scienceMonth' || m.vi!==1) return html;
    return html.replace('event-card story-focus','event-card story-focus g-rocket-scene')
      .replace(/<div class="ic">[^<]*<\/div>/,'<div class="g-rocket-art" aria-hidden="true"></div>');
  };
  const oldPop=popApply;
  popApply=function(){
    const box=document.querySelector('.board-main .choice-reply');
    if(box && /동생의 로켓이 하늘로|내 기록을 \d+m 넘었다/.test(UI.choiceReply||'') && !box.querySelector('.g-rocket-art')){
      const art=document.createElement('div');
      art.className='g-rocket-art g-comic';
      art.setAttribute('aria-hidden','true');
      box.appendChild(art);
    }
    return oldPop.apply(this,arguments);
  };
})();
