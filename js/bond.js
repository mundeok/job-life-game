// 인연 수첩 (2026-12-17, Claude · 선생님 결정: 데이터·로직은 Claude, 초상화·수첩 디자인은 GPT가 나중에)
// 한평생 만난 사람(어릴 적 친구 3명·같은 꿈 라이벌·첫 사수·내가 가르친 신입)을 한 권의 수첩에 모은다.
//  1) 사람마다 자기 인생이 있다: 스무 살이 되면 친구·라이벌의 앞날(직업·이사·가족·가게·은퇴 …)을 정해 두고,
//     그 나이가 되면 "📮 ○○ 소식"으로 인생 피드에 알려 준다(한 턴에 2개까지).
//  2) 어른이 되면 우정이 조금씩 멀어진다(직업 생활 한 턴에 -1, 단짝은 그대로). 많이 멀어지면
//     "오랜만에 ○○ 생각이 났어요" 장면(wk_bondCall)에서 다시 연락할지 고른다(한 판 2번까지).
//  3) 은퇴 뒤 75살 무렵 "내 인생의 사람들" 모임(rt_bondMeet): 수첩 속 사람들이 실제 기록대로 모인다.
// 화면: 오른쪽 패널 "📒 인연 수첩" 버튼 → 수첩 창(bondOpen). GPT가 꾸밀 수 있게 자료는 bondView(), 그림은 bondPortrait()로만 만든다.
// 상태: S.bond = { p: { 사람id: {...} }, order: [], made: 앞날을 정했는지, calls: 다시 연락 장면 수, meet: 모임 결과 }
'use strict';

