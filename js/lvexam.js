// ===== 마지막 단계는 시험·심사를 통과해야 (2026-12-20 선생님, 제빵사로 해 봄) =====
// "마지막 단계가 '내 빵집 주인'인데 난 이미 빵집 주인이야. 최고 단계 이름은 그 분야에서 달성하기 힘든 것이어야 하고,
//  그 단계에 이르려면 테스트 같은 걸 통과해야 맞는 것 같음. 예를 들면 제빵은 국가공인 제과명장."
// → LX[직업][단계]: 성과·능력이 다 차도 바로 오르지 않고, 다음 턴에 그 시험 장면(w.ev = 'lx')이 나온다.
//   준비 방법 3가지(고르기 전엔 단서만) → 주사위(능력치/25 + 준비 + 다시 도전) ≥ 목표면 합격하고 그 턴 끝에 단계가 오른다.
//   떨어지면 다음 턴에 다시(다시 도전 +1씩, 3까지). minYears: 그만큼 일해야 심사를 받을 수 있다.
// 상태: S.lx = { due: { job, lv, t } | null, tries: { 'baker:3': n }, passed: { 'baker:3': true } }
// 지금은 제빵사만. 선생님이 해 본 뒤 다른 직업으로 넓힌다.
const LX = {
  baker: {
    2: { name: '제과기능장', icon: '📜', test: '제과기능장 실기 시험', target: 7,
      scene: '제과기능장 실기 시험 날이에요. 다섯 시간 안에 빵·과자·장식 케이크를 모두 만들어야 해요. 기능사 시험과는 차원이 달라요.',
      ch: [
        ['석 달 동안 새벽 근무가 끝나면 시험 과제를 시간 재며 굽는다', ['🕐 날마다 연습', '💪 체력'], 'body', { life: { health: -3 } }, '반죽을 손이 먼저 기억했다.'],
        ['기능장 선배에게 내 빵을 보여 주고 틀린 곳을 고친다', ['👥 선배', '📋 고칠 점'], 'care', { life: { social: 3 } }, '선배가 "발효를 10분만 줄여 봐" 한마디를 해 줬다.'],
        ['과제마다 재료 무게와 오븐 온도를 노트 한 권에 정리한다', ['📓 노트', '⚖️ 계량'], 'detail', { st: { detail: 2 } }, '노트 한 권이 빽빽해졌다.'],
      ] },
    3: { name: '대한민국 제과명장', icon: '🏅', test: '대한민국 제과명장 심사', target: 8, minYears: 15,
      scene: '15년 넘게 한 길을 걸은 사람만 낼 수 있는 대한민국 제과명장 심사예요. 심사위원들이 내 빵과 지나온 기록을 모두 살펴봐요. 해마다 전국에서 몇 명만 뽑혀요.',
      ch: [
        ['내 대표 빵 {wo} 만드는 과정을 심사위원 앞에서 처음부터 보여 준다', ['🥐 대표 빵', '🎨 나만의 맛'], 'creative', { st: { creative: 2 } }, '심사위원 한 분이 빵을 반으로 갈라 한참 들여다봤다.'],
        ['그동안 가르친 후배들의 이야기와 함께 만든 기록장을 낸다', ['👥 후배', '📚 기록장'], 'care', { life: { social: 3 } }, '후배들이 직접 쓴 편지도 기록장 맨 뒤에 붙였다.'],
        ['우리 밀로 10년 동안 연구한 반죽 노트를 낸다', ['🌾 우리 밀', '🔬 연구'], 'inquiry', { st: { inquiry: 2 } }, '빛바랜 노트 열두 권을 상자에 담아 냈다.'],
      ] },
  },
};
function lxS() { return S.lx || (S.lx = { due: null, tries: {}, passed: {} }); }
const lxKey = (jid, lv) => `${jid}:${lv}`;
// 지금 직업의 다음 단계에 시험이 있고 아직 안 붙었으면 그 시험
function lxNext() {
  const w = S.wk; if (!w || !w.job || w.paused || w.level >= 3) return null;
  const X = LX[w.job] && LX[w.job][w.level + 1];
  return X && !lxS().passed[lxKey(w.job, w.level + 1)] ? X : null;
}
const lxYears = () => { const w = S.wk; return (w.years && w.years[w.job] || 0) + (S.ya && S.ya.job === w.job ? S.ya.workYears || 0 : 0); };
// 승진 확인: 시험이 남아 있으면 그 턴엔 오르지 않고 "볼 자격"만 생긴다
let lxGate = null;
wkEndTurn = (f => function () {
  const w = S.wk, X = lxNext();
  if (!X) return f.apply(this, arguments);
  const lv = w.level, keep = WK_PERF[lv];
  lxGate = { lv, perf: keep, X, job: w.job };
  WK_PERF[lv] = 1e9; // 성과가 차도 바로 오르지 않게(이 턴만)
  try { return f.apply(this, arguments); } finally { WK_PERF[lv] = keep; lxGate = null; }
})(wkEndTurn);
// 승진 확인 바로 앞(빚 갚기 뒤)에 끼어들어 이야기 줄을 넣는다
wkRepay = (f => function (st) {
  const r = f.apply(this, arguments), G = lxGate, w = S.wk;
  if (!G || !w || w.job !== G.job || w.level !== G.lv) return r;
  const L = lxS(), j = wjob(w.job);
  if (w.perf < G.perf || S.stats[j.main] < WK_NEED[G.lv]) return r;
  if (L.due && L.due.job === w.job && L.due.lv === G.lv + 1) return r;
  const yrs = lxYears();
  if (G.X.minYears && yrs + wkYrs() < G.X.minYears) { st.push(`📌 ${G.X.test}은(는) ${G.X.minYears}년 넘게 일한 사람만 받을 수 있어요. (지금 ${yrs + wkYrs()}년째)`); return r; }
  L.due = { job: w.job, lv: G.lv + 1, t: w.t + 1 };
  st.push(`${G.X.icon} ${G.X.test}을(를) 볼 자격이 생겼다. 다음 해에 도전한다.`);
  return r;
})(wkRepay);
// 다음 단계 안내 상자에 "시험 합격" 칸
if (typeof wkBlocker === 'function') wkBlocker = (f => function () {
  const h = f.apply(this, arguments), X = lxNext(); if (!X) return h;
  const w = S.wk, j = wjob(w.job), ok = w.perf >= WK_PERF[w.level] && S.stats[j.main] >= WK_NEED[w.level];
  const line = ` · ${X.icon} ${X.test} 합격${X.minYears ? ` (${X.minYears}년 넘게 일한 뒤)` : ''}`;
  if (h) return h.replace(/<\/div>\s*$/, `${line}</div>`);
  return ok ? `<div class="msg" style="font-size:15px">🎯 다음 단계 <b>${(WK_LEVELS[w.job] || WK_LEVELS.office)[w.level + 1]}</b>: 성과 ✅ · ${statName(j.main)} ✅${line}</div>` : h;
})(wkBlocker);
function lxDue() {
  const w = S.wk, L = lxS(), d = L.due;
  if (!w || !d || w.paused || w.ev === 'second') return false;
  if (d.job !== w.job || d.lv !== w.level + 1) { L.due = null; return false; }
  return w.t >= d.t;
}
wkPickEvent = (f => function () {
  if (lxDue()) { S.wk.ev = 'lx'; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
function lxDef() {
  const w = S.wk, d = lxS().due, X = LX[d.job][d.lv], k = lxKey(d.job, d.lv), tries = lxS().tries[k] || 0;
  const wo = S.works && S.works[d.job] && S.works[d.job].name ? `「${S.works[d.job].name}」` : '';
  const R = UI.lxRoll;
  return {
    icon: X.icon, title: `${wkAge()}살, ${X.test} 날`, tag: `${X.icon} ${X.scene}${tries ? ` · 📌 ${tries + 1}번째 도전` : ''}`,
    choices: X.ch.map(([t, clues, stat, e, msg], i) => ({
      t: wo ? t.replace(/\{wo\}/g, wo) : t.replace(/\s*\{wo\}/g, ''), e: Object.assign({}, e, { clue: clues }),
      msg: R && R.i === i ? `${msg} ${R.txt}` : msg,
    })),
  };
}
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && w.ev === 'lx') return UI.lxCache || (lxS().due ? lxDef() : { icon: '📜', title: '시험', choices: [] });
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk, L = lxS();
  if (!(w && w.ev === 'lx' && L.due)) return f.apply(this, arguments);
  const d = L.due, X = LX[d.job][d.lv], k = lxKey(d.job, d.lv), j = wjob(d.job), c = X.ch[+i];
  const tries = L.tries[k] || 0;
  const b = Math.floor(S.stats[j.main] / 25) + (S.stats[c[2]] >= 60 ? 1 : 0) + Math.min(3, tries);
  const r = rnd(6) + 1, win = r + b >= X.target;
  const math = `(🎲 ${r} + 보너스 ${b} = ${r + b}, 목표 ${X.target})`;
  UI.lxRoll = { i: +i, txt: win ? `🎉 ${X.test} 합격! ${math}` : `😢 이번엔 아쉽게 떨어졌다. ${math} 다음 해에 다시 도전한다. (다시 도전 +1)` };
  UI.lxCache = lxDef();
  if (win) {
    L.passed[k] = true; L.due = null;
    w.perf = Math.max(w.perf, WK_PERF[w.level]); // 이 턴 끝에 단계가 오른다
    S.log.push({ age: wkAge(), t: `${X.icon} ${X.test} 합격${tries ? ` (${tries + 1}번째 도전)` : ''}` });
    if (typeof portAdd === 'function') portAdd(`${X.icon} ${X.test} 합격`);
  } else {
    L.tries[k] = tries + 1; L.due = { job: d.job, lv: d.lv, t: w.t + 1 };
    addStat(j.main, 2);
    S.log.push({ age: wkAge(), t: `${X.icon} ${X.test} 도전 · 다음 해에 다시` });
  }
  try { return f.apply(this, arguments); } finally { UI.lxRoll = null; UI.lxCache = null; }
})(wkChoose);
PHASES.wkEvent = (f => function () {
  let h = f.apply(this, arguments);
  const w = S.wk; if (!(w && w.ev === 'lx')) return h;
  wkEventDef().choices.forEach((c, i) => {
    const chips = ((c.e || {}).clue || []).map(x => `<span class="dp-clue">${x}</span>`).join('');
    const key = `data-a="wkChoose" data-v="${i}">`, a = h.indexOf(key); if (a < 0 || !chips) return;
    const b = h.indexOf('</button>', a); if (b < 0) return;
    h = h.slice(0, b) + `<span class="dp-clues small" style="display:block">${chips}</span>` + h.slice(b);
  });
  return h;
})(PHASES.wkEvent);
