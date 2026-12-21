// 반복 활동은 덜 묻기 (2026-12-18, 선생님: "준비할 때도 선수가 된 뒤에도 비슷한 선택지가 매번 돌아와서 단조로웠어")
// 학기 활동 카드(성장기)·진로 준비 카드·직업 생활 "올해 계획"·은퇴 계획은 한 번 고르면 다음 2턴은 같은 쪽으로 저절로 이어 간다.
//  - 효과는 턴마다 한 번(원래 시작 버튼을 누른 것과 똑같은 길로 간다). 그 턴의 이벤트·성장·결과는 건너뛰지 않는다.
//  - 이어 가는 동안 장면 위에 "🔁 이어 하는 활동" 띠가 작게 보이고, "✋ 바꾸기"를 누르면 다음 턴부터 다시 직접 고른다.
//  - 대회·입단·이적 같은 중요한 결정은 이벤트 화면이라 그대로 직접 묻는다. 학기 미션을 골라야 하는 학기, 중·고 입학 학기,
//    우리 지역 꿈 기회 카드(⏳ 지역)가 나온 학기, 진로 준비의 해 종류(학교·군 복무·일)가 바뀐 해, 직업이 바뀐 해에도 직접 고른다.
//  - "⚡ 빠른 진행"과 "🔁 같은 활동 이어 하기"(설정 칸)를 둘 다 켰을 때만. 끄면 예전과 같다. 64턴은 그대로.
// 상태: S.hold = { kind: 'sem'|'ya'|'wk'|'rt', left: 남은 저절로 턴 수, names: [이어 하는 활동 이름], tag: 저절로 이어 간 턴, gi·job(직업 생활), ty(진로 준비) }
// (fastplay.js 다음에 불러와요: fpSemPicks·yaKeep·rtKeep을 그대로 쓴다)
'use strict';

const HD_N = 2;
if (OPT.hold == null) OPT.hold = true;
const hdOn = () => fpOn() && OPT.hold !== false;
const HD_UNIT = { sem: '학기', ya: '해', wk: '해', rt: '번' };
const hdNum = n => ['', '한', '두', '세'][n] || n;
function hdKindNow() { const st = lifeStage(S); return st === 'school' ? 'sem' : st === 'prepare' ? 'ya' : st === 'work' ? 'wk' : st === 'retired' ? 'rt' : null; }
function hdSet(kind, names, extra) {
  if (!hdOn() || !names.length) { S.hold = null; return; }
  S.hold = Object.assign({ kind, left: HD_N, names, tag: null, n: 0 }, extra || {});
}
// 저절로 이어 가기: go()가 원래 시작 버튼과 같은 길로 간다
function hdAuto(kind, go) {
  const H = S.hold;
  UI.hdAuto = true;
  try { H.left--; H.n++; H.tag = fpTurnTag(); go(); } finally { UI.hdAuto = false; }
}

// ---------- 성장기 학기 활동 ----------
const hdCardName = hc => { const d = cardDef(hc) || {}; return `${d.icon || ''} ${fill(d.name || '')}`.trim(); };
ACTIONS.planGo = (f => function () {
  const ok = S && S.phase === 'plan' && (UI.plan || []).length && !(!S.mission && (S.missionOpts || []).length);
  if (ok) {
    const names = UI.plan.map(k => S.hand.find(c => c.k === k)).filter(Boolean).map(hdCardName);
    if (UI.hdAuto) { if (S.hold) S.hold.names = names; } else hdSet('sem', names);
  }
  return f.apply(this, arguments);
})(ACTIONS.planGo);
function hdTrySem() {
  const H = S.hold;
  if (!hdOn() || !H || H.kind !== 'sem' || H.left <= 0 || S.phase !== 'plan') return;
  if (!S.mission && (S.missionOpts || []).length) return; // 미션을 골라야 하는 학기는 직접
  if (semOf(S.turn) === 1 && [14, 17].includes(ageOf(S.turn))) { S.hold = null; return; } // 새 학교: 다시 고른다
  if (S.hand.some(c => { const d = cardDef(c); return d && d.local != null; })) return; // 우리 지역 꿈 기회 카드는 직접 보게
  if (!(S.fp && S.fp.sem && S.fp.sem.length)) return;
  const p = fpSemPicks(); if (!p.length) return;
  hdAuto('sem', () => { UI.plan = p; ACTIONS.planGo(); });
}
startTurn = (f => function () { const r = f.apply(this, arguments); try { hdTrySem(); } catch (e) { UI.hdAuto = false; } return r; })(startTurn);

// ---------- 진로 준비 ----------
ACTIONS.yaPlanGo = (f => function () {
  if (S && S.ya && S.phase === 'yaPlan' && (UI.yaPick || []).length) {
    const names = UI.yaPick.map(id => { const d = yaCard(id) || {}; return `${d.icon || ''} ${fill(d.name || '')}`.trim(); });
    if (UI.hdAuto) { if (S.hold) S.hold.names = names; } else hdSet('ya', names, { ty: yaYearType() });
  }
  return f.apply(this, arguments);
})(ACTIONS.yaPlanGo);
yaDeal = (f => function () {
  const r = f.apply(this, arguments), H = S.hold;
  try {
    if (hdOn() && H && H.kind === 'ya' && H.left > 0 && S.phase === 'yaPlan' && S.fp && S.fp.ya) {
      if (H.ty !== yaYearType()) S.hold = null; // 학교 → 군 복무 → 일처럼 해가 달라지면 다시 고른다
      else hdAuto('ya', () => ACTIONS.yaKeep());
    }
  } catch (e) { UI.hdAuto = false; }
  return r;
})(yaDeal);

