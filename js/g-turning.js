'use strict';
(()=>{
  function scene(){
    if(!S || UI.screen!=='game') return;
    if(S.phase==='event' && /^dpForkB/.test(S.cur?.id))
      return ['ball',S.deep?.byouth?'고교 야구 승부처':'투수와 유격수 사이',!!S.deep?.byouth];
    const bb=S.phase==='yaEvent'?S.ya?.ev:S.phase==='wkEvent'?S.wk?.ev:'';
    if(/^fk[:_][bv]b?$/.test(bb)){
      const back=bb.length===5;
      return ['ball',bb[3]==='v'?(back?'마지막 경기':'다음 시즌의 선택'):(back?'프로 무대의 승부처':'프로 첫 시즌'),back];
    }
    if(S.phase==='event' && /^dpFork/.test(S.cur?.id))
      return ['field',S.deep?.youth?'전국 대회 승부처':'어느 자리에서 뛸까?',!!S.deep?.youth];
    const id=S.phase==='wkEvent'?S.wk?.ev:S.phase==='proYa'?'pro:'+S.ya?.proEv:'';
    if(typeof id!=='string')return;
    if(/^fk:t[b]?$/.test(id)){
      const back=id==='fk:tb';
      return ['class',back?(S.fork?.t?.k===0?'학예회 무대':'복도에 걸린 지도'):'첫 발표를 앞두고',back];
    }
    if(/^fk:g[b]?$/.test(id)){
      const back=id==='fk:gb';
      return ['game',back?(S.fork?.g?.k===0?'서버가 멈춘 밤':'첫 리뷰가 왔다'):'출시까지 일주일',back];
    }
    const back=id==='pro:back';
    const key=back?S.pro?.pend?.id:id.replace(/^pro:/,'');
    if(!id.startsWith('pro:'))return;
    if(key==='proRookie')return ['field',back?'프로 두 번째 시즌':'프로 첫해의 제안',back];
    if(key==='proVet')return ['field',back?'다시 선 경기장':'주전 자리를 두고',back];
  }
  // 세 가지 장면을 그리는 작은 벡터 삽화. 게임 상태와 무작위 수열을 건드리지 않는다.
  const art={
    ball:`<path d="M15 100L108 35 195 88V100" fill="#68b279"/>
      <path d="M56 100L111 56 175 100" stroke="#fff0ca" stroke-width="4" fill="none"/>
      <g transform="rotate(24 115 50)"><circle cx="115" cy="50" r="40" fill="#fff9e6" stroke="#202642" stroke-width="3"/>
      <path d="M89 20Q124 50 89 80M141 20Q106 50 141 80" stroke="#da4b43" stroke-width="3" fill="none"/>
      <path d="M89 20Q124 50 89 80M141 20Q106 50 141 80" stroke="#da4b43" stroke-width="10" stroke-dasharray="2 6" fill="none"/></g>`,
    field:`<path fill="#51ba88" d="M0 60L195 35V100H0Z"/>
      <path stroke="#dbffdc" stroke-width="2" fill="none" d="M65 100L120 45M61 69L175 53M144 62l10-39 35-3v34"/>
      <g transform="translate(115 53) rotate(-14)" stroke="#152947" stroke-width="3">
        <circle r="38" fill="#fffbee"/><path d="M-34-17L-13-8 0-32 15-10 34-16M-28 25L-10 11 8 12 26 26M0 37L8 12" fill="none"/>
        <path fill="#253959" d="M0-16L16-5 10 12H-10L-16-5ZM-16-34L0-27 14-35Q0-41-16-34M-36-13L-27 0-36 10M36-14L27-2 36 10M-26 26L-15 25-10 35M26 26L14 25 10 35"/></g>`,
    class:`<g transform="rotate(-7 110 50)" stroke="#462e36" stroke-width="3" stroke-linejoin="round">
      <rect x="41" y="20" width="133" height="68" rx="6" fill="#ffb249"/>
      <path fill="#fff9dc" d="M46 13Q75 4 107 20Q137 4 168 13V78Q135 68 107 84Q78 68 46 78Z"/>
      <path d="M107 20V84M55 53L73 31 94 53M62 46V64H87V46" fill="#ff976e"/>
      <path d="M118 33H154M118 45H144M118 57H149" stroke="#5b9584"/>
      <path d="M96 15H85V43L90 38 96 43" fill="#ed6453"/></g>
      <path d="M136 80L167 17 179 23 148 86 135 94Z" stroke="#3d2941" stroke-width="3" fill="#ffce53"/>`,
    game:`<g stroke="#161534" stroke-width="3" stroke-linejoin="round">
      <rect x="61" y="8" width="122" height="74" rx="8" fill="#aa96ff"/>
      <rect x="69" y="16" width="106" height="55" rx="3" fill="#292457"/>
      <path fill="#69efdd" stroke="none" d="M115 24h6v6h18v-6h6v6h-6v6h12v6h6v18h-6V48h-6v6h-30v-6h-6v12h-6V42h6v-6h12v-6h-6zm6 18h6v6h-6zm12 0h6v6h-6z" fill-rule="evenodd"/>
      <path fill="#fff3ee" d="M50 51Q54 43 67 47H97Q113 42 117 55L126 83Q124 100 110 92L99 80H65L52 93Q36 98 39 81Z"/>
      <path d="M56 64H73M64 56V73" stroke-width="6"/><circle cx="96" cy="68" r="5" fill="#ff618a"/><circle cx="107" cy="58" r="5" fill="#ffc03d"/></g>`
  };
  function draw(){
    const info=scene();
    if(!info)return;
    const card=$app.querySelector('#play .event-card:not(.gt-scene)');
    if(!card)return;
    const [kind,title,back]=info;
    card.classList.add('gt-scene','gt-'+kind);
    const header=document.createElement('div');
    header.className='gt-banner';
    header.innerHTML=`<div><small>${back?'그때의 선택이 돌아왔어요':'내 인생의 갈림길'}</small><strong>${title}</strong></div>
      <svg aria-hidden="true" viewBox="0 0 195 100"><path fill="#ffffff18" d="M10 100L80 0H120L50 100M70 100L140 0H155L85 100"/>
      ${art[kind]}<path fill="#ffe997" d="M40 12l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM24 42l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>`;
    card.prepend(header);
    const tag=card.querySelector(":scope > .back-tag");
    if(!back && ["fk:t","fk:g"].includes(S.wk?.ev) && S.phase==="wkEvent" && tag)tag.style.display="none";
    const buttons=[...card.querySelectorAll('button.choice')].filter(b=>b.querySelector('.fork-gl'));
    if(buttons.length===2 && buttons[0].parentElement===buttons[1].parentElement){
      buttons[0].parentElement.classList.add('gt-pair');
      buttons.forEach(b=>b.classList.add('gt-option'));
    }
  }
  new MutationObserver(draw).observe($app,{childList:true,subtree:true});
  draw();
})();
