// 2026-12-10 선생님(축구선수 계획 화면을 보고): "적금 넣기·취미 활동은 직업을 가진 상태에서 80억 분의 1처럼 기본으로 정해 두면 안 될까?
// 직업 관련 선택지는 직업과 관련된 것이면 더 좋겠다."
// → 직업 생활 계획 화면 위에 "🏠 나의 생활" 설정: 적금(월급의 0·10·20·30%)과 취미(9가지 중 하나)를 한 번 정하면
//   해가 바뀔 때마다 저절로 한다(언제든 바꿀 수 있음). 그래서 해마다 고르는 손패·계획에서 적금·취미 카드는 뺐다.
'use strict';

const LS_SAVE = [0, 0.1, 0.2, 0.3];
const LS_HOBBY = [
  { id: 'fish', icon: '🎣', name: '낚시', cost: 1500000, st: { detail: 1 }, life: { happy: 4 }, story: '주말 새벽 바다에서 낚싯대를 드리웠다. 머리가 맑아졌다.' },
  { id: 'trip', icon: '🧳', name: '여행', cost: 3000000, st: { inquiry: 1 }, life: { happy: 5 }, story: '쉬는 날 가 보지 못한 도시로 여행을 떠났다.' },
  { id: 'music', icon: '🎸', name: '악기 연주', cost: 1200000, st: { creative: 1 }, life: { happy: 4 }, story: '퇴근 뒤 기타를 쳤다. 손가락 끝에 굳은살이 생겼다.' },
  { id: 'draw', icon: '🎨', name: '그림 그리기', cost: 800000, st: { creative: 1 }, life: { happy: 4 }, story: '주말마다 동네 풍경을 스케치북에 그렸다.' },
  { id: 'hike', icon: '⛰️', name: '등산', cost: 500000, st: { body: 1 }, life: { happy: 3, health: 3 }, story: '가까운 산에 올라 도시를 내려다봤다.' },
  { id: 'cook', icon: '🍳', name: '요리', cost: 1000000, st: { care: 1 }, life: { happy: 3, social: 2 }, story: '새 요리를 만들어 친구들을 불렀다.' },
  { id: 'read', icon: '📚', name: '독서 모임', cost: 300000, st: { inquiry: 1 }, life: { happy: 3, social: 2 }, story: '한 달에 한 번 독서 모임에서 책 이야기를 나눴다.' },
  { id: 'garden', icon: '🌱', name: '텃밭 가꾸기', cost: 400000, st: { care: 1 }, life: { happy: 3, health: 2 }, story: '베란다 텃밭에서 방울토마토가 빨갛게 익었다.' },
  { id: 'game', icon: '🎮', name: '게임', cost: 400000, st: { detail: 1 }, life: { happy: 4 }, story: '친구들과 밤에 온라인으로 모여 게임을 했다.' },
];
const lsOf = () => { const w = S.wk; return w.ls || (w.ls = { save: 1, hobby: null }); };
const lsHobby = () => LS_HOBBY.find(h => h.id === lsOf().hobby) || null;

// 해마다 저절로: 적금과 취미
function lsApply() {
  const w = S.wk; if (!w || w.paused) return;
  const L = lsOf(), y = wkYrs(), f = y === 1 ? 1 : 1.6, pay = wkMonthPay() * 12 * y;
  const pct = LS_SAVE[L.save] || 0;
  if (pct && pay) {
    const v = Math.min(S.wallet.cash, Math.round(pay * pct / 10000) * 10000);
    if (v > 0) { addCash(-v); S.wallet.savings += v; S.flags.bank = true; S.rep.stories.push(`🏦 정해 둔 대로 월급의 ${pct * 100}%, ${won(v)}을 적금에 넣었다.`); }
  }
  const h = lsHobby();
  if (h) {
    const c = h.cost * y;
    if (canPay(c)) { payFrom(c); S.wallet.spent += c; }
    for (const k in h.st) addStat(k, h.st[k]);
    for (const k in h.life) addLife(k, Math.round(h.life[k] * f));
    L.hobbyYrs = (L.hobbyYrs || 0) + y;
    S.rep.stories.push(`${h.icon} 취미 ${h.name}: ${h.story}${L.hobbyYrs >= 10 && !L.hobbyTen ? (L.hobbyTen = 1, ` 어느새 ${h.name}을(를) 한 지 10년이 넘었다.`) : ''}`);
  }
}
wkPlanGo = (f => function () { try { lsApply(); } catch (e) { console.warn(e); } return f.apply(this, arguments); })(wkPlanGo);