const BOND_KIND = {
  friend: { label: '어릴 적 친구', icon: '🧒' },
  desk: { label: '1학년 첫 짝꿍', icon: '✏️' },
  rival: { label: '같은 꿈 라이벌', icon: '🏁' },
  sasu: { get label() { return (typeof ssIsSport === 'function' && S && S.sasu && ssIsSport(S.sasu.jid)) ? '나를 챙겨 준 선배 선수' : '첫 사수 선배'; }, icon: '🧑‍🏫' },
  junior: { get label() { return (typeof ssIsSport === 'function' && S && S.sasu && ssIsSport(S.sasu.jid)) ? '내가 챙긴 후배 선수' : '내가 가르친 신입'; }, icon: '🌱' },
};
function bondS() { return S.bond || (S.bond = { p: {}, order: [], made: false, calls: 0, meet: null }); }
function bondHash(t) { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function bondLook(name) { const h = bondHash(name); return { face: h % 6, hair: (h >> 3) % 8, color: (h >> 6) % 6, acc: (h >> 9) % 4 }; }
function bondAdd(pid, o) {
  const B = bondS(); if (B.p[pid]) return B.p[pid];
  B.p[pid] = Object.assign({ pid, life: [], plan: [], close: 50, look: bondLook(o.name) }, o); B.order.push(pid);
  return B.p[pid];
}
function bondNowAge() {
  if (!S) return 0;
  if (S.rt && typeof rtAge === 'function') return rtAge();
  if (S.wk && typeof wkAge === 'function') return wkAge();
  if (S.ya && typeof yaAge === 'function') return yaAge();
  return S.turn >= 0 ? ageOf(S.turn) : 7;
}
// 지금까지 생긴 사람을 수첩에 옮긴다(여러 번 불러도 같다)
function bondSync() {
  if (!S || !S.friends) return;
  const B = bondS(), dk = S.desk && S.desk.fi;
  S.friends.forEach((f, i) => {
    const p = bondAdd('f' + i, { kind: i === dk && S.desk.k != null ? 'desk' : 'friend', name: f.name, since: 8, how: i === dk && S.desk.k != null ? '1학년 첫날 옆자리에 앉았어요' : '같은 동네에서 함께 자랐어요', fi: i });
    if (i === dk && S.desk.k != null && p.kind !== 'desk') { p.kind = 'desk'; p.how = '1학년 첫날 옆자리에 앉았어요'; }
  });
  if (S.rival && S.rival.name) {
    const R = S.rival, p = bondAdd('rv', { kind: 'rival', name: R.name, since: (R.picks[0] && R.picks[0].age) || 12, how: `${job(R.job) ? job(R.job).name : '같은'} 꿈을 꾸다 대회에서 만났어요`, dream: R.job });
    p.close = Math.min(95, 45 + R.picks.length * 8);
  }
  if (S.sasu && S.sasu.k != null) bondAdd('ss', { kind: 'sasu', name: S.sasu.name, since: S.sasu.age, how: (typeof ssIsSport === 'function' && S && S.sasu && ssIsSport(S.sasu.jid)) ? '프로 첫해 숙소와 훈련장에서 나를 챙겨 준 선배예요' : '처음 일을 배울 때 곁에 있어 준 선배예요', job: S.sasu.jid, close: 55, older: 6 });
  if (S.sasu && S.sasu.back && S.sasu.rk) bondAdd('jr', { kind: 'junior', name: S.sasu.rk, since: bondNowAge(), how: (typeof ssIsSport === 'function' && S && S.sasu && ssIsSport(S.sasu.jid)) ? '내가 선배가 되어 처음 챙긴 신인 후배예요' : '내가 사수가 되어 처음 가르친 신입이에요', job: S.wk && S.wk.job, close: 50, older: -8 });
}
function bondClose(p) { return p.fi != null && S.friends[p.fi] ? S.friends[p.fi].score : p.close; }

// ---------- 1) 사람마다 자기 인생 ----------
const BOND_LIFE = [ // [키, 나이 범위, 확률, 글]  {job} 그 사람 직업, {city} 이사 간 곳, {dream} 어릴 적 꿈
  ['move', [29, 45], 0.45, '{city}(으)로 이사했대요. 새 동네 사진을 보내왔어요.'],
  ['family', [28, 38], 0.55, '소중한 사람과 가족이 되었대요.'],
  ['kid', [31, 44], 0.5, '아이가 태어났대요. 이름을 정하느라 한 달을 고민했대요.', 'family'],
  ['award', [33, 52], 0.35, '{job} 일로 상을 받았대요. 수상 소감에 어릴 적 이야기를 했대요.'],
  ['shop', [35, 55], 0.2, '오래 꿈꾸던 작은 가게를 열었대요.'],
  ['study', [32, 50], 0.25, '일하면서 대학원 공부를 다시 시작했대요.'],
  ['abroad', [30, 48], 0.2, '외국에서 2년 동안 일하고 돌아왔대요.'],
  ['late', [42, 56], 0.3, '어릴 적 꿈 {dream}에 다시 도전하기 시작했대요.', 'notDream'],
  ['marathon', [40, 60], 0.25, '마라톤을 처음으로 끝까지 달렸대요.'],
  ['retire', [58, 63], 1, '{job} 일을 마치고 은퇴했대요. 마지막 날 사진을 보내왔어요.'],
  ['grand', [63, 74], 0.6, '손주가 생겼대요. 사진 속 아기가 어릴 적 얼굴과 똑 닮았어요.', 'kid'],
  ['garden', [64, 80], 0.35, '시골에 작은 텃밭을 얻어 채소를 기른대요.'],
];
function bondJobName(id) { const j = id && (typeof wjob === 'function' ? wjob(id) : job(id)); return j ? j.name : '자기'; }
function bondMakeLives() {
  const B = bondS(); if (B.made) return; B.made = true; bondSync();
  const cities = typeof SIDO !== 'undefined' ? SIDO.map(s => s.name) : ['부산', '제주', '강원'];
  for (const pid of B.order) {
    const p = B.p[pid];
    if (p.kind === 'sasu' || p.kind === 'junior') continue;
    if (p.fi != null) { const f = S.friends[p.fi]; if (!f.job) f.job = Math.random() < 0.55 ? f.dream : pick(JOBS).id; p.job = f.job; p.dream = f.dream; }
    else if (p.kind === 'rival') { p.job = p.dream; } // 라이벌 만남 장면(rival.js)은 같은 일을 하는 사람으로 그린다
    const start = 22 + rnd(6);
    p.plan.push({ age: start, k: 'job', t: p.job === p.dream ? `꿈이던 ${bondJobName(p.job)}이(가) 됐대요!` : `${bondJobName(p.job)} 일을 시작했대요. (어릴 적 꿈은 ${bondJobName(p.dream)})` });
    const got = {};
    for (const [k, [a, b], pr, t, need] of BOND_LIFE) {
      if (need === 'notDream' ? p.job === p.dream : need && !got[need]) continue;
      if (Math.random() >= pr) continue;
      got[k] = 1;
      p.plan.push({ age: a + rnd(b - a + 1), k, t: t.replace('{city}', pick(cities)).replace('{job}', bondJobName(p.job)).replace('{dream}', bondJobName(p.dream)) });
    }
    p.plan.sort((x, y) => x.age - y.age);
  }
}
// 그 나이가 된 소식을 이번 턴 이야기에 넣는다
function bondNews(msgs) {
  if (!S || !S.bond || !S.bond.made) return;
  const B = S.bond, now = bondNowAge(); let n = 0;
  for (const pid of B.order) {
    const p = B.p[pid];
    for (const x of p.plan) {
      if (x.done || x.age > now || n >= 2) continue;
      x.done = true; n++;
      p.life.push({ age: x.age, t: x.t, k: x.k });
      if (msgs) msgs.push(`📮 ${p.name} 소식: ${x.t}`);
    }
  }
}

// ---------- 2) 멀어지는 우정과 다시 연락 ----------
function bondDrift() {
  if (!S.wk) return;
  S.friends.forEach((f, i) => { if (!f.moved && i !== S.bf && f.score > 5) f.score = Math.max(5, f.score - 1); });
}
function bondCallWho() {
  const B = bondS();
  const L = activeFriends().filter(i => S.friends[i].score < 30 && !(B.asked || []).includes(i));
  return L.length ? L.sort((a, b) => S.friends[a].score - S.friends[b].score)[0] : null;
}
function bondMemory(i) {
  const p = bondS().p['f' + i];
  if (p && p.kind === 'desk') return '1학년 첫날 지우개를 나눠 쓰던';
  const f = S.friends[i];
  return f.score >= 15 ? '학교 끝나고 늘 같이 집에 가던' : '같은 반에서 웃고 떠들던';
}
WK_EVENTS.push({
  id: 'wk_bondCall', icon: '📒', w: 6,
  get title() { const i = bondCallWho(), f = i != null ? S.friends[i] : null; return f ? `오랜만에 ${f.name} 생각이 났어요. 마지막으로 연락한 게 언제였더라?` : '오랜만에 어릴 적 친구 생각이 났어요'; },
  get tag() { const i = bondCallWho(); return i != null ? `📒 ${bondMemory(i)} 친구 · 인연 수첩` : ''; },
  cond: () => wkAge() >= 30 && bondS().calls < 2 && bondCallWho() != null,
  friendPick: () => bondCallWho(),
  choices: [
    { t: '주말에 기차를 타고 직접 찾아간다', e: { friend: 22, life: { happy: 4, social: 4 } }, cash: -300000, msg: '{friend}이(가) 역 앞에서 손을 흔들었다. 몇십 년이 지났는데도 웃는 얼굴은 그대로였다.' },
    { t: '전화를 걸어 한 시간 동안 옛날이야기를 한다', e: { friend: 14, life: { happy: 3 } }, msg: '"야, 너 목소리 그대로다!" 한 시간이 금방 지나갔다.' },
    { t: '생일에 짧은 메시지와 그때 사진 한 장을 보낸다', e: { friend: 7, life: { social: 2 } }, msg: '{friend}이(가) 사진을 보고 "이거 어디서 찾았어?" 하며 길게 답장을 보냈다.' },
  ],
});
// 이야기 감독(pace.js): 큰 장면 다음 턴, 가족 고민처럼 먼저 나올 수 있는 평소 장면으로
if (typeof PACE_LIFE !== 'undefined') PACE_LIFE.push('wk_bondCall');
// 제목의 친구와 결과 글·기록의 친구를 같게(이야기 감독이 고른 해엔 다른 친구가 기록돼 같은 친구가 두 번 나오던 것, 2026-12-18)
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && w.ev === 'wk_bondCall' && !w.bcFix) { const who = bondCallWho(); if (who != null) { w.evFriend = who; w.bcFix = 1; } }
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && w.ev === 'wk_bondCall') {
    const B = bondS(); B.calls++; (B.asked = B.asked || []).push(w.evFriend);
    const p = B.p['f' + w.evFriend]; if (p) p.life.push({ age: wkAge(), t: ['직접 찾아가 만났어요', '전화로 한 시간 이야기했어요', '생일 메시지를 주고받았어요'][+i] || '다시 연락했어요', k: 'call', me: 1 });
    w.bcFix = 0;
    const r = f.apply(this, arguments);
    if (B.calls < 2) w.done = w.done.filter(x => x !== 'wk_bondCall');
    return r;
  }
  return f.apply(this, arguments);
})(wkChoose);
wkEndTurn = (f => function () {
  try { bondSync(); if (S.wk && !S.wk.paused) bondDrift(); bondNews(S.rep && S.rep.msgs); } catch (e) { /* 수첩이 게임을 멈추지 않게 */ }
  return f.apply(this, arguments);
})(wkEndTurn);
if (typeof yaEndYear === 'function') yaEndYear = (f => function () {
  try { bondMakeLives(); bondNews(S.rep && S.rep.msgs); } catch (e) {}
  return f.apply(this, arguments);
})(yaEndYear);
rtEndTurn = (f => function () {
  try { bondSync(); bondNews(S.rep && S.rep.msgs); } catch (e) {}
  return f.apply(this, arguments);
})(rtEndTurn);
startWork = (f => function () { const r = f.apply(this, arguments); try { bondMakeLives(); } catch (e) {} return r; })(startWork);