// ---------- 직업 생활 "올해 계획" (문장 하나: 축구 SP_PLANS·다른 직업 jobplan) ----------
function hdWkOpts() {
  const w = S.wk;
  if (typeof spOn === 'function' && spOn() && w.spOpts) return w.spOpts.map(i => 'sp:' + i);
  if (typeof jpKey === 'function' && jpKey() && w.jpOpts) return w.jpOpts.map(c => 'jp:' + c);
  return null;
}
ACTIONS.wkPlanGo = (f => function () {
  const w = S && S.wk;
  if (w && S.phase === 'wkPlan' && !UI.hdAuto) {
    const sel = UI.wkPick || [], opts = hdWkOpts();
    const gi = opts && sel.length === 1 ? opts.indexOf(sel[0]) : -1;
    if (gi >= 0 && !UI.wkManual) { const d = wkCard(sel[0]); hdSet('wk', [`${d.icon || ''} ${wkFill(d.name)}`.trim()], { gi, job: w.job }); }
    else S.hold = null; // 카드 여러 장·이번뿐인 기회 카드는 이어 가지 않는다
  } else if (w && UI.hdAuto && S.hold) { const d = wkCard((UI.wkPick || [])[0]); if (d) S.hold.names = [`${d.icon || ''} ${wkFill(d.name)}`.trim()]; }
  return f.apply(this, arguments);
})(ACTIONS.wkPlanGo);
wkDeal = (f => function () {
  const r = f.apply(this, arguments), H = S.hold, w = S.wk;
  try {
    if (hdOn() && H && H.kind === 'wk' && H.left > 0 && w && S.phase === 'wkPlan' && !UI.wkManual) {
      const opts = hdWkOpts();
      if (H.job !== w.job || !opts || !opts[H.gi]) S.hold = null; // 직업이 바뀌면 다시 고른다
      else hdAuto('wk', () => { UI.wkPick = [opts[H.gi]]; ACTIONS.wkPlanGo(); });
    }
  } catch (e) { UI.hdAuto = false; }
  return r;
})(wkDeal);

// ---------- 은퇴 계획 ----------
ACTIONS.rtPlanGo = (f => function () {
  if (S && S.rt && S.phase === 'rtPlan' && (UI.rtPick || []).length) {
    const names = UI.rtPick.map(id => { const d = RT_CARDS.find(c => c.id === id) || {}; return `${d.icon || ''} ${fill(d.name || '')}`.trim(); });
    if (UI.hdAuto) { if (S.hold) S.hold.names = names; } else hdSet('rt', names);
  }
  return f.apply(this, arguments);
})(ACTIONS.rtPlanGo);
rtStartTurn = (f => function () {
  const r = f.apply(this, arguments), H = S.hold;
  try { if (hdOn() && H && H.kind === 'rt' && H.left > 0 && S.phase === 'rtPlan' && S.fp && S.fp.rt) hdAuto('rt', () => ACTIONS.rtKeep()); } catch (e) { UI.hdAuto = false; }
  return r;
})(rtStartTurn);

// ---------- 화면: 이어 하는 활동 띠 (모양은 GPT가 바꿀 수 있음, .hold-bar) ----------
const HD_PLAN = ['plan', 'yaPlan', 'wkPlan', 'rtPlan'];
function hdBar() {
  const H = S && S.hold;
  if (!hdOn() || !H || H.kind !== hdKindNow() || HD_PLAN.includes(S.phase)) return '';
  const u = HD_UNIT[H.kind], list = H.names.map(esc).join(' · ');
  const now = H.tag && H.tag === fpTurnTag();
  if (!now && H.n === 0 && H.left === HD_N) // 방금 직접 고른 턴
    return `<div class="hold-bar" role="status">🔁 <b>이어 할 활동</b> ${list}<br><small>${fpFirst('holdHint', 2) ? `다음 ${hdNum(HD_N)} ${u}도 같은 쪽으로 이어 해요. 언제든 바꿀 수 있어요.` : `다음 ${hdNum(HD_N)} ${u}도 이어 해요.`}</small> <button class="btn ghost small" data-a="holdStop">✋ 매번 직접 고르기</button></div>`;
  if (!now) return '';
  return `<div class="hold-bar" role="status">🔁 <b>이번 ${u}도 이어 한 활동</b> ${list}<br><small>${H.left > 0 ? `다음 ${hdNum(H.left)} ${u}도 이어 해요.` : `다음 ${u}에는 새로 골라요.`}</small> <button class="btn ghost small" data-a="holdStop">✋ 바꾸기</button></div>`;
}
renderGame = (f => function () {
  const r = f.apply(this, arguments);
  try { const b = hdBar(), play = b && document.getElementById('play'); if (play) play.insertAdjacentHTML('afterbegin', b); } catch (e) {}
  return r;
})(renderGame);
Object.assign(ACTIONS, {
  holdStop() { if (!S) return; S.hold = null; toast('다음부터 다시 직접 골라요'); save(); render(); },
  optHold() { OPT.hold = OPT.hold === false; optSave(); if (!OPT.hold && S) S.hold = null; render(); },
});
sidePanel = (f => function () {
  const h = f.apply(this, arguments);
  return h.replace('<div class="fp-speed"', `<button class="btn ghost small" data-a="optHold" style="margin-top:6px" title="한 번 고르면 다음 ${HD_N}턴은 같은 쪽 활동으로 이어 가요">🔁 같은 활동 이어 하기 ${OPT.hold !== false ? '켜짐' : '꺼짐'}</button><div class="fp-speed"`);
})(sidePanel);
