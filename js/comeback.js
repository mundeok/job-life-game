// 실패 뒤 역전 엔딩 (2026-12-15, GPT 재미 평가 제안 4번)
// 꿈 직업을 이루지 못하고 다른 일을 하는 사람에게, 30~50살에 "꿈의 무대"가 지금 내 일의 힘을 찾아온다.
// 예: 축구선수가 꿈이었던 데이터 분석가 → 월드컵 무대를 준비하는 팀이 나를 찾음.
// 첫 장면에서 어떻게 함께할지 고르고(3가지), 다음 턴에 📌로 돌아와 두 번째 선택이 엔딩(3가지)을 정한다.
// 꿈 50개 × 엔딩 3개 = 150개, 도감(칭호 탭)에 "🔄 역전 엔딩"으로 모인다(B.comebacks).

// 꿈마다 "꿈의 무대"
const DREAM_STAGE = {
  police: '오래 풀리지 않은 사건을 푸는 날', firefighter: '큰 산불을 막아 낸 밤', smartfarm: '전국 농산물 품평회 무대', doctor: '새 치료법을 처음 쓰는 날',
  biologist: '새로운 생물을 발견하는 탐사', ai: '전 세계가 쓰는 AI 서비스', gamer: 'e스포츠 세계 대회 결승', creator: '구독자 100만 명 축하 방송', webtoon: '세계로 나가는 애니메이션',
  chef: '세계에서 손님이 찾아오는 식당 개업', teacher: '제자들이 꿈을 이루어 찾아오는 날', nurse: '새 병원의 첫 응급실', socialworker: '온 마을이 함께하는 돌봄 마을', ceo: '전 세계에 팔리는 첫 제품',
  lawyer: '세상을 바꾸는 재판', travel: '세계 공정여행상 시상식', politician: '모두가 기다린 새 법', civil: '도시를 바꾸는 새 교통', librarian: '전국에서 찾아오는 도서관 개관',
  drone: '산골 마을 드론 배송 첫날', idol: '세계 투어 첫 공연', vet: '멸종 위기 동물 구조', attendant: '첫 우주 여행 비행', gamedev: '1억 명이 즐기는 게임 출시',
  baker: '세계 제빵 대회', profiler: '가장 어려운 사건을 푸는 날', voice: '극장판 애니메이션 녹음', pettrainer: '구조견의 첫 출동', makeup: '세계 영화제 분장 무대',
  astronaut: '우주 정거장 임무', pilot: '첫 국산 여객기 비행', designer: '세계 패션쇼 무대', actor: '세계 영화제 레드카펫', musician: '전 세계가 함께 부르는 노래 발표',
  architect: '도시의 새 랜드마크 완공', robot: '재난 현장 구조 로봇 출동', announcer: '올림픽 개막식 중계', reporter: '세상을 바꾸는 기사', pharmacist: '새 약이 나오는 날',
  counselor: '전국 마음 돌봄 센터 개관', zookeeper: '멸종 위기 동물이 돌아오는 날', soldier: '국제 평화 유지 임무', hairdresser: '세계 헤어 대회', animator: '세계가 보는 극장판 애니메이션',
  weather: '큰 태풍을 미리 알리는 날', climate: '도시의 온도를 낮추는 숲 완성', magician: '세계 마술 대회 무대', novelist: '여러 나라 말로 나오는 동화책', store: '모두가 찾는 동네 가게 문 여는 날',
};
function cbStage(jid) {
  if (jid === 'athlete') return S.flags && S.flags.sportBaseball ? '국제 야구 대회 결승' : '월드컵 무대';
  return DREAM_STAGE[jid] || `${job(jid).name}의 가장 큰 무대`;
}
const CB_END = [
  s => `${s}의 숨은 주역`,
  s => `${s}을(를) 함께 만든 사람`,
  s => `${s}을(를) 아이들에게 이어 준 사람`,
];
function cbS() { return S.cb || (S.cb = {}); }
function cbDue() {
  const w = S.wk, C = cbS();
  if (!w || w.paused || C.end != null || !S.dream || w.switchNow) return null;
  if (C.pend && w.t >= C.pend.t) return 'back';
  if (C.pend || C.done) return null;
  const a = wkAge();
  if (a < 30 || a > 50 || w.t < 4) return null;
  if (w.jobs.includes(S.dream) || w.job === S.dream) return null;
  if (!JOBS.find(j => j.id === S.dream)) return null;
  return 'start';
}
function cbMyPower() {
  const jid = S.wk.job, j = wjob(jid), main = j && j.main;
  const nm = main && typeof jobStatName === 'function' ? jobStatName(jid, main) : null;
  return nm || (main ? statName(main) : '경험');
}
const CW = (t, clue, e, msg, k) => ({ t, e: Object.assign({}, e, { clue }), msg, k });
function cbDef(id) {
  const C = cbS(), dj = job(S.dream), st = cbStage(S.dream), my = wjob(S.wk.job).name;
  if (id === 'start') return {
    icon: '🔄', tag: `🔄 꿈의 무대가 다른 길로 찾아왔어요 · 어릴 적 꿈 ${dj.icon} ${dj.name}`,
    title: `${st}을(를) 준비하는 팀에서 연락이 왔어요. "${my}(으)로 일해 온 사람이 꼭 필요해요. 당신의 ${cbMyPower()}이(가) 우리에게 없거든요."`,
    opts: [
      CW('"꿈꾸던 무대야. 지금 일을 잠깐 내려놓고 그 팀에 들어갈래."', ['🔄 꿈의 무대', '💼 일 잠깐 쉬기'], { life: { happy: 3 }, perf: -1 }, `${dj.name}을(를) 꿈꾸던 아이가 그 무대를 준비하는 팀에 들어갔다.`, 'all'),
      CW('"지금 일은 그대로 하면서, 밤과 주말에 힘을 보탤래."', ['🕐 밤·주말', '💼 두 가지'], { life: { happy: 2, health: -2 } }, '퇴근하면 그 팀으로 달려갔다. 피곤했지만 발걸음이 가벼웠다.', 'side'),
      CW('"나보다 잘 맞는 후배를 추천하고, 뒤에서 응원할래."', ['👫 후배', '📣 응원'], { st: { care: 2 }, life: { social: 3 }, mentor: 1 }, '후배를 추천하고, 필요한 자료를 모두 넘겨주었다.', 'pass'),
    ],
  };
  const k = C.pend.k;
  const intro = { all: `📌 ${st} 바로 전날. 팀이 내가 낸 방법으로 마지막 준비를 하고 있어요. 감독님이 물었어요. "내일, 어디에 있고 싶어요?"`,
    side: `📌 ${st} 바로 전날. 밤마다 보탠 내 아이디어가 팀의 마지막 계획에 들어갔어요. 팀이 내일 와 달라고 해요.`,
    pass: `📌 내가 추천한 후배가 ${st}에 서게 됐어요. 후배가 찾아와 말했어요. "선배가 없었으면 못 왔어요. 내일 같이 가요."` }[k];
  return {
    icon: '🔄', tag: `📌 그때 나는: ${C.pend.text.replace(/^"|"$/g, '')}`, title: intro,
    opts: [
      CW('"마지막 순간까지 내 자리에서 끝까지 해낼래."', ['🎯 끝까지', '🔄 내 자리'], { perf: 2, life: { happy: 4 } }, `${st}. 내가 맡은 일이 결정적인 순간을 만들었다.`),
      CW('"공은 함께한 사람들에게 돌릴래. 다 같이 해낸 거니까."', ['🤝 함께', '👏 동료'], { life: { social: 5, happy: 3 } }, `${st}. 사진 한가운데엔 동료들이, 맨 끝에 내가 웃고 있었다.`),
      CW('"이 모든 과정을 기록해서, 같은 꿈을 꾸는 아이들에게 보여 줄래."', ['📒 기록', '👧 아이들'], { mentor: 1, st: { care: 2 }, life: { happy: 3 } }, `${st}까지의 이야기를 공책 세 권에 적어 모교에 보냈다.`),
    ],
  };
}
wkPickEvent = (f => function () {
  const w = S.wk, id = w && !(w.ev === 'second') ? cbDue() : null;
  if (id) { w.evFriend = activeFriends().length ? pick(activeFriends()) : 0; w.ev = 'cb:' + id; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('cb:')) {
    if (UI.cbCache && UI.cbCache.ev === w.ev) return UI.cbCache.def;
    const d = cbDef(w.ev.slice(3));
    return { icon: d.icon, title: d.title, tag: d.tag, choices: d.opts.map(o => ({ t: o.t, e: o.e, msg: o.msg, k: o.k })) };
  }
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('cb:')) {
    const id = w.ev.slice(3), C = cbS(), def = wkEventDef(), c = def.choices[i];
    UI.cbCache = { ev: w.ev, def };
    if (c) {
      if (id === 'start') { C.done = 1; C.pend = { k: c.k, t: w.t + 1, text: c.t }; S.log.push({ age: wkAge(), t: `🔄 꿈의 무대 ${cbStage(S.dream)}에서 연락이 옴` }); }
      else {
        const st = cbStage(S.dream), title = josaFix(CB_END[i](st));
        C.pend = null; C.end = i; C.title = title; C.job = w.job;
        S.log.push({ age: wkAge(), t: `🔄 역전 엔딩: ${title}` });
        (S.shine = S.shine || []).push({ age: wkAge(), icon: '🔄', t: title, rare: 1 });
        if (typeof portAdd === 'function') portAdd(`🔄 ${title}`);
        if (typeof moment === 'function') moment('🔄', `역전 엔딩: ${title}`, `${job(S.dream).name}의 꿈을, ${wjob(w.job).name}의 길로 이뤘어요.`);
        B.comebacks = B.comebacks || {}; B.comebacks[`${S.dream}:${i}`] = 1; saveBook();
      }
    }
    try { return f.apply(this, arguments); } finally { UI.cbCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
PHASES.wkEvent = (f => function () {
  let h = f.apply(this, arguments);
  const w = S.wk;
  if (!(w && typeof w.ev === 'string' && w.ev.startsWith('cb:'))) return h;
  const d = wkEventDef();
  h = h.replace('<div class="card event-card">', '<div class="card event-card cb-card">');
  d.choices.forEach((c, i) => {
    const chips = (c.e.clue || []).map(x => `<span class="dp-clue">${x}</span>`).join('');
    const key = `data-a="wkChoose" data-v="${i}">`, a = h.indexOf(key); if (a < 0 || !chips) return;
    const b = h.indexOf('</button>', a); if (b < 0) return;
    h = h.slice(0, b) + `<span class="dp-clues small" style="display:block">${chips}</span>` + h.slice(b);
  });
  return h;
})(PHASES.wkEvent);

// 칭호
TITLES.push({ id: 'reversal', name: '다른 길로 선 꿈의 무대', g: '희귀', hint: '꿈 직업은 아니어도, 지금 일로 꿈의 무대에 섬' });
titleChecks = (f => function (give) { f.apply(this, arguments); if (S.cb && S.cb.end != null) give('reversal'); })(titleChecks);

// 엔딩 화면·요약 카드·도감
function cbEndCard() {
  const C = S.cb; if (!C || C.end == null) return '';
  const dj = job(S.dream);
  return `<div class="card tale-end cb-end"><h3>🔄 나의 역전 엔딩</h3><div class="te-title">${esc(C.title)}</div>
    <p>${S.wk.jobs.includes(S.dream) ? `${esc(wjob(C.job).name)}(으)로 일하며 쌓은 힘으로 먼저 꿈의 무대에 섰고, 그 뒤 ${dj.icon} ${esc(dj.name)}의 꿈도 이뤘어요.` : `어릴 적 꿈은 ${dj.icon} ${esc(dj.name)}였어요. 그 직업은 되지 못했지만, ${esc(wjob(C.job).name)}(으)로 일하며 쌓은 힘으로 결국 꿈의 무대에 섰어요.`} 꿈을 이루는 길은 하나가 아니에요.</p></div>`;
}
endingCard = (f => function () { return f.apply(this, arguments) + cbEndCard(); })(endingCard);
endingBook = (f => function () {
  const got = B.comebacks || {}, ids = JOBS.map(j => j.id), n = Object.keys(got).length;
  const rows = ids.filter(id => [0, 1, 2].some(i => got[`${id}:${i}`])).map(id => {
    const j = job(id), st = id === 'athlete' ? '월드컵 무대' : cbStage(id);
    return `<div class="title-item got"><b>${j.icon} 꿈: ${esc(j.name)}</b>${[0, 1, 2].map(i => got[`${id}:${i}`] ? `🔄 ${esc(josaFix(CB_END[i](st)))}` : '❔ ???').join('<br>')}</div>`;
  }).join('');
  return f.apply(this, arguments) + `<h3 style="margin-top:20px">🔄 역전 엔딩 ${n} / ${ids.length * 3}</h3>
    <p class="muted" style="font-size:14px">꿈 직업을 이루지 못하고 다른 일을 해도, 그 일의 힘으로 꿈의 무대에 설 수 있어요.</p>
    ${rows ? `<div class="title-list">${rows}</div>` : '<p class="muted">아직 모은 역전 엔딩이 없어요.</p>'}`;
})(endingBook);