// 손패에서 적금·취미 카드는 빼고 다른 카드로 채운다
wkDeal = (f => function () {
  const r = f.apply(this, arguments), w = S.wk;
  if (w && w.hand) {
    const out = ['w_save', 'w_hobby'], fill = ['w_gym', 'w_junior', 'w_skill', 'w_vol', 'w_home', 'w_grad'];
    const n = w.hand.length; w.hand = w.hand.filter(id => !out.includes(id));
    for (const id of fill) { if (w.hand.length >= n) break; if (!w.hand.includes(id)) w.hand.push(id); }
    if (S.phase === 'wkPlan') { save(); render(); }
  }
  return r;
})(wkDeal);

// 계획 화면 위 "🏠 나의 생활" 상자
function lsBox() {
  const w = S.wk; if (!w || w.paused) return '';
  const L = lsOf(), h = lsHobby(), open = UI.lsOpen || !w.lsSeen;
  const pay = wkMonthPay();
  const head = `<b>🏠 나의 생활</b> <span class="muted" style="font-size:14px">한 번 정하면 해마다 저절로 해요</span>`;
  const now = `🏦 적금 ${LS_SAVE[L.save] ? `월급의 ${LS_SAVE[L.save] * 100}% (한 달 약 ${won(Math.round(pay * LS_SAVE[L.save] / 10000) * 10000)})` : '안 함'} · ${h ? `${h.icon} 취미 ${h.name} (1년 ${won(h.cost)})` : '🎈 취미 없음'}`;
  if (!open) return `<div class="card" style="padding:10px 14px;margin:8px 0">${head}<div style="margin-top:4px">${now} <button class="btn ghost small" data-a="lsOpen">바꾸기</button></div></div>`;
  return `<div class="card" style="padding:12px 14px;margin:8px 0">${head}
    <div style="margin-top:8px">🏦 월급에서 적금으로: ${LS_SAVE.map((p, i) => `<button class="chip ${L.save === i ? 'on' : ''}" style="cursor:pointer;${L.save === i ? 'background:var(--accent);color:#fff' : ''}" data-a="lsSave" data-v="${i}">${p ? `${p * 100}%` : '안 함'}</button>`).join(' ')}</div>
    <div style="margin-top:8px">🎈 취미: ${[{ id: '', icon: '🙅', name: '없음' }, ...LS_HOBBY].map(x => `<button class="chip" style="cursor:pointer;${(L.hobby || '') === x.id ? 'background:var(--accent);color:#fff' : ''}" data-a="lsHobby" data-v="${x.id}">${x.icon} ${x.name}</button>`).join(' ')}</div>
    <div style="margin-top:8px;text-align:right"><button class="btn ghost small" data-a="lsClose">다 정했어요</button></div></div>`;
}
PHASES.wkPlan = (f => function () {
  const h = f.apply(this, arguments);
  if (!S.wk || S.wk.paused) return h;
  const a = h.indexOf('<p style="margin:8px 0;font-weight:700">');
  return a < 0 ? h : h.slice(0, a) + lsBox() + h.slice(a);
})(PHASES.wkPlan);
ACTIONS.lsSave = v => { lsOf().save = +v; save(); refreshPlay(); };
ACTIONS.lsHobby = v => { const L = lsOf(); if (L.hobby !== (v || null)) L.hobbyYrs = 0; L.hobby = v || null; save(); refreshPlay(); };
ACTIONS.lsOpen = () => { UI.lsOpen = true; refreshPlay(); };
ACTIONS.lsClose = () => { UI.lsOpen = false; S.wk.lsSeen = true; save(); refreshPlay(); };
