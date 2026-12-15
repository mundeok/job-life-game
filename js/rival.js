// 같은 꿈을 꾸는 라이벌 친구 (2026-12-15, GPT 재미 평가 제안 6번) — 축구선수·웹툰 작가·요리사부터
// 12~13살에 같은 꿈을 가진 아이를 대회에서 만나고, 15살·18살(성장기), 26~32살·33~45살·50~58살(직업 생활)에 다시 만난다.
// 만날 때마다 "겨루기·배우기·함께하기" 중 고르고, 지난번에 고른 말이 📌로 돌아온다. 마지막 만남에서 엔딩 이름이 정해진다.
// 원칙: 승패·순위는 없다. 라이벌은 서로를 자라게 하는 사람이다.
const RV_JOBS = ['athlete', 'webtoon', 'chef'];
const RV_TXT = {
  athlete: [
    r => `시 대회 결승에서 상대 팀 공격수 ${r}을(를) 만났어요. 경기가 끝나고 ${r}이(가) 다가왔어요. "나도 축구선수가 꿈이야. 너 돌파 진짜 빠르더라."`,
    r => `중학교 유소년팀 선발 테스트 날, 대기실 의자에 ${r}이(가) 앉아 있었어요. 눈이 마주치자 ${r}이(가) 웃었어요.`,
    r => `고등학교 전국 대회. 상대 팀 주장 완장을 찬 사람이 ${r}이에요.`,
    (r, me) => me ? `프로 리그 개막전. 상대 팀 명단 맨 위에 ${r}의 이름이 있어요.` : `${r}이(가) 프로 선수가 됐어요. 첫 경기 초대권과 쪽지가 왔어요. "네가 꼭 봐 줬으면 해."`,
    (r, me) => me ? `국가대표 소집 날, 같은 방을 쓰게 된 사람이 ${r}이에요.` : `${r}이(가) 국가대표가 됐어요. 큰 경기 전날 밤 전화가 왔어요. "떨려. 우리 어릴 때 얘기 좀 해 줘."`,
    r => `은퇴를 앞둔 ${r}이(가) 말했어요. "우리, 축구부 없는 학교 아이들을 위한 축구 교실 같이 할래?"`,
  ],
  webtoon: [
    r => `학교 만화 공모전. 내 그림 바로 옆에 ${r}의 그림이 걸렸어요. ${r}도 웹툰 작가가 꿈이래요. "네 그림, 칸 나누는 게 멋지다."`,
    r => `중학교 만화 동아리 첫날, 옆자리에 앉은 사람이 ${r}이에요. 그새 그림이 훨씬 늘었어요.`,
    r => `청소년 웹툰 공모전 결선. 결선에 오른 다섯 명 중에 ${r}이(가) 있어요.`,
    (r, me) => me ? `같은 주에 나와 ${r}의 첫 연재가 시작됐어요. 독자들이 우리 둘 작품을 나란히 읽어요.` : `${r}의 첫 연재가 시작됐어요. 첫 화 마지막 장면에 우리 학교 운동장이 나와요.`,
    (r, me) => me ? `출판사에서 나와 ${r}에게 둘이 함께 그리는 작품을 제안했어요.` : `${r}의 웹툰이 애니메이션이 된대요. ${r}이(가) 나에게 도움을 청했어요.`,
    r => `${r}이(가) 말했어요. "우리 처음 만난 그 학교에서 만화 교실 열자."`,
  ],
  chef: [
    r => `어린이 요리 대회, 옆 조리대에서 ${r}이(가) 나와 같은 재료로 요리하고 있어요. ${r}도 요리사가 꿈이래요. "너 칼질 엄청 빠르다!"`,
    r => `중학교 요리 동아리 시식회에서 ${r}을(를) 다시 만났어요. ${r}의 접시가 제일 먼저 비었어요.`,
    r => `청소년 요리 경연 대회 결승. 마지막 두 조리대에 나와 ${r}이(가) 섰어요.`,
    (r, me) => me ? `내 식당 길 건너편에 ${r}의 식당이 문을 열었어요. 간판에 "어릴 적 그 대회에서 시작"이라고 쓰여 있어요.` : `${r}이(가) 식당을 열고, 첫 손님으로 나를 초대했어요.`,
    (r, me) => me ? `세계 요리 행사에 우리나라 주방이 두 곳 초대됐어요. 그 두 주방이 나와 ${r}의 주방이에요.` : `${r}이(가) 새 메뉴 이름을 지어 달래요. 우리 어릴 적 이야기를 넣고 싶대요.`,
    r => `${r}이(가) 말했어요. "우리 동네 아이들에게 요리 가르치는 교실, 같이 하자."`,
  ],
};
const RV_OPT = [
  [['"다음엔 더 연습해서 꼭 다시 겨뤄 보자!"', 's'], ['"어떻게 연습하는지 알려 줄래?"', 'l'], ['"우리 같이 연습할래?"', 't']],
  [['"이번엔 내가 먼저 해낼 거야. 지켜봐!"', 's'], ['"네가 잘하는 걸 나도 배우고 싶어. 비결이 뭐야?"', 'l'], ['"같은 팀으로 함께하자."', 't']],
  [['"결과가 어떻든, 오늘 내 최고를 보여 줄게."', 's'], ['"끝나면 서로 잘한 점 하나씩 말해 주자."', 'l'], ['"시작 전에 같이 파이팅 하자."', 't']],
  [['"좋은 경쟁자가 있어서 다행이야. 서로 더 잘하자."', 's'], ['"너를 보며 내 걸 고쳐 볼게. 너도 나한테 하나 알려 줘."', 'l'], ['"우리 둘이 함께 할 수 있는 일을 찾아보자."', 't']],
  [['"우리 둘 다 자기 최고를 보여 주자."', 's'], ['"네가 더 빛나게 내가 도울게."', 'l'], ['"둘이 함께 만든 걸로 보여 주자."', 't']],
  [['"좋아! 연습 계획은 내가 짤게. 아이들도 서로 겨루며 크게."', 's'], ['"좋아! 너는 가르치고, 나는 아이들 이야기를 들을게."', 'l'], ['"좋아! 우리 둘 이야기부터 들려주자."', 't']],
];
const RV_EFF = { s: { dream: 3, life: { happy: 1 } }, l: { st: { inquiry: 2 }, dream: 2 }, t: { life: { social: 3 }, dream: 2 } };
const RV_MSG = { s: '서로 눈빛이 반짝였다. 다음이 기다려졌다.', l: '서로 몰랐던 방법을 하나씩 알게 됐다.', t: '둘이 하니 힘든 연습도 웃으며 했다.' };
const RV_END = { s: '평생 서로를 키운 라이벌', l: '서로의 선생님이 된 두 사람', t: '처음부터 끝까지 한 팀' };
const RV_WK = [[26, 32], [33, 45], [50, 58]];
function rvS() { return S.rival; }
function rvName() {
  const used = S.friends.map(f => f.name);
  return pick(FRIEND_NAMES.filter(n => !used.includes(n) && n !== S.name)) || '한결';
}
function rvPrev() { const R = rvS(); return R && R.picks.length ? R.picks[R.picks.length - 1] : null; }
function rvTag(stage) {
  const R = rvS(), p = rvPrev();
  if (!R || !p) return `🤝 같은 꿈을 꾸는 친구`;
  return `📌 ${p.age}살 때 나는 ${R.name}에게: ${p.t.replace(/^"|"$/g, '')}`;
}
function rvMe() { const R = rvS(); return !!(S.wk && (S.wk.job === R.job || (S.wk.jobs || []).includes(R.job))); }
function rvOpts(stage) { return RV_OPT[stage].map(([t, k]) => ({ t, k, e: Object.assign({}, RV_EFF[k]), msg: RV_MSG[k] })); }
function rvPick(stage, i, age) {
  const R = rvS(), o = RV_OPT[stage][i];
  R.picks.push({ age, t: o[0], k: o[1] }); R.stage = stage + 1;
  if (stage === 5) {
    const cnt = { s: 0, l: 0, t: 0 }; R.picks.forEach(p => cnt[p.k]++); cnt[o[1]] += 1;
    const k = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    R.end = RV_END[k];
    S.log.push({ age, t: `🤝 ${R.name}와(과) ${R.end}` });
    (S.shine = S.shine || []).push({ age, icon: '🤝', t: `${R.name}와(과) ${R.end}` });
    if (typeof moment === 'function') moment('🤝', R.end, `${R.name}와(과) 처음 만난 지 ${age - R.picks[0].age}년. 같은 꿈이 두 사람을 평생 이어 줬어요.`);
  }
}

