// 직업별 최고 단계 달성률 편차(2026-12-18)
// 쓰는 법: node tests/jobtop.cjs 직업정보.json 결과.json [결과2.json …]
//  직업정보.json = [{ id, name, main, sub, h, a, f2, fk }] (브라우저에서 JOBS·REAL_ENTRY로 뽑음)
//  판마다 마지막 직업(mainJob)으로 묶는다. 꿈 고정 판(--job)과 무작위 판을 함께 써도 된다.
'use strict';
const fs = require('fs');
const [info, ...files] = process.argv.slice(2);
const J = Object.fromEntries(JSON.parse(fs.readFileSync(info, 'utf8')).map(j => [j.id, j]));
const G = files.flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8'))).filter(g => g.finished && g.sum && g.sum.mainJob);
const by = {};
for (const g of G) (by[g.sum.mainJob] = by[g.sum.mainJob] || []).push(g);
const avg = (L, f) => L.reduce((a, x) => a + f(x), 0) / L.length;
const rows = Object.entries(by).filter(([id]) => J[id]).map(([id, L]) => {
  const j = J[id];
  return { id, name: j.name, n: L.length, top: L.filter(g => g.sum.top).length / L.length,
    lv: avg(L, g => g.sum.level || 0), hire: avg(L, g => g.sum.hireAge || 26), main: avg(L, g => (g.sum.stats || {})[j.main] || 0),
    end: avg(L, g => g.sum.retireAt || 60), jobs: avg(L, g => (g.sum.jobs || []).length), h: j.h, a: j.a, main_: j.main, fork: j.f2 ? '7직업' : j.fk ? '옛 갈림길' : '' };
});
const all = G.filter(g => J[g.sum.mainJob]);
const mean = all.filter(g => g.sum.top).length / all.length;
const ok = rows.filter(r => r.n >= 5);
const sd = Math.sqrt(avg(ok, r => (r.top - mean) ** 2));
const p = x => Math.round(x * 100) + '%';
console.log(`판 ${all.length} · 직업 ${rows.length}개 · 전체 최고 단계 ${p(mean)} · 5판 넘는 직업 ${ok.length}개의 표준편차 ${p(sd)}`);
console.log('\n직업 | 판 | 최고 단계 | 평균 단계(0~3) | 일 시작 나이 | 끝 주 능력치 | 은퇴 나이 | 어려움 h | 갈림길');
for (const r of rows.sort((a, b) => b.top - a.top || b.n - a.n)) console.log(`${r.name}(${r.id}) | ${r.n} | ${p(r.top)} | ${r.lv.toFixed(1)} | ${r.hire.toFixed(1)} | ${Math.round(r.main)} | ${Math.round(r.end)} | ${r.h} | ${r.fork}`);
// 무엇이 달성률과 함께 움직이나(5판 넘는 직업만)
const corr = (f) => { const xs = ok.map(f), ys = ok.map(r => r.top), mx = avg(xs, x => x), my = avg(ys, y => y);
  const c = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0), vx = xs.reduce((a, x) => a + (x - mx) ** 2, 0), vy = ys.reduce((a, y) => a + (y - my) ** 2, 0); return vx && vy ? (c / Math.sqrt(vx * vy)).toFixed(2) : '-'; };
console.log(`\n함께 움직이는 정도(상관, -1~1): 일 시작 나이 ${corr(r => r.hire)} · 끝 주 능력치 ${corr(r => r.main)} · 은퇴 나이 ${corr(r => r.end)} · 어려움 h ${corr(r => r.h || 0)}`);
const grp = k => { const L = all.filter(g => (J[g.sum.mainJob].main) === k); return L.length ? `${k} ${p(L.filter(g => g.sum.top).length / L.length)}(${L.length}판)` : ''; };
console.log('주 능력치별:', ['body', 'inquiry', 'creative', 'care', 'lead', 'detail'].map(grp).filter(Boolean).join(' · '));