// ---------- 3) 은퇴 뒤 "내 인생의 사람들" 모임 ----------
function bondPeopleAtMeet() {
  bondSync(); const B = bondS();
  return B.order.map(pid => B.p[pid]).filter(p => !(p.fi != null && S.friends[p.fi].moved && bondClose(p) < 20));
}
function bondLine(p) {
  const last = p.life.filter(x => !x.me).slice(-1)[0];
  return `${BOND_KIND[p.kind].icon} ${p.name}(${BOND_KIND[p.kind].label}) — ${last ? last.t.replace(/대요[.!]?.*$/, '대요') : `${bondJobName(p.job)} 일을 했어요`}`;
}
RT_EVENTS.push({
  id: 'rt_bondMeet', icon: '📒',
  get title() { const n = bondPeopleAtMeet().length; return `${rtAge()}살 생일, 인연 수첩 속 사람 ${n}명이 한자리에 모였어요`; },
  cond: () => S.rt && S.rt.t >= 5 && !S.bond?.meet,
  get choices() {
    const L = bondPeopleAtMeet(), far = L.filter(p => bondClose(p) < 25);
    return [
      { t: '한 사람 한 사람 곁에 앉아 그동안의 이야기를 듣는다', e: { life: { social: 6, happy: 4 } }, msg: `${L.slice(0, 3).map(p => p.name).join(', ')}… 모두의 이야기를 듣다 보니 밤이 깊었다.`, bond: 'talk' },
      { t: '다 같이 사진 한 장을 찍어 수첩 맨 앞에 붙인다', e: { life: { happy: 7 } }, msg: '사진 속에 여덟 살부터 지금까지의 내가 모두 들어 있는 것 같았다.', bond: 'photo' },
      far.length
        ? { t: `한동안 연락이 끊겼던 ${far[0].name}에게 먼저 다가가 손을 잡는다`, e: { life: { social: 5, happy: 5 } }, msg: `${far[0].name}의 눈가가 붉어졌다. "나도 네 생각 많이 했어."`, bond: 'far' }
        : { t: '다음 모임은 내가 준비하겠다고 약속한다', e: { st: { lead: 2 }, life: { social: 4 } }, msg: '수첩 마지막 장에 다음 모임 날짜를 적었다.', bond: 'next' },
    ];
  },
});
rtChoose = (f => function (i) {
  const r = S.rt;
  if (!(r && r.ev === 'rt_bondMeet')) return f.apply(this, arguments);
  // 고른 선택을 먼저 정해 두고(우정이 바뀌면 선택지 글이 바뀌므로) 원래 진행 뒤에 수첩에 적는다
  const ev = RT_EVENTS.find(e => e.id === 'rt_bondMeet'), c = ev.choices[i], L = bondPeopleAtMeet(), B = bondS(), age = rtAge();
  const far = L.filter(x => bondClose(x) < 25)[0];
  B.meet = { age, k: c.bond, n: L.length, who: L.map(p => p.pid) };
  S.log.push({ age, t: `📒 "내 인생의 사람들" ${L.length}명과 한자리에` });
  (S.shine = S.shine || []).push({ age, icon: '📒', t: `인생의 사람들 ${L.length}명이 모인 날` });
  const res = f.apply(this, arguments);
  L.forEach(p => { const up = c.bond === 'talk' ? 8 : 4; if (p.fi != null) addFriend(p.fi, up); else p.close = Math.min(100, p.close + up); p.life.push({ age, t: '"내 인생의 사람들" 모임에서 다시 만났어요', k: 'meet', me: 1 }); });
  if (c.bond === 'far' && far) { if (far.fi != null) addFriend(far.fi, 25); else far.close = Math.min(100, far.close + 25); }
  return res;
})(rtChoose);
// 75살 무렵 꼭: 그 턴엔 모임만 고르게 한다(10% 쉬는 턴도 다음 턴으로 미뤄질 뿐)
rtPlanGo = (f => function () {
  const r = S.rt;
  if (r && r.t >= 5 && !bondS().meet && !r.done.includes('rt_bondMeet') && bondPeopleAtMeet().length >= 2) {
    const keep = RT_EVENTS.splice(0, RT_EVENTS.length), mine = keep.find(e => e.id === 'rt_bondMeet');
    RT_EVENTS.push(mine);
    try { return f.apply(this, arguments); } finally { RT_EVENTS.splice(0, RT_EVENTS.length, ...keep); }
  }
  return f.apply(this, arguments);
})(rtPlanGo);