// ---------- 성장기 1~3번째 만남 ----------
const RV_GROW = [
  { id: 'rvMeet', age: [12, 13] }, { id: 'rvMeet2', age: [15, 17] }, { id: 'rvMeet3', age: [18, 19] },
].map((d, stage) => ({
  id: d.id, icon: '🤝', must: true, once: true, w: 1, rv: stage, talk: false,
  cond: s => {
    if (s.age < d.age[0] || s.age > d.age[1]) return false;
    if (stage === 0) return !S.rival && RV_JOBS.some(j => typeof dpOn === 'function' ? dpOn(j, s) : s.dream === j);
    return !!S.rival && !S.rival.end && (stage === 2 ? S.rival.stage >= 1 && S.rival.stage <= 2 : S.rival.stage === stage);
  },
  get title() {
    if (stage === 0 && !S.rival) { const j = RV_JOBS.find(x => x === S.dream) || 'athlete'; UI.rvPre = UI.rvPre || { name: rvName(), job: j }; return RV_TXT[j][0](UI.rvPre.name); }
    return RV_TXT[S.rival.job][stage](S.rival.name);
  },
  get choices() { return rvOpts(stage); },
}));
EVENTS.push(...RV_GROW);
choose = (f => function (i) {
  const ev = S.cur && S.cur.kind === 'event' ? EVENTS.find(e => e.id === S.cur.id) : null;
  if (ev && ev.rv != null) {
    if (ev.rv === 0 && !S.rival) { const pre = UI.rvPre || { name: rvName(), job: S.dream }; S.rival = { name: pre.name, job: pre.job, stage: 0, picks: [] }; UI.rvPre = null; S.log.push({ age: ageOf(S.turn), t: `🤝 같은 꿈을 꾸는 ${S.rival.name}을(를) 만남` }); }
    rvPick(ev.rv, i, ageOf(S.turn));
  }
  return f.apply(this, arguments);
})(choose);
PHASES.event = (f => function () {
  const h = f.apply(this, arguments);
  const ev = S.cur && S.cur.kind === 'event' ? EVENTS.find(e => e.id === S.cur.id) : null;
  if (!ev || ev.rv == null) return h;
  const h2 = h.replace('card event-card', 'card event-card rv-card');
  const i2 = h2.indexOf('<div class="ic">');
  return i2 < 0 ? h2 : h2.slice(0, i2) + `<div class="back-tag">${rvTag(ev.rv)}</div>` + h2.slice(i2);
})(PHASES.event);

