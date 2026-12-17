// ⑥ 시대 변화와 막을 수 없는 일 (2026-12-17, GPT 추가 개발 요청 6번)
// 판마다 시대 사건 6가지 중 3가지가 직업 생활 31~35·40~44·48~52살에 하나씩 찾아온다.
// 사건은 막을 수 없고(바로 영향), 직업마다 기회·어려움·조금 영향이 다르다. 대응 방법은 플레이어가 고른다.

const ERA = {
  ai: { icon: '🤖', name: 'AI가 일터 곳곳에 들어온 시대', news: '뉴스: "올해부터 거의 모든 일터에서 AI 도우미를 써요."',
    good: ['ai', 'gamedev', 'gameplanner', 'sportsdata', 'drone', 'robot', 'creator', 'ceo', 'doctor', 'climate'],
    hard: ['translator', 'voice', 'designer', 'animator', 'office', 'librarian', 'announcer', 'novelist', 'musician'],
    rep: { athlete: 'AI가 내 경기 영상을 분석해 약점을 숫자로 보여 줘요. 감독님이 "이걸로 훈련을 바꿔 보자" 하세요.',
      chef: '주방에 AI 주문 기계와 재료 관리 프로그램이 들어왔어요. 손님 주문은 빨라졌는데, 기계가 못 하는 맛은 내 몫이에요.',
      teacher: '교실에 AI 디지털 교과서가 들어왔어요. 아이마다 다른 문제가 나오는데, 어떻게 쓰느냐는 선생님에게 달렸어요.',
      gamedev: 'AI가 그림과 코드 초안을 몇 초 만에 만들어요. 작은 팀도 큰 게임을 만들 수 있는 때가 왔어요.',
      webtoon: 'AI 그림 도구가 쏟아져 나왔어요. 배경은 빨라졌지만 "사람이 그린 이야기"를 찾는 독자도 많아요.' } },
  games: { icon: '🏅', name: '우리나라에서 큰 국제 대회가 열린 해', news: '뉴스: "세계 여러 나라 선수와 관광객이 우리나라로 와요."',
    good: ['athlete', 'gamer', 'idol', 'musician', 'actor', 'sportsdoc', 'sportsdata', 'chef', 'travel', 'attendant', 'translator', 'baker', 'store', 'creator', 'announcer', 'reporter'],
    hard: ['police', 'firefighter', 'nurse'],
    rep: { athlete: '우리나라에서 큰 국제 대회가 열려요! 대표팀 선발전 소식에 훈련장이 들썩여요.',
      chef: '세계 손님이 몰려와요. 선수촌 식당과 행사장에서 우리 음식을 맛보여 줄 요리사를 찾고 있어요.',
      teacher: '학교에 "세계 친구 이해 수업"이 생겼어요. 아이들이 대회에 나온 나라를 궁금해해요.',
      gamedev: '대회를 알리는 공식 게임을 만들 팀을 찾는대요. 마감은 짧지만 세계 사람들이 하게 될 게임이에요.',
      webtoon: '대회 응원 웹툰 공모가 열렸어요. 우리 선수 이야기를 그릴 작가를 찾고 있어요.' } },
  people: { icon: '👵', name: '아이는 줄고 어르신은 늘어난 시대', news: '뉴스: "올해 태어난 아기 수가 또 줄고, 65살 넘은 분들은 늘었어요."',
    good: ['nurse', 'socialworker', 'doctor', 'forest', 'civil', 'counselor', 'pharmacist', 'smartfarm', 'architect'],
    hard: ['teacher', 'idol', 'baker', 'store', 'zookeeper'],
    rep: { athlete: '유소년 팀에 들어오는 아이가 줄었어요. 대신 어르신 생활체육 교실이 새로 생기고 있어요.',
      chef: '동네 손님이 줄고 어르신 손님이 늘었어요. 부드럽고 싱겁게 해 달라는 주문이 많아요.',
      teacher: '학교 학생 수가 줄어 반이 합쳐졌어요. 한 반 아이 수는 적지만 한 명 한 명을 더 깊이 볼 수 있어요.',
      gamedev: '어르신도 쉽게 하는 게임을 찾는 사람이 늘었어요. 글씨가 크고 천천히 해도 되는 게임 말이에요.',
      webtoon: '어르신 독자가 늘어 큰 글씨 웹툰과 추억 이야기가 인기예요.' } },
  train: { icon: '🚄', name: '새 고속철도와 하늘길이 열린 시대', news: '뉴스: "새 고속철도가 개통돼 먼 도시도 한 시간 거리가 됐어요. 도심 하늘을 나는 택시도 시험 중이에요."',
    good: ['travel', 'chef', 'store', 'baker', 'drone', 'pilot', 'architect', 'civil', 'aqua', 'forest'],
    hard: ['attendant'],
    rep: { athlete: '원정 경기 가는 길이 짧아져 쉬는 시간이 늘었어요. 먼 도시 팬들도 경기장에 오기 쉬워졌어요.',
      chef: '새 역이 가게 근처에 생겼어요. 여행 온 손님이 줄을 서기 시작했어요.',
      teacher: '기차로 한 시간이면 먼 도시 박물관에 갈 수 있어요. 현장 체험 학습 계획을 새로 짤 수 있어요.',
      gamedev: '먼 도시의 개발자와도 매주 만날 수 있게 됐어요. 다른 지역 팀과 함께 일할 기회가 생겼어요.',
      webtoon: '기차 안에서 웹툰을 보는 사람이 늘었어요. 한 정거장에 한 화 읽는 짧은 연재가 유행이에요.' } },
  trend: { icon: '🛍️', name: '건강식과 캐릭터 굿즈가 유행한 시대', news: '뉴스: "올해 가장 많이 팔린 것은 건강한 간식과 캐릭터 상품!"',
    good: ['chef', 'webtoon', 'designer', 'creator', 'foodstylist', 'smartfarm', 'animator', 'store', 'makeup', 'hairdresser'],
    hard: ['baker'],
    rep: { athlete: '내 별명을 넣은 응원 굿즈를 만들자는 연락이 왔어요. 선수 식단 도시락도 인기래요.',
      chef: '손님들이 "설탕과 기름은 줄이고 맛은 그대로"를 원해요. 건강 메뉴가 새 유행이에요.',
      teacher: '아이들 사이에 캐릭터 카드 모으기가 유행이에요. 쉬는 시간마다 다툼도 생기고, 수업에 써 볼 수도 있어요.',
      gamedev: '게임 캐릭터 인형과 스티커가 날개 돋친 듯 팔려요. 캐릭터를 더 키워 보자는 회의가 열렸어요.',
      webtoon: '내 웹툰 캐릭터로 인형과 스티커를 만들자는 연락이 왔어요!' } },
  climate: { icon: '🌡️', name: '폭염과 큰비가 잦아진 이상 기후 시대', news: '뉴스: "올여름 폭염 일수가 가장 길었고, 가을엔 큰비가 이어졌어요."',
    good: ['climate', 'weather', 'smartfarm', 'architect', 'drone', 'civil'],
    hard: ['athlete', 'chef', 'firefighter', 'aqua', 'travel', 'forest', 'baker', 'zookeeper', 'farmer'],
    rep: { athlete: '폭염 때문에 낮 경기가 밤으로 미뤄지고, 큰비로 경기가 자꾸 취소돼요. 몸 관리가 더 어려워졌어요.',
      chef: '이상 기후로 배추와 과일 값이 크게 올랐어요. 같은 메뉴를 같은 값에 내기 힘들어요.',
      teacher: '폭염 경보로 운동장 수업이 자꾸 취소돼요. 아이들이 "왜 이렇게 더워요?" 하고 물어요.',
      gamedev: '기후 위기를 다룬 게임을 만들어 달라는 공모가 열렸어요. 사무실은 냉방비 걱정이에요.',
      webtoon: '큰비로 작업실이 며칠 정전됐어요. 마감이 걱정이지만, 기후 이야기를 그려 달라는 독자 요청도 많아요.' } },
};
const ERA_KEYS = Object.keys(ERA);
const ERA_WIN = [[31, 35], [40, 44], [48, 52]];
function eraS() {
  if (!S.era) { const k = ERA_KEYS.slice().sort(() => Math.random() - 0.5).slice(0, 3); S.era = { list: k, done: [], got: [] }; }
  return S.era;
}
function eraImpact(k, jid) { const E = ERA[k]; return E.good.includes(jid) ? 'good' : E.hard.includes(jid) ? 'hard' : 'mid'; }
function eraDue() {
  const w = S.wk; if (!w || w.paused || w.ev === 'second' || w.switchNow) return null;
  const R = eraS(), i = R.done.length; if (i >= 3) return null;
  const a = wkAge(), [lo, hi] = ERA_WIN[i]; if (a < lo) return null;
  if (a > hi) { R.done.push(null); return null; } // 창을 지나쳤으면(그 무렵 다른 장면) 건너뜀
  return a >= hi - 1 || Math.random() < 0.4 ? R.list[i] : null;
}
const ERA_CH = {
  good: [['이 흐름을 타고 크게 도전한다', ['🚀 기회', '🕐 바쁨'], { perf: 3, cash: 3000000, life: { happy: 3, health: -2 } }, '변화를 가장 먼저 받아들인 사람 중 하나가 되었다. 일이 바빠졌지만 신났다.'],
    ['새로 생긴 일을 차근차근 배워 둔다', ['📚 배움', '💸 조금'], { cash: -1000000, st: { inquiry: 3 }, perf: 1 }, '서두르지 않고 배웠다. 1년 뒤 동료들이 나에게 물어보러 왔다.'],
    ['기회를 동료·이웃과 함께 나눈다', ['🤝 함께', '🏘️ 이웃'], { st: { care: 2 }, life: { social: 5, happy: 2 } }, '혼자 잡을 수도 있었던 기회를 나눴다. 더 많은 사람이 웃었다.']],
  hard: [['새 방법을 배워 바뀐 일에 맞춘다', ['📚 배움', '🔧 방법'], { st: { detail: 2, inquiry: 2 }, perf: 2 }, '처음엔 낯설었지만 새 방법에 익숙해지자 일이 다시 굴러가기 시작했다.'],
    ['같은 어려움을 겪는 사람들과 모임을 만든다', ['🤝 함께', '💬 이야기'], { st: { lead: 2 }, life: { social: 5, happy: 2 } }, '"우리만 힘든 게 아니었네." 모임에서 서로의 방법을 나눴다.'],
    ['잠시 숨 고르며 다음 기회를 준비한다', ['🛌 쉼', '🌱 준비'], { life: { health: 5, happy: 4 } }, '서두르지 않았다. 마음을 추스르니 다음에 할 일이 또렷이 보였다.']],
  mid: [['바뀐 세상을 공부해 둔다', ['📚 배움', '🔍 관찰'], { st: { inquiry: 3 } }, '뉴스와 책을 꼼꼼히 봤다. 내 일과 이어지는 작은 틈이 보였다.'],
    ['내 일에서 작은 쓸모를 찾아본다', ['💡 아이디어', '🔧 방법'], { st: { creative: 2 }, perf: 2 }, '변화 속에서 내 일이 할 수 있는 작은 일을 찾았다.'],
    ['가족과 이웃이 적응하도록 돕는다', ['👪 가족', '🏘️ 이웃'], { st: { care: 2 }, life: { social: 4, happy: 2 } }, '부모님과 이웃에게 새 변화를 하나하나 알려 드렸다.']],
};
const ERA_HIT = { good: { perf: 1 }, hard: { perf: -1, life: { happy: -2 } }, mid: {} };
const ERA_TAG = { good: '🌟 내 일에는 새 기회가 되는 변화', hard: '🌧️ 내 일에는 어려움이 되는 변화', mid: '🌤️ 내 일에는 조금만 영향이 있는 변화' };
function eraDef() {
  const w = S.wk, R = eraS(), k = R.cur, E = ERA[k], im = eraImpact(k, w.job), j = wjob(w.job);
  const scene = (E.rep[w.job]) || { good: `${j.name} 일에 새 기회가 열렸어요. 일거리가 늘고 새로운 방법이 생겼어요.`,
    hard: `${j.name} 일이 예전 같지 않아요. 바뀐 세상에 맞춰 일하는 방법을 바꿔야 해요.`,
    mid: `${j.name} 일에는 큰 변화가 없지만, 주변 사람들의 생활이 많이 바뀌고 있어요.` }[im];
  return { icon: E.icon, tag: `${ERA_TAG[im]} · 막을 수 없는 일이에요`, title: `${E.name}. ${E.news} ${scene} 어떻게 대응할까요?`,
    choices: ERA_CH[im].map(([t, clue, e, msg]) => ({ t, msg, e: Object.assign({ clue }, e) })) };
}
wkPickEvent = (f => function () {
  const k = eraDue();
  if (k) {
    const R = eraS(), w = S.wk, im = eraImpact(k, w.job); R.cur = k;
    wkApply(ERA_HIT[im], S.rep.msgs); // 막을 수 없는 일: 바로 영향
    if (im !== 'mid') S.rep.msgs.push(`${ERA[k].icon} ${im === 'good' ? '시대의 흐름이 내 일에 바람을 불어 주었다.' : '시대의 변화로 일이 한동안 어려워졌다.'}`);
    w.ev = 'er'; S.phase = 'wkEvent'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && w.ev === 'er') { if (UI.erCache) return UI.erCache; if (S.era && S.era.cur) return eraDef(); }
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk, R = S.era;
  if (w && w.ev === 'er' && R && R.cur) {
    const d = eraDef(), c = d.choices[+i]; UI.erCache = d;
    if (c) {
      const k = R.cur; R.done.push(k); R.got.push({ k, age: wkAge(), job: w.job, im: eraImpact(k, w.job), pick: c.t }); R.cur = null;
      S.log.push({ age: wkAge(), t: `${ERA[k].icon} 시대 변화: ${ERA[k].name} → ${c.t}` });
    }
    try { return f.apply(this, arguments); } finally { UI.erCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
PHASES.wkEvent = (f => function () {
  let h = f.apply(this, arguments);
  const w = S.wk; if (!(w && w.ev === 'er' && S.era && S.era.cur)) return h;
  wkEventDef().choices.forEach((c, i) => {
    const chips = (c.e.clue || []).map(x => `<span class="dp-clue">${x}</span>`).join('');
    const key = `data-a="wkChoose" data-v="${i}">`, a = h.indexOf(key); if (a < 0 || !chips) return;
    const b = h.indexOf('</button>', a); if (b < 0) return;
    h = h.slice(0, b) + `<span class="dp-clues small" style="display:block">${chips}</span>` + h.slice(b);
  });
  return h;
})(PHASES.wkEvent);
// 계획 화면 위: 지금 시대
PHASES.wkPlan = (f => function () {
  const h = f.apply(this, arguments), R = S.era; if (!R || !R.got.length) return h;
  const g = R.got[R.got.length - 1];
  return `<div class="card" style="background:#f4f1ea;border-left:5px solid #b59a62;padding:8px 14px;margin-bottom:10px"><small>🕰️ 지금 시대: <b>${ERA[g.k].icon} ${ERA[g.k].name}</b> · ${g.age}살 때 나는 「${esc(g.pick)}」</small></div>` + h;
})(PHASES.wkPlan);
// 앨범에 지나온 시대
if (typeof legacyItems === 'function') legacyItems = (f => function () {
  const out = f.apply(this, arguments), R = S.era;
  if (R && R.got.length) out.push(['🕰️', '내가 지나온 시대', R.got.map(g => `${g.age}살 ${ERA[g.k].icon} ${ERA[g.k].name}`).join('<br>')]);
  return out;
})(legacyItems);
