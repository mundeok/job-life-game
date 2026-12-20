// 직업 생활 선택 손보기 2차 (2026-12-20, 선생님 "③→②→①→⑤ 순서로", "② 선택지 개선이 가장 중요")
// ③ 베테랑 갈림길 중 은퇴를 앞둔 "마지막 ○○" 장면(21개 직업)은 48~52살이 아니라 은퇴 6년 전(대개 54살)에, 제목에 은퇴가 다가왔다는 말.
// ② 일터 장면(wp:0·wp:1, 304곳) 보기마다 "✅ 얻는 것 / ⚖️ 포기하는 것"(careerfix-wp.js), 포기하는 것은 실제로 조금 줄이고
//    두 보기의 값이 비슷해지게(정답이 뻔하지 않게) 맞춘다. 성과(perf)는 건드리지 않는다(최고 단계 달성률 유지).
//    연차 장면(WK_CAREER)·직업 장면(WK_JOB_EV)도 한 보기만 훨씬 좋은 곳은 낮은 보기에 그 보기가 원래 주던 쪽으로 값을 더한다(글·ID·순서 그대로).
// ⑤ 일터 첫 장면(wp:0)에서 고른 것이 둘째 장면(wp:1)에 📌로 돌아오고, 그때 쌓은 것과 이어지는 보기는 조금 더 잘된다.
// ① 베테랑(wkBand 2)이 되면 그 직업만의 장면을 공통 틀 장면보다 먼저: 연차 장면(WK_CAREER 베테랑)과 새 베테랑 장면(careerfix-vet.js, w.ev 'cfv').
//    턴을 늘리지 않고 다른 장면 자리를 쓰며, 두 턴 이어서 빼앗지 않는다. 고른 것은 은퇴 첫 화면에 한 줄로 돌아온다.
// 상태: S.cf = { vet: { [직업]: { k, age, t } }, last: 마지막으로 먼저 낸 턴 }, wpCur().pk0 = { age, t, gc }
// (lifefix.js·workroute.js·lvexam.js 뒤, retire.js 앞에 읽는다. careerfix-wp.js·careerfix-vet.js 다음.)
'use strict';

// ---------- 공통: 값 재기와 종류별 값 ----------
const CF_MAIN = {}; JOBS.forEach(j => { CF_MAIN[j.id] = j.main; });
function cfVal(e) {
  let v = 0; e = e || {};
  for (const g of ['st', 'life']) for (const k in e[g] || {}) v += +e[g][k] || 0;
  if (e.perf) v += e.perf * 3;
  if (e.cash) v += e.cash / 1e6;
  return v;
}
function cfClone(e) { e = Object.assign({}, e || {}); e.st = Object.assign({}, e.st || {}); e.life = Object.assign({}, e.life || {}); return e; }
const CF_LIFE = { h: 'health', j: 'happy', r: 'social' };
// 종류 하나에 값 n을 더한다(포기하는 것이면 n이 음수)
function cfAdd(e, code, n, jid) {
  if (!n) return;
  if (CF_LIFE[code]) e.life[CF_LIFE[code]] = (e.life[CF_LIFE[code]] || 0) + n;
  else if (code === 'm') e.cash = (e.cash || 0) + n * 1000000;
  else if (n > 0) { // s·p: 그 보기가 이미 키우는 힘, 없으면 그 직업 주 능력치
    const ks = Object.keys(e.st).filter(k => e.st[k] > 0).sort((a, b) => e.st[b] - e.st[a]);
    const k = ks[0] || CF_MAIN[jid] || 'inquiry'; e.st[k] = (e.st[k] || 0) + n;
  }
}
const CF_LOSS = 2; // 포기하는 것은 조금만(s·p는 숫자 대신 기회를 놓치는 것이라 줄이지 않음)

// ---------- ③ 베테랑 갈림길 "마지막 ○○" 나이 ----------
const CF_VET_LATE = ['actor', 'designer', 'biologist', 'pilot', 'attendant', 'musician', 'animator', 'novelist', 'announcer', 'pettrainer', 'zookeeper', 'architect', 'robot', 'astronaut', 'reporter', 'weather', 'librarian', 'civil', 'travel', 'soldier', 'climate'];
const CF_RETIRE_AGE = { pilot: 64, soldier: 56 }; // 나머지는 60 (jobretire.js JR_FIXED와 같게)
if (typeof F2 !== 'undefined') CF_VET_LATE.forEach(j => {
  const D = F2[j]; if (!D || !D.v) return;
  D.vet = (CF_RETIRE_AGE[j] || 60) - 6;
  if (typeof D.v.title === 'string' && !D.v.title.includes('은퇴'))
    D.v.title = D.v.title.replace(/^(\{role\}로 [^.]*?요\. )/, '$1은퇴를 생각할 나이가 다가왔어요. ');
});

