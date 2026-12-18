// 자동 플레이 결과 분석: node tests/analyze.cjs 결과1.json [결과2.json ...] > 보고.md
// 실제 측정값(누른 횟수·화면 수·글자 수·본 장면)과, 그걸로 계산한 예상 시간을 따로 보여 준다.
'use strict';
const fs = require('fs');
const files = process.argv.slice(2);
const G = files.flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8'))).filter(g => g.finished && g.sum);
const all = files.flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8')));
const STAGES = ['setup', 'child', 'school', 'prepare', 'work', 'retired'];
const NAME = { setup: '시작 설정', child: '유년기(0~7)', school: '성장기(8~19)', prepare: '진로 준비(20~)', work: '직업 생활(~59)', retired: '은퇴 후(60~)' };
const avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const pct = (a, n) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * n))]; };
const r0 = x => Math.round(x), r1 = x => Math.round(x * 10) / 10;
const out = [];
const P = s => out.push(s);

// 예상 시간 가정 (측정값이 아님)
const SPEED = [
  { name: '빠르게 읽는 학생', cpm: 400, sec: 1.5 },
  { name: '보통', cpm: 300, sec: 2.5 },
  { name: '꼼꼼히 읽는 학생', cpm: 220, sec: 3.5 },
];
const minutes = (chars, clicks, s) => chars / s.cpm + clicks * s.sec / 60;

P(`# 자동 플레이 측정 보고`);
P(`- 판 수: ${all.length}판 중 끝까지 ${G.length}판, 오류 난 판 ${all.filter(g => g.errors && g.errors.length).length}판`);
const modes = {}; G.forEach(g => { const k = g.job ? `꿈 고정(${g.mode})` : `자유(${g.mode})`; modes[k] = (modes[k] || 0) + 1; });
P(`- 방식: ${Object.entries(modes).map(([k, v]) => `${k} ${v}판`).join(', ')}`);
P('');
P(`## 1. 실제 측정값 (봇이 센 숫자)`);
P(`| 단계 | 누른 횟수 | 새 화면 수 | 화면 글자 수 |`);
P(`|---|---|---|---|`);
for (const st of STAGES) {
  const c = G.map(g => (g.by[st] || {}).clicks || 0), s = G.map(g => (g.by[st] || {}).screens || 0), ch = G.map(g => (g.by[st] || {}).chars || 0);
  P(`| ${NAME[st]} | ${r0(avg(c))} (${pct(c, .1)}~${pct(c, .9)}) | ${r0(avg(s))} | ${r0(avg(ch)).toLocaleString()} |`);
}
const tc = G.map(g => g.clicks), ts = G.map(g => g.screens), tch = G.map(g => STAGES.reduce((a, st) => a + ((g.by[st] || {}).chars || 0), 0));
P(`| **한 판 전체** | **${r0(avg(tc))}** (${pct(tc, .1)}~${pct(tc, .9)}) | **${r0(avg(ts))}** | **${r0(avg(tch)).toLocaleString()}** |`);
P('');
P(`- 글자 수는 가운데 장면(#play)과 결과 팝업에 새로 나타난 글만 셌다(오른쪽 패널·인생 피드는 뺌). 엔딩 화면은 따로 약 ${r0(avg(G.map(g => g.endChars || 0))).toLocaleString()}자.`);
P(`- 봇은 미니게임을 건너뛰었다(시작·건너뛰기 2번으로 셈). 실제로 하면 한 번에 약 15초 × 약 ${r0(avg(G.map(g => g.evs.filter(e => e === 'p:mini').length || 7)))}번.`);
P('');
P(`## 2. 예상 시간 (측정값 × 가정. 실제 학생 시간이 아님)`);
P(`가정: 읽기 속도(분당 글자)와 한 번 누를 때 고민하는 시간. 학생은 글을 다 읽지 않고 건너뛰기도 하므로, 실제 교실 시간과 맞춰 고쳐야 한다.`);
P('');
P(`| 단계 | ${SPEED.map(s => `${s.name}<br>(${s.cpm}자/분, ${s.sec}초/누름)`).join(' | ')} |`);
P(`|---|${SPEED.map(() => '---').join('|')}|`);
for (const st of STAGES) P(`| ${NAME[st]} | ${SPEED.map(s => `${r0(avg(G.map(g => minutes((g.by[st] || {}).chars || 0, (g.by[st] || {}).clicks || 0, s))))}분`).join(' | ')} |`);
P(`| **한 판 전체** | ${SPEED.map(s => `**${r0(avg(G.map(g => minutes(tch[G.indexOf(g)] + (g.endChars || 0), g.clicks, s))))}분**`).join(' | ')} |`);
P('');

