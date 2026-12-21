// 자동 플레이 봇: node tests/autoplay.cjs [판 수] [--job 직업id] [--mode random|focus] [--par 3] [--out 파일.json]
// 사람처럼 화면의 버튼을 눌러 한평생을 끝까지 하고, 판마다 아래를 기록한다.
//  - 누른 횟수·본 화면 수·화면 글자 수(단계별): "실제 측정값"
//  - 본 장면 목록(단계별): 인생 다양성 비교용
//  - 결과 요약(직업·꿈·행복·칭호·특별 엔딩 등)
// 시계는 Playwright 가짜 시계로 빨리 감는다(주사위·넘김 화면·팝업 기다림 없음). 미니게임은 건너뛴다(누른 횟수엔 시작·끝 2번으로 셈).
// 분석: node tests/analyze.cjs 결과.json
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const SHOT = opt('shot', '');
const KEEP = +opt('keep', 0), FASTOFF = args.includes('--fastoff'), NOHOLD = args.includes('--nohold'); // --nohold: 같은 활동 이어 하기(hold.js) 끄기 // 화면 사진을 남길 폴더(인연 수첩·엔딩)
const N = +(args.find(a => /^\d+$/.test(a)) || 10);
const JOB = opt('job', ''), MODE = opt('mode', 'random'), PAR = +opt('par', 3), OUT = opt('out', '');
const URL = 'file://' + path.resolve(opt('root', path.resolve(__dirname, '..')), 'index.html'); // --root 다른 폴더(예: 고치기 전 코드)
const MAX_STEPS = 4000;
const SWITCH = +opt('switch', 0); // 저장 호환 시험: --root(예전 코드)로 N걸음 하다가 지금 코드로 다시 열어 이어 하기
const URL_NOW = 'file://' + path.resolve(__dirname, '..', 'index.html');

