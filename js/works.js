// ⑤ 나만의 대표작과 업적, "내가 세상에 남긴 것들" 앨범 (2026-12-17, GPT 추가 개발 요청 5번)
// 대표 직업 5개: 직업 생활 두 번째 턴에 대표작 이름을 직접 짓고(추천 이름도 있음), 4턴마다 새 작품이 생긴다.
// 해마다 직업별 기록이 쌓인다(경기 수·골, 대표 메뉴 그릇 수, 가르친 학생, 내려받은 수, 연재 화 수).
// 은퇴 첫 계획 화면과 엔딩에 "🖼️ 내가 세상에 남긴 것들" 앨범(모든 직업, 그동안의 📌 기록도 모음).

function wkSoccer() { return !(S.flags && S.flags.sportBaseball); }
const WO = {
  athlete: { ask: '팬들이 나를 부르는 별명이 생겼어요. 어떤 별명이 좋을까요?', what: '나의 별명', icon: '🏟️',
    sug: ['번개', '강철 심장', '마지막 1분', '골목 대장', '든든한 벽'], next: null },
  chef: { ask: '드디어 나만의 대표 메뉴를 만들었어요! 메뉴 이름을 지어 주세요.', what: '대표 메뉴', icon: '🍲',
    sug: ['할머니 손맛 된장찌개', '봄동 비빔밥', '바다 향 해물 칼국수', '고향 떡갈비', '햇살 달걀말이'],
    next: ['새 메뉴를 만들었어요. 이번 메뉴 이름은?', ['가을 버섯 솥밥', '여름 냉메밀', '불향 닭갈비', '단호박 수프', '들기름 막국수']] },
  teacher: { ask: '새 학년 첫날, 아이들과 우리 반 이름을 정하기로 했어요.', what: '우리 반 이름', icon: '🏫',
    sug: ['꿈나무반', '웃음꽃반', '반짝별반', '무지개반', '도전반'],
    next: ['새로 맡은 아이들과 반 이름을 또 정해요.', ['해바라기반', '튼튼반', '질문왕반', '다정반', '모험반']] },
  gamedev: { ask: '내가 처음으로 이끈 게임이 곧 나와요! 게임 이름을 지어 주세요.', what: '첫 게임', icon: '🎮',
    sug: ['골목 대장', '별빛 탐험대', '우리 동네 수비대', '구름 위 농장', '시간 도둑'],
    next: ['새 게임을 만들기 시작했어요. 이번 게임 이름은?', ['바다 밑 도서관', '로봇 택배', '달팽이 레이스', '마법 학교 청소부', '섬 하나 키우기']] },
  webtoon: { ask: '첫 연재가 정해졌어요! 내 웹툰 제목을 지어 주세요.', what: '첫 연재작', icon: '📖',
    sug: ['오늘도 출근', '우리 반 히어로', '편의점 고양이', '달빛 분식집', '열두 살의 여름'],
    next: ['새 작품 연재가 정해졌어요. 이번 제목은?', ['옥상 텃밭 일기', '버스 마지막 자리', '할머니는 게이머', '구름 우체국', '두 번째 봄']] },
};
const WO_MAX = 3; // 대표작 이름 짓기는 한 직업에 3번까지(2026-12-19, 지은 이름이 뒤 장면에서 다시 불리게 횟수를 줄임)
function woS() { return S.works || (S.works = {}); }
function woCur() { const w = S.wk; return w && woS()[w.job]; }
function woDue() {
  const w = S.wk; if (!w || w.paused || w.ev === 'second' || !WO[w.job]) return null;
  const c = woS()[w.job];
  if (!c) return w.t - (w.startT || 0) >= 1 || (w.years[w.job] || 0) >= 1 ? 'first' : null;
  if (WO[w.job].next && c.list.length < WO_MAX && w.t - c.lastT >= 4 && wkAge() < 58) return 'next';
  return null;
}
function woDef() {
  const w = S.wk, O = WO[w.job], c = woCur(), first = !c;
  const ask = first ? O.ask : O.next[0], sug = (first ? O.sug : O.next[1]).filter(n => !(c && c.list.some(x => x.n === n)));
  const pickN = UI.woSug || (UI.woSug = sug.slice().sort(() => Math.random() - 0.5).slice(0, 3));
  return { icon: O.icon, tag: c ? `${O.icon} 지금까지 정한 이름: ${c.list.map(x => `「${x.n}」`).join(' ')}` : `${O.icon} 처음 정하는 ${O.what}`,
    title: `${ask} 아래 칸에 직접 써도 되고, 추천 이름을 골라도 돼요.`,
    choices: pickN.map(n => ({ t: `「${n}」(으)로 정한다`, n, msg: '', e: { life: { happy: 3 } } }))
      .concat([{ t: '✏️ 내가 쓴 이름으로 정한다', n: null, msg: '', e: { life: { happy: 4 }, st: { creative: 1 } } }]) };
}
wkPickEvent = (f => function () {
  const d = woDue();
  if (d) { UI.woSug = null; S.wk.ev = 'wo'; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && w.ev === 'wo') return UI.woCache || woDef();
  return f.apply(this, arguments);
})(wkEventDef);
PHASES.wkEvent = (f => function () {
  const h = f.apply(this, arguments), w = S.wk;
  if (!(w && w.ev === 'wo')) return h;
  const box = `<div style="margin:10px 0"><input id="woName" maxlength="14" placeholder="이름 쓰기 (14자까지)" style="width:100%;font-size:18px;padding:10px;border-radius:10px;border:2px solid #d9c9a3"></div>`;
  return h.replace('<div class="answer-list">', box + '<div class="answer-list">');
})(PHASES.wkEvent);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && w.ev === 'wo') {
    const d = woDef(), c = d.choices[+i]; if (!c) return;
    let n = c.n;
    if (n == null) { n = ((document.getElementById('woName') || {}).value || '').trim().replace(/[<>"'`]/g, '').slice(0, 14); if (!n) { toast('이름을 먼저 써 주세요'); return; } }
    const O = WO[w.job], first = !woCur();
    const c0 = woCur() || (woS()[w.job] = { name: n, list: [], rec: {}, lastT: w.t });
    c0.list.push({ n, age: wkAge() }); c0.lastT = w.t;
    c.msg = first ? (w.job === 'athlete' ? `경기장 전광판에 「${n}」이라는 별명이 떴다. 관중석에서 아이들이 따라 외쳤다.` : O.what === '나의 별명' ? `동료와 팬들이 나를 「${n}」(이)라고 부르기 시작했다.` : `「${n}」. 이름을 붙이니 내 일이 더 소중해졌다.`) : O.out ? O.out.replace('%', n) : `새 작품 「${n}」이(가) 세상에 나왔다.`;
    S.log.push({ age: wkAge(), t: `${O.icon} ${O.what}${first ? '' : ' 하나 더'}: 「${n}」` });
    if (typeof portAdd === 'function') portAdd(`${O.icon} 「${n}」`);
    if (first) (S.shine = S.shine || []).push({ age: wkAge(), icon: O.icon, t: `${O.what} 「${n}」` });
    UI.woCache = d;
    try { return f.apply(this, arguments); } finally { UI.woCache = null; UI.woSug = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);

// 해마다 쌓이는 기록
function woRecAdd(jid, yrs) {
  const c = woS()[jid]; if (!c) return;
  const R = c.rec, st = S.stats, r = () => Math.random();
  if (jid === 'athlete') {
    if (wkSoccer()) { R.games = (R.games || 0) + 32 * yrs; R.goals = (R.goals || 0) + Math.round(yrs * (st.body / 12 + r() * 3)); }
    else { R.games = (R.games || 0) + 110 * yrs; R.hits = (R.hits || 0) + Math.round(yrs * (st.body * 0.9 + r() * 20)); }
  } else if (jid === 'chef') R.plates = (R.plates || 0) + Math.round(yrs * (8000 + st.creative * 60 + r() * 2000));
  else if (jid === 'teacher') { R.students = (R.students || 0) + 24 * yrs; R.classes = (R.classes || 0) + yrs; }
  else if (jid === 'gamedev') R.down = (R.down || 0) + Math.round(yrs * (5000 + st.inquiry * 300) * (0.5 + r()));
  else if (jid === 'webtoon') { R.eps = (R.eps || 0) + 45 * yrs; R.readers = (R.readers || 0) + Math.round(yrs * (2000 + st.creative * 150) * (0.5 + r())); }
  else if (WO[jid] && WO[jid].rec) { // 나머지 직업(jobplace*.js): rec = [보여 줄 말, 단위, 한 해 기본값, 능력치]
    const [, , base, sk] = WO[jid].rec; R.n = (R.n || 0) + Math.round(yrs * base * (0.7 + (st[sk || wjob(jid).main] || 40) / 150) * (0.85 + r() * 0.3));
  }
}
wkEndTurn = (f => function () {
  const w = S.wk; if (w && !w.paused) woRecAdd(w.job, wkYrs());
  return f.apply(this, arguments);
})(wkEndTurn);
function n2(v) { return (v || 0).toLocaleString('ko-KR'); }
function woRecLine(jid) {
  const c = woS()[jid]; if (!c) return '';
  const R = c.rec, names = c.list.map(x => `「${esc(x.n)}」`).join(' ');
  if (jid === 'athlete') return `별명 ${names} · 통산 ${n2(R.games)}경기 ${R.hits != null ? `${n2(R.hits)}안타` : `${n2(R.goals)}골`}`;
  if (jid === 'chef') return `대표 메뉴 ${names} · 손님에게 낸 음식 약 ${n2(R.plates)}그릇`;
  if (jid === 'teacher') return `${names} · 맡은 반 ${n2(R.classes)}개, 가르친 학생 약 ${n2(R.students)}명`;
  if (jid === 'gamedev') return `만든 게임 ${names} · 내려받은 수 약 ${n2(R.down)}번`;
  if (jid === 'webtoon') return `연재작 ${names} · ${n2(R.eps)}화 · 독자 약 ${n2(R.readers)}명`;
  const O = WO[jid];
  if (O && O.rec) { const [lab, unit] = O.rec; return `${O.what} ${names} · ${lab} 약 ${n2(R.n)}${unit}`; }
  return names;
}

// 🖼️ 내가 세상에 남긴 것들
function legacyItems() {
  const out = [], w = S.wk; if (!w) return out;
  w.jobs.forEach(jid => { const l = woRecLine(jid); if (l) out.push([WO[jid].icon, `${wjob(jid).name}의 기록`, l]); });
  w.jobs.forEach(jid => { const y = (w.years || {})[jid]; if (y && !WO[jid]) out.push([wjob(jid).icon, `${wjob(jid).name}(으)로 일한 시간`, `${y}년`]); });
  if (S.wp) Object.keys(S.wp).forEach(jid => { const c = S.wp[jid], ps = (typeof WP !== 'undefined' && WP[jid]) || []; const names = (c.hist || [c.k]).map(k => ps[k] && ps[k].name).filter(Boolean); if (names.length) out.push(['🏢', '일한 곳', esc(names.join(' → '))]); });
  if (w.projDone && w.projDone.length) out.push(['📌', '해낸 큰 일', esc(w.projDone.slice(-3).join(', '))]);
  if (S.peak && S.peak.done) Object.keys(S.peak.done).forEach(jid => out.push(['🏔️', '가장 높은 곳에 선 일', esc(`${wjob(jid).name} · 마지막 단계`)]));
  if (S.peak2) out.push(['🌈', '두 번째 전성기', `${S.peak2.from}살 슬럼프를 이겨 내고 ${S.peak2.age}살에 다시`]);
  if (S.xp && S.xp.got) S.xp.got.forEach(g => out.push(['✨', `${g.age}살, 어릴 적 경험이 빛난 날`, esc(g.pick)]));
  if (S.late && S.late.end) out.push(['🌅', '뒤늦게 이룬 꿈', esc(S.late.end)]);
  if (S.careerTale && S.careerTale.end != null && typeof CareerTales !== 'undefined') out.push(['📖', '직업 특별 엔딩', esc(CareerTales.db[S.careerTale.id][3 + S.careerTale.end])]);
  if (S.cb && S.cb.end != null) out.push(['🔄', '꿈의 무대', esc(S.cb.title)]);
  if (S.sasu && S.sasu.rk) out.push(['🧑‍🏫', (typeof ssIsSport === 'function' && S && S.sasu && ssIsSport(S.sasu.jid)) ? '내가 선배가 되어 챙긴 신인' : '내가 사수가 되어 가르친 신입', esc(S.sasu.rk)]);
  if (w.mentor) out.push(['🤝', '도와준 후배', `${w.mentor}번`]);
  if (S.jobTalk) out.push(['🏫', '모교 진로 수업', '6학년 후배들에게 내 일을 들려줌']);
  if (S.wallet && S.wallet.donated > 0) out.push(['💝', '나눈 마음', `기부 ${won(S.wallet.donated)}`]);
  if (S.rt && S.rt.lastDay && S.rt.lastDay.k === 0 && typeof ldOf === 'function') { const d = ldOf(S.rt.lastDay.job); if (d && d.item) out.push(['🎁', '마지막 날 후배에게 물려준 것', esc(d.item)]); }
  return out;
}
function legacyAlbum(where) {
  const it = legacyItems(); if (!it.length) return '';
  return `<div class="card legacy-album"><h3>🖼️ 내가 세상에 남긴 것들</h3>
    <p class="muted" style="font-size:14px;margin:0 0 8px">${where === 'rt' ? '일을 마친 지금, 지난 시간을 앨범으로 펼쳐 봐요.' : '한평생 내가 만들고, 가르치고, 나눈 것들이에요.'}</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px">${it.map(([ic, k, v]) => `<div style="background:#fffaf0;border:1px solid #ecd9b0;border-radius:12px;padding:8px 10px"><div style="font-size:22px">${ic}</div><small class="muted">${k}</small><div><b>${v}</b></div></div>`).join('')}</div></div>`;
}
PHASES.rtPlan = (f => function () {
  const h = f.apply(this, arguments);
  return S.rt && S.rt.t === 0 ? legacyAlbum('rt') + h : h;
})(PHASES.rtPlan);
endingCard = (f => function () { return f.apply(this, arguments) + legacyAlbum('end'); })(endingCard);
if (typeof lifeSummaryCard === 'function') lifeSummaryCard = (f => function () {
  const h = f.apply(this, arguments), w = S.wk; if (!h || !w) return h;
  const jid = w.jobs.find(j => woS()[j]); if (!jid) return h;
  const c = woS()[jid];
  return h.replace('<div class="ls-rows">', `<div class="ls-rows"><div class="ls-row"><span>${WO[jid].icon} 대표작</span><b>${c.list.slice(0, 3).map(x => `「${esc(x.n)}」`).join(' ')}</b></div>`);
})(lifeSummaryCard);