// ---- 다양성 ----
const evSet = (g, st) => new Set(g.seq.filter(([s]) => !st || s === st).map(([, e]) => e));
const jac = (a, b) => { let i = 0; a.forEach(x => b.has(x) && i++); const u = a.size + b.size - i; return u ? i / u : 1; };
const jobOf = g => g.sum.firstJob || g.sum.mainJob || 'none';
function pairStats(filter, st) {
  const v = []; for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) if (filter(G[i], G[j])) v.push(jac(evSet(G[i], st), evSet(G[j], st)));
  return v.length ? `${r0(avg(v) * 100)}%` : '-';
}
P(`## 3. 인생 다양성: 두 판이 같은 장면을 얼마나 함께 봤나 (겹침 비율, 낮을수록 다른 인생)`);
P(`두 판에서 본 장면(이벤트·특별 화면) 목록의 겹침(자카드 지수). 100%면 완전히 같은 장면, 0%면 하나도 안 겹침.`);
P('');
P(`| 단계 | 아무 두 판 | 같은 첫 직업끼리 | 다른 직업끼리 |`);
P(`|---|---|---|---|`);
for (const st of ['school', 'prepare', 'work', 'retired', null]) {
  P(`| ${st ? NAME[st] : '**한평생 전체**'} | ${pairStats(() => true, st)} | ${pairStats((a, b) => jobOf(a) === jobOf(b), st)} | ${pairStats((a, b) => jobOf(a) !== jobOf(b), st)} |`);
}
P('');
// 늘 나오는 장면
P(`## 4. 거의 모든 판에 나오는 장면 (90% 넘는 판)`);
for (const st of ['school', 'prepare', 'work', 'retired']) {
  const cnt = {}; G.forEach(g => evSet(g, st).forEach(e => cnt[e] = (cnt[e] || 0) + 1));
  const always = Object.entries(cnt).filter(([, c]) => c / G.length >= 0.9).sort((a, b) => b[1] - a[1]);
  const per = avg(G.map(g => evSet(g, st).size));
  P(`- **${NAME[st]}**: 한 판에 서로 다른 장면 평균 ${r1(per)}개, 그중 늘 나오는 장면 ${always.length}개 → ${always.map(([e, c]) => `${e}(${r0(c / G.length * 100)}%)`).join(', ') || '없음'}`);
}
P('');
// 직업 생활 턴 구성
const BIG = /^w:(pk|pkb|sl|cr|er|lt|xp|wo|vl|tk|tkb|fp|fpb|ss|ssb|gdb|kp|cb|echo|rv|wp|wpm|wpb)\b/;
const wkEv = G.map(g => g.seq.filter(([s, e]) => s === 'work' && e.startsWith('w:')).map(([, e]) => e));
P(`## 5. 직업 생활 장면 구성`);
P(`- 한 판 직업 생활 장면 평균 ${r1(avg(wkEv.map(a => a.length)))}개 중 "꼭 나오도록 만든 큰 장면"(가장 높은 곳·슬럼프·갈림길·시대·뒤늦은 꿈·경험·대표작·가치·모교·첫 월급·사수·졸업 앨범·역전·어릴 적 선택·라이벌·일터) ${r1(avg(wkEv.map(a => a.filter(e => BIG.test(e)).length)))}개, 평소 장면 ${r1(avg(wkEv.map(a => a.filter(e => !BIG.test(e)).length)))}개.`);
const kinds = {}; wkEv.flat().forEach(e => { const k = e.replace(/^w:/, '').replace(/:.*/, ''); kinds[k] = (kinds[k] || 0) + 1; });
P(`- 많이 나온 직업 생활 장면: ${Object.entries(kinds).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => `${k} ${r1(v / G.length)}`).join(', ')} (한 판 평균 횟수)`);
P('');
// 결과 다양성
const dist = (f, top = 8) => { const c = {}; G.forEach(g => { const v = f(g); c[v] = (c[v] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, top).map(([k, v]) => `${k} ${r0(v / G.length * 100)}%`).join(', '); };
P(`## 6. 결과가 얼마나 갈리나`);
P(`- 서로 다른 첫 직업: ${new Set(G.map(jobOf)).size}개 / 직업 바꾼 판 ${r0(G.filter(g => g.sum.jobs.length > 1).length / G.length * 100)}%`);
P(`- 꿈 이룸 ${r0(G.filter(g => g.sum.dreamDone).length / G.length * 100)}%, 마지막 단계 ${r0(G.filter(g => g.sum.top).length / G.length * 100)}%, 가족 ${r0(G.filter(g => g.sum.partner).length / G.length * 100)}%, 아이 ${r0(G.filter(g => g.sum.kids).length / G.length * 100)}%, 내 집 ${r0(G.filter(g => g.sum.house).length / G.length * 100)}%`);
P(`- 첫 직장 나이: ${dist(g => g.sum.hireAge || '?', 10)}`);
P(`- 태어난 시·도: ${dist(g => String(g.sum.place).split(' ')[0], 6)}`);
P(`- 마지막 나이: 평균 ${r1(avg(G.map(g => g.sum.lastAge || 0)))} (${Math.min(...G.map(g => g.sum.lastAge || 99))}~${Math.max(...G.map(g => g.sum.lastAge || 0))})`);
P(`- 끝 지표 평균: 행복 ${r0(avg(G.map(g => g.sum.life.happy)))}, 건강 ${r0(avg(G.map(g => g.sum.life.health)))}, 관계 ${r0(avg(G.map(g => g.sum.life.social)))}`);
P(`- 📌 돌아온 장면 한 판 평균 ${r1(avg(G.map(g => g.sum.backs)))}번, 칭호 평균 ${r1(avg(G.map(g => g.sum.titles)))}개`);
P(`- 드문 일: 타고난 재능 ${G.filter(g => g.sum.gift).length}판, 초희귀 사건 ${G.filter(g => g.sum.rare).length}판, 슬럼프 ${G.filter(g => g.sum.slump).length}판, 뒤늦은 꿈 ${G.filter(g => g.sum.late).length}판, 역전 엔딩 ${G.filter(g => g.sum.comeback).length}판`);
P(`- 인생 중반 갈림길: ${dist(g => g.sum.cross || '없음')}`);
P(`- 친구 3명 끝 우정 평균 ${r0(avg(G.flatMap(g => g.sum.friends.map(f => f.score))))}, 어른 친구 직업 정해진 비율 ${r0(avg(G.flatMap(g => g.sum.friends.map(f => f.job ? 1 : 0))) * 100)}%`);
P('');
// 같은 직업끼리
P(`## 7. 같은 직업을 고른 판끼리 무엇이 달랐나`);
const byJob = {}; G.forEach(g => (byJob[jobOf(g)] = byJob[jobOf(g)] || []).push(g));
for (const [j, L] of Object.entries(byJob).filter(([, L]) => L.length >= 5).sort((a, b) => b[1].length - a[1].length)) {
  const u = f => new Set(L.map(f)).size;
  const v = []; for (let i = 0; i < L.length; i++) for (let k = i + 1; k < L.length; k++) v.push(jac(evSet(L[i]), evSet(L[k])));
  P(`- **${j}** ${L.length}판: 장면 겹침 ${r0(avg(v) * 100)}%, 태어난 시·도 ${u(g => String(g.sum.place).split(' ')[0])}곳, 첫 직장 나이 ${u(g => g.sum.hireAge)}가지, 일터 ${u(g => g.sum.wp.join(',') || '-')}가지, 특별 엔딩 ${u(g => g.sum.tale || '-')}가지, 갈림길 ${u(g => g.sum.cross || '-')}가지, 마지막 단계 ${r0(L.filter(g => g.sum.top).length / L.length * 100)}%, 가족 ${r0(L.filter(g => g.sum.partner).length / L.length * 100)}%`);
}
console.log(out.join('\n'));