// ---- 화면 안에서 한 걸음 (브라우저 쪽) ----
function pageStep(cfg) {
  const R = { did: null, text: '', key: '', stage: '', ev: null, done: false };
  const skip = new Set(['gRoom', 'gPractice', 'myGrowth', 'growthDemo', 'galleryTour', 'home', 'book', 'bookTab', 'bookJob', 'bookClose', 'journalOpen', 'journalPage', 'journalClose', 'tutOff', 'reborn', 'retry11', 'chapterStop', 'wkManual', 'keep', 'lsOpen', 'lsClose', 'lsSave', 'lsHobby', 'bondOpen', 'bondClose', 'holdStop', 'optHold']);
  const GO = new Set(['planGo', 'yaPlanGo', 'wkPlanGo', 'rtPlanGo']);
  const PICK = { card: () => (UI.plan || []).length, yaPick: () => (UI.yaPick || []).length, wkPick: () => (UI.wkPick || []).length, rtPick: () => (UI.rtPick || []).length };
  const cap = { card: () => energyNow(), yaPick: () => yaEnergy(), wkPick: () => wkEnergy(), rtPick: () => rtEnergy() };
  const vis = el => !el.disabled && el.offsetParent !== null;
  if (typeof S !== 'undefined' && S && S.phase === 'end') {
    R.done = true; R.text = (document.getElementById('app') || {}).innerText || '';
    return R;
  }
  if (!S || UI.screen === 'title') {
    const b = document.querySelector('[data-a="continue"]') || document.querySelector('[data-a="start"]');
    if (b) { b.click(); return Object.assign(R, { did: b.dataset.a }); }
  }
  const nm = document.getElementById('nm'); if (nm && !nm.value) { nm.value = '봇' + Math.floor(Math.random() * 90 + 10); nm.dispatchEvent(new Event('input')); }
  const ct = document.getElementById('capText'); if (ct && !ct.value) ct.value = '꿈을 꼭 이루자';
  const wo = document.getElementById('woName'); if (wo && !wo.value && Math.random() < 0.5) wo.value = '나의 첫 작품';
  const play = document.getElementById('play') || document.getElementById('app');
  R.text = play ? play.innerText : '';
  const pop = document.querySelector('.choice-reply'); if (pop) R.pop = pop.innerText;
  // 학생이 새로 읽는 글만 따로 센다(2026-12-18): 가운데 장면·결과 팝업·축하 카드·칭호 알림의 줄을
  //  ① 지금 화면에 이미 있던 줄은 빼고 ② 이 판에서 전에 본 줄(반복 안내·카드 이름)은 rep, ③ 숫자·짧은 이름표는 stat,
  //  ④ 처음 본 버튼 글은 choice, ⑤ 처음 본 이야기 글은 story 로 나눈다.
  R.tx = { story: 0, choice: 0, rep: 0, stat: 0 };
  { const seen = UI.__seenT || (UI.__seenT = new Set()), last = UI.__lastShown || new Set(), now = new Set();
    const roots = [document.getElementById('play') || document.getElementById('app'), ...['.choice-reply', '.moment', '.title-pop'].map(q => document.querySelector(q))].filter(Boolean);
    for (const root of roots) {
      const bl = new Set(); root.querySelectorAll('button').forEach(b => b.innerText.split('\n').forEach(t => { t = t.trim(); if (t) bl.add(t); }));
      for (let t of root.innerText.split('\n')) {
        t = t.trim(); if (!t) continue; now.add(t);
        if (last.has(t)) continue;
        const h = (t.match(/[가-힣]/g) || []).length, d = (t.match(/[0-9]/g) || []).length, n = t.length;
        if (h <= 6 || (d >= 3 && h <= 14)) R.tx.stat += n;
        else if (seen.has(t)) { R.tx.rep += n; (R.repL = R.repL || []).push(t.slice(0, 40)); }
        else if (bl.has(t)) { R.tx.choice += n; if (cfg.lines) (R.chL = R.chL || []).push(t); }
        else { R.tx.story += n; if (cfg.lines) (R.stL = R.stL || []).push(t); }
        seen.add(t);
      }
    }
    UI.__lastShown = now; }
  R.stage = typeof lifeStage === 'function' && S ? lifeStage(S) : 'setup';
  R.phase = S ? S.phase : 'setup';
  // 지금 보고 있는 장면 이름
  if (S) {
    if (S.phase === 'event' && S.cur) R.ev = 's:' + (S.cur.id || S.cur.title || '?');
    else if (S.phase === 'yaEvent' && S.ya) R.ev = 'y:' + (S.ya.ev || '?');
    else if (S.phase === 'wkEvent' && S.wk) R.ev = 'w:' + (S.wk.ev === 'wk_job' ? 'wk_job:' + S.wk.jobEvKey : String(S.wk.ev).replace(/:.*$/, ':')) ;
    else if (S.phase === 'rtEvent' && S.rt) R.ev = 'r:' + (S.rt.ev || '?');
    else if (!['plan', 'yaPlan', 'wkPlan', 'rtPlan', 'dice', 'luck', 'moment', 'mini'].includes(S.phase)) R.ev = 'p:' + S.phase;
    if (R.ev) R.ctx = { age: typeof bondNowAge === 'function' ? bondNowAge() : S.age, job: S.wk && S.wk.job || S.ya && S.ya.job || '', dream: S.dream, partner: !!(S.wk && S.wk.partner), kids: !!(S.wk && S.wk.kids), single: !!(S.wk && S.wk.single), lv: S.wk && S.wk.level, path: S.ya && S.ya.path, wp: S.wp && S.wk && S.wp[S.wk.job] && S.wp[S.wk.job].k, biz: !!(S.fork && S.fork.biz), evFull: S.wk && S.phase === 'wkEvent' ? String(S.wk.ev) + (S.wk.ev === 'wk_job' ? ':' + S.wk.jobEvKey : '') : '', yrs: S.wk && S.wk.years ? (S.wk.years[S.wk.job] || 0) : 0, band: S.wk && S.wk.job && typeof wkBand === 'function' ? wkBand() : -1, jobs: S.wk && S.wk.jobs ? S.wk.jobs.slice() : [], paused: !!(S.wk && S.wk.paused), kidOut: !!(S.wk && S.wk.kidOut), rt: S.phase && S.phase.indexOf('rt') === 0, retiredJob: !!(S.wk && S.wk.retired), ws: typeof wsTier === 'function' && S.wk && S.wk.job ? wsTier() : -1 }; // --evtext: 장면 글 검수용(2026-12-20)
    if (R.ev) { const h = document.querySelector('#play .event-card h2, #play .event-card .bubble, #play .card h2'); R.evT = h ? h.innerText.replace(/\d+/g, '#').slice(0, 30) : ''; }
    { const pl = document.querySelector('#play'); const m = pl ? pl.innerText.match(/🖼️[^\n]*/g) : null; if (m) R.woLine = m.join(' | '); } // 대표작 이름이 다시 나온 줄(wonames.js)
    R.key = [S.phase, S.turn, S.ya && S.ya.t, S.wk && S.wk.t, S.rt && S.rt.t, R.ev].join('|');
  }
  if (!S) R.key = 'setup|' + (UI.setup ? UI.setup.step : '') + '|' + UI.screen;
  // --path work|uni|college|training: 스무 살 길을 고정(2026-12-20 workroute.js 시험)
  if (cfg.path && S && S.phase === 'yaPath') { const b = document.querySelector(`[data-a="yaPath"][data-v="${cfg.path}"]`); if (b) { b.click(); return Object.assign(R, { did: 'yaPath' }); } }
  // 갈림길 시험(forks.js): --forkpick 0|1 이면 갈림길·그 돌아온 장면에서 그 번호를 고른다. --sport soccer|baseball 로 종목 고정
  if (S) {
    const pend = S.pro && S.pro.pend && S.pro.pend.id;
    const isFkPro = id => /^(proRookie|proVet)$/.test(id) || (id === 'farewell' && S.pro && S.pro.vet) || (id === 'back' && /^(proRookie|proVet)$/.test(pend || ''));
    if (S.phase === 'event' && S.cur && /^dpFork/.test(S.cur.id || '')) R.fk = S.cur.id + (S.deep && S.deep.youth ? ':' + S.deep.youth : '');
    else if (S.phase === 'wkEvent' && S.wk && typeof S.wk.ev === 'string' && (/^(fk|f2|fg):/.test(S.wk.ev) || (/^pro:/.test(S.wk.ev) && isFkPro(S.wk.ev.slice(4))) || (S.wk.ev === 'second' && S.pro && S.pro.vet))) R.fk = S.wk.ev + (S.wk.ev === 'pro:back' ? ':' + pend : '');
    else if (S.phase === 'yaEvent' && S.ya && /^f[kg]_/.test(S.ya.ev || '')) R.fk = 'ya:' + S.ya.ev;
    else if (S.phase === 'wkEvent' && S.wk && S.wk.ev === 'second' && S.fork && S.fork.v && S.fork.v.k != null) R.fk = 'second:bb';
    else if (S.phase === 'proYa' && S.ya && isFkPro(S.ya.proEv)) R.fk = 'ya:' + S.ya.proEv + (S.ya.proEv === 'back' ? ':' + pend : '');
    if (R.fk) { R.fkText = R.text.slice(0, 400); const fi = typeof forkNow === 'function' ? forkNow() : null; R.fid = fi ? fi.id + ':' + fi.kind + ':' + fi.options.length + ':' + (document.querySelector('[data-fork-id]') ? 'dom' : 'nodom') : 'NONE'; }
    if (R.fk && cfg.shotFork && UI.__fkShot !== R.key) { UI.__fkShot = R.key; return Object.assign(R, { did: null }); } // 사진 먼저, 누르기는 다음 걸음
    if (R.fk && cfg.forkPick != null && cfg.forkPick !== '' && UI.__fkAt !== R.key && !document.querySelector('.moment')) {
      const b = document.querySelector(`#app [data-a="choose"][data-v="${cfg.forkPick}"], #app [data-a="wkChoose"][data-v="${cfg.forkPick}"], #app [data-a="proYaChoose"][data-v="${cfg.forkPick}"], #app [data-a="yaChoose"][data-v="${cfg.forkPick}"]`);
      if (b) { UI.__fkAt = R.key; b.click(); return Object.assign(R, { did: b.dataset.a }); }
    }
    if (cfg.sport && S.phase === 'event' && S.cur && S.cur.id === 'sportPick') {
      const b = document.querySelector(`#app [data-a="choose"][data-v="${cfg.sport === 'baseball' ? 1 : 0}"]`);
      if (b) { b.click(); return Object.assign(R, { did: 'choose' }); }
    }
  }
  // 이어 하기 중간에 바꾸기 시험(--holdstop): 저절로 이어 간 띠가 처음 보이면 "바꾸기"를 누르고, 다음 계획 화면이 직접 고르는 화면으로 나오는지 본다
  if (cfg.holdStop && S) {
    const hb = document.querySelector('#app [data-a="holdStop"]');
    if (!UI.__hs && hb && /이어 한 활동/.test(hb.parentElement.innerText) && S.hold && S.hold.left > 0) { UI.__hs = { kind: S.hold.kind, key: R.key }; hb.click(); return Object.assign(R, { did: 'holdStop', hs: 'stop:' + UI.__hs.kind }); }
    if (UI.__hs && !UI.__hs.done && ['plan', 'yaPlan', 'wkPlan', 'rtPlan'].includes(S.phase)) { UI.__hs.done = true; R.hs = 'plan:' + S.phase + ':hold=' + JSON.stringify(S.hold); }
  }
  // --male: 남자 캐릭터로(군 복무 시험), --boost: 15살 무렵 꿈 직업 주 능력치 90(꿈 직업에 들어가는 판 시험)
  if (cfg.male && S && !S.ya && !S.wk && S.gender && S.gender !== '남자') S.gender = '남자';
  if (cfg.boost && cfg.job && S && S.dream === cfg.job && S.age >= 15 && !S.__bst) { S.__bst = 1; const m = job(cfg.job).main; S.stats[m] = Math.max(S.stats[m], 90); }
  // 꿈 고정
  if (cfg.job && S && S.phase === 'dream' && S.dream !== cfg.job && typeof ACTIONS.dreamSet === 'function') {
    UI.dreamSel = cfg.job; ACTIONS.dreamSet(); return Object.assign(R, { did: 'dreamSet' });
  }
  const mo = document.querySelector('.moment');
  if (mo) { R.mom = ((mo.querySelector('h2') || {}).innerText || '').slice(0, 30); const b = [...mo.querySelectorAll('[data-a]')].find(x => vis(x) && !skip.has(x.dataset.a)); if (b) { b.click(); return Object.assign(R, { did: b.dataset.a }); } }
  // 축하 카드가 미니게임 위에 떠 있으면 카드부터 닫아야 누름이 먹는다(polish.js 9)
  if (S && S.phase === 'mini') { const b = document.querySelector('[data-a="miniSkip"]'); if (b) { b.click(); return Object.assign(R, { did: 'miniSkip' }); } }
  const tut = document.querySelector('[data-a="tutOk"]'); if (tut) { tut.click(); return Object.assign(R, { did: 'tutOk', free: 1 }); }
  let btns = [...document.querySelectorAll('#app [data-a]')].filter(b => vis(b) && !skip.has(b.dataset.a));
  // 저절로 넘어가는 화면(data-auto)은 누르지 않고 기다린다
  if (btns.length && btns.every(b => b.dataset.auto)) return Object.assign(R, { did: null });
  btns = btns.filter(b => !b.dataset.auto);
  if (!btns.length) return Object.assign(R, { did: null });
  // 장보기·용돈 나누기 체험: 사람처럼 몇 번 고른 뒤 마무리
  if (S && S.phase === 'scene') { const dn = btns.find(b => b.dataset.a === 'scDone'); UI.__sc = UI.__scK === R.key ? UI.__sc + 1 : 1; UI.__scK = R.key; if (dn && UI.__sc > 4) { dn.click(); return Object.assign(R, { did: 'scDone' }); } }
  if (!btns.length) return Object.assign(R, { did: null });
  // 학기 미션 먼저
  const ms = btns.filter(b => b.dataset.a === 'missionPick');
  if (ms.length && S && !S.mission) { const b = ms[Math.floor(Math.random() * ms.length)]; b.click(); return Object.assign(R, { did: 'missionPick' }); }
  // 빠른 진행 끄기(--fastoff)와 "지난번처럼" 쓰는 비율(--keep 0~1)
  if (typeof OPT !== 'undefined' && cfg.fastOff && OPT.fast) { OPT.fast = false; render(); return Object.assign(R, { did: null }); }
  if (typeof OPT !== 'undefined' && cfg.noHold && OPT.hold !== false) { OPT.hold = false; if (S) S.hold = null; render(); return Object.assign(R, { did: null }); }
  const kb = btns.find(b => (cfg.keepOnly ? cfg.keepOnly.split(',') : ['planKeep', 'yaKeep', 'rtKeep']).includes(b.dataset.a));
  if (kb && UI.__keepAt !== R.key) { UI.__keepAt = R.key; if (Math.random() < (cfg.keepP || 0)) { kb.click(); return Object.assign(R, { did: kb.dataset.a }); } }
  btns = btns.filter(b => !['planKeep', 'yaKeep', 'rtKeep', 'optFast', 'optSpeed'].includes(b.dataset.a));
  if (!btns.length) return Object.assign(R, { did: null });
  const go = btns.find(b => GO.has(b.dataset.a));
  const picks = btns.filter(b => PICK[b.dataset.a]);
  // 문장 하나 고르는 계획(올해 계획)
  const one = btns.filter(b => ['jpPick', 'spPick', 'wkPlanPick'].includes(b.dataset.a));
  if (one.length && go && UI.__oneAt !== R.key) { UI.__oneAt = R.key; const b = one[Math.floor(Math.random() * one.length)]; b.click(); return Object.assign(R, { did: b.dataset.a }); }
  if (go && picks.length) {
    const a = picks[0].dataset.a, n = PICK[a](), c = cap[a]();
    const chosen = a === 'card' ? UI.plan || [] : a === 'yaPick' ? UI.yaPick || [] : a === 'wkPick' ? UI.wkPick || [] : UI.rtPick || [];
    const free = picks.filter(b => !chosen.includes(b.dataset.v));
    if (n < c && free.length) {
      let b;
      if (cfg.mode === 'focus' && a === 'card' && S.dream) {
        const main = job(S.dream).main;
        const score = el => { const hc = S.hand.find(x => x.k === el.dataset.v), d = hc && cardDef(hc); return (hc && (hc.dream || hc.type === 'career') ? 5 : 0) + ((d && d.st && d.st[main]) || 0) + Math.random(); };
        b = free.sort((x, y) => score(y) - score(x))[0];
      } else b = free[Math.floor(Math.random() * free.length)];
      b.click(); return Object.assign(R, { did: a });
    }
    go.click(); return Object.assign(R, { did: go.dataset.a });
  }
  if (go && !go.disabled) { go.click(); return Object.assign(R, { did: go.dataset.a }); }
  // 같은 화면에서 아직 안 눌러 본 종류의 버튼을 먼저(고르기 → 확인 순서로 사람처럼)
  const used = UI.__used && UI.__used.k === R.key ? UI.__used.s : (UI.__used = { k: R.key, s: [] }).s;
  let rest = btns.filter(b => !GO.has(b.dataset.a) && b.dataset.a !== 'missionPick');
  if (!rest.length) rest = btns;
  const fresh = rest.filter(b => !used.includes(b.dataset.a));
  const pool = fresh.length ? fresh : rest;
  const b = pool[Math.floor(Math.random() * pool.length)];
  used.push(b.dataset.a);
  b.click(); return Object.assign(R, { did: b.dataset.a });
}