// ---------- 화면: 수첩 (GPT가 디자인을 바꿀 때는 bondView·bondPortrait·.bond-book만 쓰면 된다) ----------
// 사람 한 명의 화면용 자료
function bondView() {
  if (!S) return [];
  bondSync();
  const B = bondS(), me = bondNowAge();
  return B.order.map(pid => {
    const p = B.p[pid], close = bondClose(p), st = typeof friendStage === 'function' ? friendStage(close) : { name: '', icon: '' };
    return {
      pid, kind: p.kind, role: BOND_KIND[p.kind].label, icon: BOND_KIND[p.kind].icon, name: p.name,
      age: Math.max(1, me + (p.older || 0)), since: p.since, how: p.how, close, stage: st.name, stageIcon: st.icon,
      far: close < 25, moved: p.fi != null && !!S.friends[p.fi].moved, bf: p.fi != null && p.fi === S.bf,
      job: p.job ? bondJobName(p.job) : null, dream: p.dream ? bondJobName(p.dream) : null,
      look: p.look, life: p.life.slice(), next: p.plan.some(x => !x.done),
    };
  });
}
// 초상화 자리: 지금은 이모지 동그라미. GPT 그림이 생기면 이 함수만 바꾸면 된다(예: assets/portrait/…).
function bondPortrait(v) {
  const stage = v.age < 14 ? '🧒' : v.age < 20 ? '🧑' : v.age < 60 ? '🧑‍💼' : '🧓';
  return `<div class="bond-face look-${v.look.face} hair-${v.look.hair} col-${v.look.color}" data-pid="${v.pid}" aria-hidden="true">${stage}</div>`;
}
function bondBookHtml() {
  const L = bondView();
  const card = v => `<div class="bond-person ${v.far ? 'far' : ''} kind-${v.kind}">
    ${bondPortrait(v)}
    <div class="bond-info"><div class="bond-name"><b>${esc(v.name)}</b> <small>${v.icon} ${v.role}${v.bf ? ' · 🤞 단짝' : ''}${v.moved ? ' · ✉️ 멀리 이사' : ''}</small></div>
      <div class="bond-how">${v.since}살 · ${esc(v.how)}</div>
      ${v.job ? `<div class="bond-job">💼 ${esc(v.job)}${v.dream && v.dream !== v.job ? ` <small>(어릴 적 꿈: ${esc(v.dream)})</small>` : ''}</div>` : ''}
      <div class="bond-close"><span class="bar"><b style="width:${Math.min(100, v.close)}%"></b></span> ${v.stageIcon} ${v.stage}${v.far ? ' · 연락이 뜸해졌어요' : ''}</div>
      ${v.life.length ? `<ul class="bond-life">${v.life.slice(-4).map(x => `<li><i>${x.age}살</i> ${esc(x.t)}</li>`).join('')}</ul>` : ''}
    </div></div>`;
  return `<div class="bond-book" role="dialog" aria-label="인연 수첩"><div class="bond-paper">
    <div class="bond-head"><h2>📒 인연 수첩</h2><button class="btn" data-a="bondClose">닫기 ✕</button></div>
    <p class="muted">한평생 만난 사람들이에요. 소식은 그 사람의 나이가 되면 하나씩 도착해요.</p>
    ${L.length ? L.map(card).join('') : '<p>아직 수첩이 비어 있어요.</p>'}</div></div>`;
}
Object.assign(ACTIONS, {
  bondOpen() { document.querySelector('.bond-book')?.remove(); document.body.insertAdjacentHTML('beforeend', typeof josaFix === 'function' ? josaFix(bondBookHtml()) : bondBookHtml()); },
  bondClose() { document.querySelector('.bond-book')?.remove(); },
});
sidePanel = (f => function () {
  const h = f.apply(this, arguments);
  try {
    bondSync(); const n = bondS().order.length;
    if (!n || S.turn < 0) return h;
    const news = S.bond.made ? bondS().order.reduce((a, pid) => a + S.bond.p[pid].life.filter(x => !x.me).length, 0) : 0;
    return h.replace(/<\/aside>\s*$/, `<div class="card bond-entry"><button class="btn" data-a="bondOpen">📒 인연 수첩 · ${n}명${news ? ` · 📮 ${news}` : ''}</button></div></aside>`);
  } catch (e) { return h; }
})(sidePanel);
// 엔딩 요약 카드에 한 줄
if (typeof lifeSummaryCard === 'function') lifeSummaryCard = (f => function () {
  const h = f.apply(this, arguments);
  try {
    if (!h || !S.bond) return h;
    const L = bondView(), near = L.filter(v => v.close >= 40).length, M = S.bond.meet;
    const line = `<div class="bond-sum">📒 인연 수첩 ${L.length}명 · 끝까지 가까웠던 사람 ${near}명${M ? ` · ${M.age}살에 ${M.n}명이 한자리에` : ''}</div>`;
    return h + line;
  } catch (e) { return h; }
})(lifeSummaryCard);
