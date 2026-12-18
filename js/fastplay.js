// 플레이 피로도 줄이기 (2026-12-18, Claude · 선생님: "64턴과 콘텐츠는 그대로, 누름과 글 피로를 줄이자")
// 화면 디자인은 거의 바꾸지 않고(그래픽·UI는 GPT 담당) 진행 로직만 고친다. "⚡ 빠른 진행"을 끄면 예전과 똑같다.
//  1) 누름 줄이기
//     - "🔁 지난번처럼": 학기 활동 카드·진로 준비·은퇴 계획을 지난번과 같은 방향으로 한 번에 고르고 바로 시작
//       (손패는 학기마다 바뀌므로 같은 카드가 아니라 같은 쪽 힘·꿈 카드·쉬는 카드로 맞춘다)
//     - 직업 생활 "올해 계획"은 문장 하나를 누르면 바로 한 해가 지나간다(고르는 것 = 시작)
//     - 작은 축하 카드(큰 도전 성공·중간 단계 오름)는 누르지 않아도 되는 알림으로. 합격·가족·꿈·마지막 단계·장 넘김 같은 큰 순간은 그대로 카드
//     - 안내 말풍선은 한 번 보이면 본 것으로 친다(다음에 누르는 버튼과 함께 사라짐)
//  2) 글 줄이기: 바뀌지 않는 안내 문장은 처음 몇 번만(손패 설명·큰 도전 설명·확률 설명·월급 명세서 풀이·늘 하는 일 상자·나의 생활 상자),
//     같은 "한마디"가 또 나오면 생략
//  3) 편의: 빠른 진행 켜기/끄기, 결과 팝업 속도(빠르게·보통·천천히) — 기기마다 저장(OPT, localStorage 'jlg_opt_v1')
//     진행률 자료 lifeProgress() — GPT가 단계별 진행 막대를 그릴 때 쓴다
// 상태: S.fp = { sem: [지난 학기 카드 방향], ya: [카드 id], rt: [카드 id], seen: { 안내키: 본 턴 수 }, seenAt: { 안내키: 마지막 턴 } }
'use strict';

// ---------- 설정 ----------
const OPT_KEY = 'jlg_opt_v1';
const OPT = (() => { let o = {}; try { o = JSON.parse(localStorage.getItem(OPT_KEY) || '{}') || {}; } catch (e) {} return Object.assign({ fast: true, speed: 1 }, o); })();
function optSave() { try { localStorage.setItem(OPT_KEY, JSON.stringify(OPT)); } catch (e) {} }
const OPT_SPEED = [[0.6, '빠르게'], [1, '보통'], [1.6, '천천히']];
function fpOn() { return !!OPT.fast; }
function fpS() { return S.fp || (S.fp = { sem: null, ya: null, rt: null, seen: {}, seenAt: {} }); }
function fpTurnTag() { return [S.turn, S.ya && S.ya.t, S.wk && S.wk.t, S.rt && S.rt.t].join('|'); }
// 같은 안내를 n번째 턴까지만 보여 준다(같은 턴에 다시 그려도 한 번으로 센다)
function fpFirst(key, n) {
  if (!fpOn() || !S) return true;
  const F = fpS(), tag = fpTurnTag();
  if (F.seenAt[key] !== tag) { F.seenAt[key] = tag; F.seen[key] = (F.seen[key] || 0) + 1; }
  return F.seen[key] <= n;
}

// ---------- 진행률 자료 (그리기는 GPT) ----------
const LIFE_PARTS = [
  { key: 'child', name: '유년기', turns: 4 }, { key: 'school', name: '성장기', turns: 24 }, { key: 'prepare', name: '진로 준비', turns: 6 },
  { key: 'work', name: '직업 생활', turns: 22 }, { key: 'retired', name: '은퇴 후', turns: 8 },
];
function lifeProgress() {
  if (!S) return null;
  const st = lifeStage(S);
  const now = { child: S.childStep || 0, school: Math.max(0, S.turn || 0), prepare: S.ya ? S.ya.t : 0, work: S.wk ? S.wk.t : 0, retired: S.rt ? S.rt.t : 0 };
  const order = LIFE_PARTS.map(p => p.key), cur = order.indexOf(st === 'ending' ? 'retired' : st);
  const parts = LIFE_PARTS.map((p, i) => {
    const turns = p.key === 'prepare' && S.ya ? Math.max(p.turns, S.ya.t + 1) : p.turns; // 꿈 도전이 길어지면 진로 준비가 33살까지
    const done = st === 'ending' || i < cur ? turns : i > cur ? 0 : Math.min(turns, now[p.key]);
    return { key: p.key, name: p.name, turns, done, now: i === cur && st !== 'ending', pct: Math.round(done / turns * 100) };
  });
  const total = parts.reduce((a, p) => a + p.turns, 0), done = parts.reduce((a, p) => a + p.done, 0);
  return { stage: st, age: typeof bondNowAge === 'function' ? bondNowAge() : null, parts, total, done, pct: Math.round(done / total * 100) };
}

