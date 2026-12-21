// node tests/rolefit.cjs — 직급과 안 맞는 직업 생활 사건이 그 직급에서 뽑히지 않는지(js/rolefit.js)
'use strict';
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), errs = [];
  try {
    for (const file of ['index.html', 'artifact-page.html']) {
      const p = await b.newPage();
      p.on('pageerror', e => errs.push(file + ': ' + e.message));
      await p.goto('file://' + path.resolve(__dirname, '..', file));
      const r = await p.evaluate(() => {
        const out = { picks: 0, gated: 0, bad: [], leak: [] };
        for (const id of Object.keys(RF_JOB)) {
          for (let lv = 0; lv <= 3; lv++) {
            newGame({ name: '하늘', gender: '여자', childDream: JOBS.some(j => j.id === id) ? id : 'doctor', cards: [] });
            B.tutOff = true;
            S.turn = 23; S.life = { health: 40, happy: 40, social: 60 };
            S.wk = { job: id, level: lv, t: 8, jobs: [id], years: { [id]: 10 }, perf: 30, skill: 0, mentor: 0, vol: 0, filial: 0, evFriend: 0, done: [], since: 26, lsSeen: true, hand: [] };
            if (id === 'athlete') S.flags.sportSoccer = true;
            S.rep = newRep(); UI.screen = 'game';
            for (let n = 0; n < 80; n++) {
              S.wk.done = []; S.wk.jobEvDone = []; S.wk.ev = null; S.phase = 'wkPlan';
              let snap = null; const sv = save;
              save = function () { if (!snap) snap = { j: [...(S.wk.jobEvDone || [])], d: [...(S.wk.done || [])] }; return sv.apply(this, arguments); };
              try { wkPickEvent(); } catch (e) { out.bad.push(id + ' err ' + e.message); save = sv; break; }
              save = sv;
              // 뽑는 동안 후보에서 빠진 것 = 그 직급에 안 맞는 것과 정확히 같아야 한다
              if (snap && n === 0) {
                (WK_JOB_EV[id] || []).forEach((x, i) => { const off = snap.j.includes(id + ':' + i); if (off === rfOk(id, i, lv) && !(off && S.wk.jobEvKey === id + ':' + i)) out.bad.push(`gate ${id}:${i} lv${lv} off=${off}`); else if (off) out.gated++; });
                if (WK_HARD[id]) { const off = snap.d.includes('wk_hard'); if (off === rfOk(id, 'h', lv)) out.bad.push(`gate ${id}:h lv${lv}`); else if (off) out.gated++; }
              }
              const w = S.wk; if (!w) break;
              if (w.done.length) out.leak.push(id + ' done ' + w.done.join(','));
              if ((w.jobEvDone || []).length > 1) out.leak.push(id + ' jobEvDone ' + w.jobEvDone.join(','));
              out.picks++;
              let n2 = null;
              if (w.ev === 'wk_job' && w.jobEvKey && w.jobEvKey.startsWith(id + ':')) n2 = +w.jobEvKey.split(':')[1];
              if (w.ev === 'wk_hard') n2 = 'h';
              if (n2 != null && RF_JOB[id][n2]) { out.gated++; if (!rfOk(id, n2, lv)) out.bad.push(`${id}:${n2} lv${lv}`); }
              if (RF_COMMON[w.ev] && !RF_COMMON[w.ev]()) out.bad.push(`${id} ${w.ev} lv${lv}`);
            }
          }
        }
        out.bad = [...new Set(out.bad)]; out.leak = [...new Set(out.leak)].slice(0, 5);
        return out;
      });
      console.log(file, JSON.stringify(r));
      if (r.bad.length || r.leak.length) process.exitCode = 1;
      await p.close();
    }
  } finally { await b.close(); }
  if (errs.length) { console.log('page errors', [...new Set(errs)].slice(0, 5)); process.exitCode = 1; }
  console.log(process.exitCode ? 'FAIL' : 'PASS');
})();