function pageSummary() {
  const w = S.wk || {}, y = S.ya || {}, r = S.rt || {};
  const yearsBy = {}; // 가장 오래 한 직업
  (w.jobs || []).forEach(j => yearsBy[j] = (yearsBy[j] || 0) + 1);
  return {
    name: S.name, gender: S.gender, place: S.place ? S.place.sido + ' ' + S.place.name : S.region, kind: S.region,
    childDream: S.childDream, dream: S.dream, dreamChanges: S.dreamChanges, gift: S.gift || null, genius: S.genius,
    jobs: w.jobs || [], mainJob: w.job, firstJob: (w.jobs || [])[0] || y.job || null, level: w.level, top: w.level >= 3,
    dreamDone: !!(S.dream && (w.jobs || []).includes(S.dream)),
    partner: !!w.partner, kids: !!w.kids, house: !!w.house, hireAge: S.hireAge || null,
    stats: S.stats, life: S.life, net: typeof netWorth === 'function' ? netWorth() : 0,
    pro: S.pro ? { done: S.pro.done, rookie: S.pro.rookie || null, vet: S.pro.vet || null, club: S.pro.club, role: S.pro.role, retired: S.pro.retired || null } : null, youth: S.deep ? S.deep.youth || S.deep.byouth || null : null, fork: S.fork ? { t: S.fork.t || null, g: S.fork.g || null, b: S.fork.b || null, v: S.fork.v || null, j: S.fork.j || null } : null, hold: S.hold || null,
    forkHist: (S.forkHist || []).map(h => h.id + ':' + h.kind + ':' + h.pick), forkHistOk: (S.forkHist || []).every(h => h.t && h.options !== null), xpGot: S.xp && S.xp.got ? S.xp.got.length : 0,
    pf: window.__pf || null, perf: w.perf || 0, wkT: w.t || 0, lvAt: (S.log || []).filter(l => /승진|단계|되었|됐어요/.test(l.t || '') && l.age >= 20).map(l => l.age).slice(0, 6),
    lastAge: r.lastAge, titles: (S.titles || []).length, ending: S.ending || null,
    tale: S.careerTale && S.careerTale.end != null ? S.careerTale.id + ':' + S.careerTale.end : null,
    rare: S.rare && S.rare.got ? S.rare.got.join(',') : '', rival: S.rival ? S.rival.picks : null,
    backs: (S.backs || []).length, era: S.era ? S.era.list : null, cross: S.cross ? S.cross.kind || S.cross.k || null : null,
    wp: S.wp ? Object.keys(S.wp).map(j => j + ':' + (S.wp[j].hist || [S.wp[j].k]).join('>')) : [], wpEv: S.wp ? Object.keys(S.wp).map(j => j + ':' + S.wp[j].ev.join('')) : [], works: S.works ? Object.keys(S.works).map(j => j + ':' + S.works[j].list.length + ':' + (typeof woRecLine === 'function' ? woRecLine(j) : '')) : [], late: S.late ? S.late.end || null : null,
    slump: !!(S.flags && S.flags.slumpDone), retireAt: (S.wk && S.wk.rtAt) || (S.pro && S.pro.retired) || null, rtBase: S.rt ? S.rt.base || 60 : null, jrMore: S.wk ? S.wk.jrMore || 0 : 0, lastJob: S.wk ? S.wk.job : null, sport: S.flags ? (S.flags.sportBaseball ? 'baseball' : S.flags.sportSoccer ? 'soccer' : '') : '', comeback: S.cb ? S.cb.end != null : false, goal2: r.goal2 || null,
    jx: typeof jxStats === "function" ? jxStats() : null, mil: (S.log || []).filter(l => /🪖/.test(l.t || '')).map(l => l.age + ':' + l.t),
    friends: (S.friends || []).map(f => ({ score: f.score, job: f.job || null, moved: !!f.moved })), prog: typeof lifeProgress === 'function' ? lifeProgress() : null,
    bond: S.bond ? { n: S.bond.order.length, news: S.bond.order.reduce((a, k) => a + S.bond.p[k].life.filter(x => !x.me).length, 0), calls: S.bond.calls, meet: S.bond.meet ? S.bond.meet.n : 0, kinds: S.bond.order.map(k => S.bond.p[k].kind).join(','), together: S.bond.together ? S.bond.together.k : null, with: S.rt && S.rt.goal2 ? S.rt.goal2.with || null : null, withEnd: S.rt && S.rt.goal2 ? S.rt.goal2.withEnd || null : null } : null,
  };
}