// ---------- 1) 작은 축하 카드는 알림으로 ----------
function fpMinorMoment(title, chapter) {
  if (!fpOn() || chapter) return false;
  if (/^「.*」 성공!$/.test(title)) return true; // 큰 도전(프로젝트) 성공
  const w = S && S.wk;
  if (w && w.level < 3 && typeof wkGrowMsg === 'function' && title === wkGrowMsg(w.job, w.level)) return true; // 중간 단계 오름
  return false;
}
function fpToast(icon, title, sub) {
  const el = document.createElement('div');
  el.className = 'title-pop g-common fp-toast';
  el.innerHTML = `<span class="tp-ic">${icon}</span><div><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
  el.onclick = () => el.remove();
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3200 * (OPT.speed || 1));
}
moment = (f => function (icon, title, sub, chapter) {
  if (fpMinorMoment(title, chapter)) { try { fpToast(icon, title, sub); } catch (e) {} return; }
  return f.apply(this, arguments);
})(moment);

// ---------- 결과 팝업 속도 ----------
popDur = (f => function (t) { return Math.round(f.apply(this, arguments) * (OPT.speed || 1)); })(popDur);
// 같은 한마디가 또 나오면 생략
growTalk = (f => function () {
  const r = f.apply(this, arguments);
  if (!fpOn() || !r || !r.text) return r;
  const seen = UI.fpTalk || (UI.fpTalk = {});
  if (seen[r.text]) return null;
  seen[r.text] = 1; return r;
})(growTalk);

// ---------- 안내 말풍선: 한 번 보이면 본 것으로 ----------
if (typeof TUT !== 'undefined') for (const k in TUT) {
  const base = PHASES[k]; if (!base) continue;
  PHASES[k] = function () {
    const h = base.apply(this, arguments);
    if (fpOn() && typeof tutOn === 'function' && tutOn() && !(B.tut && B.tut[k]) && h.includes('data-a="tutOk"')) { (B.tut = B.tut || {})[k] = true; saveBook(); }
    return h;
  };
}

// ---------- 2) 지난번처럼 한 번에 ----------
function fpSig(hc) {
  const d = cardDef(hc) || {};
  if (d.career || hc.type === 'career') return 'career'; // 꿈 경험 카드(🎯, 꿈 로드맵)
  if (hc.dream) return 'dream';              // 꿈과 이어진 활동 카드
  if (d.rest) return 'rest';
  if (d.opp || hc.type === 'opp') return 'opp';
  const st = d.st || {}; let best = null;
  for (const k in st) if (best == null || st[k] > st[best]) best = k;
  return best ? 'st:' + best : 'etc';
}
function fpCardOk(hc) {
  const d = cardDef(hc);
  return d && !(d.opp && typeof oppCostOk === 'function' && !oppCostOk(d));
}
function fpSemPicks() {
  const last = (S.fp && S.fp.sem) || [], en = energyNow(), need = Math.min(en, last.length || en), out = [];
  const free = () => S.hand.filter(c => !out.includes(c.k) && fpCardOk(c) && fpSig(c) !== 'opp');
  for (const sg of last) {
    if (out.length >= need) break;
    let c = free().find(x => fpSig(x) === sg);
    if (!c && (sg === 'career' || sg === 'dream')) c = free().find(x => ['career', 'dream'].includes(fpSig(x)));
    if (!c && sg.startsWith('st:')) { const k = sg.slice(3); c = free().find(x => ((cardDef(x) || {}).st || {})[k] > 0); }
    if (c) out.push(c.k);
  }
  // 꿈을 정했는데 꿈 카드가 하나도 없으면, 꿈 준비가 끊기지 않게 하나는 넣는다(꿈 경험 카드 먼저)
  const has = () => out.some(k => ['career', 'dream'].includes(fpSig(S.hand.find(c => c.k === k))));
  if (S.dream && !has()) {
    const c = free().find(x => fpSig(x) === 'career') || free().find(x => fpSig(x) === 'dream');
    if (c) { if (out.length >= need) out.pop(); out.push(c.k); }
  }
  while (out.length < need && free().length) out.push(free()[0].k);
  return out;
}
ACTIONS.planGo = (f => function () {
  try { if (S && S.phase === 'plan' && (UI.plan || []).length) fpS().sem = UI.plan.map(k => S.hand.find(c => c.k === k)).filter(Boolean).map(fpSig).filter(s => s !== 'opp'); } catch (e) {}
  return f.apply(this, arguments);
})(ACTIONS.planGo);
ACTIONS.planKeep = function () {
  if (!S || S.phase !== 'plan' || (!S.mission && (S.missionOpts || []).length)) return;
  const p = fpSemPicks(); if (!p.length) return;
  UI.plan = p; ACTIONS.planGo();
};
PHASES.plan = (f => function () {
  let h = f.apply(this, arguments);
  if (!fpOn()) return h;
  if (!fpFirst('planHint', 3)) h = h.replace(/<p class="muted hint">카드를 눌러 내요\.[^<]*<\/p>/, '');
  const needM = !S.mission && (S.missionOpts || []).length;
  if (S.fp && S.fp.sem && S.fp.sem.length && !needM) {
    h = h.replace('<button class="btn orange" data-a="planGo"', '<button class="btn ghost" data-a="planKeep" title="지난 학기와 같은 쪽 카드로 골라 바로 시작해요">🔁 지난 학기처럼</button> <button class="btn orange" data-a="planGo"');
  }
  return h;
})(PHASES.plan);

// 진로 준비·은퇴 계획: 지난해 카드가 손패에 있으면 그대로, 없으면 같은 힘을 키우는 카드로
function fpTop(d) { const st = (d && d.st) || {}; let b = null; for (const k in st) if (b == null || st[k] > st[b]) b = k; return b; }
function fpListPicks(last, hand, need, def) {
  const out = [];
  for (const id of last || []) if (out.length < need && hand.includes(id) && !out.includes(id)) out.push(id);
  for (const id of last || []) {
    if (out.length >= need) break;
    const t = fpTop(def(id)); const c = hand.find(x => !out.includes(x) && t && fpTop(def(x)) === t);
    if (c) out.push(c);
  }
  for (const x of hand) if (out.length < need && !out.includes(x)) out.push(x);
  return out;
}
yaPlanGo = (f => function () { try { if (S.ya && (UI.yaPick || []).length) fpS().ya = UI.yaPick.slice(); } catch (e) {} return f.apply(this, arguments); })(yaPlanGo);
rtPlanGo = (f => function () { try { if (S.rt && (UI.rtPick || []).length) fpS().rt = UI.rtPick.slice(); } catch (e) {} return f.apply(this, arguments); })(rtPlanGo);
ACTIONS.yaKeep = function () {
  const y = S.ya; if (!y || S.phase !== 'yaPlan' || !(S.fp && S.fp.ya)) return;
  UI.yaPick = fpListPicks(S.fp.ya, y.hand, Math.min(yaEnergy(), y.hand.length), yaCard); ACTIONS.yaPlanGo();
};
ACTIONS.rtKeep = function () {
  const r = S.rt; if (!r || S.phase !== 'rtPlan' || !(S.fp && S.fp.rt)) return;
  UI.rtPick = fpListPicks(S.fp.rt, r.hand, Math.min(rtEnergy(), r.hand.length), id => RT_CARDS.find(c => c.id === id)); ACTIONS.rtPlanGo();
};
PHASES.yaPlan = (f => function () {
  let h = f.apply(this, arguments);
  if (!fpOn()) return h;
  if (!fpFirst('yaHint', 2)) h = h.replace(/ 돈을 벌면 몸이 지치고[^<]*/, '');
  if (S.fp && S.fp.ya) h = h.replace('<button class="btn orange" data-a="yaPlanGo"', '<button class="btn ghost" data-a="yaKeep">🔁 지난해처럼</button> <button class="btn orange" data-a="yaPlanGo"');
  return h;
})(PHASES.yaPlan);
PHASES.rtPlan = (f => function () {
  let h = f.apply(this, arguments);
  if (!fpOn()) return h;
  if (!fpFirst('rtHint', 2)) h = h.replace(' (건강할수록 많이 고를 수 있어요)', '');
  if (S.fp && S.fp.rt) h = h.replace('<button class="btn orange" data-a="rtPlanGo"', '<button class="btn ghost" data-a="rtKeep">🔁 지난번처럼</button> <button class="btn orange" data-a="rtPlanGo"');
  return h;
})(PHASES.rtPlan);

// 직업 생활 "올해 계획": 문장 하나를 누르면 바로 한 해(고르는 것 = 시작)
['jpPick', 'spPick'].forEach(a => {
  if (!ACTIONS[a]) return;
  ACTIONS[a] = (f => function (v) {
    const r = f.apply(this, arguments);
    if (fpOn() && S.phase === 'wkPlan' && (UI.wkPick || []).length === 1) ACTIONS.wkPlanGo();
    return r;
  })(ACTIONS[a]);
});
PHASES.wkPlan = (f => function () {
  let h = f.apply(this, arguments);
  if (!fpOn() || !S.wk) return h;
  const w = S.wk;
  // 나의 생활 상자: 한 번 본 뒤에는 한 줄로 접힘(바꾸기 버튼은 그대로)
  if (!w.lsSeen) { const F = fpS(); if (F.lsAt != null && F.lsAt !== w.t) w.lsSeen = true; else F.lsAt = w.t; }
  if (!fpFirst('wkRoutine', 2)) h = h.replace(/<div class="dp-chance" style="margin:8px 0">📅 <b>늘 하는 일<\/b>[\s\S]*?<\/div>/, '');
  if (!fpFirst('jpQ', 2)) h = h.replace(/<p style="margin:8px 0;font-weight:700">[^<]*올해는 무엇에 더 힘을 쏟을까요\? 하나를 골라요\.<\/p>/, '<p style="margin:8px 0;font-weight:700">올해 계획을 하나 골라요. 누르면 바로 한 해가 지나가요.</p>');
  else h = h.replace(/하나를 골라요\.<\/p>/, '하나를 골라요. 누르면 바로 한 해가 지나가요.</p>');
  if (!fpFirst('slipHelp', 1)) h = h.replace(' (나라에 내는 돈: 학교·도로·소방서에 쓰여요)', '').replace(' (아플 때·나이 들 때를 위해 모으는 돈)', '').replace(/<p class="muted" style="font-size:13px">월급이 많을수록 세금도[^<]*<\/p>/, '');
  return h;
})(PHASES.wkPlan);
if (PHASES.wkProject) PHASES.wkProject = (f => function () {
  const h = f.apply(this, arguments);
  return !fpFirst('projHint', 2) ? h.replace(/성공하면 인정받고 💰 보너스 \/ 실패해도 배움이 남아요/g, '') : h;
})(PHASES.wkProject);
PHASES.luck = (f => function () {
  let h = f.apply(this, arguments);
  if (!fpFirst('luckHint', 2)) h = h.replace(/<p class="muted" style="font-size:14px">확률이 2%라면[^<]*<\/p>/, '');
  // 뽑은 카드를 잠깐 보여 준 뒤 저절로 다음으로(추가 뽑기권이 있으면 고르게 둔다)
  const L = S.cur;
  if (fpOn() && L && L.result && !(S.luckTickets > 0)) {
    h = h.replace('<button class="btn orange" data-a="luckDone">계속</button>', '<button class="btn orange" data-a="luckDone" data-auto="1">계속</button>');
    if (UI.fpLuckFor !== L) { UI.fpLuckFor = L; clearTimeout(UI.fpLuckT); UI.fpLuckT = setTimeout(() => { if (S && S.phase === 'luck' && S.cur === L) ACTIONS.luckDone(); }, 2200 * (OPT.speed || 1)); }
  }
  return h;
})(PHASES.luck);

// ---------- 3) 설정 칸 (오른쪽 패널 맨 아래, 모양은 GPT가 바꿀 수 있음) ----------
Object.assign(ACTIONS, {
  optFast() { OPT.fast = !OPT.fast; optSave(); render(); },
  optSpeed(v) { OPT.speed = +v || 1; optSave(); render(); },
});
sidePanel = (f => function () {
  const h = f.apply(this, arguments);
  try {
    const sp = OPT_SPEED.map(([v, n]) => `<button class="chip ${OPT.speed === v ? 'on' : ''}" data-a="optSpeed" data-v="${v}">${n}</button>`).join(' ');
    return h.replace(/<\/aside>\s*$/, `<div class="card fp-opt"><button class="btn ghost small" data-a="optFast">⚡ 빠른 진행 ${OPT.fast ? '켜짐' : '꺼짐'}</button>
      <div class="fp-speed" style="margin-top:6px"><small class="muted">결과 보기</small> ${sp}</div></div></aside>`);
  } catch (e) { return h; }
})(sidePanel);