// ---------- 직업 생활 4~6번째 만남 ----------
function rvDue() {
  const R = rvS(), w = S.wk;
  if (!R || R.end || !w || w.paused || w.switchNow) return false;
  if (R.stage < 3) R.stage = 3;
  const win = RV_WK[R.stage - 3], a = wkAge();
  if (a < win[0]) return false;
  if (a > win[1]) { R.stage++; return rvDue(); } // 그 나이를 지나쳤으면 다음 만남으로
  return w.t - (R.lastT == null ? -9 : R.lastT) >= 2;
}
wkPickEvent = (f => function () {
  const w = S.wk;
  if (w && w.ev !== 'second' && rvDue()) { w.ev = 'rv:' + S.rival.stage; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('rv:')) {
    if (UI.rvCache && UI.rvCache.ev === w.ev) return UI.rvCache.def;
    const st = +w.ev.slice(3), R = S.rival;
    return { icon: '🤝', title: RV_TXT[R.job][st](R.name, rvMe()), tag: rvTag(st), choices: rvOpts(st).map(o => ({ t: o.t, e: { life: (o.e.life || { happy: 2 }), st: o.e.st, mentor: st === 5 ? 1 : 0 }, msg: o.msg })) };
  }
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('rv:')) {
    const st = +w.ev.slice(3), def = wkEventDef();
    UI.rvCache = { ev: w.ev, def };
    rvPick(st, i, wkAge()); S.rival.lastT = w.t;
    try { return f.apply(this, arguments); } finally { UI.rvCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
PHASES.wkEvent = (f => function () {
  const h = f.apply(this, arguments), w = S.wk;
  if (!(w && typeof w.ev === 'string' && w.ev.startsWith('rv:'))) return h;
  return h.replace('<div class="card event-card">', '<div class="card event-card rv-card">');
})(PHASES.wkEvent);

// ---------- 오른쪽 패널·칭호·엔딩 ----------
sidePanel = (f => function () {
  const h = f.apply(this, arguments), R = S.rival;
  if (!R || S.phase === 'end') return h;
  const line = `<div class="card" style="font-size:15px">🤝 같은 꿈 친구: <b>${esc(R.name)}</b> (${job(R.job).icon} ${esc(job(R.job).name)}) · 만남 ${R.picks.length}/6</div>`;
  const at = h.lastIndexOf('<div class="card"><h3>친구');
  return at < 0 ? h + line : h.slice(0, at) + line + h.slice(at);
})(sidePanel);
TITLES.push({ id: 'rivalLife', name: '평생의 라이벌', g: '희귀', hint: '같은 꿈을 꾸는 친구를 여섯 번 만남' });
titleChecks = (f => function (give) { f.apply(this, arguments); if (S.rival && S.rival.end) give('rivalLife'); })(titleChecks);
endingCard = (f => function () {
  const h = f.apply(this, arguments), R = S.rival;
  if (!R || !R.picks.length) return h;
  return h + `<div class="card tale-end rv-end"><h3>🤝 같은 꿈을 꾼 친구, ${esc(R.name)}</h3>${R.end ? `<div class="te-title">${esc(R.end)}</div>` : ''}
    <div class="timeline">${R.picks.map(p => `<div><b>${p.age}살</b><span>${esc(p.t)}</span></div>`).join('')}</div></div>`;
})(endingCard);
