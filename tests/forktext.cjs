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
    // 일터와 이어지는 초년 갈림길(forklink.js): 직업 × 일터마다 화면 그대로(남기·옮기기 글), 드론은 일터마다 다른 갈림길과 뒤 장면
    const chkD = (w, d) => { chk(w + ' 제목', d.title); chk(w + ' 태그', d.tag); d.choices.forEach((o, i) => { chk(`${w}.${i} 글`, o.t); chk(`${w}.${i} 결과`, o.msg); if (o.e && o.e.gl) { chk(`${w}.${i} 얻음`, o.e.gl.g); chk(`${w}.${i} 포기`, o.e.gl.l); } }); };
    let links = 0;
    for (const jid of Object.keys(F2)) (WP[jid] || []).forEach((pl, k) => {
      for (const ek of [0, 1]) {
        S = { wk: { job: jid, t: 3, since: 26, jobs: [jid], ev: 'f2:e', done: [] }, hireAge: 26, friends: [], log: [], rep: { msgs: [] }, flags: {}, stats: {}, wallet: { cash: 0, debt: 0 },
          wp: { [jid]: { k, n: 2, ev: [0, 0], hist: [k] } }, fork: { j: { [jid]: { p: '서연', q: '지후' } } } };
        if (F2[jid].e) { chkD(`${jid}@${k}.e`, wkEventDef()); links++; }
        const J = S.fork.j[jid]; J.jid = jid; J.e = { k: ek, wv: F2[jid].eBy ? k : undefined, age: 28, t: 1, back: true }; J.m = { k: 1, age: 42, t: 9, back: true }; J.v = { k: ek, age: 52, t: 14, back: true };
        if (F2[jid].eBy) for (const key of ['eb', 'eg', 'v', 'vb']) chkD(`${jid}@${k}.${key}[${ek}]`, f2Def(key));
        if (F2[jid].eBy) chk(`${jid}@${k}.rt`, f2Txt(F2[jid].v.o[1].rt, J));
      }
    });
    // 가게·회사를 연 뒤: 큰 기회 → 결과 세 갈래, 처음부터 내 가게면 중년 갈림길 글
    for (const jid of Object.keys(FL_BIZ)) for (const from of ['m', 'wp']) {
      const B = FL_BIZ[jid]; if (from === 'm' && B.m == null) continue; if (from === 'wp' && !B.own) continue;
      for (const [b1, ok] of [[0, true], [0, false], [1, false]]) {
        S = { wk: { job: jid, t: 12, since: 26, jobs: [jid], ev: 'fl:b1', done: [] }, hireAge: 26, friends: [], log: [], rep: { msgs: [] }, flags: {}, stats: {}, wallet: { cash: 0, debt: 0 },
          wp: { [jid]: { k: from === 'wp' ? B.own[0] : 0, n: 6, ev: [1, 1], hist: [0] } }, fork: { j: { [jid]: { p: '서연', q: '지후' } }, biz: { [jid]: { from, t: 6, age: 36, b1, b1t: 9, b1age: 40, ok } } } };
        S.fork.biz[jid].b1 = undefined; chkD(`${jid}.${from}.b1`, flBizDef('fl:b1')); S.fork.biz[jid].b1 = b1; chkD(`${jid}.${from}.b2[${b1}${ok ? 1 : 0}]`, flBizDef('fl:b2')); links++;
        if (from === 'wp' && B.m != null && F2[jid] && F2[jid].m) { S.wk.ev = 'f2:m'; chkD(`${jid}.own.m`, wkEventDef()); }
      }
    }
    // 축구선수 베테랑 갈림길·돌아온 장면·은퇴 경기(prolink.js): 일터 4곳·일터 없음 × 남기로 한 적 있음/없음 × 단계 × 고른 것
    const proModes = {};
    for (const k of [0, 1, 2, 3, null]) for (const stay of [0, 1]) for (const lv of [1, 2, 3]) for (const pick of [0, 1]) {
      S = { name: '서연', wk: { job: 'athlete', t: 10, since: 26, jobs: ['athlete'], ev: 'pro:proVet', done: [], level: lv, years: { athlete: 9 } }, hireAge: 26, friends: [], log: [], rep: { msgs: [] }, flags: { sportSoccer: true }, stats: {}, wallet: { cash: 0, debt: 0 },
        wp: k == null ? {} : { athlete: { k, n: 6, ev: [1, 1], hist: [k], stayed: stay && k === 1 ? true : undefined } },
        pro: { done: ['proRookie'], pend: null, role: 'start', club: 'home', picks: {}, retire: 0, payPend: 0, stay: stay && k !== 1 ? 27 : undefined } };
      const w = `soccer@${k}${stay ? 's' : ''}L${lv}`, mode = plVetMode(); proModes[mode] = (proModes[mode] || 0) + 1;
      const v = proDef('proVet'); chk(w + ' 베테랑 제목', v.title); v.opts.forEach((o, i) => { chk(`${w}.${i} 글`, o.t); chk(`${w}.${i} 결과`, o.msg); chk(`${w}.${i} 얻음`, o.e.gl.g); chk(`${w}.${i} 포기`, o.e.gl.l); });
      const o = v.opts[pick]; proPickState('proVet', o); proCommon(o, true);
      if (mode === 'stay' && pick === 1 && !/남아/.test(o.t)) bad.add(`${w}: 남기로 했는데 옮기는 보기 ${o.t}`);
      const b = proDef('back'); chk(w + ' 돌아옴 제목', b.title); chk(w + ' 돌아옴 태그', b.tag); b.opts.forEach((x, i) => { chk(`${w}.b${i} 글`, x.t); chk(`${w}.b${i} 결과`, x.msg); });
      if (mode === 'stay' && /새 팀|옛 팀|다른 팀/.test(b.title + b.tag)) bad.add(`${w}: 남았는데 돌아온 장면이 이적 ${b.title.slice(0, 30)}`);
      S.pro.pend = null; proCommon(b.opts[0], true);
      const f = proDef('farewell'); chk(w + ' 은퇴 제목', f.title); f.opts.forEach((x, i) => { chk(`${w}.f${i} 글`, x.t); chk(`${w}.f${i} 결과`, x.msg); });
      if (lv < 2 && f.opts.some(x => /주장 완장/.test(x.t))) bad.add(`${w}: 주장이 아닌데 완장`);
      links++;
    }
    // 라이벌 어른 재회(rival.js): 지금 같은 일 / 예전에 했지만 지금은 다른 일(은퇴 뒤 해설가 등) / 처음부터 다른 일
    for (const [cur, jobs, retired] of [['athlete', ['athlete'], 0], ['commentator', ['athlete', 'commentator'], 1], ['office', ['office'], 0], ['chef', ['chef'], 0]]) for (const t of [3, 9, 14]) for (const st of [3, 4, 5]) {
      S = { name: '서연', wk: { job: cur, t, since: 26, jobs, ev: 'rv:' + st, done: [], level: 1 }, hireAge: 26, friends: [], log: [], rep: { msgs: [] }, flags: { sportSoccer: true }, stats: {}, wallet: { cash: 0, debt: 0 },
        pro: retired ? { done: [], retired: 34 } : undefined, rival: { name: '정우', job: cur === 'chef' ? 'chef' : 'athlete', sp: 'soccer', stage: st, picks: [{ age: 18, t: '"좋아"', k: 's' }] } };
      const d = wkEventDef(), w = `rival@${cur}.t${t}.${st}`; chk(w + ' 제목', josaFix(d.title)); chk(w + ' 태그', josaFix(d.tag));
      if (cur !== S.rival.job && /소집 날|개막전\. 상대 팀|명단에 나와|길 건너편에/.test(d.title)) bad.add(`${w}: 지금 다른 일인데 같은 일 장면 ${d.title.slice(0, 40)}`);
      links++;
    }
    return { n, bad: [...bad], jo: [...jo], jobs: Object.keys(F2).length + 1, links, proModes };
  });
  console.log(`직업 ${r.jobs}개 · 글 ${r.n}개 확인 (일터·가게 이어짐 ${r.links}가지, 축구 베테랑 ${JSON.stringify(r.proModes)})`);
  console.log(`남은 표시·빈 값 ${r.bad.length}개${r.bad.length ? ':\n' + r.bad.slice(0, 40).join('\n') : ''}`);
  console.log(`조사 고침 필요 ${r.jo.length}개${r.jo.length ? ':\n' + r.jo.slice(0, 60).join('\n') : ''}`);
  console.log(`페이지 오류 ${errs.length}${errs.length ? ': ' + errs.join(' / ') : ''}`);
  await b.close();
  process.exit(r.bad.length || errs.length ? 1 : 0);
})();