// ---------- ② 일터 장면: 얻는 것 / 포기하는 것 + 값 고르게 ----------
const CF_WPGL = {};
(CF_WPGL_SRC + '\n' + CF_WPGL_SRC2).split('\n').map(s => s.trim()).filter(Boolean).forEach(line => {
  const [key, ...cs] = line.split('|');
  CF_WPGL[key] = cs.map(c => { const [g, l] = c.split('~'); const [gt, gc] = g.split('@'), [lt, lc] = l.split('@'); return { g: gt, gc, l: lt, lc }; });
});
function cfBalance(es, codes, jid, cap) {
  // es: 보기 효과들(복사본), codes: 보기마다 더할 종류 → 가장 낮은 보기를 가장 높은 보기에 1 안쪽으로
  const v = es.map(cfVal), hi = Math.max(...v);
  es.forEach((e, i) => { const d = Math.round(hi - v[i]); if (d > 1) cfAdd(e, codes[i], Math.min(d - 1, cap), jid); });
}
let CF_WP_DONE = 0;
for (const jid in WP) WP[jid].forEach((p, k) => (p.ev || []).forEach((E, i) => {
  const G = CF_WPGL[`${jid}:${k}:${i}`]; if (!G || !E.choices || E.choices.length !== G.length) return;
  const es = E.choices.map((c, n) => { const e = cfClone(c.e); cfAdd(e, G[n].lc, -CF_LOSS, jid); return e; });
  cfBalance(es, G.map(x => x.gc), jid, 4);
  E.choices.forEach((c, n) => { es[n].gl = fkGL(G[n].g, G[n].l); es[n].gc = G[n].gc; c.e = es[n]; });
  CF_WP_DONE++;
}));

// ---------- ② 연차 장면·직업 장면: 한 보기만 훨씬 좋은 곳 고르게 ----------
function cfCodeOf(e) { // 그 보기가 원래 주던 쪽
  const L = e.life || {}, best = ['health', 'happy', 'social'].filter(k => L[k] > 0).sort((a, b) => L[b] - L[a])[0];
  if (best) return { health: 'h', happy: 'j', social: 'r' }[best];
  if (e.cash > 0) return 'm';
  if (Object.keys(e.st || {}).some(k => e.st[k] > 0)) return 's';
  return 'j';
}
function cfEvenList(list, jid) { // list: [[t, e, msg], ...]
  if (!list || list.length < 2) return 0;
  const es = list.map(x => cfClone(x[1])), v = es.map(cfVal), hi = Math.max(...v);
  if (!v.some(x => hi - x >= 3)) return 0;
  es.forEach((e, i) => { const d = Math.round(hi - v[i]); if (d > 2) cfAdd(e, cfCodeOf(e), Math.min(d - 2, 4), jid); });
  list.forEach((x, i) => { x[1] = es[i]; });
  return 1;
}
let CF_EVEN_DONE = 0;
for (const jid in WK_CAREER) (WK_CAREER[jid] || []).forEach(x => { if (x && x[2]) CF_EVEN_DONE += cfEvenList(x[2], jid); });
for (const jid in WK_JOB_EV) (WK_JOB_EV[jid] || []).forEach(x => { if (x && x[2]) CF_EVEN_DONE += cfEvenList(x[2], jid); });

// ---------- ⑤ 일터 첫 장면 → 둘째 장면 ----------
const CF_NEAR = { s: 'sp', p: 'sp', j: 'jr', r: 'jr', h: 'h', m: 'm' }; // 이어지는 종류(성장·성과 / 행복·사람 / 쉼 / 돈)
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && w.ev === 'wp:0' && typeof wpCur === 'function') {
    const c = wpCur(), p = wpPlace(w.job, c.k), ch = p && p.ev[0].choices[+i];
    if (ch) c.pk0 = { age: wkAge(), t: ch.t, gc: ch.e && ch.e.gc };
  }
  return f.apply(this, arguments);
})(wkChoose);
wkEventDef = (f => function () {
  const d = f.apply(this, arguments), w = S.wk;
  if (!d || !w || w.ev !== 'wp:1' || typeof wpCur !== 'function') return d;
  const c = wpCur(), P = c && c.pk0; if (!P) return d;
  const r = Object.assign({}, d, { tag: `📌 ${P.age}살에 이 일터에서 「${P.t}」를 골랐어요` });
  r.title = d.title;
  r.choices = d.choices.map(ch => {
    const e = ch.e || {}; if (!P.gc || !e.gc || CF_NEAR[e.gc] !== CF_NEAR[P.gc]) return ch;
    const e2 = cfClone(e); cfAdd(e2, e.gc, 2, w.job);
    if (e.gl) e2.gl = fkGL(`${e.gl.g} (📌 그때 쌓은 것과 이어져요)`, e.gl.l);
    return Object.assign({}, ch, { e: e2, msg: `${ch.msg || ''} 📌 ${P.age}살에 고른 「${P.t}」가 힘이 됐다.`.trim() });
  });
  return r;
})(wkEventDef);

