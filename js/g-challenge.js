'use strict';
(()=>{
  // 직업별 칭호 | 처음 별 셋을 받은 날 | 직접 해 보기 | 함께하기
  const moments={
    athlete:['경기장의 별','첫 경기에서 실수한 어린 선수가 내게 다가왔어요.','내 첫 실수를 그림으로 그려 준다','함께 몸을 풀며 다음 경기를 준비한다'],
    police:['골목길 지킴이','아이들이 안전하게 걸을 수 있는 등굣길을 알려 달래요.','눈에 띄는 길 표시를 그린다','아이들과 걸으며 위험한 곳을 찾는다'],
    firefighter:['출동의 달인','어린이집에서 소방차가 어떻게 길을 찾는지 궁금해해요.','장난감 소방차로 출동하는 모습을 보여 준다','아이들과 소방차 길을 만든다'],
    smartfarm:['새싹 박사','옥상 텃밭의 딸기가 처음 익었어요.','딸기의 한살이를 사진으로 남긴다','이웃과 첫 딸기를 나눠 먹는다'],
    doctor:['진료실의 명탐정','병원 놀이를 하던 아이가 청진기 소리를 궁금해해요.','심장 박동을 북소리로 들려준다','아이와 함께 심장 소리를 따라 손뼉 친다'],
    biologist:['작은 생명의 발견자','현미경 속 생물이 빙글빙글 돌아요. 학교 전시회에 초대받았어요.','움직임을 짧은 영상으로 만든다','학생들과 관찰 그림을 그린다'],
    ai:['인공지능 길잡이','학교에서 만든 AI가 고양이 인형을 진짜 고양이로 착각해요.','어떤 부분을 보고 헷갈렸는지 찾아본다','학생들과 함께 여러 인형 사진으로 시험한다'],
    gamer:['순간의 승부사','내가 위기를 넘긴 순간을 신인 선수들이 다시 보고 싶대요.','느린 화면에 작전 화살표를 그린다','신인들과 같은 상황을 다시 해 본다'],
    creator:['찰나를 담는 눈','동네 고양이 영상이 인기를 얻었어요. 다음 편은 어떻게 찍을까요?','고양이 눈높이에서 골목을 담는다','이웃들이 들려준 고양이 이야기를 모은다'],
    webtoon:['한 컷의 마법사','어린이 독자가 내 만화의 마지막 칸이 궁금하대요.','깜짝 결말을 한 컷 더 그린다','독자들과 서로 다른 결말을 그린다'],
    chef:['한 접시의 예술가','두 손으로 들고 먹기 좋은 소풍 도시락을 부탁받았어요.','한입 크기 샌드위치를 만든다','아이들과 속 재료를 고른다'],
    teacher:['마음을 여는 선생님','한 아이가 쉬는 시간에도 수업 놀이를 이어 가고 싶대요.','교실 한쪽에 놀이 상자를 만든다','아이들과 새 놀이 규칙을 정한다'],
    nurse:['병동의 든든한 손','처음 입원한 아이가 밤에 들리는 소리를 무서워해요.','소리마다 뜻을 담은 그림을 그려 준다','아이와 병실을 둘러보며 소리를 찾아본다'],
    socialworker:['이웃을 잇는 손','혼자 식사하던 이웃들이 함께 밥을 먹고 싶대요.','동네 밥상 초대장을 만든다','이웃들과 첫 모임의 메뉴를 고른다'],
    ceo:['아이디어 개척자','첫 손님이 동네에도 우리 물건을 소개하고 싶대요.','짧은 사용 영상을 찍는다','첫 손님과 체험 부스를 꾸민다'],
    lawyer:['쉬운 말 변호사','어린이 회의에서 약속을 글로 남기는 법을 알려 달래요.','쉬운 말로 약속 카드 견본을 만든다','어린이들과 공평한 약속을 정한다'],
    travel:['골목 여행 길잡이','마을 어르신이 손님들에게 오래된 골목을 보여 주고 싶대요.','골목 풍경을 담은 지도를 그린다','어르신과 골목 이야기를 녹음한다'],
    politician:['우리 동네 대변인','어린이 의회에서 빈터를 어떻게 쓸지 의견이 갈렸어요.','두 가지 모습을 모형으로 만든다','어린이들과 빈터에 가서 이야기한다'],
    civil:['마을 해결사','새로 이사 온 가족이 동네 시설을 찾기 어렵대요.','한눈에 보는 안내판을 만든다','주민과 함께 동네 안내 산책을 연다'],
    librarian:['책길 안내자','책을 한 권도 안 읽던 아이가 다음 책을 골라 달래요.','수수께끼가 든 책갈피를 만든다','아이와 함께 첫 장을 읽어 본다'],
    drone:['하늘길 개척자','마을 축제에서 드론으로 찍은 숲을 보여 달래요.','계절마다 달라지는 숲을 영상으로 엮는다','아이들과 나무를 찾는 항공 지도를 만든다'],
    idol:['무대의 박자왕','첫 공연을 앞둔 후배가 박자를 자꾸 놓친대요.','손뼉으로 박자를 짚는 영상을 찍는다','후배와 나란히 서서 연습한다'],
    vet:['동물 마음 탐정','진료실에 들어오면 숨던 강아지가 처음 꼬리를 흔들었어요.','강아지가 편해한 순간을 그려 둔다','보호자와 다음 방문 때 할 놀이를 정한다'],
    attendant:['하늘 위의 길잡이','처음 비행기를 타는 아이가 창밖 구름을 가리켜요.','구름 모양 엽서를 그려 준다','아이와 구름에 이름을 붙인다'],
    gamedev:['버그 사냥꾼','게임 속 벽을 통과하는 실수를 고쳤더니 아이들이 그 길을 그리워해요.','숨은 통로가 있는 지도를 만든다','아이들과 새 지름길을 시험한다'],
    baker:['노릇노릇 빵 장인','작은 도서관에서 책 모양 빵을 부탁했어요.','책장이 펼쳐지는 빵을 굽는다','어린이들과 빵 표지를 꾸민다'],
    profiler:['발자국 명탐정','과학 축제에서 발자국 추리 놀이를 열어 달래요.','밑창 무늬가 다른 신발 문제를 만든다','학생들과 모래에 발자국을 찍고 비교한다'],
    voice:['목소리 마법사','말 한마디 없는 작은 구름 역할을 맡았어요.','숨소리로 구름의 기분을 표현한다','동료와 바람과 구름 소리를 맞춘다'],
    pettrainer:['꼬리 신호 통역사','가만히 기다리기 어려웠던 강아지가 처음으로 기다렸어요.','성공한 순간을 짧은 영상으로 남긴다','보호자와 같은 손짓을 연습한다'],
    makeup:['색을 살리는 손','학교 연극에서 숲의 요정 분장을 부탁했어요.','나뭇잎 무늬를 종이에 그려 본다','배우들과 각자 어울리는 색을 고른다'],
    astronaut:['별빛 항해사','지구의 교실에서 우주 생활을 보여 달라는 영상 편지가 왔어요.','물방울이 둥둥 뜨는 모습을 찍는다','교실과 연결해 질문을 받는다'],
    pilot:['구름길 조종사','비행 체험관에서 착륙하는 법을 알려 달래요.','모형으로 비행기 날개의 움직임을 보여 준다','아이들과 모의 착륙을 해 본다'],
    designer:['옷감의 마법사','축제에서 버릴 천 조각으로 옷을 만들 수 있냐고 물어요.','조각을 이어 색동 조끼를 만든다','주민들과 옷에 붙일 무늬를 만든다'],
    actor:['표정 연기의 달인','대사 없이 반가움을 표현하는 장면이 화제가 됐어요.','다른 표정으로 한 번 더 연기한다','관객과 표정 맞히기 놀이를 한다'],
    musician:['멜로디 수집가','학교 종소리를 새로 만들어 달래요.','운동장의 소리로 짧은 곡을 쓴다','학생들이 흥얼거린 가락을 잇는다'],
    architect:['공간의 발명가','비 오는 날에도 놀 수 있는 쉼터를 부탁받았어요.','빗소리가 들리는 지붕 모형을 만든다','아이들과 쉼터 안에 앉을 자리를 정한다'],
    robot:['로봇 조립의 달인','우리 로봇이 처음으로 계단을 끝까지 올랐어요.','계단을 오르는 다리 움직임을 느리게 찍는다','동료와 더 다양한 계단에서 시험한다'],
    announcer:['한마디의 힘','학교 방송부에서 생방송 첫인사를 도와 달래요.','세 가지 목소리로 인사말을 녹음한다','방송부 학생과 번갈아 인사한다'],
    reporter:['현장의 눈','동네에서 사라질 뻔한 작은 서점이 다시 문을 열었어요.','문을 열던 하루를 사진 기사로 쓴다','단골들과 서점의 추억을 모은다'],
    pharmacist:['약 봉투 길잡이','약 봉투의 작은 글씨가 불편하다는 이야기를 들었어요.','눈에 잘 띄는 그림 표시를 만든다','어르신들과 읽기 편한 글씨 크기를 고른다'],
    counselor:['마음의 길잡이','학교에 마음을 털어놓는 우체통이 생겨요.','마음을 표현하는 낱말 카드를 만든다','아이들과 따뜻한 답장 쓰기를 연습한다'],
    zookeeper:['동물 친구 관찰왕','수달이 새 장난감으로 노는 모습을 처음 봤어요.','수달의 하루를 관찰 일지에 그린다','동료와 다음 놀이를 준비한다'],
    soldier:['길 찾는 대원','비가 그친 뒤 마을로 가는 길에 나뭇가지가 가득해요.','안전하게 돌아가는 길을 지도에 표시한다','동료들과 마을 길을 정리한다'],
    hairdresser:['가위 손끝 장인','머리 자르기를 무서워하던 아이가 먼저 의자에 앉았어요.','인형으로 오늘 자를 모양을 보여 준다','아이와 거울을 보며 길이를 정한다'],
    animator:['움직임의 마법사','아이들이 내 그림 속 토끼가 어떻게 뛰는지 궁금해해요.','넘기면 움직이는 그림책을 만든다','아이들과 한 장씩 뛰는 모습을 그린다'],
    weather:['구름 읽는 눈','소풍 전날 학교에서 구름을 읽는 방법을 알려 달래요.','구름 사진으로 날씨 퀴즈를 만든다','학생들과 하늘을 보며 구름을 관찰한다'],
    climate:['지구의 관찰자','마을에서 가장 시원한 길을 찾아 달래요.','그늘이 생기는 시간을 지도에 표시한다','주민들과 길마다 온도를 재 본다'],
    magician:['놀라운 손끝','관객이 마술의 비밀을 알려 달라고 졸라요.','종이 한 장으로 할 수 있는 다른 마술을 보여 준다','관객과 짝을 이뤄 새 마술을 한다'],
    novelist:['이야기 씨앗 수집가','독자가 주인공에게 편지를 보냈어요.','주인공의 말투로 답장을 쓴다','독자들과 주인공의 다음 모험을 상상한다'],
    coach:['작전판의 설계자','후보 선수들에게도 경기의 재미를 알려 달래요.','짧은 연습 경기를 짠다','선수들과 돌아가며 작전을 세운다'],
    commentator:['경기를 읽는 목소리','처음 경기를 보는 가족이 규칙을 어려워해요.','그림 한 장으로 설명한다','관중과 함께 규칙 퀴즈를 푼다'],
    gymceo:['동네 운동 길잡이','센터에 처음 오는 이웃들이 낯설어해요.','처음 쓰는 운동 기구에 안내 그림을 붙인다','이웃들과 천천히 몸을 푼다'],
    peteacher:['운동장의 길잡이','공놀이에 끼기 어려워하는 아이가 있어요.','말랑한 공으로 하는 놀이를 만든다','아이들과 모두 참여할 규칙을 정한다'],
    front:['응원석의 기획자','어린이 팬이 처음으로 경기장을 찾아와요.','처음 온 팬을 위한 지도를 그린다','응원단과 쉬운 응원 동작을 만든다'],
    caster:['게임 중계의 달인','첫 방송부터 보던 팬이 명장면을 다시 보고 싶대요.','내가 꼽은 최고의 순간을 편집한다','시청자들과 기억에 남는 순간을 뽑는다'],
    escoach:['팀워크 설계자','선수들이 경기에서 서로의 신호를 놓쳤어요.','신호를 한눈에 보는 작전표를 만든다','선수들과 짧은 신호를 정해 연습한다'],
    office:['일터의 해결사','새로 온 동료가 사무실에서 길을 잃었대요.','한눈에 보이는 약도를 그린다','새 동료와 함께 사무실을 둘러본다'],
    store:['매장의 해결사','어린 손님이 혼자 물건을 찾아 보고 싶대요.','그림으로 진열대 지도를 그린다','아이와 함께 눈높이에 맞는 표시를 고른다']
  };

  // 두 번째 진로도 같은 방식으로 기록하되 첫 직업의 별과 섞지 않는다.
  const jobs=[...JOBS,...Object.values(SIDE_JOBS),OFFICE];
  const goal=id=>id==='gamer'?3:6;
  const titleId=id=>'gMini_'+id;
  for(const j of jobs){
    if(!moments[j.id])moments[j.id]=[j.name+'의 달인','학교에서 '+j.name+'의 하루를 들려 달래요.','내 하루를 사진으로 소개한다','학생들과 함께 일하는 모습을 연기한다'];
    TITLES.push({id:titleId(j.id),name:moments[j.id][0],g:'희귀',hint:j.name+' 도전에서 한 판 동안 별 '+goal(j.id)+'개 모으기'});
  }
  function momentFor(id){
    const row=moments[id];
    if(id!=='teacher'||S?.wk?.job!==id||S.wk.level<2)return row;
    return S.wk.level===2
      ?[row[0],'새로 온 두 선생님이 같은 시간에 도움을 청했어요.','함께 의논할 시간을 잡는다','각 학년에서 도와줄 선생님을 찾는다']
      :[row[0],'학생회에서 학교 안에 쉴 자리를 만들어 달래요.','학생들과 후보지를 걸어 본다','학교 회의에서 학생 제안을 함께 듣는다'];
  }
  const checks=titleChecks;
  titleChecks=function(give){
    checks.apply(this,arguments);
    for(const [id,d] of Object.entries(S?.gMini?.jobs||{}))if(d.stars>=goal(id))give(titleId(id));
  };
  // 기존 도감의 총계와 해금 조건을 유지한다. 직업별 칭호는 한 번에 펼쳐 볼 수 있다.
  const book=renderBook;
  renderBook=function(){
    const r=book.apply(this,arguments);
    if(UI.bookTab!=='titles')return r;
    const list=$app.querySelector('.screen>.title-list');
    if(!list||list.children.length!==TITLES.length)return r;
    const items=[...list.children].filter((el,i)=>TITLES[i].id.startsWith('gMini_'));
    const block=document.createElement('details');
    block.className='gc-book';
    block.innerHTML='<summary>직업 도전 칭호 '+items.filter(el=>el.classList.contains('got')).length+' / '+items.length+'</summary><div class="title-list"></div>';
    block.lastElementChild.append(...items);
    list.before(block);
    return r;
  };

  const practiceId=job=>job==='athlete'&&S?.flags?.sportBaseball?'baseball':job;
  const make=miniNew;
  miniNew=function(id){
    const m=make.apply(this,arguments);
    // 같은 타이밍 놀이도 선수 종목과 일터에 맞춘다.
    if(m.t!=='timing')return m;
    const variant=practiceId(id)==='baseball'?['⚾ 도루 출발','다음 베이스로 달려요']:
      id==='drone'?[null,['🌾 논밭 촬영','논밭 사진을 찍어요'],['✨ 드론 쇼','드론 불빛을 켜요']][S?.wp?.drone?.k]:null;
    if(variant){m.title=variant[0];m.how='점이 초록 칸에 들어올 때 '+variant[1]+'! (기회 3번)'}
    return m;
  };
  const active=()=>S?.phase==='mini'&&S.wk?.job&&S.miniFor===S.wk.t;
  function pending(){
    const p=S?.gMini?.pending;
    return active()&&p?.turn===S.wk.t&&p.job===S.wk.job?p:null;
  }
  function progress(id){
    const count=S.gMini?.jobs?.[id]?.stars||0,n=goal(id);
    const badges=Array.from({length:n},(_,i)=>'<i class="'+(i<count?'lit':'')+'"></i>').join('');
    return '<div class="gc-rank"><div><b>숙련도 '+count+'점</b><span>'+(count>=n?'🏅 '+esc(moments[id][0]):'칭호까지 별 '+(n-count)+'개')+'</span></div>'+
      '<div class="gc-track" aria-hidden="true">'+badges+'</div></div>';
  }
  function heading(id,caption){
    const j=wjob(id),icon=window.gGalleryArt?.(id)||esc(j.icon);
    return '<div class="gc-banner"><div><small>'+esc(j.name)+' · 오늘의 순간</small><h2>'+caption+'</h2></div><div class="gc-icon" aria-hidden="true">'+icon+'</div></div>';
  }
  const plus=n=>n>0?'+'+n:String(n);
  function resultCard(p){
    const d=momentFor(p.job),first=p.extra;
    const headingText=p.unlocked?'새 칭호를 얻었어요!':p.score===3?'별 세 개를 땄어요!':p.score?'실력이 자랐어요!':'다음에 다시 해 봐요';
    const score='<div class="gc-stars" role="img" aria-label="별 '+p.score+'개">'+'★'.repeat(p.score)+'<span>'+'☆'.repeat(3-p.score)+'</span></div>';
    const bonus=(label,value)=>'<div>'+esc(label)+'<b>'+value+'</b></div>';
    const rewards=p.score?'<div class="gc-gains">'+bonus('성과',plus(p.perf))+bonus(statName(p.key),p.full?'최고점':plus(p.stat))+bonus('숙련도',plus(p.score))+'</div>':'<p>잃은 점수는 없어요.</p>';
    const choice=(i)=>'<button class="choice" data-a="miniEnd" data-v="'+i+'">'+esc(d[i+2])+'</button>';
    return '<div class="card mini-card gc-card" aria-live="polite">'+heading(p.job,headingText)+score+
      '<b>'+esc(p.title)+'</b>'+rewards+progress(p.job)+
      (first?'<div class="gc-extra"><small>✨ 첫 만점 특별 사건</small><p>'+esc(d[1])+'</p>'+choice(0)+choice(1)+'</div>':
      '<button class="btn orange" data-a="miniEnd">계속 ▶</button>')+'</div>';
  }
  const screen=PHASES.mini;
  PHASES.mini=function(){
    const p=pending();
    if(p)return resultCard(p);
    const html=screen.apply(this,arguments),m=UI.mini;
    if(!active()||m?.stage!=='intro'||!moments[m.jid])return html;
    const id=m.jid,extra=window.gPractice.info(practiceId(id));
    const option=(a,title,hint)=>'<button class="choice gc-try" data-a="'+a+'"><b>'+esc(title)+'</b><small>'+esc(hint)+'</small></button>';
    return '<div class="card mini-card gc-card">'+heading(id,extra?'어느 쪽에 도전할까?':'오늘의 도전')+progress(id)+
      option('miniGo',m.title,m.how)+(extra?option('gChallenge',extra[0],extra[1]):'')+
      '<p class="gc-tip">'+(S.gMini?.jobs?.[id]?.perfect?'별 하나마다 숙련도가 1점 올라요.':'별 셋을 한 번에 따면 특별한 이야기가 열려요.')+'</p>'+
      '<button class="btn ghost" data-a="miniSkip">이번엔 건너뛰기</button></div>';
  };
  ACTIONS.gChallenge=function(){
    const m=UI.mini;
    if(!active()||pending()||m?.stage!=='intro')return;
    const job=practiceId(m.jid);
    window.gPractice.play(job,score=>{
      if(UI.mini!==m||!active()||pending())return;
      m.score=score;m.title=window.gPractice.info(job)[0];miniFinish();
    });
  };
  // 기존 판정식은 그대로 한 번만 실행한다. 자동 진행이 다음 장면으로 넘어가기 전에 실측값을 저장한다.
  const finish=miniFinish;
  miniFinish=function(){
    const m=UI.mini;
    if(!active()||!m||pending()||m.stage==='done'||m.jid!==S.wk.job)return;
    const id=m.jid,w=S.wk,key=wjob(id).main;
    const score=Math.max(0,Math.min(3,Math.floor(m.score)||0));
    const g=S.gMini||(S.gMini={jobs:{}});
    const j=g.jobs[id]||(g.jobs[id]={stars:0});
    const before=S.stats[key],perf=w.perf,previous=S.rep;
    const rep=newRep();
    // mini는 이전 턴 결산과 이번 턴 계획 사이에 뜬다. 지난 턴의 집계에는 더하지 않는다.
    S.rep=rep;
    try{if(score)wkApply({perf:score*0.5,st:{[key]:score}},rep.msgs)}
    finally{S.rep=previous}
    const p=g.pending={job:id,turn:w.t,title:m.title,score,key,stat:S.stats[key]-before,full:before>=100,
      perf:Math.round((w.perf-perf)*10)/10,extra:score===3&&!j.perfect,
      unlocked:j.stars<goal(id)&&j.stars+score>=goal(id)};
    j.stars+=score;
    if(p.extra)j.perfect=true;
    save();
    finish.apply(this,arguments);
  };
  const skip=ACTIONS.miniSkip;
  ACTIONS.miniSkip=function(){
    if(active()&&!pending()&&UI.mini?.stage==='intro')return skip.apply(this,arguments);
  };
  ACTIONS.miniEnd=function(value){
    const p=pending();
    if(!p||p.extra&&!['0','1'].includes(String(value)))return;
    const j=S.gMini.jobs[p.job];
    const msg='⚡ '+p.title+' · '+(p.score?'★'.repeat(p.score)+' · 성과 '+plus(p.perf)+' · '+statName(p.key)+' '+plus(p.stat):'다음 기회에 다시 도전!');
    let memory='',life='',gain=0;
    if(p.extra){
      const i=Number(value);
      j.memory=momentFor(p.job)[i+2];
      memory='✨ '+wjob(p.job).name+' 첫 만점 · '+j.memory;
      const previous=S.rep;
      life=i?'social':'happy';
      const old=S.life[life];
      S.rep=newRep();
      try{addLife(life,2)}finally{S.rep=previous}
      gain=S.life[life]-old;
      S.log.push({age:wkAge(),t:memory});
    }
    delete S.gMini.pending;
    // miniSkip과 같은 다음 턴 경로. 예전 miniEnd의 보상 코드를 한 번 더 호출하지 않는다.
    skip();
    if(S.rep){
      S.rep.msgs.push(msg);
      if(p.stat)S.rep.st[p.key]=(S.rep.st[p.key]||0)+p.stat;
      if(memory){
        S.rep.msgs.push(memory);
        if(gain)S.rep.life[life]=(S.rep.life[life]||0)+gain;
        if(life==='social'&&gain)S.rep.socialUp=true;
      }
    }
    if(memory)toast(gain?statName(life)+' '+plus(gain)+' · 앨범에 남겼어요':'앨범에 남겼어요');
    save();
  };
})();
