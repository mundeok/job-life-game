// 어릴 적 선택이 어른이 되어 돌아오기 (2026-12-15, GPT 재미 평가 제안 5번)
// 성장기 이벤트에서 고른 것(flag)이 30~56살 직업 생활에 사람·물건·기회로 돌아온다.
// 한 판에 2번까지, 3턴 이상 띄워서. 제목 위에 "📌 ○살 때 나는 …"으로 그때 한 일을 보여 준다.
const EW = (t, clue, e, msg) => ({ t, e: Object.assign({}, e, { clue }), msg });
const ECHO = [
  { id: 'eStudy', flags: ['hwTeach', 'studyBuddy'], icon: '📒', did: '친구에게 숙제 푸는 방법을 알려 줬어요',
    title: () => `초등학교 때 같이 숙제를 풀던 {friend}이(가) 찾아왔어요. "그때 네가 알려 준 방법으로 혼자 공부하는 법을 배웠어. 그걸로 회사를 차렸는데, 같이 하자!"`,
    opts: () => [
      EW('"재밌겠다! 지금 일을 하면서 주말에 함께할게."', ['🤝 동업', '🕐 주말'], { perf: 1, friend: 10, life: { health: -2, happy: 3 } }, '{friend}의 회사 회의실 벽에 우리 초등학교 단체 사진이 걸려 있었다.'),
      EW('"나는 지금 일이 좋아. 대신 막힐 때마다 조언해 줄게."', ['💬 조언', '💼 내 일'], { mentor: 1, friend: 6, st: { care: 2 } }, '한 달에 한 번, {friend}와(과) 저녁을 먹으며 회사 고민을 들었다.'),
      EW('"내가 첫 손님이 될게. 제일 먼저 써 보고 솔직하게 말해 줄게."', ['🛒 첫 손님', '📝 솔직하게'], { friend: 8, life: { social: 3 } }, '첫 손님 후기에 고칠 점 다섯 개를 적었다. {friend}이(가) 그걸 다 고쳤다.'),
    ] },
  { id: 'eCat', flags: ['catCare', 'catHealed'], icon: '🐈', did: '다친 길고양이를 어른들과 돌봤어요',
    title: () => S.wk.job === 'vet' ? '어릴 때 고양이를 데려갔던 그 동물병원 선생님이 은퇴하신대요. "그 아이가 수의사가 됐다니! 우리 병원 길고양이 쉼터를 맡아 줄래요?"'
      : '어릴 때 고양이를 치료해 주셨던 수의사 선생님이 은퇴하시며 연락하셨어요. "그때 그 아이 맞죠? 병원 앞 길고양이 쉼터를 돌봐 줄 사람을 찾고 있어요."',
    opts: () => [
      EW('"제가 맡을게요. 아침 출근 전에 들를게요."', ['🐈 쉼터', '🌅 아침'], { st: { care: 3 }, life: { happy: 3, health: -1 } }, '아침마다 쉼터에 들렀다. 고양이들이 내 발소리를 알아들었다.'),
      EW('"동네 사람들과 돌봄 모임을 만들어 같이 할게요."', ['👫 모임', '📅 당번'], { st: { lead: 2 }, life: { social: 4 } }, '당번표를 만들었더니 이웃 열두 명이 이름을 적었다.'),
      EW('"근처 학교 아이들에게 동물 돌보는 법을 알려 줄게요."', ['👧 아이들', '📖 돌봄'], { mentor: 1, st: { care: 2 }, life: { happy: 2 } }, '"선생님도 어릴 때 고양이를 돌봤어요?" 아이들 눈이 반짝였다.'),
    ] },
  { id: 'eBroadcast', flags: ['broadcaster'], icon: '📺', did: '학교 방송부에서 방송을 만들었어요',
    title: () => '누군가 "30년 전 초등학교 아침 방송"이라며 옛날 영상을 올렸는데, 화제가 됐어요. 화면 속 진행자는 바로 어린 나예요!',
    opts: () => [
      EW('"그때 방송부 친구들을 모아서 30년 뒤 방송을 다시 찍을래."', ['📺 다시 찍기', '👫 옛 친구'], { life: { social: 4, happy: 3 } }, '"안녕하세요, 30년 만의 아침 방송입니다!" 다들 웃느라 열 번은 다시 찍었다.'),
      EW('"모교 방송부 아이들을 찾아가 촬영을 도와줄래."', ['🏫 모교', '🎥 촬영'], { mentor: 1, st: { creative: 2 } }, '{school} 방송실은 그대로였다. 장비만 훨씬 좋아졌다.'),
      EW('"웃으며 댓글 하나만 남길래. \'그 진행자, 저예요.\'"', ['💬 댓글', '😊 웃음'], { life: { happy: 4 } }, '댓글에 답글이 천 개 넘게 달렸다.'),
    ] },
  { id: 'eInvent', flags: ['inventor'], icon: '💡', did: '공책에 발명 설계도를 그렸어요', skip: () => S.rare && (S.rare.got || []).includes('invent'),
    title: () => `이사하다가 초등학교 때 발명 공책을 찾았어요. 그때는 못 만들었던 설계도인데, 지금 ${wjob(S.wk.job).name}(으)로 일하며 배운 걸로 만들 수 있을 것 같아요!`,
    opts: () => [
      EW('"주말마다 조금씩 진짜로 만들어 볼래."', ['🛠️ 주말', '🧪 만들기'], { st: { inquiry: 3, body: 1 }, life: { happy: 3 } }, '석 달 만에 완성했다. 생각보다 훨씬 덜컹거렸지만, 움직였다.'),
      EW('"일터 동료들에게 보여 주고 같이 다듬어 볼래."', ['💼 동료', '💡 다듬기'], { perf: 2, life: { social: 2 } }, '동료들이 "이거 우리 일에도 쓸 수 있겠는데?" 했다.'),
      EW('"이 공책을 우리 동네 아이에게 물려줄래. 너라면 완성할 거야."', ['📓 물려주기', '👧 아이'], { st: { care: 2 }, life: { happy: 3 } }, '공책 첫 장에 "다음 발명가에게"라고 적었다.'),
    ] },
  { id: 'eCaptain', flags: ['captain', 'teamPlayer'], icon: '⚽', did: '학교 팀에서 주장을 맡고 동료를 챙겼어요',
    title: () => '어릴 때 같은 팀에서 뛰던 친구가 동네 유소년팀 감독이 됐대요. "그때 네가 팀을 챙기던 것처럼, 우리 아이들 좀 도와줄래?"',
    opts: () => [
      EW('"토요일 아침 연습마다 코치로 나갈게."', ['⚽ 토요일', '🧢 코치'], { mentor: 1, st: { lead: 2 }, life: { health: 3 } }, '아이들이 나를 "토요일 코치님"이라고 불렀다.'),
      EW('"경기 날마다 가서 목이 터져라 응원할게."', ['📣 응원', '🏟️ 경기 날'], { life: { happy: 3, social: 2 } }, '지는 날에도 끝까지 박수를 쳤다. 아이들이 그걸 기억했다.'),
      EW('"어른들끼리 동네 팀도 하나 만들자! 같이 뛰자."', ['👟 동네 팀', '🏃 같이 뛰기'], { life: { health: 4, social: 3 } }, '서른 넘은 주장 완장을 다시 찼다.'),
    ] },
  { id: 'eLetter', flags: ['letter'], icon: '✉️', did: '전학 가는 친구에게 편지와 주소를 줬어요',
    title: () => '우체통에 낯선 편지가 왔어요. 초등학교 때 전학 간 친구의 글씨예요. "네가 써 준 주소, 아직도 갖고 있었어. 30년 만이야."',
    opts: () => [
      EW('"바로 답장을 쓸래. 손으로, 그때처럼."', ['✉️ 손편지', '🕰️ 그때처럼'], { life: { happy: 4, social: 2 } }, '편지지 세 장을 꽉 채웠다. 맞춤법은 그때보다 나아졌다.'),
      EW('"주말에 그 친구가 사는 동네로 찾아갈래."', ['🚌 찾아가기', '☕ 만나기'], { life: { happy: 4, social: 3 }, cash: -300000 }, '기차역에서 서로를 한눈에 알아봤다.'),
      EW('"우리 둘의 편지 이야기를 아이들에게 들려줄래."', ['👧 아이들', '📖 이야기'], { st: { care: 2 }, life: { happy: 2 }, mentor: 1 }, '아이들이 "나도 편지 써 볼래!" 했다.'),
    ] },
  { id: 'eGrandpa', flags: ['grandpaTech'], icon: '📱', did: '할아버지께 스마트폰을 천천히 알려 드렸어요',
    title: () => '동네 복지관에서 연락이 왔어요. "어르신들이 영상 통화를 배우고 싶어 하세요. 천천히, 여러 번 알려 줄 분을 찾아요."',
    opts: () => [
      EW('"한 달에 두 번, 저녁에 가서 알려 드릴게요."', ['📱 디지털 교실', '🕐 저녁'], { mentor: 1, st: { care: 3 } }, '어르신 한 분이 처음으로 손주와 영상 통화를 하셨다. 그날 할아버지 생각이 났다.'),
      EW('"그림으로 된 쉬운 설명서를 만들어 드릴게요."', ['📝 설명서', '🖍️ 그림'], { st: { detail: 2, creative: 2 } }, '설명서가 다른 복지관에도 퍼졌다.'),
      EW('"제 아이(조카)들과 함께 가서 같이 알려 드릴게요."', ['👨‍👧 함께', '😊 세대'], { life: { social: 4, happy: 2 } }, '아이들이 어르신들 옆에서 나보다 더 잘 가르쳤다.'),
    ] },
  { id: 'eBug', flags: ['bugLover'], icon: '🐞', did: '곤충 이름을 찾고 관찰 기록을 남겼어요',
    title: () => '지역 박물관에서 연락이 왔어요. 어릴 때 냈던 곤충 관찰 기록이 "30년 동안 동네 곤충이 어떻게 바뀌었는지" 보여 주는 귀한 자료래요.',
    opts: () => [
      EW('"다시 관찰을 시작할래. 30년 뒤 기록을 이어서 쓰자."', ['🔍 다시 관찰', '📒 기록'], { st: { inquiry: 3, detail: 2 } }, '같은 공원, 같은 자리. 무당벌레 종류가 두 가지 줄어 있었다.'),
      EW('"박물관 전시를 아이들과 함께 꾸밀래."', ['🏛️ 전시', '👧 아이들'], { mentor: 1, life: { social: 3 } }, '전시 제목은 "열 살 탐험가의 공책"이었다.'),
      EW('"기록을 모두 박물관에 드릴게요. 더 많은 사람이 보게."', ['🎁 기증', '📚 모두에게'], { st: { care: 2 }, life: { happy: 3 } }, '내 글씨가 유리 진열장 안에 들어갔다.'),
    ] },
  { id: 'eBilingual', flags: ['bilingual'], icon: '🌏', did: '두 나라 말로 통역을 도왔어요',
    title: () => '우리 동네에 다른 나라에서 온 가족이 이사 왔어요. 아이가 학교에서 말이 안 통해 힘들대요. 어릴 때 통역을 돕던 내가 생각났대요.',
    opts: () => [
      EW('"주말마다 그 가족과 동네를 함께 걸으며 알려 줄게요."', ['🚶 동네', '🗣️ 두 나라 말'], { st: { care: 3 }, life: { social: 3 } }, '그 아이가 처음으로 한국어로 "고맙습니다"라고 했다.'),
      EW('"학교 선생님과 함께 그림 단어장을 만들게요."', ['🖍️ 그림 단어장', '🏫 학교'], { st: { creative: 2, detail: 2 } }, '단어장은 그 반 아이들 모두의 보물이 됐다.'),
      EW('"그 아이의 말도 반 친구들에게 가르쳐 주자고 할게요."', ['🌏 서로 배우기', '👫 반 친구'], { st: { lead: 2 }, life: { happy: 3 } }, '반 친구들이 그 나라 말로 생일 노래를 불러 줬다.'),
    ] },
  { id: 'eWelcome', flags: ['welcomer', 'neighborHelp'], icon: '🤝', did: '낯선 사람에게 먼저 다가가 도왔어요',
    title: () => '일터에 새로 온 사람이 나를 보고 깜짝 놀랐어요. "혹시 그때 학교에서 저를 먼저 도와준 그 친구 맞죠? 덕분에 그 학교를 좋아하게 됐어요."',
    opts: () => [
      EW('"이번엔 내가 일터를 안내해 줄게. 그때처럼."', ['🗺️ 안내', '😊 그때처럼'], { mentor: 1, life: { social: 4 } }, '점심시간마다 일터 구석구석을 보여 줬다.'),
      EW('"오늘 저녁 같이 먹자. 그동안 이야기를 듣고 싶어."', ['🍚 저녁', '💬 이야기'], { life: { happy: 4, social: 2 } }, '그 사람도 다른 누군가를 먼저 도우며 살았다고 했다.'),
      EW('"새로 온 사람을 돕는 모임을 일터에 만들자."', ['🤝 모임', '💼 일터'], { perf: 1, st: { lead: 2 } }, '"처음 온 날 짝꿍" 제도가 생겼다.'),
    ] },
];
function echoS() { return S.echo || (S.echo = { done: [], lastT: -9 }); }
function echoFlag(ev) { return ev.flags.find(f => S.flags && S.flags[f]); }
function echoDue() {
  const w = S.wk, E = echoS();
  if (!w || w.paused || w.switchNow || E.done.length >= 2 || w.t - E.lastT < 3) return null;
  const a = wkAge(); if (a < 30 || a > 56) return null;
  const list = ECHO.filter(ev => !E.done.includes(ev.id) && echoFlag(ev) && !(ev.skip && ev.skip()));
  if (!list.length) return null;
  return Math.random() < 0.6 ? pick(list) : null;
}
function echoDef(id) {
  const ev = ECHO.find(x => x.id === id), f = echoFlag(ev), at = S.flagAt && S.flagAt[f] != null ? ageOf(S.flagAt[f]) : null;
  return { icon: ev.icon, title: ev.title(), tag: `📌 ${at ? `${at}살 때` : '어릴 때'} 나는: ${ev.did}`, opts: ev.opts() };
}
wkPickEvent = (f => function () {
  const w = S.wk;
  if (w && w.ev !== 'second') {
    const ev = echoDue();
    if (ev) {
      const fl = echoFlag(ev), fr = S.flagFriend && S.flagFriend[fl];
      w.evFriend = fr != null && S.friends[fr] ? fr : activeFriends().length ? pick(activeFriends()) : 0;
      w.ev = 'echo:' + ev.id; S.phase = 'wkEvent'; save(); render(); return;
    }
  }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('echo:')) {
    if (UI.echoCache && UI.echoCache.ev === w.ev) return UI.echoCache.def;
    const d = echoDef(w.ev.slice(5));
    return { icon: d.icon, title: d.title, tag: d.tag, choices: d.opts.map(o => ({ t: o.t, e: o.e, msg: o.msg })) };
  }
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('echo:')) {
    const id = w.ev.slice(5), E = echoS(), def = wkEventDef();
    UI.echoCache = { ev: w.ev, def };
    E.done.push(id); E.lastT = w.t;
    S.log.push({ age: wkAge(), t: `📌 어릴 적 선택이 돌아옴: ${ECHO.find(x => x.id === id).did}` });
    try { return f.apply(this, arguments); } finally { UI.echoCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
PHASES.wkEvent = (f => function () {
  let h = f.apply(this, arguments);
  const w = S.wk;
  if (!(w && typeof w.ev === 'string' && w.ev.startsWith('echo:'))) return h;
  const d = wkEventDef();
  d.choices.forEach((c, i) => {
    const chips = (c.e.clue || []).map(x => `<span class="dp-clue">${x}</span>`).join('');
    const key = `data-a="wkChoose" data-v="${i}">`, a = h.indexOf(key); if (a < 0 || !chips) return;
    const b = h.indexOf('</button>', a); if (b < 0) return;
    h = h.slice(0, b) + `<span class="dp-clues small" style="display:block">${chips}</span>` + h.slice(b);
  });
  return h;
})(PHASES.wkEvent);
