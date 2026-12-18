'use strict';
(()=>{
  // forkinfo.js가 렌더링 후 붙인 ID만 읽는다. 이벤트 정의를 다시 호출하지 않는다.
  const chapters={
    doctor:['의사','전공을 정하는 날','연구실과 섬마을','환자 곁과 후배 곁'],
    idol:['아이돌','첫 컴백 무대','계약이 끝나는 날','무대와 다음 세대'],
    chef:['요리사','나의 첫 주방','내 가게와 호텔 주방','레시피를 남기는 법'],
    profiler:['과학수사관','현장과 분석실','옛 사건과 새 후배','수사 노트를 펼치며'],
    firefighter:['소방관','진압대와 구조대','우리 동네의 안전','현장과 소방학교'],
    webtoon:['웹툰 작가','다음 연재의 첫 컷','새로운 작업실','내 그림이 남을 곳'],
    ceo:['창업가','회사를 키우는 속도','회사를 맡길까?','다음 세대의 창업']
  };
  function careerScene(card){
    const id=card.dataset.forkId;
    if(!id || id!==$app.dataset.forkId)return;
    const [,job,stage]=id.split('.');
    const titles=chapters[job],n=['early','mid','vet'].indexOf(stage);
    if(!titles||n<0)return;
    const kind=$app.dataset.forkKind;
    const label=kind==='gone'?'동료가 걸어온 길':kind==='back'?'내 선택이 돌아왔다':titles[n+1];
    return [job,label,kind!=='fork',titles[0]+' · '+['초년','중년','베테랑'][n],kind];
  }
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
    doctor:`<g stroke="#173451" stroke-width="4" stroke-linejoin="round" transform="rotate(-7 110 50)">
      <path fill="#a9eee8" d="M91 30V14H133V30H123V23H101V30Z"/>
      <rect x="58" y="29" width="110" height="62" rx="11" fill="#fffbed"/>
      <path d="M59 47H167" stroke="#73c6bf"/><rect x="74" y="41" width="10" height="14" rx="2" fill="#ffcf79"/>
      <rect x="142" y="41" width="10" height="14" rx="2" fill="#ffcf79"/>
      <path fill="#ff776d" d="M112 79L93 60C82 48 102 36 112 50C122 36 142 48 131 60Z"/>
      <path d="M94 60H104L109 54 115 66 120 60H130" stroke="#fff" stroke-width="3" fill="none"/></g>`,
    idol:`<path fill="#fffffc33" d="M70 0H94L150 100H40ZM152 0H174L180 100H95Z"/>
      <g transform="rotate(35 111 49)" stroke="#3d2456" stroke-width="4">
      <path fill="#fa8bbe" d="M96 37H126L120 95H103Z"/><circle fill="#ffe3f5" cx="111" cy="27" r="23"/>
      <path d="M90 21H132M90 32H132M105 7V47M117 7V47" stroke="#ae77b7" stroke-width="3"/>
      <path d="M89 27H133M99 54H123M110 65V74" stroke-linecap="round"/></g>
      <path d="M64 18V41M64 22L82 16V36M162 54V77M162 56L175 62" fill="none" stroke="#ffdc79" stroke-width="5"/>
      <path d="M65 40h-7M83 36h-7M162 77h-7" stroke="#ffdc79" stroke-width="10" stroke-linecap="round"/>`,
    chef:`<g stroke="#462b33" stroke-width="4" stroke-linejoin="round">
      <path d="M79 80V51C43 49 55 4 86 19C94-3 133-2 140 20C172 5 183 49 147 53V80Z" fill="#fff9e6"/>
      <path d="M96 41L99 62M129 41L126 62" stroke="#dcb48b"/>
      <path fill="#ff8064" d="M78 65H148V83H78ZM112 83L131 94 138 83Z"/>
      <path d="M75 84H152" stroke-linecap="round"/><circle cx="134" cy="74" r="3" fill="#ffe082" stroke="none"/></g>`,
    profiler:`<g transform="rotate(-9 104 45)" stroke="#212b44" stroke-width="4">
      <rect x="55" y="10" width="73" height="81" rx="5" fill="#ffda8a"/>
      <path d="M65 25H99M65 36H92M65 72H111M65 81H91" stroke="#b37149"/></g>
      <path d="M137 62L169 89" stroke="#182541" stroke-width="17" stroke-linecap="round"/>
      <circle cx="115" cy="43" r="34" stroke="#172c45" stroke-width="6" fill="#cbf9ff"/>
      <path d="M94 46Q100 8 133 31M99 54Q111 8 136 44M105 60Q118 17 129 52M113 64L119 43M121 62L124 55" stroke="#286c85" fill="none" stroke-width="4" stroke-linecap="round"/>`,
    firefighter:`<g stroke="#482639" stroke-width="4" stroke-linejoin="round">
      <path fill="#ff6849" d="M69 68Q65 15 111 12Q159 14 157 69L176 77 171 86H53L49 77Z"/>
      <path d="M98 28L103 8H123L129 28M68 56H157V67H68Z" fill="#ffdb6c"/>
      <path d="M56 77H170" stroke="#712f35"/><path d="M91 36L113 27 136 36 132 58Q129 68 113 74Q96 68 94 57Z" fill="#ffdf77"/></g>
      <text x="113" y="56" text-anchor="middle" font-size="20" font-weight="900" fill="#602335">119</text>`,
    webtoon:`<g transform="rotate(-7 115 50)" stroke="#2b2756" stroke-width="4" stroke-linejoin="round">
      <rect x="58" y="9" width="91" height="82" rx="5" fill="#fff7df"/>
      <path d="M67 19H103V52H67Z" fill="#ffa7aa"/><path d="M111 19H140V52H111Z" fill="#86d9ec"/>
      <path d="M67 60H140V82H67Z" fill="#ffdd84"/>
      <path d="M73 29H97V40H88L82 46V40H73Z" fill="white" stroke-width="2"/>
      <path d="M102 80L112 60 165 21 176 34 121 73Z" fill="#9386fe"/>
      <path d="M102 80L112 60 121 73Z" fill="#ffe3be"/></g>`,
    ceo:`<g stroke="#19334c" stroke-width="4" stroke-linejoin="round">
      <path d="M50 89H177" stroke="#ffe0a0"/><path d="M62 53H87V88H62ZM96 37H121V88H96ZM130 19H155V88H130Z" fill="#87e3c7"/>
      <path d="M52 42L96 12 119 19 149 4M130 4H149V15" stroke="#ffe493" fill="none"/>
      <circle cx="143" cy="67" r="27" fill="#ffbf46"/><circle cx="143" cy="67" r="20" fill="#ffe892" stroke="#cf7a34" stroke-width="3"/>
      <path d="M130 56L137 78 143 61 149 78 156 56M127 65H159" fill="none"/></g>`,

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
    const card=$app.querySelector('#play .event-card:not(.gt-scene)');
    if(!card)return;
    const info=careerScene(card)||scene();
    if(!info)return;
    const [kind,title,back,caption,step]=info;
    if(step)card.dataset.gtStep=step;
    card.classList.add('gt-scene','gt-'+kind);
    const header=document.createElement('div');
    header.className='gt-banner';
    header.innerHTML=`<div><small>${caption||(back?'그때의 선택이 돌아왔어요':'내 인생의 갈림길')}</small><strong>${title}</strong></div>
      <svg aria-hidden="true" viewBox="0 0 195 100"><path fill="#ffffff18" d="M10 100L80 0H120L50 100M70 100L140 0H155L85 100"/>
      ${art[kind]}<path fill="#ffe997" d="M40 12l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM24 42l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>`;
    card.prepend(header);
    const tag=card.querySelector(":scope > .back-tag");
    if(step==='fork' && tag?.textContent.includes('🔀'))tag.hidden=true;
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
