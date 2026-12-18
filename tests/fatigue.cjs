// 플레이 피로도 보고(2026-12-18): 새로 읽는 글 · 반복 글 · 누름 종류 · 시기별 예상 시간
// 쓰는 법: node tests/fatigue.cjs 결과.json [결과2.json …] [--vs 비교.json[,비교2.json]]
'use strict';
const fs = require('fs');
const args = process.argv.slice(2);
const vsI = args.indexOf('--vs');
const load = list => list.flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8'))).filter(g => g.finished);
const A = load(vsI >= 0 ? args.slice(0, vsI) : args);
const V = vsI >= 0 ? load(args[vsI + 1].split(',')) : null;
const STAGES = [['setup', '시작 설정'], ['child', '유년기(0~7살)'], ['school', '성장기(8~19살)'], ['prepare', '진로 준비(20살~)'], ['work', '직업 생활(~59살)'], ['retired', '은퇴 후(60살~)']];
const KINDS = [['choice', '실질 선택'], ['routine', '반복 관리'], ['move', '화면 전환'], ['ok', '단순 확인']];
// 가정(측정값이 아님): 읽기 속도(분당 글자)와 누름 한 번에 드는 시간(초)
const SPEED = [
  { name: '빠르게', cpm: 400, sec: { choice: 3, routine: 1.5, move: 1, ok: 0.8 } },
  { name: '보통', cpm: 300, sec: { choice: 5, routine: 2.5, move: 1.5, ok: 1.2 } },
  { name: '꼼꼼히', cpm: 220, sec: { choice: 8, routine: 3.5, move: 2, ok: 1.5 } },
];
const avg = (G, f) => G.reduce((a, g) => a + f(g), 0) / G.length;
const n0 = x => Math.round(x).toLocaleString('ko-KR');
function stat(G) {
  const by = {};
  for (const [s] of STAGES) {
    const g = k => avg(G, x => (x.by[s] && x.by[s][k]) || 0);
    const tx = k => avg(G, x => (x.by[s] && x.by[s].tx && x.by[s].tx[k]) || 0);
    const kd = k => avg(G, x => (x.by[s] && x.by[s].kind && x.by[s].kind[k]) || 0);
    by[s] = { clicks: g('clicks'), chars: g('chars'), story: tx('story'), choiceT: tx('choice'), rep: tx('rep'), stat: tx('stat') };
    for (const [k] of KINDS) by[s][k] = kd(k);
  }
  const all = {}; for (const k of Object.keys(by.school)) all[k] = STAGES.reduce((a, [s]) => a + by[s][k], 0);
  return { by, all, end: avg(G, g => g.endChars || 0) };
}
function minutes(r, sp) { return ((r.story + r.choiceT) / sp.cpm) + KINDS.reduce((a, [k]) => a + r[k] * sp.sec[k], 0) / 60; }
const out = [];
const P = (...l) => out.push(...l);
const S1 = stat(A), S0 = V && stat(V);
P(`# 플레이 피로도 측정 (${A.length}판${V ? `, 비교 ${V.length}판` : ''})`, '');
P('## 1. 실제 측정값: 글', '가운데 장면·결과 팝업·축하 카드·칭호 알림에 새로 나타난 줄을 셌다. HUD(맨 위 정보)·인생 피드·오른쪽 패널(능력치·지갑)은 처음부터 세지 않았다.', '');
P('| 단계 | 예전 방식 글자 수 | **새로 읽을 이야기** | **처음 본 선택지** | 반복된 글(같은 줄 다시) | 숫자·이름표 |', '|---|---|---|---|---|---|');
for (const [s, nm] of STAGES) { const r = S1.by[s]; P(`| ${nm} | ${n0(r.chars)} | **${n0(r.story)}** | **${n0(r.choiceT)}** | ${n0(r.rep)} | ${n0(r.stat)} |`); }
const a = S1.all; P(`| **한 판** | ${n0(a.chars)} | **${n0(a.story)}** | **${n0(a.choiceT)}** | ${n0(a.rep)} | ${n0(a.stat)} |`, '');
P(`- 학생이 실제로 새로 읽어야 하는 글 = 이야기 + 선택지 = **${n0(a.story + a.choiceT)}자** (예전 방식 ${n0(a.chars)}자의 ${Math.round((a.story + a.choiceT) / a.chars * 100)}%). 엔딩 화면은 따로 약 ${n0(S1.end)}자.`, '');
P('## 2. 실제 측정값: 누름', '| 단계 | 전체 | 실질 선택 | 반복 관리 | 화면 전환 | 단순 확인 |', '|---|---|---|---|---|---|');
for (const [s, nm] of STAGES) { const r = S1.by[s]; P(`| ${nm} | ${n0(r.clicks)} | ${n0(r.choice)} | ${n0(r.routine)} | ${n0(r.move)} | ${n0(r.ok)} |`); }
P(`| **한 판** | **${n0(a.clicks)}** | ${n0(a.choice)} | ${n0(a.routine)} | ${n0(a.move)} | ${n0(a.ok)} |`, '');
P('- 실질 선택: 이야기·사건의 선택지, 꿈·길·미션·일터 고르기, 체험 놀이 조작. 반복 관리: 학기·해마다 하는 활동 카드·계획 고르기. 화면 전환: 학기 시작·한 해 보내기·다음 ▶. 단순 확인: 축하 카드 "계속", 안내 "알겠어요", 행운 카드 뽑기·닫기, 주사위 결과 확인.', '');
P('## 3. 예상 시간 (가정 × 측정값, 실제 학생 시간이 아님)', '반복된 글과 숫자는 훑어보고 넘긴다고 보고 0초로 셈. 가정: ' + SPEED.map(sp => `${sp.name} ${sp.cpm}자/분·선택 ${sp.sec.choice}초·반복 관리 ${sp.sec.routine}초·전환 ${sp.sec.move}초·확인 ${sp.sec.ok}초`).join(' / '), '');
P('| 단계 | ' + SPEED.map(sp => sp.name).join(' | ') + ' |', '|---|' + SPEED.map(() => '---').join('|') + '|');
for (const [s, nm] of STAGES) P(`| ${nm} | ` + SPEED.map(sp => `${Math.round(minutes(S1.by[s], sp))}분`).join(' | ') + ' |');
P('| **한 판** | ' + SPEED.map(sp => `**${Math.round(minutes(a, sp))}분**`).join(' | ') + ' |', '');
if (S0) {
  const b = S0.all;
  P('## 4. 고치기 전과 비교', '| | 고치기 전 | 고친 뒤 | 차이 |', '|---|---|---|---|');
  const row = (nm, x, y) => P(`| ${nm} | ${n0(x)} | ${n0(y)} | ${y - x >= 0 ? '+' : ''}${n0(y - x)} (${Math.round((y - x) / (x || 1) * 100)}%) |`);
  row('누름 전체', b.clicks, a.clicks);
  for (const [k, nm] of KINDS) row(`· ${nm}`, b[k], a[k]);
  row('새로 읽을 글(이야기+선택지)', b.story + b.choiceT, a.story + a.choiceT);
  row('반복된 글', b.rep, a.rep);
  row('예상 시간(보통, 분)', minutes(b, SPEED[1]), minutes(a, SPEED[1]));
  P('');
  P('| 단계 | 누름 전 → 뒤 | 새 글 전 → 뒤 | 보통 시간 전 → 뒤 |', '|---|---|---|---|');
  for (const [s, nm] of STAGES) { const x = S0.by[s], y = S1.by[s]; P(`| ${nm} | ${n0(x.clicks)} → ${n0(y.clicks)} | ${n0(x.story + x.choiceT)} → ${n0(y.story + y.choiceT)} | ${Math.round(minutes(x, SPEED[1]))} → ${Math.round(minutes(y, SPEED[1]))}분 |`); }
  P('');
}
console.log(out.join('\n'));
