// 일터·대표작·어릴 적 경험 자료 점검(2026-12-19): node tests/jobplace.cjs
// 직업마다 일터 2곳 이상·장면 2개·선택 2개·효과 이름이 맞는지, 대표작(WO)·경험 장면(XP)이 있는지 본다.
'use strict';
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  const r = await p.evaluate(() => {
    const ST = ['body', 'inquiry', 'creative', 'care', 'lead', 'detail'], LF = ['happy', 'health', 'social'], bad = [], rows = [];
    const okE = e => Object.keys(e).every(k => k === 'gl' ? !!(e.gl && e.gl.g && e.gl.l) : k === 'gc' ? 'spjhrm'.includes(e.gc) : k === 'cash' ? typeof e.cash === 'number' && !isNaN(e.cash) : k === 'perf' ? typeof e.perf === 'number' && !isNaN(e.perf) : (k === 'st' ? Object.keys(e.st).every(s => ST.includes(s) && !isNaN(e.st[s])) : k === 'life' ? Object.keys(e.life).every(s => LF.includes(s) && !isNaN(e.life[s])) : false));
    for (const j of JOBS) {
      const id = j.id, W = WP[id] || [], O = WO[id], X = XP[id] || {};
      W.forEach((w, k) => {
        if (!w.icon || !w.name || !w.desc || w.clues.length !== 3 || isNaN(w.lo) || isNaN(w.hi) || !w.hard) bad.push(`${id} 일터${k} 머리`);
        Object.keys(w.st).forEach(s => { if (!ST.includes(s)) bad.push(`${id} 일터${k} st ${s}`); });
        Object.keys(w.life).forEach(s => { if (!LF.includes(s)) bad.push(`${id} 일터${k} life ${s}`); });
        if (w.ev.length !== 2) bad.push(`${id} 일터${k} 장면 수`);
        w.ev.forEach((E, i) => { if (!E.title || E.choices.length !== 2) bad.push(`${id} 일터${k} 장면${i} 선택 수 ${E.choices.length}`); E.choices.forEach((c, ci) => { if (!c.t || !c.msg || !okE(c.e) || !Object.keys(c.e).length) bad.push(`${id} 일터${k} 장면${i} 선택${ci}`); }); });
      });
      if (O && (!O.ask || !O.what || !O.icon || O.sug.length < 5 || (O.next && O.next[1].length < 5))) bad.push(`${id} 대표작`);
      if (O && !['athlete', 'chef', 'teacher', 'gamedev', 'webtoon'].includes(id) && !(O.rec && O.rec.length === 4)) bad.push(`${id} 기록`);
      Object.keys(X).forEach(hb => { const d = X[hb]; if (!HOBBIES.find(h => h.id === hb) || !d.title || d.choices.some(c => !c.t || !c.msg)) bad.push(`${id} 경험 ${hb}`); });
      rows.push(`${j.name}(${id}) 일터 ${W.length} · 대표작 ${O ? '✓' : '-'} · 경험 장면 ${Object.keys(X).length} · 묻는 말 ${WP_ASK[id] || (W.length ? '(기본)' : '-')}`);
    }
    return { bad, rows };
  });
  console.log(r.rows.join('\n'));
  console.log(`\n문제 ${r.bad.length}개${r.bad.length ? ':\n' + r.bad.join('\n') : ''} · 페이지 오류 ${errs.length}${errs.length ? ': ' + errs.join(' / ') : ''}`);
  await b.close();
  process.exit(r.bad.length || errs.length ? 1 : 0);
})();
