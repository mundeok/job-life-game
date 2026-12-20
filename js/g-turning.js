'use strict';
(()=>{
  // forkinfo.js가 렌더링 후 붙인 ID만 읽는다. 이벤트 정의를 다시 호출하지 않는다.
  const chapters={
    doctor:['의사','전공을 정하는 날','연구실과 섬마을','섬마을 진료와 희귀병 연구'],
    idol:['아이돌','첫 컴백 무대','계약이 끝나는 날','무대와 다음 세대'],
    chef:['요리사','나의 첫 주방','가게 운영과 호텔 주방','간편식과 내 주방의 손맛'],
    profiler:['과학수사관','현장과 분석실','옛 사건과 새 후배','사람의 확인과 AI 분석'],
    firefighter:['소방관','진압대와 구조대','우리 동네의 안전','산불과 고층 건물 구조'],
    webtoon:['웹툰 작가','다음 연재의 첫 컷','새로운 작업실','내 그림이 남을 곳'],
    ceo:['창업가','회사를 키우는 속도','회사를 맡길까?','직원 월급과 다음 제품 연구']
  };
  // 새 직업은 직업 생활의 배경과 성장 앨범의 도구를 함께 쓴다.
  const routes={
    teacher:['첫 발표를 앞두고','우리 반과 학년 전체','섬마을 학교와 새내기 교사'],
    gamedev:['출시까지 일주일','큰 게임과 나만의 게임','강의실과 마지막 작품'],
    creator:['짧은 영상과 긴 영상','혼자 찍을까, 함께 찍을까?','장난감 광고를 찍을까?'],
    police:['지구대와 교통 경찰','수사팀과 학교','CCTV와 걷는 순찰'],
    vet:['동물병원과 농장','구조 센터와 동물병원','길고양이 돌봄과 야간 진료'],
    nurse:['응급실과 소아 병동','간호 팀장과 섬마을','방문 간호와 병동 근무'],
    baker:['제빵 공장과 동네 빵집','내 빵집과 제빵 교실','아침 빵과 백화점 납품'],
    actor:['무대와 드라마','주인공과 어린이 연극단','영화와 첫 무대'],
    designer:['유명 브랜드와 작은 공방','새 옷과 다시 입는 옷','패션쇼와 디자인 공책'],
    biologist:['실험실과 자연','연구소와 박물관','연구를 남기는 법'],
    pilot:['짧은 노선과 장거리 비행','신입 교육과 시험 비행','마지막 착륙지'],
    attendant:['국제선과 국내선','객실 책임자와 교육 담당','마지막 비행 노선'],
    musician:['누구의 목소리로 부를까?','영화 음악과 신인 가수','마지막 앨범의 주인공'],
    animator:['극장과 TV 시리즈','연출과 그림 사이','마지막 작품의 감독'],
    novelist:['내 첫 독자는 누구일까?','대본과 새 책','내 이야기와 후배의 첫 책'],
    pharmacist:['병원과 동네 약국','신약 연구와 내 약국','방문 상담과 섬마을 약 배송'],
    lawyer:['법률 회사와 작은 사무실','판사와 공익 변호사','쉬운 법률 글과 마을 소음 사건'],
    announcer:['뉴스와 예능','국제 대회와 어린이 방송','마지막 방송을 여는 법'],
    makeup:['분장실과 웨딩숍','분장 학원과 해외 패션쇼','영화 분장과 아이의 부탁'],
    hairdresser:['큰 미용실과 동네 미용실','내 가게와 미용 학교','요양원과 패션쇼'],
    pettrainer:['안내견과 가정 방문','놀이 학교와 보호소','다음 강아지를 만날까?'],
    zookeeper:['큰 동물과 아기 동물','동물 교육과 멸종 위기종','사육 일지의 마지막 장'],
    voice:['만화 영화와 다큐멘터리','더빙 감독과 오디오북','내 목소리를 AI에 빌려줄까?'],
    architect:['새 건물과 오래된 집','설계 사무소와 학교','내 집과 마을 회관'],
    robot:['공장 로봇과 돌봄 로봇','로봇 회사와 바다 탐사','설계도와 마지막 로봇'],
    ai:['병원과 교실을 위한 AI','창업과 공정성 검사','숙제를 도와주는 AI의 규칙'],
    astronaut:['우주 정거장과 달 탐사','후배 훈련과 화성 탐사','우주와 지구 사이'],
    reporter:['현장 취재와 기획 기사','편집장과 어린이 신문','첫 기사와 후배 기자'],
    counselor:['학교와 동네 상담실','상담사 교육과 마음 지원','라디오 상담과 일대일 상담'],
    weather:['상황실과 섬 관측소','날씨 방송과 기후 연구','마지막 관측 장소'],
    magician:['극장과 찾아가는 공연','마술 학교와 세계 대회','마술의 비밀을 알려 줄까?'],
    drone:['구조 비행과 배송 비행','드론 회사와 비행 학교','아파트 위로 갈까, 산을 돌까?'],
    librarian:['시립 도서관과 책 버스','도서관 운영과 기록 보존','책 백 권과 작은 책방'],
    civil:['주민센터와 시청','재난 대비와 놀이 공간','주민 곁과 후배 곁'],
    smartfarm:['딸기와 여러 작물','농업 회사와 농부 학교','산골 사과와 새로운 과일'],
    socialworker:['어르신 댁과 공부방','복지관 운영과 현장','AI 안부 전화와 가정 방문'],
    travel:['마을 안내와 바닷가 청소','여행사와 협동조합','해외 마을과 동네 산책'],
    politician:['주민의 이야기와 법안','새 도전과 지역의 약속','공장 일자리와 숲 학교'],
    soldier:['재난 구조와 통신 장비','부대 지휘와 평화 활동','후배 교육과 마을 안전'],
    climate:['기후 관측과 교육','기후 정책과 도시 숲','기후 기록과 청소년 모임'],
    store:['동네 가게와 쇼핑몰','지역 매니저와 내 가게','후배와 청소년 가게 체험']
  };
  // 후속 장면 제목은 직전 갈림길의 선택 번호 순서다.
  const returnTitles={
    'fork.teacher.mid':['고민 우체통에 온 쪽지','멈춰 선 버스'],
    'fork.teacher.vet':['두 아이의 졸업식','새내기 선생님의 고민'],
    'fork.gamedev.mid':['너무 어려운 보스','내 게임을 팔까?'],
    'fork.gamedev.vet':['대회 전날의 연락','두 세대가 만난 게임'],
    'fork.gamer.rookie':['결승전의 기회','강팀에서 온 제안'],
    'fork.gamer.vet':['연습생의 첫 대회','다시 보는 내 경기']
  };
  // renderGame이 호출한 forkNow()의 결과만 읽어 추첨이나 이름 배정을 반복하지 않는다.
  function careerScene(card){
    const id=card.dataset.forkId;
    if(!id || id!==$app.dataset.forkId)return;
    // 연속 장면에서 선택 처리가 캐시를 지워도 이 화면에 붙은 ID는 남는다.
    const {job,stage,kind,stageName}=UI.forkCur?.id===id ? UI.forkCur : {
      job:/^fork\.(soccer|baseball)\./.test(id)?'athlete':id.split('.')[1],
      stage:$app.dataset.forkStage,kind:$app.dataset.forkKind,
      stageName:FORK_STAGE_NAME[$app.dataset.forkStage]
    };
    const n=['early','mid','vet'].indexOf(stage);
    if(returnTitles[id]){
      const gamer=job==='gamer';
      const pick=gamer?S.fork?.[stage==='rookie'?'gr':'gx']?.k:S.fork?.j?.[job]?.[stage==='mid'?'m':'v']?.k;
      const heading=gamer?(stage==='rookie'?'강팀 후보와 작은 팀 주전':'연습생 코치와 경기 해설'):routes[job][n];
      const back=kind==='back',when=gamer&&stage==='vet'?'은퇴 전':stageName;
      return [job,back?(returnTitles[id][pick]||'내 선택이 돌아왔다'):heading,back,wjob(job).name+' · '+when,kind];
    }
    const label=kind==='gone'?'동료가 걸어온 길':kind==='back'?'내 선택이 돌아왔다':'';
    const special=scene();
    if(special){
      const sport=id.startsWith('fork.baseball.')?'야구':'축구';
      const name=job==='athlete'?sport:wjob(job).name;
      return [special[0],special[1],kind!=='fork',name+' · '+stageName,kind];
    }
    if(!chapters[job] && window.gToolIndex?.(job)==null)return;
    // flVariant가 실제로 고른 보기와 맞춘다. 예전 기록에는 일터 번호가 없을 수 있다.
    if(id==='fork.drone.early' && kind==='fork'){
      const variant=F2.drone.eBy?.indexOf(F2.drone.e);
      if(variant>=0)card.dataset.gtDrone=variant;
    }
    const drone=['응급 배송과 마을 배송','재난 감시와 작물 지도','야간 구조와 드론 쇼'][card.dataset.gtDrone];
    const title=drone||chapters[job]?.[n+1] || routes[job]?.[n] || '어떤 길을 고를까?';
    return [job,label||title,kind!=='fork',wjob(job).name+' · '+stageName,kind];
  }
  // 공통 제안과 선수의 다음 진로는 forkHist에 쓰이지 않는 독립 장면이다.
  function transition(card){
    const w=S?.wk;
    if(S?.phase!=='wkEvent'||!w||window.gToolIndex?.(w.job)==null)return;
    if(w.ev==='second'){
      const banner=card.querySelector('.rd-banner');
      if(banner){
        card.classList.add('gt-farewell');
        banner.classList.add('gt-place');
        window.gPaintWorkplace(banner,w.job);
        return;
      }
      return [w.job,'다음엔 어떤 일을 할까?',false,wjob(w.job).name+' · 선수 은퇴','second'];
    }
    if(w.ev==='fl:b1'||w.ev==='fl:b2'){
      const back=w.ev==='fl:b2';
      const biz=S.fork?.biz?.[w.job];
      const after=biz?.b1===1?'단골과 함께 가는 길':biz?.ok?'두 배로 커진 사업':'다시 일어설 방법';
      return [w.job,back?after:'사업을 더 키울까?',back,wjob(w.job).name+' · 내 사업',back?'back':'business'];
    }
    if(w.ev!=='cr')return;
    const back=S.cross?.pick!=null;
    const title={startup:'친구의 창업 제안',abroad:'해외에서 온 제안',scout:'새 일터의 제안',side:'주말을 쓰는 방법',farm:'고향의 빈 밭',family:'우리 가족의 가게'}[S.cross?.k];
    if(title)return [w.job,back?'그 제안의 뒷이야기':title,back,wjob(w.job).name+' · 인생의 갈림길',back?'back':'cross'];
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
    const card=$app.querySelector('#play .event-card:not(.gt-scene,.gt-farewell)');
    if(!card)return;
    const info=careerScene(card)||scene()||transition(card);
    if(!info)return;
    const [kind,title,back,caption,step]=info;
    if(step)card.dataset.gtStep=step;
    // The player is the narrator. The two illustrations show who they meet.
    const route=step==='fork' && card.dataset.forkId?.split('.')[1];
    const sport=route==='soccer'||route==='baseball';
    const albumJob=route && window.gLifePortrait && (sport?'athlete':route);
    const place=albumJob || !art[kind] || step==='cross' || step==='second' || S.wk?.ev==='cr';
    card.classList.add('gt-scene','gt-'+kind);
    const header=document.createElement('div');
    header.className='gt-banner';
    header.innerHTML=`<div><small>${caption||(back?'그때의 선택이 돌아왔어요':'내 인생의 갈림길')}</small><strong>${title}</strong></div>
      ${place?'':`<svg aria-hidden="true" viewBox="0 0 195 100"><path fill="#ffffff18" d="M10 100L80 0H120L50 100M70 100L140 0H155L85 100"/>
      ${art[kind]}<path fill="#ffe997" d="M40 12l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM24 42l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>`}`;
    if(albumJob){
      card.classList.add('gt-album');
      header.classList.add('gt-place');
      window.gPaintWorkplace(header,albumJob);
      header.insertAdjacentHTML('beforeend',window.gLifePortrait(UI.forkCur?.age ?? bondNowAge(),albumJob));
      header.querySelector('.ga-face').setAttribute('aria-hidden','true');
    }else if(place){
      header.classList.add('gt-place');
      window.gPaintWorkplace(header,kind);
      const k=window.gToolIndex(kind);
      const badge=document.createElement('span');
      badge.className='gt-emblem';
      badge.setAttribute('aria-hidden','true');
      badge.style.backgroundPosition=(k%8*100/7)+'% '+(Math.floor(k/8)*100/7)+'%';
      header.append(badge);
    }
    const stage=card.dataset.forkId && $app.dataset.forkStage;
    if(sport||routes[kind]||chapters[kind]||kind==='gamer'||kind==='class'||kind==='game'){
      const steps=sport?['youth','rookie','vet']:kind==='gamer'?['rookie','vet']:['early','mid','vet'];
      const n=steps.indexOf(stage);
      if(n>=0)header.querySelector('strong').insertAdjacentHTML('afterend',
        '<span class="gt-stages" aria-hidden="true">'+steps.map((_,i)=>'<i class="'+(i===n?'now':i<n?'past':'')+'"></i>').join('')+'</span>');
    }
    card.prepend(header);
    const tag=card.querySelector(":scope > .back-tag");
    if(tag && step==='fork' && tag.textContent.includes('🏢')){
      const workplace=tag.textContent.slice(tag.textContent.indexOf('🏢'));
      const name=workplace.match(/「(.+?)」/)?.[1];
      if(name && card.querySelector('h2')?.textContent.includes(name))tag.hidden=true;
      else tag.textContent=workplace;
    }else if(tag && (step==='cross'||step==='business'||(step==='fork' && tag.textContent.includes('🔀'))))tag.hidden=true;
    if(!back && ["fk:t","fk:g"].includes(S.wk?.ev) && S.phase==="wkEvent" && tag)tag.style.display="none";
    const businessBack=S.phase==='wkEvent' && S.wk?.ev==='fl:b2';
    const buttons=[...card.querySelectorAll('button.choice')].filter(b=>b.querySelector('.fork-gl')||(businessBack&&b.dataset.a==='wkChoose'));
    if([2,3].includes(buttons.length) && buttons.every(b=>b.parentElement===buttons[0].parentElement)){
      buttons[0].parentElement.classList.add('gt-pair');
      buttons.forEach(b=>b.classList.add('gt-option'));
      window.gChoiceArt?.(card);
    }
  }
  new MutationObserver(draw).observe($app,{childList:true,subtree:true});
  draw();
})();
