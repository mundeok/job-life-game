// 첫 사수 선배 → 내가 사수가 되는 날 (2026-12-17, 선생님 "이어서 ㄱㄱ")
// 처음 일을 시작한 해(진로 준비 중 합격했으면 그다음 해, 아니면 직업 생활 첫 턴)에 일을 가르쳐 줄 "사수" 선배를 만나
// 어떻게 배울지 고른다. 다음 단계에 오른 뒤 새로 온 신입의 사수가 되는 날 📌로 돌아온다(그때 배운 방식이 이어짐).
const SS_LAST = ['김', '이', '박', '최', '정', '강', '윤', '한', '오', '서'];
const SS_HOW = [
  { t: '모르는 건 그 자리에서 묻고, 대답을 수첩에 꼼꼼히 적는다', e: { st: { detail: 2 } }, did: '내 수첩을 날마다 봐 주며 빈칸을 채워 줬어요', msg: '수첩이 한 달 만에 반이나 찼어요. 선배가 "질문이 좋네" 하며 맨 뒤에 꿀팁을 적어 줬어요.' },
  { t: '선배가 일하는 모습을 옆에서 보고 그대로 따라 해 본다', main: 2, did: '옆에서 직접 보여 주고 내가 해 보게 했어요', msg: '처음엔 손이 느렸지만, 선배가 "그렇지, 그 순서야" 할 때마다 조금씩 빨라졌어요.' },
  { t: '점심마다 선배가 이 일을 하게 된 이야기를 듣는다', e: { st: { care: 1 }, life: { social: 4, happy: 2 } }, did: '점심마다 자기 신입 때 실수 이야기를 들려줬어요', msg: '선배도 첫해엔 실수투성이였대요. 그 말을 듣고 나니 마음이 한결 편해졌어요.' },
];
function ssS() { return S.sasu || null; }
function ssMake(jid, age) {
  S.sasu = { name: pick(SS_LAST) + pick(FRIEND_NAMES.filter(n => n !== S.name)), jid, age, k: null, back: false };
  return S.sasu;
}
function ssJob(jid) { return typeof wjob === 'function' ? wjob(jid) : job(jid); }
function ssSeedDef() {
  const P = ssS(), j = ssJob(P.jid), t = (typeof WK_TASKS !== 'undefined' && WK_TASKS[P.jid] && WK_TASKS[P.jid][0]) || null;
  const first = t ? `「${t[0]}」부터` : '기본부터';
  return {
    icon: '🧑‍🏫',
    title: `${j.icon} ${j.name} 첫해, 나에게 일을 하나하나 가르쳐 줄 "사수"(일을 맡아 가르쳐 주는 선배) ${P.name} 선배가 생겼어요. "${first} 차근차근 해 보자. 어떻게 배우는 게 편해?"`,
    choices: SS_HOW.map(h => ({ t: h.t, e: h.main ? { st: { [j.main || 'detail']: h.main } } : h.e, msg: h.msg })),
  };
}
function ssBackDef() {
  const P = ssS(), w = S.wk, j = ssJob(w.job), h = SS_HOW[P.k] || SS_HOW[0], rk = P.rk || (P.rk = pick(FRIEND_NAMES.filter(n => n !== S.name && n !== P.name.slice(1))));
  const same = [
    { t: '신입에게 질문 수첩을 하나 선물하고, 날마다 빈칸을 같이 채운다', e: { st: { detail: 1, care: 2 } }, msg: `${rk} 신입이 수첩 맨 앞에 "${P.name} 선배 → 내 사수 → 나"라고 적었어요. 이어지는 게 신기했어요.` },
    { t: '내가 먼저 해 보이고, 신입이 직접 해 보게 옆에서 기다린다', e: { st: { [j.main || 'detail']: 1, lead: 2 } }, msg: `${rk} 신입의 손이 떨렸지만 끝까지 기다렸어요. 해낸 순간 둘 다 웃었어요.` },
    { t: '점심 자리에서 내 신입 때 실수 이야기를 먼저 꺼낸다', e: { st: { care: 2 }, life: { social: 3 } }, msg: `${rk} 신입이 "선배도요?" 하며 긴장을 풀었어요. 다음 날부터 질문이 많아졌어요.` },
  ][P.k] || null;
  return {
    icon: '🌱', tag: `📌 ${P.age}살 때 내 사수 ${P.name} 선배는 ${h.did}`,
    title: `이제 나도 사수가 됐어요! 신입 ${rk}이(가) 첫 출근을 해서 잔뜩 긴장한 얼굴로 서 있어요`,
    choices: [
      same,
      { t: '내가 신입 때 가장 헷갈렸던 것부터 정리해서 알려 준다', e: { st: { inquiry: 1, detail: 1 }, perf: 1 }, msg: '정리해 보니 한 장짜리 안내서가 됐어요. 팀 모두가 그 종이를 썼어요.' },
      { t: `오랜만에 ${P.name} 선배에게 전화해 신입 가르치는 비법을 묻는다`, e: { life: { social: 4, happy: 3 } }, msg: `${P.name} 선배가 크게 웃었어요. "드디어 네가 사수구나! 그냥 네가 받은 만큼만 해 주면 돼."` },
    ].filter(Boolean),
  };
}
// 진로 준비 중 일을 시작한 다음 해
YA_EVENTS.push({ id: 'ya_sasu', cond: () => false, get icon() { return ssSeedDef().icon; }, get title() { return ssSeedDef().title; }, get choices() { return ssSeedDef().choices; } });
yaPickEvent = (f => function () {
  const y = S.ya;
  if (y && !isMil() && y.job && y.t >= 1 && (y.workYears || 0) <= 1 && !ssS() && !y.done.includes('ya_sasu')) {
    ssMake(y.job, yaAge()); y.ev = 'ya_sasu'; y.evFriend = 0;
    S.phase = 'yaEvent'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(yaPickEvent);
yaChoose = (f => function (i) {
  const y = S.ya;
  if (y && y.ev === 'ya_sasu' && ssS()) { S.sasu.k = +i; S.log.push({ age: yaAge(), t: `🧑‍🏫 첫 사수 ${S.sasu.name} 선배를 만남` }); }
  return f.apply(this, arguments);
})(yaChoose);
// 직업 생활: 처음 일을 시작했으면 첫 사수, 다음 단계에 오르면 내가 사수
function ssSeedDue() { const w = S.wk; return w && !w.paused && !ssS() && w.level === 0 && w.t <= 2 && w.ev !== 'second'; }
function ssBackDue() { const w = S.wk, P = ssS(); return w && !w.paused && P && P.k != null && !P.back && w.level >= 1 && wkAge() - P.age >= 2; }
wkPickEvent = (f => function () {
  if (ssBackDue()) { S.wk.ev = 'ssb'; S.phase = 'wkEvent'; save(); render(); return; }
  if (ssSeedDue()) { ssMake(S.wk.job, wkAge()); S.wk.ev = 'ss'; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && w.ev === 'ss') return UI.ssCache || ssSeedDef();
  if (w && w.ev === 'ssb') return UI.ssCache || ssBackDef();
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk, P = ssS();
  if (w && (w.ev === 'ss' || w.ev === 'ssb') && P) {
    UI.ssCache = w.ev === 'ss' ? ssSeedDef() : (UI.ssCache || ssBackDef());
    if (w.ev === 'ss') { P.k = +i; S.log.push({ age: wkAge(), t: `🧑‍🏫 첫 사수 ${P.name} 선배를 만남` }); }
    else { P.back = true; S.log.push({ age: wkAge(), t: '🌱 처음으로 신입의 사수가 됨' }); }
    try { return f.apply(this, arguments); } finally { UI.ssCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
// 2026-12-18 선생님: "축구선수인데 사수 이야기?" → 선수(운동선수·프로게이머)는 "나를 챙겨 주는 선배 선수"·"신인"·"훈련"으로
const SS_SPORT = [
  ['나에게 일을 하나하나 가르쳐 줄 "사수"(일을 맡아 가르쳐 주는 선배) ', '숙소와 훈련장에서 나를 챙겨 줄 '], ['선배가 생겼어요', '선배 선수가 생겼어요'],
  ['모르는 건 그 자리에서 묻고, 대답을 수첩에 꼼꼼히 적는다', '모르는 건 훈련 중에 바로 묻고, 숙소에 돌아와 훈련 노트에 꼼꼼히 적는다'],
  ['선배가 일하는 모습을', '선배가 훈련하는 모습을'], ['점심마다 선배가 이 일을 하게 된 이야기를 듣는다', '밥 먹을 때마다 선배가 프로 선수가 된 이야기를 듣는다'],
  ['수첩이 한 달 만에', '훈련 노트가 한 달 만에'], ['처음엔 손이 느렸지만', '처음엔 몸이 따라가지 못했지만'],
  ['내 수첩을 날마다', '내 훈련 노트를 날마다'], ['점심마다 자기 신입 때', '밥 먹을 때마다 자기 신인 때'],
  ['이제 나도 사수가 됐어요!', '이제 나도 후배를 챙기는 선배 선수가 됐어요!'], ['첫 출근을 해서', '첫 훈련에 나와서'],
  ['→ 내 사수 →', '→ 내 선배 →'], ['내 사수 ', '나를 챙겨 준 '], ['질문 수첩', '훈련 노트'], ['점심 자리에서', '밥 자리에서'],
  ['신입 가르치는 비법', '후배 챙기는 법'], ['드디어 네가 사수구나', '드디어 네가 선배구나'], ['팀 모두가 그 종이를 썼어요', '후배들이 모두 그 종이를 돌려 봤어요'],
  ['헷갈렸던 것부터', '헷갈렸던 팀 전술과 숙소 규칙부터'], ['신입', '신인'],
];
function ssIsSport(jid) { return jid === 'athlete' || jid === 'gamer'; }
function ssSportFix(d, jid) {
  if (!d || !ssIsSport(jid)) return d;
  const fx = s => { let o = String(s); for (const [a, b] of SS_SPORT) o = o.split(a).join(b); return o; };
  return Object.assign({}, d, { title: fx(d.title), tag: d.tag && fx(d.tag), choices: d.choices.map(c => Object.assign({}, c, { t: fx(c.t), msg: c.msg && fx(c.msg) })) });
}
ssSeedDef = (f => function () { const d = f.apply(this, arguments), P = ssS(); d.title = d.title.replace(/「경기 출전」부터|「[^」]*」부터/, m => P && ssIsSport(P.jid) ? '팀 훈련 순서부터' : m); return ssSportFix(d, P && P.jid); })(ssSeedDef);
ssBackDef = (f => function () { return ssSportFix(f.apply(this, arguments), S.wk && S.wk.job); })(ssBackDef);
// 피드 기록 말도 선수답게
wkChoose = (f => function () {
  const n = S.log.length, r = f.apply(this, arguments), w = S.wk;
  if (w && ssIsSport(w.job)) for (let i = n; i < S.log.length; i++) S.log[i].t = S.log[i].t.replace('첫 사수', '나를 챙겨 줄 선배 선수').replace('처음으로 신입의 사수가 됨', '처음으로 후배를 챙기는 선배가 됨');
  return r;
})(wkChoose);
yaChoose = (f => function () {
  const n = S.log.length, r = f.apply(this, arguments), y = S.ya;
  if (y && ssIsSport(y.job)) for (let i = n; i < S.log.length; i++) S.log[i].t = S.log[i].t.replace('첫 사수', '나를 챙겨 줄 선배 선수');
  return r;
})(yaChoose);