// 누른 버튼 나누기(2026-12-18): 실질 선택 · 반복 관리 · 화면 전환 · 단순 확인
const CLICK_KIND = {
  routine: 'card yaPick wkPick rtPick jpPick spPick wkPlanPick yaFocus deckSkip planKeep yaKeep rtKeep',
  move: 'start continue planGo yaPlanGo wkPlanGo rtPlanGo setupNext futNext yaValGo deckGo yaDay yaDayEnd entryNext twNext twEnd quizNext ldBack lifeAlbum roll wkRoll yaRoll',
  ok: 'momentOk tutOk luckDraw luckDone scDone diceDone yaRollDone wkRollDone capDone birthLuck miniSkip miniGo',
};
const KIND_OF = {}; for (const k in CLICK_KIND) CLICK_KIND[k].split(' ').forEach(a => KIND_OF[a] = k);
function clickKind(a) { return KIND_OF[a] || 'choice'; }
async function playOne(browser, idx, job) {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message || e).slice(0, 200)));
  await page.clock.install();
  await page.goto(URL);
  if (args.includes('--perftrace')) await page.evaluate(() => { // 직업 생활 성과가 어디서 쌓이는지(2026-12-18)
    const tot = () => { const w = S && S.wk; return w && w.job ? [10, 21, 35].slice(0, w.level).reduce((a, b) => a + b, 0) + (w.perf || 0) : 0; };
    window.__pf = {};
    const wrap = (o, k, lab) => { const f = o[k]; if (typeof f !== 'function') return; o[k] = function () { const j = S && S.wk && S.wk.job, a = tot(), key = typeof lab === 'function' ? lab() : lab; const r = f.apply(this, arguments); const d = tot() - a; if (d && S.wk && S.wk.job === j) window.__pf[key] = (window.__pf[key] || 0) + d; return r; }; };
    wrap(window, 'wkChoose', () => 'ev:' + String(S.wk.ev).replace(/:.*$/, ''));
    wrap(window, 'wkEndTurn', 'endTurn');
    ['jpPick', 'wkPlanGo', 'wkProj', 'miniGo', 'miniSkip', 'wkRollDone', 'momentOk'].forEach(k => wrap(ACTIONS, k, 'act:' + k));
  });
  await page.clock.runFor(500);
  const G = { idx, job: job || null, mode: MODE, clicks: 0, screens: 0, chars: 0, popChars: 0, by: {}, evs: [], seq: [], steps: 0, stuck: 0, errors };
  let lastKey = '', lastText = '', same = 0, lastPop = '';
  for (let i = 0; i < MAX_STEPS; i++) {
    let r;
    try { r = await page.evaluate(pageStep, { job, mode: MODE, keepP: KEEP, fastOff: FASTOFF, noHold: NOHOLD, holdStop: args.includes('--holdstop'), shotFork: !!opt('shotfork', ''), forkPick: opt('forkpick', ''), sport: opt('sport', ''), keepOnly: opt('keeponly', ''), lines: args.includes('--lines'), male: args.includes('--male'), boost: args.includes('--boost'), path: opt('path', '') }); }
    catch (e) { errors.push('step: ' + String(e.message).slice(0, 160)); await page.clock.runFor(1500); continue; }
    if (SWITCH && G.steps === SWITCH) { G.switched = await page.evaluate(() => S && S.phase + '|' + (typeof lifeStage === 'function' ? lifeStage(S) : '')); await page.goto(URL_NOW); await page.clock.runFor(500); }
    G.steps++; G.cnt = G.cnt || {}; G.cnt[r.phase + ':' + r.did] = (G.cnt[r.phase + ':' + r.did] || 0) + 1; (G.dids = G.dids || []).push(r.phase + ':' + r.did); if (G.dids.length > 60) G.dids.shift();
    if (SHOT && !G.shot && r.phase && /^rt/.test(r.phase) && await page.evaluate(() => S.rt && S.rt.t >= 6)) {
      G.shot = 1; await page.evaluate(() => ACTIONS.bondOpen()); await page.clock.runFor(300);
      await page.locator('.bond-paper').screenshot({ path: path.join(SHOT, `bond-${idx}.png`) }).catch(() => {});
      await page.evaluate(() => ACTIONS.bondClose());
    }
    if (r.done) { G.endChars = r.text.length; if (SHOT) await page.screenshot({ path: path.join(SHOT, `end-${idx}.png`), fullPage: true }).catch(() => {}); break; }
    const st = r.stage || 'setup', B = G.by[st] || (G.by[st] = { clicks: 0, screens: 0, chars: 0 });
    if (r.text && r.text !== lastText) {
      // 새 화면: 앞 화면과 겹치지 않는 부분만 새로 읽은 글로 센다(카드 고를 때 같은 화면을 다시 그리는 것 빼기)
      const fresh = r.key !== lastKey ? r.text.length : Math.max(0, r.text.length - lastText.length);
      if (r.key !== lastKey) { G.screens++; B.screens++; }
      G.chars += fresh; B.chars += fresh; lastText = r.text;
    }
    if (r.pop && r.pop !== lastPop) { G.popChars += r.pop.length; B.chars += r.pop.length; lastPop = r.pop; }
    if (r.mom) { G.mom = G.mom || {}; G.mom[r.mom] = (G.mom[r.mom] || 0) + 1; }
    if (r.repL) { G.rep = G.rep || {}; for (const t of r.repL) G.rep[st + '|' + t] = (G.rep[st + '|' + t] || 0) + 1; }
    if (r.tx) { const T = B.tx || (B.tx = { story: 0, choice: 0, rep: 0, stat: 0 }); for (const k in r.tx) T[k] += r.tx[k]; }
    if (r.did && !r.free) { const c = clickKind(r.did); B.kind = B.kind || {}; B.kind[c] = (B.kind[c] || 0) + (r.did === 'miniSkip' ? 2 : 1); }
    if (r.ev && r.key !== lastKey) { G.evs.push(r.ev); G.seq.push([st, r.ev, r.evT || '']); }
    if (r.ev && r.key !== lastKey && args.includes('--evtext')) (G.evText = G.evText || []).push([st, r.ev, (r.text || '').slice(0, 1600), r.ctx]);
    if (r.woLine && r.key !== lastKey && !(G.woLines || []).includes(r.woLine)) (G.woLines = G.woLines || []).push(r.woLine);
    if (r.stL || r.chL) { G.lines = G.lines || []; const ph = r.ev || r.phase; (r.stL || []).forEach(t => G.lines.push([st, ph, 's', t])); (r.chL || []).forEach(t => G.lines.push([st, ph, 'c', t])); } // --lines: 새로 읽은 줄 전부(2026-12-21 읽기 검수)
    if (r.hs) (G.hs = G.hs || []).push(r.hs);
    // 결과 팝업(pickpop.js)·은퇴 암시 문구·현수막(retireday.js) 확인과 사진(--shotrd 폴더)
    {
      const k = await page.evaluate(() => ({ reply: !!document.querySelector('.board-main .choice-reply b') && /내 선택의 결과/.test((document.querySelector('.board-main .choice-reply') || {}).innerText || ''), hint: (document.querySelector('.rd-hint') || {}).innerText || '', banner: !!document.querySelector('.rd-banner') && !(S.moments && S.moments.length) })).catch(() => ({}));
      G.pp = G.pp || { picks: 0, shown: 0, hint: 0, banner: 0 };
      if (['wkChoose', 'yaChoose', 'rtChoose'].includes(r.did)) { G.pp.picks++; if (k.reply) G.pp.shown++; }
      const SR = opt('shotrd', ''), want = [];
      if (k.banner && !G.rdB) { G.rdB = 1; G.pp.banner++; want.push('banner'); }
      if (k.hint && G.rdH !== k.hint) { G.rdH = k.hint; G.pp.hint++; want.push('hint' + G.pp.hint); }
      if (k.reply && r.did === 'wkChoose' && (G.rdR || 0) < 2) { G.rdR = (G.rdR || 0) + 1; want.push('reply' + G.rdR); }
      if (SR && want.length) { fs.mkdirSync(SR, { recursive: true }); if (!want.some(x => /reply/.test(x))) await page.evaluate(() => typeof popClose === 'function' && popClose(true)).catch(() => {}); await new Promise(r => setTimeout(r, 1500)); await page.locator('.board-main').screenshot({ path: path.join(SR, `${idx}-${want.join('_')}.png`) }).catch(() => {}); }
    }
    if (r.fk && r.key !== lastKey) {
      (G.fork = G.fork || []).push([r.fk, r.fkText]); if ((!SWITCH || G.switched) && r.fid === 'NONE' && !/^second|farewell/.test(r.fk)) errors.push('forkinfo missing ' + r.fk); else if (r.fid !== 'NONE' && (/:0:/.test(r.fid) || /nodom$/.test(r.fid))) errors.push('forkinfo bad ' + r.fk + ' ' + r.fid); (G.fids = G.fids || []).push(r.fid);
      const SF = opt('shotfork', ''); // --shotfork 폴더: 갈림길 장면마다 사진 한 장
      if (SF) { fs.mkdirSync(SF, { recursive: true }); await page.clock.runFor(9000); await new Promise(r => setTimeout(r, 1500)); await page.locator('#play').screenshot({ path: path.join(SF, `${idx}-${G.fork.length}-${r.fk.replace(/[^a-zA-Z0-9]+/g, '_')}.png`) }).catch(() => {}); }
    }
    if (r.did && !r.free) { G.clicks++; B.clicks++; if (r.did === 'miniSkip') { G.clicks++; B.clicks++; } }
    if (r.key === lastKey && !r.did) same++; else same = 0;
    lastKey = r.key;
    if (same > 30) { errors.push('stuck at ' + r.key); break; }
    if (G.steps > 1500 && !G.dump) { G.dump = await page.evaluate(() => ({ btns: [...document.querySelectorAll('#app [data-a]')].map(b => b.dataset.a + '=' + b.dataset.v + (b.disabled ? '(off)' : '') + ':' + b.innerText.slice(0, 30)), ui: JSON.stringify({ plan: UI.plan, wkPick: UI.wkPick, jp: UI.jpSel, mission: S.mission, mo: S.missionOpts && S.missionOpts.length }) })); }
    await page.clock.runFor(r.did === 'roll' || r.phase === 'dice' ? 1500 : 900);
  }
  try { G.sum = await page.evaluate(pageSummary); } catch (e) { errors.push('summary: ' + e.message); }
  G.finished = await page.evaluate(() => !!(S && S.phase === 'end')).catch(() => false);
  await ctx.close();
  return G;
}

(async () => {
  const browser = await chromium.launch();
  const jobs = JOB ? JOB.split(',') : [null];
  const todo = []; for (let i = 0; i < N; i++) todo.push(jobs[i % jobs.length]);
  const out = []; let next = 0; const t0 = Date.now();
  await Promise.all(Array.from({ length: PAR }, async () => {
    while (next < todo.length) {
      const i = next++, g = await playOne(browser, i, todo[i]);
      out.push(g);
      process.stderr.write(`#${i} ${g.finished ? '끝' : '못 끝냄'} ${g.sum ? g.sum.mainJob : ''} 누름 ${g.clicks} 화면 ${g.screens} 글자 ${g.chars} 오류 ${g.errors.length}\n`);
    }
  }));
  await browser.close();
  const file = OUT || path.join(require('os').tmpdir(), `autoplay-${Date.now()}.json`);
  fs.writeFileSync(file, JSON.stringify(out));
  console.log(`${out.length}판, ${((Date.now() - t0) / 1000).toFixed(0)}초 → ${file}`);
  console.log(`끝까지 ${out.filter(g => g.finished).length}판, 오류 있는 판 ${out.filter(g => g.errors.length).length}`);
})();
