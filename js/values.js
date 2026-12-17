// 스무 살에 고른 "중요한 가치"가 돌아오는 날 (2026-12-17, 선생님 "이어서 ㄱㄱ")
// 진로 준비 첫 화면에서 고른 가치 2개(돈·보람·시간 여유·좋아하는 일, S.ya.values)가 그 뒤로 다시 나오지 않았다.
// 직업 생활 30~40살에 한 번: 지금 내 일이 그 가치와 얼마나 맞는지(★)를 보여 주고, 어떻게 할지 고른다(📌).
const VL_DO = {
  money: ['자격증을 따서 한 단계 올라갈 준비를 한다', { perf: 2, st: { detail: 2 } }, '퇴근 뒤 자격증 책을 펼쳤다. 1년 뒤 월급 명세서 숫자가 달라졌다.'],
  meaning: ['일 속에서 누군가를 직접 돕는 일을 맡겠다고 말한다', { st: { care: 3 }, life: { happy: 3 } }, '처음 맡은 일에서 "덕분이에요"라는 말을 들었다. 그 한마디가 오래 남았다.'],
  time: ['일정을 정리해 저녁 시간을 꼭 지킨다', { life: { health: 4, happy: 3 } }, '저녁 7시, 노을을 보며 집에 걸어가는 날이 늘었다.'],
  fit: ['내가 좋아하는 쪽 일을 더 맡겠다고 팀에 말한다', { st: { creative: 2 }, life: { happy: 3 } }, '좋아하는 일을 하니 시간이 금방 갔다. 결과도 더 좋았다.'],
};
function vlS() { return S.vals || (S.vals = { done: false }); }
function vlStars(jid) {
  try { if (typeof valStars === 'function' && typeof yaJob === 'function' && yaJob(jid)) return valStars(jid); } catch (e) { /* 회사원·두 번째 진로 */ }
  return { money: 2, meaning: 2, time: 2, fit: jid === S.dream ? 3 : 2 };
}
function vlDue() {
  const w = S.wk, V = vlS(); if (!w || w.paused || w.ev === 'second' || V.done) return false;
  const vals = (S.ya && S.ya.values) || []; if (!vals.length) return false;
  const a = wkAge(); return a >= 30 && a <= 40 && w.t >= 3 && (a >= 38 || Math.random() < 0.35);
}
function vlDef() {
  const w = S.wk, j = wjob(w.job), vals = S.ya.values, st = vlStars(w.job);
  const vs = vals.map(k => YA_VALUES.find(x => x.id === k)).filter(Boolean);
  const stars = vs.map(v => `${v.icon} ${v.name} ${'★'.repeat(st[v.id] || 1)}${'☆'.repeat(3 - (st[v.id] || 1))}`).join(' · ');
  const low = vs.slice().sort((a, b) => (st[a.id] || 1) - (st[b.id] || 1))[0];
  const avg = vs.reduce((s, v) => s + (st[v.id] || 1), 0) / vs.length;
  const tag = `📌 20살 때 나는 ${vs.map(v => `${v.icon} ${v.name}`).join('·')}이(가) 중요하다고 골랐어요`;
  const choices = avg >= 2.5 ? [
    { t: '지금 이 길을 더 깊게 판다', e: { perf: 2, st: { [j.main || 'detail']: 2 } }, msg: '20살의 나에게 "잘 골랐어"라고 말해 주고 싶었다.' },
    { t: '이 가치를 후배들에게도 나눠 준다', e: { st: { care: 2, lead: 1 }, life: { social: 3 } }, msg: '후배가 물었다. "선배는 일할 때 뭐가 제일 중요해요?" 나는 망설이지 않았다.' },
    { t: '일기장에 가치를 하나 더 적는다', e: { life: { happy: 4 } }, msg: '스무 살 때보다 소중한 것이 하나 늘어 있었다.' },
  ] : [
    { t: VL_DO[low.id][0], e: VL_DO[low.id][1], msg: VL_DO[low.id][2] },
    { t: '"스무 살의 나와 지금의 나는 달라도 괜찮아" 가치를 다시 적는다', e: { life: { happy: 5 } }, msg: '새로 적은 가치 옆에 오늘 날짜를 적었다. 마음이 가벼워졌다.' },
    { t: '주말마다 그 가치에 맞는 일을 따로 해 본다', e: { life: { happy: 3, social: 3 } }, msg: `주말의 ${low.name}이(가) 평일의 나에게도 힘이 됐다.` },
  ];
  return { icon: '🧭', tag, title: `오래된 일기장에서 20살에 쓴 「나에게 중요한 것」을 찾았어요. 지금 내 일(${j.icon} ${j.name})은 어떨까요? ${stars}`, choices };
}
wkPickEvent = (f => function () {
  if (vlDue()) { S.wk.ev = 'vl'; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && w.ev === 'vl') return UI.vlCache || vlDef();
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && w.ev === 'vl') {
    const V = vlS(); UI.vlCache = vlDef();
    V.done = true; V.k = +i; V.age = wkAge();
    S.log.push({ age: wkAge(), t: '🧭 20살에 고른 가치를 다시 꺼내 봄' });
    try { return f.apply(this, arguments); } finally { UI.vlCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