// ---------- ① 베테랑만의 장면 ----------
const CF_VET = {};
CF_VET_SRC.split('\n').map(s => s.trim()).filter(Boolean).forEach(line => {
  const [jid, icon, title, ...os] = line.split('|');
  CF_VET[jid] = { icon, title, o: os.map(o => { const [t, msg, g, l, rt] = o.split('~'); const [gt, gc] = g.split('@'), [lt, lc] = l.split('@'); return { t, msg, g: gt, gc, l: lt, lc, rt }; }) };
});
// 효과: 얻는 것 +4(성장은 주 능력치 +3, 성과·기회는 주 능력치 +2·행복 +1, 돈 +500만 원), 포기하는 것 -2(돈 -200만 원). 성과는 0.
function cfVetEff(jid, o) {
  const e = cfClone({});
  if (o.gc === 'p') { e.st[CF_MAIN[jid] || 'inquiry'] = 2; e.life.happy = 1; }
  else if (o.gc === 's') e.st[CF_MAIN[jid] || 'inquiry'] = 3;
  else if (o.gc === 'm') e.cash = 5000000;
  else cfAdd(e, o.gc, 4, jid);
  cfAdd(e, o.lc, -CF_LOSS, jid);
  e.gl = fkGL(o.g, o.l);
  return e;
}
function cfS() { return S.cf || (S.cf = { vet: {}, last: -9 }); }
function cfBusy() { // 꼭 그 턴에 나와야 하는 장면이면 비켜 준다
  const w = S.wk, a = wkAge();
  if (typeof lfBackDue === 'function' && lfBackDue()) return true;
  if (typeof lxDue === 'function' && lxDue()) return true; // 단계 오르는 시험(lvexam.js)
  if (typeof f2Due === 'function') { const k = f2Due(); if (k && (k.endsWith('b') || k === 'v')) return true; }
  if (typeof wpDue === 'function') { const k = wpDue(); if (k === 'wp:0' || k === 'wp:1' || k === 'wpb') return true; }
  if (typeof eraS === 'function' && typeof ERA_WIN !== 'undefined') { const R = eraS(), i = R.done.length; if (i < 3 && a >= ERA_WIN[i][1] - 1 && a <= ERA_WIN[i][1]) return true; }
  if (typeof crS === 'function') { const C = crS(); if ((C.k && !C.done && w.t >= C.back) || (!C.k && a >= 46 && a <= 48 && w.t >= 5)) return true; }
  return false;
}
function cfVetDue() {
  const w = S.wk; if (!w || w.paused || w.switchNow || w.ev === 'second' || w.retrain) return null;
  if (['athlete', 'gamer', 'idol'].includes(w.job) || wkBand() !== 2) return null;
  const a = wkAge(), C = cfS(); if (a > 58 || C.last === w.t - 1 || C.last === w.t) return null;
  const ck = `${w.job}:2`, career = WK_CAREER[w.job] && WK_CAREER[w.job][2] && !(w.careerDone || []).includes(ck);
  const mine = CF_VET[w.job] && !C.vet[w.job];
  if (!career && !mine) return null;
  if (cfBusy()) return null;
  return mine && (!career || a >= 50) ? 'cfv' : 'career';
}
wkPickEvent = (f => function () {
  const k = cfVetDue();
  if (k) {
    const w = S.wk, C = cfS(); C.last = w.t;
    if (k === 'career') { const key = `${w.job}:2`; (w.careerDone = w.careerDone || []).push(key); w.ev = 'wk_career'; w.careerKey = key; }
    else w.ev = 'cfv';
    w.evFriend = activeFriends().length ? pick(activeFriends()) : 0; S.phase = 'wkEvent'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && w.ev === 'cfv' && CF_VET[w.job]) {
    const V = CF_VET[w.job];
    return { id: 'cfv', icon: V.icon, tag: `🗓️ ${wjob(w.job).name} · 오래 일한 사람만 만나는 고민 · 정답은 없어요`, title: V.title,
      choices: V.o.map(o => ({ t: o.t, msg: o.msg, e: cfVetEff(w.job, o) })) };
  }
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && w.ev === 'cfv' && CF_VET[w.job]) {
    const o = CF_VET[w.job].o[+i];
    if (o) { cfS().vet[w.job] = { k: +i, age: wkAge(), t: o.t }; S.log.push({ age: wkAge(), t: `${CF_VET[w.job].icon} ${o.t}` }); }
  }
  return f.apply(this, arguments);
})(wkChoose);
// 은퇴 첫 화면에 한 줄(마지막 출근 날을 고르기 전)
PHASES.rtIntro = (f => function () {
  const h = f.apply(this, arguments), w = S.wk, C = S.cf;
  if (!w || !C || !C.vet || (S.rt && S.rt.lastDay)) return h;
  const jid = Object.keys(C.vet).find(j => j === w.job) || Object.keys(C.vet)[0], P = jid && C.vet[jid], V = jid && CF_VET[jid];
  if (!P || !V || !V.o[P.k] || !V.o[P.k].rt) return h;
  return h.replace('</h2>', `</h2><p class="cf-rt" style="font-weight:600">📌 ${P.age}살에 「${esc(P.t)}」를 골랐어요. ${esc(V.o[P.k].rt)}</p>`);
})(PHASES.rtIntro);
