// 갈림길 글 연결 점검(2026-12-19): node tests/forktext.cjs
// F2 갈림길이 있는 모든 직업 × 초년·중년·베테랑 고른 것 8가지 조합 × 이름(받침 있음/없음)으로
// 모든 장면(갈림길·돌아온 장면·고르지 않은 길)과 은퇴 한 줄을 만들어 본다.
// 남은 표시({…})·undefined·조사 틀림(josaFix가 고치는 곳)을 찾는다.
'use strict';
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  const r = await p.evaluate(() => {
    const bad = new Set(), jo = new Set(); let n = 0;
    const chk = (where, s) => {
      n++; s = String(s);
      if (/[{}]|undefined|null|NaN/.test(s)) bad.add(`${where}: ${s.slice(0, 80)}`);
      const f = josaFix(s); if (f !== s) jo.add(`${where}: ${s.slice(0, 60)} → ${f.slice(0, 60)}`);
    };
    for (const jid of Object.keys(F2)) for (let c = 0; c < 8; c++) for (const [pp, qq] of [['서연', '지후'], ['지후', '서연']]) {
      const ek = c & 1, mk = (c >> 1) & 1, vk = (c >> 2) & 1;
      S = { wk: { job: jid, t: 14, since: 26, jobs: [jid] }, hireAge: 26, friends: [], log: [], rep: { msgs: [] }, flags: {},
        works: c & 1 ? { [jid]: { list: [{ n: pp === '서연' ? '꿈나무반' : '번개' }] } } : undefined,
        fork: { j: { [jid]: { p: pp, q: qq, e: { k: ek, age: 28, t: 1, back: true }, m: { k: mk, age: 42, t: 12, back: true }, v: { k: vk, age: 52, t: 17, back: true } } } } };
      const J = S.fork.j[jid];
      for (const key of (F2[jid].e ? ['e', 'eb', 'eg'] : []).concat(['m', 'mb', 'v', 'vb'])) {
        const d = f2Def(key), w = `${jid}.${key}[${ek}${mk}${vk}]`;
        chk(w + ' 제목', d.title); chk(w + ' 태그', d.tag);
        d.choices.forEach((o, i) => { chk(`${w}.${i} 글`, o.t); chk(`${w}.${i} 결과`, o.msg); chk(`${w}.${i} 얻음`, o.e.gl.g); chk(`${w}.${i} 포기`, o.e.gl.l); });
      }
      const rt = F2[jid].v.o[vk].rt; if (rt) chk(`${jid}.rt[${ek}${mk}${vk}]`, f2Txt(rt, J));
      f2Role(J).forEach(x => chk(`${jid} 역할`, x));
    }
    // 프로게이머 갈림길(forks8.js): 신인 r·rb, 은퇴 무렵 x·xb, 진로 준비 때와 직업 생활 때
    for (let c = 0; c < 4; c++) for (const nm of ['번개', '강철 심장']) {
      S = { wk: { job: 'gamer', t: 3, since: 26, jobs: ['gamer'] }, hireAge: 26, friends: [], log: [], rep: { msgs: [] }, flags: {}, works: c & 2 ? { gamer: { list: [{ n: nm }] } } : undefined,
        fork: { gm: { p: '서연', q: '지후' }, gr: { k: c & 1, age: 22, t: -1, back: true }, gx: { k: (c >> 1) & 1, age: 28, t: 2, back: true } } };
      for (const key of ['r', 'rb', 'x', 'xb']) { const d = fgDef(key), w = `gamer.${key}[${c}]`;
        chk(w + ' 제목', d.title); chk(w + ' 태그', d.tag); d.choices.forEach((o, i) => { chk(`${w}.${i} 글`, o.t); chk(`${w}.${i} 결과`, o.msg); chk(`${w}.${i} 얻음`, o.e.gl.g); chk(`${w}.${i} 포기`, o.e.gl.l); }); }
    }
    return { n, bad: [...bad], jo: [...jo], jobs: Object.keys(F2).length + 1 };
  });
  console.log(`직업 ${r.jobs}개 · 글 ${r.n}개 확인`);
  console.log(`남은 표시·빈 값 ${r.bad.length}개${r.bad.length ? ':\n' + r.bad.slice(0, 40).join('\n') : ''}`);
  console.log(`조사 고침 필요 ${r.jo.length}개${r.jo.length ? ':\n' + r.jo.slice(0, 60).join('\n') : ''}`);
  console.log(`페이지 오류 ${errs.length}${errs.length ? ': ' + errs.join(' / ') : ''}`);
  await b.close();
  process.exit(r.bad.length || errs.length ? 1 : 0);
})();
