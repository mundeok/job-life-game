// 반복성 점검(2026-12-18): 직업별 직업 생활 장면 반복·같은 직업끼리 겹침·누름 종류·최고 단계·갈림길·어릴 적 경험 기회
// 쓰는 법: node tests/repeat.cjs 결과.json [결과2.json …]
'use strict';
const fs = require('fs');
const G = process.argv.slice(2).flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8'))).filter(g => g.finished && g.sum);
const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '-';
const avg = (L, f) => L.length ? L.reduce((a, x) => a + f(x), 0) / L.length : 0;
const r1 = x => Math.round(x * 10) / 10;
const workEv = g => g.seq.filter(([s, e]) => s === 'work' && /^w:/.test(e)).map(([, e, t]) => e + (t ? '|' + t : ''));
const isFork = e => /^w:(f2|fk|pro):/.test(e);
const kind = e => e.split('|')[0];

console.log(`판 수 ${G.length} (끝까지 간 판)`);
// 1) 직업 생활 장면: 한 판 안에서 같은 장면이 다시 나온 횟수(갈림길 빼고)
const by = {};
for (const g of G) { const j = g.sum.mainJob || g.sum.lastJob || '?'; (by[j] = by[j] || []).push(g); }
const rows = [];
for (const [j, L] of Object.entries(by)) {
  const ev = L.map(workEv);
  const tot = avg(ev, e => e.length), fork = avg(ev, e => e.filter(isFork).length);
  const rep = avg(ev, e => { const c = {}; e.filter(x => !isFork(x)).forEach(x => c[x] = (c[x] || 0) + 1); return Object.values(c).reduce((a, n) => a + Math.max(0, n - 1), 0); });
  // 같은 직업 두 판끼리 장면이 얼마나 다른가(자카드 거리)
  let dif = [], s = ev.map(e => new Set(e.filter(x => !isFork(x))));
  for (let a = 0; a < s.length; a++) for (let b = a + 1; b < s.length; b++) { const u = new Set([...s[a], ...s[b]]); const i = [...s[a]].filter(x => s[b].has(x)).length; if (u.size) dif.push(1 - i / u.size); }
  const k = x => avg(L, g => (g.by.work && g.by.work.kind && g.by.work.kind[x]) || 0);
  rows.push({ j, n: L.length, tot: r1(tot), fork: r1(fork), rep: r1(rep), dif: dif.length ? pct(avg(dif, x => x), 1) : '-',
    choice: r1(k('choice')), routine: r1(k('routine')), ok: r1(k('ok')), move: r1(k('move')),
    top: pct(L.filter(g => g.sum.top).length, L.length), xp: r1(avg(L, g => g.sum.xpGot || 0)) });
}
rows.sort((a, b) => b.n - a.n);
console.log('\n직업 | 판 | 직업 생활 장면 | 그중 갈림길 | 같은 장면 다시 | 같은 직업 두 판 차이 | 실질 선택 | 반복 관리 | 단순 확인 | 화면 전환 | 최고 단계 | 어릴 적 경험 기회');
for (const r of rows) console.log(`${r.j} | ${r.n} | ${r.tot} | ${r.fork} | ${r.rep} | ${r.dif} | ${r.choice} | ${r.routine} | ${r.ok} | ${r.move} | ${r.top} | ${r.xp}`);

// 2) 전체
const all = G.map(workEv);
console.log(`\n전체: 직업 생활 장면 ${r1(avg(all, e => e.length))}, 같은 장면 다시 ${r1(avg(all, e => { const c = {}; e.filter(x => !isFork(x)).forEach(x => c[x] = (c[x] || 0) + 1); return Object.values(c).reduce((a, n) => a + Math.max(0, n - 1), 0); }))}`);
console.log(`최고 단계 ${pct(G.filter(g => g.sum.top).length, G.length)} · 꿈 이룸 ${pct(G.filter(g => g.sum.dreamDone).length, G.length)}`);
console.log(`누름 평균 ${Math.round(avg(G, g => g.clicks))} · 직업 생활 누름 ${Math.round(avg(G, g => (g.by.work && g.by.work.clicks) || 0))}`);
console.log(`어릴 적 경험 기회(xp) 나온 판 ${pct(G.filter(g => g.sum.xpGot).length, G.length)}, 평균 ${r1(avg(G, g => g.sum.xpGot || 0))}번`);
// 3) 가장 자주 다시 나온 장면(한 판에 2번 넘게)
const again = {};
for (const e of all) { const c = {}; e.filter(x => !isFork(x)).forEach(x => c[x] = (c[x] || 0) + 1); for (const [x, n] of Object.entries(c)) if (n > 1) again[x] = (again[x] || 0) + 1; }
console.log('\n한 판에 두 번 넘게 나온 장면(판 수):', Object.entries(again).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([x, n]) => `${x} ${n}`).join(', '));
// 4) 갈림길 기록
const fh = {};
for (const g of G) for (const h of g.sum.forkHist || []) { const k = h.split(':').slice(0, 2).join(':'); fh[k] = (fh[k] || 0) + 1; }
console.log('\n갈림길 기록(S.forkHist):', Object.entries(fh).sort().map(([k, n]) => `${k} ${n}`).join(', '));
