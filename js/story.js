// 업데이트 요청서 1차 (2026-11-25)
// 1) 첫 1분 직업 맛보기: 어릴 적 꿈을 고르면 그 직업의 짧은 미래 장면 → "이 일을 하게 될 나는 어떤 아이였을까?" → 탄생
//    '아직 몰라요'는 맛보기 3개 중 하나. 10살 타임캡슐·11살 꿈 카드에서 전에 고른 꿈을 먼저 보여 준다.
// 2) 예전 선택이 훗날 돌아오는 사건 (축구 + 코딩 → 승부차기 게임 → 축제 소감 / 운동회 규칙 → 동생 반)
// 3·4) 직업 이야기 갈래 WS: 교사·사서·AI 개발자·게임 개발자(+ 드론·정치인·과학수사관).
//    신입 → 숙련 → 책임자로 맡는 결정이 커지고, 고른 선택마다 다음 턴에 다른 사람·물건이 돌아온다.
// 5) 심사평은 그 대회 능력치에 맞게, 다음 같은 대회에서 +1. 게임 개발 일 순서는 그림·소리와 코딩 순서를 둘 다 인정.
//    아이돌: 연습생 때 고른 후렴 동작을 데뷔 날 팬들이 따라 한다. 정치인: 약속을 지킨 마을 일꾼 엔딩.
// 6) 11살의 나로 다른 꿈 도전 (11살 기록 따로 저장, 예전 저장본과 호환)
// (hobby.js 다음에 불러와요)
'use strict';

// ================= 1) 첫 1분 직업 맛보기 =================
const FUTURE = {
  gamedev: { sit: '친구가 내가 만든 시험판 게임을 해요. 그런데 첫 발판에서 자꾸 떨어져요.', art: '🧍 ⬜　　　 ⬜ ⬜ 🏁',
    choices: [
      { t: '발판 사이를 좁힌다', art: '🧍 ⬜ ⬜ ⬜ ⬜ 🏁', res: '친구가 다시 해 봐요. 폴짝! 이번엔 첫 발판을 넘었어요. "이제 할 만하다!"' },
      { t: '착지할 곳을 반짝이게 표시한다', art: '🧍 ⬜　　　 ✨⬜ ⬜ 🏁', res: '친구가 반짝이는 곳을 보고 뛰어요. 폴짝! "아, 저기로 뛰면 되는구나!" 간격은 그대로인데 길이 보였어요.' }] },
  teacher: { sit: '과학 시간, 한 모둠이 "그림자는 늘 같은 크기예요."라고 말해요.', art: '🔦 🧸 ▪️',
    choices: [
      { t: '손전등을 직접 움직여 보게 한다', art: '🔦 🧸 ⬛⬛', res: '손전등을 가까이 대자 그림자가 커졌어요. "어? 커졌다!" 아이들 눈이 동그래졌어요.' },
      { t: '먼저 예상 그림을 그려 서로 비교한다', art: '📝 🆚 📝', res: '두 아이의 그림이 달라요. "누구 말이 맞을까?" 모두 실험이 궁금해졌어요.' }] },
  librarian: { sit: '"공룡은 좋은데 두꺼운 책은 싫어요." 한 아이가 말해요.', art: '🦖 📚',
    choices: [
      { t: '얇은 발자국 도감을 함께 펼친다', art: '🦶📗', res: '아이가 발자국 그림 하나를 골라 따라 그려 갔어요.' },
      { t: '공룡 만화 옆에 화석 사진책을 전시한다', art: '📕🦴📘', res: '자꾸 지나치던 서가 앞에 아이들이 하나둘 모였어요.' }] },
  ai: { sit: '분리배출 AI가 찌그러진 캔을 자꾸 "플라스틱"이라고 해요.', art: '🤖 ❓🥫',
    choices: [
      { t: '같은 캔을 여러 각도에서 찍어 가르친다', art: '🤖 ✅🥫', res: '이제 찌그러진 캔도 "캔!"이라고 맞혀요.' },
      { t: '헷갈리는 다른 물건 사진도 모아 가르친다', art: '🤖 ✅🥫 ✅🍽️', res: '캔과 비슷한 은박 그릇까지 구별하기 시작했어요.' }] },
};
function futureOf(jid) {
  if (FUTURE[jid]) return FUTURE[jid];
  const t = typeof TRY !== 'undefined' && TRY[jid] && TRY[jid][0];
  if (!t) return FUTURE.teacher;
  return { sit: t[0], art: job(jid).icon, choices: [
    { t: t[1][0], res: `👍 ${t[2]}` }, { t: t[1][1], res: `🤔 해 보니 조금 아쉬웠어요. ${t[2]}` }] };
}
const _renderSetupS = renderSetup;
renderSetup = function () {
  const st = UI.setup;
  if (st.step !== 'future' && st.step !== 'taste') return _renderSetupS.apply(this, arguments);
  let body;
  if (st.step === 'taste' && !st.futJob) {
    const opts = st.tasteOpts || (st.tasteOpts = shuffle(Object.keys(FUTURE)).slice(0, 3));
    body = `<div class="card"><h2>❓ 아직 몰라도 괜찮아요</h2><p>어떤 일을 살짝 맛볼까요? 하나를 골라요.</p>
      <div class="answer-list">${opts.map(id => `<button class="choice" data-a="tasteJob" data-v="${id}">${job(id).icon} ${job(id).name}<small>${esc(FUTURE[id].sit)}</small></button>`).join('')}</div></div>`;
  } else {
    const jid = st.futJob || st.childDream, F = futureOf(jid), j = job(jid), p = st.futPick;
    body = `<div class="card future"><p class="muted">⏩ 20년 뒤, ${j.icon} ${j.name}이(가) 된 나</p>
      <div class="fut-art">${p == null ? F.art : F.choices[p].art || F.art}</div>
      <h2>${esc(p == null ? F.sit : F.choices[p].res)}</h2>
      ${p == null ? `<div class="answer-list">${F.choices.map((c, i) => `<button class="choice" data-a="futPick" data-v="${i}">${esc(c.t)}</button>`).join('')}</div>`
      : `<div class="answer-list">${st.step === 'taste' ? `<button class="choice" data-a="futKeep">⭐ 이 일을 어릴 적 꿈으로 할래요</button>` : ''}
          <button class="btn orange" data-a="futNext">👶 이 일을 하게 될 나는 어떤 아이였을까?</button></div>`}</div>`;
  }
  $app.innerHTML = `<div class="screen">${body}</div>`;
};
const _setupNextS = ACTIONS.setupNext;
Object.assign(ACTIONS, {
  setupNext() {
    const st = UI.setup;
    if (st.step === 1 && st.childDream) { st.futJob = st.childDream === 'none' ? null : st.childDream; st.futPick = null; st.step = st.childDream === 'none' ? 'taste' : 'future'; return renderSetup(); }
    return _setupNextS.apply(this, arguments);
  },
  tasteJob(v) { UI.setup.futJob = v; UI.setup.futPick = null; renderSetup(); },
  futPick(v) { UI.setup.futPick = +v; renderSetup(); },
  futKeep() { const st = UI.setup; st.childDream = st.futJob; st.step = 2; renderSetup(); toast(`⭐ 어릴 적 꿈: ${job(st.futJob).name}`); },
  futNext() { UI.setup.step = 2; renderSetup(); },
});
const _newGameS = newGame;
newGame = function (setup) {
  const r = _newGameS.apply(this, arguments);
  if (S) {
    S.gameId = S.gameId || Date.now();
    if (setup && setup.futJob && setup.futPick != null) {
      S.childFuture = { job: setup.futJob, pick: setup.futPick };
      discover(setup.futJob);
      S.log.push({ age: 0, t: `⏩ 태어나기 전, 20년 뒤 ${job(setup.futJob).name}이(가) 된 나를 상상함` });
    }
  }
  return r;
};

// 10살 타임캡슐 · 11살 꿈 카드: 전에 고른 꿈 먼저
function lastDreamId() { return S.capsule && S.capsule.job ? S.capsule.job : S.childDream && S.childDream !== 'none' ? S.childDream : null; }
const _capsuleS = PHASES.capsule;
PHASES.capsule = function () {
  const html = _capsuleS.apply(this, arguments), cd = S.childDream && S.childDream !== 'none' ? job(S.childDream) : null;
  if (!cd) return html;
  return html.replace('<h3>', `<div class="prev-dream">🧸 어릴 적 꿈: <b>${cd.icon} ${cd.name}</b><button class="btn small" data-a="capJob" data-v="${cd.id}">이 꿈 그대로</button></div><h3>`);
};
const _dreamS = PHASES.dream;
PHASES.dream = function () {
  if (!S.wk && !S.ya && ageOf(S.turn) === 11 && !S.snap11) snap11();
  const html = _dreamS.apply(this, arguments), id = lastDreamId();
  if (S.dream || !id) return html;
  return html.replace('</p>', `</p><div class="prev-dream">${S.capsule && S.capsule.job ? '💌 10살 타임캡슐에 쓴 꿈' : '🧸 어릴 적 꿈'}: <b>${job(id).icon} ${job(id).name}</b>
    <button class="btn small orange" data-a="keepPrevDream">이 꿈 그대로 이어 가기</button><small class="muted">바꾸고 싶으면 아래에서 다른 직업을 골라요.</small></div>`);
};
ACTIONS.keepPrevDream = function () { UI.dreamSel = lastDreamId(); ACTIONS.dreamSet(); };

// ================= 2) 예전 선택이 돌아오는 사건 =================
const FUT_ECHO = { gamedev: '컴퓨터 시간에 진짜 발판 게임을 만들어 볼 수 있대요!', teacher: '과학 시간에 그림자 실험을 했어요.', librarian: '도서관에 새 공룡 책이 들어왔어요.', ai: '학교에 분리배출 로봇이 생겼어요.' };
EVENTS.push(
  { id: 'kickGame', icon: '⚽', talk: true, useBf: true, w: 40, once: true,
    title: '우리 반 승부차기 게임 만들래? 너 예전에 축구 할 때 골키퍼 움직임을 엄청 잘 봤잖아!',
    cond: s => s.age >= 11 && s.age <= 16 && ((s.counts || {}).sport || 0) + ((s.counts || {}).dk_league || 0) >= 3 &&
      (['gamedev', 'ai', 'gamer', 'animator', 'robot'].includes(s.dream) || ((s.counts || {}).coding || 0) + ((s.counts || {}).dk_code || 0) >= 2),
    choices: [
      { t: '좋아! 내가 공 움직임을 코딩할게', e: { st: { inquiry: 2, creative: 1 }, flag: 'kickGame', friend: 4 }, msg: '{friend}가 골키퍼를 그리고 내가 공을 움직였어요. 첫 판에서 공이 골대를 뚫고 나가서 둘 다 깔깔 웃었어요.' },
      { t: '게임 말고 진짜 운동회 승부차기 규칙을 같이 만들자', e: { st: { lead: 2, care: 1 }, flag: 'sportsRule', friend: 4 }, msg: '"모두 한 번씩 차기" 규칙을 만들었어요. 선생님이 이번 운동회에 써 보자고 하셨어요.' },
      { t: '이번엔 바빠서 다음에 하자고 한다', e: { life: { happy: 1 } }, msg: '{friend}가 "그럼 다음에 꼭!" 하고 웃었어요.' },
    ] },
  { id: 'kickGameFest', icon: '🎪', back: true, flagFriend: 'kickGame', w: 60, once: true,
    title: '학교 축제에서 {friend}와 만든 승부차기 게임 부스를 열었어요. 해 본 친구가 쪽지를 남겼어요: "골키퍼가 너무 잘 막아서 한 골도 못 넣었어요!"',
    cond: s => s.flags.kickGame && s.turn - ((s.flagAt || {}).kickGame || 0) >= 2,
    choices: [
      { t: '골키퍼가 가끔 반대로 뛰게 고친다', e: { st: { inquiry: 3 }, flag: 'kickFixed' }, msg: '다시 해 본 친구가 세 번 만에 골을 넣고 "이제 재밌다!"라고 소리쳤어요.' },
      { t: '소감 쪽지를 모아 다음 게임 아이디어 노트를 만든다', e: { st: { creative: 2, detail: 2 } }, msg: '노트 첫 장에 "어려운 것과 재미있는 것은 달라"라고 적었어요.' },
      { t: '{friend}와 부스 앞에서 사진을 찍는다', e: { friend: 5, life: { happy: 3 } }, msg: '그 사진은 오래오래 책상 위에 붙어 있었어요.' },
    ] },
  { id: 'sportsRuleBack', icon: '🏃', back: true, flagFriend: 'sportsRule', w: 60, once: true,
    title: '작년 운동회 때 {friend}와 만든 "모두 한 번씩 차기" 규칙을 동생 반이 그대로 쓴대요. 동생 반 선생님이 설명을 부탁하셨어요',
    cond: s => s.flags.sportsRule && s.turn - ((s.flagAt || {}).sportsRule || 0) >= 2,
    choices: [
      { t: '동생 반에 가서 직접 설명한다', e: { st: { lead: 3, care: 1 } }, msg: '동생들이 "형·누나가 만든 규칙이래!" 하며 귀를 쫑긋 세웠어요.' },
      { t: '그림 안내판을 만들어 준다', e: { st: { creative: 2, detail: 2 } }, msg: '안내판은 그 뒤로 해마다 운동회에 걸렸어요.' },
      { t: '해 보니 아쉬웠던 점을 고쳐서 넘겨준다', e: { st: { inquiry: 3 } }, msg: '"골키퍼도 한 번씩 바꾸기"를 더했어요. 규칙도 자라요.' },
    ] },
  { id: 'futureEcho', icon: '⏩', w: 30, once: true,
    get title() { const f = S.childFuture || {}, F = futureOf(f.job); return `어릴 때 상상했던 장면이 떠올랐어요. ${FUT_ECHO[f.job] || `오늘 진로 시간에 ${job(f.job).name} 이야기가 나왔어요.`} 그때 나는 "${F.choices[f.pick] ? F.choices[f.pick].t : ''}"를 골랐었죠`; },
    cond: s => !!s.childFuture && s.age >= 12 && s.age <= 15,
    choices: [
      { t: '그때 고른 방법을 진짜로 해 본다', e: { dream: 2, st: { inquiry: 1 } }, get msg() { return `상상과 진짜는 조금 달랐지만, 해 보니 ${job((S.childFuture || {}).job || 'teacher').name} 일이 더 궁금해졌어요.`; } },
      { t: '이번엔 다른 방법을 골라 본다', e: { st: { creative: 2 } }, msg: '다른 방법으로 해도 길이 있었어요. 정답은 하나가 아니에요.' },
      { t: '친구에게 그때 상상한 이야기를 들려준다', e: { friend: 3, life: { happy: 2 } }, msg: '{friend}도 어릴 때 상상한 꿈 이야기를 들려줬어요.' },
    ] },
  // 아이돌: 연습생 때 후렴 동작 정하기 → 데뷔 날 팬들이 따라 함
  { id: 'idolChorus', icon: '💃', w: 60, once: true, must: true,
    title: '연습생 월말 평가! 데뷔곡 후렴에 모두 따라 할 동작을 내가 정하래요',
    cond: s => s.flags.trainee === 'idol' && s.age >= 16 && s.age <= 19,
    choices: [
      { t: '손으로 하트를 그리며 물결 타기', e: { st: { creative: 2 }, flag: 'mv_heart' }, msg: '트레이너가 "쉬워서 누구나 따라 하겠다!" 하셨어요.' },
      { t: '발을 콩콩 구르며 박수 두 번', e: { st: { body: 2 }, flag: 'mv_clap' }, msg: '연습실이 쿵쿵 울렸어요. 다 같이 하면 신나겠어요.' },
      { t: '두 팔로 큰 별 그리기', e: { st: { creative: 1, lead: 1 }, flag: 'mv_star' }, msg: '무대 뒤까지 보이는 큰 동작이에요.' },
    ] },
);
const IDOL_MOVE = { mv_heart: '손 하트 물결', mv_clap: '콩콩 박수', mv_star: '큰 별 그리기' };

// ================= 3·4) 직업 이야기 갈래 (신입 → 숙련 → 책임자) =================
// 선택: { t, now(바로 보이는 반응), next(다음 턴에 돌아오는 장면), e } · hint: 능력치가 높으면 보이는 선택 · help: 누구나 고를 수 있는 도움 요청
const WS = {
  gamedev: [
    { tier: 0, id: 'gd0', icon: '🐞', title: '신입 개발자: 캐릭터가 벽을 쑥 뚫고 지나가는 오류가 생겼어요. 어떤 움직임에서 생길까요?', choices: [
      { t: '벽에 딱 붙어서 점프해 본다', now: '벽에 붙어 점프하자 캐릭터가 쏙 빠져나갔어요. 범인은 "벽 점프"!', next: 'gd0a', e: { st: { inquiry: 2 }, perf: 2 } },
      { t: '아주 빠르게 달려서 부딪혀 본다', now: '빠르게 달리니 가끔 벽을 지나쳤어요. 범인은 "너무 빠른 속도"!', next: 'gd0b', e: { st: { detail: 2 }, perf: 2 } },
      { hint: 'inquiry', t: '🔍 오류 영상을 한 칸씩 넘겨 본다', now: '두 가지 모두 원인이었어요! 둘 다 기록해 두었어요.', next: 'gd0a', e: { st: { inquiry: 3 }, perf: 3 } },
      { help: true, t: '🙋 선배에게 같이 봐 달라고 한다', now: '선배와 함께 "벽 점프"를 찾았어요. 찾는 방법도 배웠어요.', next: 'gd0a', e: { st: { care: 2 }, perf: 1 } }] },
    { tier: 1, id: 'gd1', icon: '🧩', title: '팀장: 오류가 두 개예요. 이번 주엔 하나만 고칠 수 있어요', choices: [
      { t: '가끔 게임이 멈추는 오류부터 고친다', now: '팀원들이 밤새 원인을 찾아 멈춤 오류를 잡았어요.', next: 'gd1a', e: { st: { detail: 2 }, perf: 3 } },
      { t: '첫 스테이지 글자가 잘리는 오류부터 고친다', now: '모든 사람이 처음 보는 화면이 깔끔해졌어요.', next: 'gd1b', e: { st: { care: 2 }, perf: 3 } },
      { hint: 'lead', t: '🔍 두 사람씩 나눠 둘 다 반만큼씩 고친다', now: '나눠서 하니 둘 다 거의 끝났어요. 팀원들이 "팀장님 계획 좋다!"', next: 'gd1a', e: { st: { lead: 3 }, perf: 4 } },
      { help: true, t: '🙋 팀원들에게 어느 쪽이 급한지 투표하자고 한다', now: '투표 결과 멈춤 오류부터! 모두가 납득했어요.', next: 'gd1a', e: { st: { care: 2 }, perf: 2 } }] },
    { tier: 2, id: 'gd2', icon: '🚀', get title() { const p = (S.wk.story || {}).picks || {}; return `디렉터: 출시 1주일 전, ${p.gd0 === 1 ? '신입 때 찾았던 "빠른 속도" 오류' : '신입 때 찾았던 "벽 점프" 오류'}가 다른 스테이지에서 또 나왔어요`; }, choices: [
      { t: '출시를 한 달 늦추고 모두 고친다', now: '이용자들에게 "더 좋은 게임으로 오겠습니다" 하고 알렸어요.', next: 'gd2a', e: { st: { detail: 2 }, perf: 3 } },
      { t: '그 스테이지만 나중에 열고 예정대로 낸다', now: '게임은 제날짜에 나왔고, 한 스테이지는 "곧 열려요" 표지판이 붙었어요.', next: 'gd2b', e: { st: { lead: 2 }, perf: 3 } },
      { help: true, t: '🙋 처음 이 오류를 찾았던 신입 때 나처럼, 지금 신입에게 의견을 묻는다', now: '신입이 "벽 두께를 두껍게 하면 돼요!"라고 했어요. 바로 해 볼 만한 생각이었어요.', next: 'gd2a', e: { st: { care: 2 }, perf: 2, mentor: 1 } }] },
  ],
  teacher: [
    { tier: 0, id: 'te0', icon: '🔦', title: '신입 교사: 과학 시간에 한 모둠이 "그림자는 늘 같은 크기예요"라고 해요', choices: [
      { t: '손전등을 직접 움직여 보게 한다', now: '손전등을 가까이 대자 그림자가 커졌어요. 교실이 "와!" 소리로 가득했어요.', next: 'te0a', e: { st: { inquiry: 2 }, perf: 2 } },
      { t: '먼저 두 가지 예상 그림을 그려 비교하게 한다', now: '예상 그림이 서로 달라 모두 실험을 기다렸어요. 한 아이의 예상은 틀렸어요.', next: 'te0b', e: { st: { care: 2 }, perf: 2 } },
      { hint: 'care', t: '🔍 말없이 앉아 있던 아이의 공책부터 본다', now: '그 아이 공책에는 "가까우면 커질 것 같다"고 적혀 있었어요! 그 아이에게 실험을 맡겼어요.', next: 'te0a', e: { st: { care: 3 }, perf: 3 } },
      { help: true, t: '🙋 옆 반 선생님께 실험 도구를 빌린다', now: '빌린 손전등 덕분에 모둠마다 실험할 수 있었어요.', next: 'te0a', e: { st: { lead: 1 }, perf: 1, friend: 2 } }] },
    { tier: 1, id: 'te1', icon: '👩‍🏫', title: '숙련 교사: 동료 선생님과 같은 학년 과학 수업을 함께 짜요. 시간은 한 시간뿐이에요', get choicesNote() { return ''; }, choices: [
      { t: '그림자 실험 사례를 넣어 실험 위주로 짠다', now: '동료가 "그 사례 좋네요!" 하며 실험 순서를 함께 다듬었어요.', next: 'te1a', e: { st: { inquiry: 2 }, perf: 3 } },
      { t: '서로 예상을 말하는 토의 위주로 짠다', now: '아이들 생각이 먼저 나오도록 질문을 세 개 만들었어요.', next: 'te1b', e: { st: { lead: 2 }, perf: 3 } },
      { help: true, t: '🙋 작년에 가르친 선생님께 어려웠던 점을 묻는다', now: '"그 부분에서 아이들이 꼭 헷갈려요." 미리 알아 둔 덕에 준비가 쉬웠어요.', next: 'te1a', e: { st: { care: 2 }, perf: 2 } }] },
    { tier: 2, id: 'te2', icon: '🏫', title: '부장 교사: 학교 예산으로 실험 도구와 학급 문고 중 하나만 먼저 살 수 있어요', choices: [
      { t: '모든 반이 쓸 실험 도구 상자를 산다', now: '과학실에 "빌려 가세요" 상자가 생겼어요.', next: 'te2a', e: { st: { detail: 2 }, perf: 3 } },
      { t: '반마다 학급 문고를 채운다', now: '쉬는 시간에 책을 펼치는 아이가 늘었어요.', next: 'te2b', e: { st: { care: 2 }, perf: 3 } },
      { hint: 'lead', t: '🔍 학생회에 무엇이 필요한지 설문을 맡긴다', now: '학생들이 직접 설문을 돌려 "실험 도구"를 골랐어요.', next: 'te2a', e: { st: { lead: 3 }, perf: 4 } }] },
  ],
  librarian: [
    { tier: 0, id: 'li0', icon: '🦖', title: '신입 사서: "공룡은 좋은데 두꺼운 책은 싫어요." 한 아이가 말해요', choices: [
      { t: '얇은 발자국 도감을 함께 펼친다', now: '아이가 발자국 그림 하나를 골라 따라 그려 갔어요.', next: 'li0a', e: { st: { care: 2 }, perf: 2 } },
      { t: '공룡 만화 옆에 화석 사진책을 전시한다', now: '자꾸 지나치던 서가 앞에 여러 아이가 모였어요.', next: 'li0b', e: { st: { creative: 2 }, perf: 2 } },
      { hint: 'inquiry', t: '🔍 대출 기록에서 공룡 책을 빌린 아이들이 또 빌린 책을 찾아본다', now: '공룡 책 다음엔 화석·지구 책을 많이 빌렸어요! 그 책 한 권을 추천했어요.', next: 'li0a', e: { st: { inquiry: 3 }, perf: 3 } },
      { help: true, t: '🙋 담임 선생님께 그 아이가 좋아하는 것을 여쭤본다', now: '"그림 그리기를 좋아해요." 그래서 그림이 많은 도감을 골랐어요.', next: 'li0a', e: { st: { care: 1 }, perf: 1, friend: 2 } }] },
    { tier: 1, id: 'li1', icon: '📊', title: '숙련 사서: 대출 기록을 보니 4학년이 책을 거의 안 빌려요', choices: [
      { t: '4학년 교실에 찾아가 책 세 권을 소개한다', now: '소개한 책 세 권이 그날 다 대출됐어요.', next: 'li1a', e: { st: { lead: 2 }, perf: 3 } },
      { t: '4학년이 좋아하는 주제를 설문으로 묻는다', now: '1등은 "무서운 이야기", 2등은 "동물"이었어요.', next: 'li1b', e: { st: { inquiry: 2 }, perf: 3 } },
      { help: true, t: '🙋 도서부 학생들에게 4학년 추천 목록을 부탁한다', now: '도서부가 손글씨 추천 카드를 만들었어요.', next: 'li1a', e: { st: { care: 2 }, perf: 2 } }] },
    { tier: 2, id: 'li2', icon: '🏛️', title: '도서관 책임 사서: 이번 학기 도서관 전체 전시와 예산을 맡았어요', choices: [
      { t: '대출 기록이 많은 주제로 큰 전시를 연다', now: '전시 첫날 도서관이 꽉 찼어요.', next: 'li2a', e: { st: { detail: 2 }, perf: 3 } },
      { t: '아무도 안 빌린 "숨은 책"을 찾아 전시한다', now: '"이런 책이 있었어요?" 먼지 쌓였던 책이 주인공이 됐어요.', next: 'li2b', e: { st: { creative: 2 }, perf: 3 } },
      { hint: 'lead', t: '🔍 학년별 도서부에게 한 칸씩 전시를 맡긴다', now: '여섯 학년이 여섯 칸을 꾸몄어요. 도서관이 학교 전체의 것이 됐어요.', next: 'li2a', e: { st: { lead: 3 }, perf: 4 } }] },
  ],
  ai: [
    { tier: 0, id: 'ai0', icon: '🥫', title: '신입 AI 개발자: 분리배출 AI가 찌그러진 캔을 자꾸 "플라스틱"이라고 해요', choices: [
      { t: '같은 캔을 여러 각도에서 찍어 가르친다', now: '찌그러진 캔 사진 200장을 모았어요.', next: 'ai0a', e: { st: { detail: 2 }, perf: 2 } },
      { t: '헷갈리는 다른 물건 사진도 함께 모은다', now: '캔, 은박 그릇, 페트병 뚜껑까지 사진을 모았어요.', next: 'ai0b', e: { st: { inquiry: 2 }, perf: 2 } },
      { hint: 'inquiry', t: '🔍 AI가 틀린 사진만 모아 공통점을 찾는다', now: '틀린 사진은 모두 "빛이 반사된" 사진이었어요! 반사된 사진을 더 넣었어요.', next: 'ai0a', e: { st: { inquiry: 3 }, perf: 3 } },
      { help: true, t: '🙋 청소하시는 분께 실제로 헷갈리는 쓰레기를 여쭤본다', now: '"은박 그릇이 제일 헷갈려요." 진짜 현장 이야기를 들었어요.', next: 'ai0b', e: { st: { care: 2 }, perf: 1 } }] },
    { tier: 1, id: 'ai1', icon: '📮', title: '숙련 개발자: 사용자 의견이 두 가지 왔어요. "너무 느려요" / "가끔 틀려요"', choices: [
      { t: '빠르게 만드는 일부터 한다', now: '대답이 3초에서 1초로 빨라졌어요.', next: 'ai1a', e: { st: { detail: 2 }, perf: 3 } },
      { t: '틀리는 경우를 줄이는 일부터 한다', now: '틀린 대답이 절반으로 줄었어요.', next: 'ai1b', e: { st: { inquiry: 2 }, perf: 3 } },
      { help: true, t: '🙋 동료와 사용자 열 명을 직접 만나 본다', now: '"느린 것보다 틀리는 게 더 불편해요." 이유를 들으니 순서가 정해졌어요.', next: 'ai1b', e: { st: { care: 2 }, perf: 2 } }] },
    { tier: 2, id: 'ai2', icon: '🧭', title: '책임 개발자: 새 AI를 다음 달 모두에게 낼까요, 학교 세 곳에서 먼저 시험할까요?', choices: [
      { t: '다음 달 모두에게 낸다', now: '많은 사람이 한꺼번에 써 보기 시작했어요.', next: 'ai2a', e: { st: { lead: 2 }, perf: 3 } },
      { t: '학교 세 곳에서 한 학기 먼저 시험한다', now: '선생님과 학생들이 쓰면서 의견 쪽지를 보내 줬어요.', next: 'ai2b', e: { st: { care: 2 }, perf: 3 } }] },
  ],
  drone: [
    { tier: 0, id: 'dr0', icon: '🏝️', title: '섬 책방 두 곳이 같은 날 책을 기다려요. 나는 어떤 담당을 맡을까요?', choices: [
      { t: '🚁 조종 담당: 지도에서 두 섬까지 배터리 여유를 비교한다', now: '가까운 섬은 여유 40%, 먼 섬은 12%! 먼 섬은 중간 섬에서 충전하기로 했어요.', next: 'dr0a', e: { st: { body: 1, detail: 2 }, perf: 2 } },
      { t: '📦 배송 기획 담당: 책방이 원하는 날짜에 맞춰 책 묶음을 나눈다', now: '급한 책은 오늘, 나머지는 금요일 묶음으로 나눴어요.', next: 'dr0b', e: { st: { detail: 2, care: 1 }, perf: 2 } }] },
    { tier: 2, id: 'dr2', icon: '🗺️', title: '물류 책임자: 조종팀은 "배송 범위를 넓히자", 기획팀은 "정기 배달을 늘리자"고 제안했어요', choices: [
      { t: '조종팀 제안: 새 섬 두 곳을 배송 지도에 넣는다', now: '처음으로 드론을 본 섬 아이들이 손을 흔들었어요.', next: null, e: { st: { lead: 2 }, perf: 3 } },
      { t: '기획팀 제안: 지금 섬들에 정기 배달 요일을 늘린다', now: '책방 주인들이 "이제 약속한 날 꼭 오네요" 하고 기뻐했어요.', next: null, e: { st: { care: 2 }, perf: 3 } },
      { hint: 'lead', t: '🔍 두 팀을 한자리에 모아 함께 계획을 짠다', now: '새 섬은 격주, 지금 섬은 매주! 둘 다 살린 계획이 나왔어요.', next: null, e: { st: { lead: 3 }, perf: 4 } }] },
  ],
  politician: [
    { tier: 0, id: 'po0', icon: '🏘️', title: '마을 예산이 3칸뿐이에요. 놀이터 그늘막과 버스 정류장 의자를 모두 채울 수는 없어요', choices: [
      { t: '한 곳을 제대로 완성한다 (그늘막)', now: '여름 놀이터에 큰 그늘이 생겼어요.', next: 'po0a', e: { st: { lead: 2 }, perf: 2 } },
      { t: '두 곳에 작은 시범 시설을 둔다', now: '그늘막 하나, 의자 둘. 둘 다 조금씩 생겼어요.', next: 'po0b', e: { st: { care: 2 }, perf: 2 } },
      { help: true, t: '🙋 주민 모임을 열어 먼저 의견을 듣는다', now: '어르신들은 의자, 아이 부모님들은 그늘막을 원했어요. 둘 다 시범으로 두기로 했어요.', next: 'po0b', e: { st: { care: 3 }, perf: 1 } }] },
    { tier: 1, id: 'po1', icon: '📜', title: '선거 때 주민과 한 약속 다섯 개 중 두 개가 아직 남았어요', choices: [
      { t: '남은 약속을 끝까지 지키기로 하고 일정을 공개한다', now: '마을 게시판에 "약속 지킴 달력"이 붙었어요.', next: 'po1a', e: { st: { detail: 2 }, perf: 3, promise: 1 } },
      { t: '더 큰 자리에 도전할 준비를 먼저 한다', now: '큰 선거 준비로 바빠졌어요.', next: null, e: { st: { lead: 3 }, perf: 3 } }] },
  ],
  profiler: [
    { tier: 0, id: 'pf0', icon: '🔎', title: '과학수사관: 전시회의 모형이 밤사이 옮겨졌어요. 어떤 단서부터 볼까요?', choices: [
      { t: '현장 사진의 자리 표시를 비교한다', now: '바닥 테이프 자국으로 모형이 저녁 7시 전에 옮겨졌다는 걸 알았어요.', next: 'pf0a', e: { st: { detail: 2 }, perf: 2 } },
      { t: '시간표와 목격 기록을 대조한다', now: '8시 청소 시간에 본 사람이 있었어요. 시간이 좁혀졌어요.', next: 'pf0b', e: { st: { inquiry: 2 }, perf: 2 } }] },
  ],
};
const WF = { // 다음 턴에 돌아오는 장면
  gd0a: { icon: '🕹️', title: '몇 달 뒤, 테스터가 찾아왔어요. "벽 점프 고친 뒤로 벽 위에 숨은 길이 생겼어요! 일부러 둘까요?"', choices: [
    { t: '숨은 길로 남겨 비밀 보상을 놓는다', e: { st: { creative: 3 }, perf: 2 }, msg: '이용자들이 "비밀 길 찾았다!" 글을 올렸어요.' },
    { t: '헷갈리지 않게 막는다', e: { st: { detail: 3 }, perf: 2 }, msg: '깔끔하게 막았어요. 오류 보고가 0개가 됐어요.' }] },
  gd0b: { icon: '🕹️', title: '몇 달 뒤, 테스터가 "빨리 달리면 가끔 바닥으로 떨어져요"라며 영상을 보내왔어요. 예전 "빠른 속도" 오류와 같은 원인이에요', choices: [
    { t: '속도에 맞춰 충돌 검사를 더 자주 하게 고친다', e: { st: { inquiry: 3 }, perf: 2 }, msg: '이제 아무리 빨라도 떨어지지 않아요.' },
    { t: '최고 속도를 조금 낮춘다', e: { st: { detail: 2 }, perf: 2 }, msg: '조금 느려졌지만 안정됐어요.' }] },
  gd1a: { icon: '📈', title: '멈춤 오류를 고친 뒤, 끝까지 하는 사람이 늘었어요. 그런데 첫 화면 글자 잘림 신고가 쌓였어요', choices: [
    { t: '이번엔 글자 오류를 고친다', e: { st: { detail: 2 }, perf: 2 }, msg: '이제 두 오류 모두 사라졌어요.' },
    { t: '신고해 준 사람들에게 고맙다는 편지를 보낸다', e: { st: { care: 2 }, perf: 1 }, msg: '"다음 업데이트 기다릴게요!" 답장이 왔어요.' }] },
  gd1b: { icon: '📈', title: '첫 화면이 깔끔해져 새로 시작하는 사람이 늘었어요. 그런데 "가끔 멈춰요" 신고가 왔어요', choices: [
    { t: '바로 멈춤 오류를 고친다', e: { st: { inquiry: 2 }, perf: 2 }, msg: '멈춤 오류도 잡았어요.' },
    { t: '팀원과 다음엔 무엇부터 할지 규칙을 정한다', e: { st: { lead: 2 }, perf: 2 }, msg: '"멈추는 오류가 먼저"라는 팀 규칙이 생겼어요.' }] },
  gd2a: { icon: '🎮', title: '한 달 늦게 나온 게임에 "오류가 하나도 없어요" 후기가 달렸어요. 다음 게임 일정을 정해요', choices: [
    { t: '처음 오류를 찾은 신입을 후속편 테스트 팀장으로 정한다', e: { st: { lead: 2 }, perf: 3, mentor: 1 }, msg: '신입이 "제가 해 보고 싶었어요!"라며 웃었어요.' },
    { t: '테스트 기간을 처음부터 넉넉하게 잡는다', e: { st: { detail: 2 }, perf: 2 }, msg: '다음 게임은 제날짜에 나왔어요.' }] },
  gd2b: { icon: '🎮', title: '"곧 열려요" 스테이지를 기다리던 이용자들이 응원 글을 보냈어요. 그 스테이지를 언제 열까요?', choices: [
    { t: '특별 행사와 함께 연다', e: { st: { creative: 2 }, perf: 3 }, msg: '스테이지가 열린 날 접속한 사람이 두 배가 됐어요.' },
    { t: '조용히 고쳐서 바로 연다', e: { st: { detail: 2 }, perf: 2 }, msg: '"벌써 열렸네!" 반가운 글이 올라왔어요.' }] },
  te0a: { icon: '🧒', title: '다음 시간, 손전등을 만졌던 아이가 동생 반에 가서 "가까이 대면 커져!"라고 설명하고 있어요', choices: [
    { t: '그 아이에게 실험 기록장을 선물한다', e: { st: { care: 2 }, perf: 2 }, msg: '아이가 기록장 첫 장에 그림자 그림을 그렸어요.' },
    { t: '동생 반 선생님과 짝 수업을 잡는다', e: { st: { lead: 2 }, perf: 2 }, msg: '형·누나가 가르치는 과학 시간이 생겼어요.' }] },
  te0b: { icon: '🧒', title: '예상이 틀렸던 아이가 그 그림을 들고 와서 "이게 왜 틀렸는지 이제 알아요!"라고 해요', choices: [
    { t: '틀린 그림을 "생각이 자란 벽"에 붙인다', e: { st: { creative: 2 }, perf: 2 }, msg: '틀린 그림이 교실에서 제일 인기 있는 그림이 됐어요.' },
    { t: '다음 시간 첫 발표를 맡긴다', e: { st: { care: 2 }, perf: 2 }, msg: '아이가 떨리는 목소리로, 그래도 끝까지 설명했어요.' }] },
  te1a: { icon: '🤝', title: '같이 짠 실험 수업을 옆 반도 해 봤대요. 그 반은 손전등 대신 휴대폰 불빛을 썼더니 더 잘됐대요', choices: [
    { t: '그 방법을 수업 계획에 더한다', e: { st: { inquiry: 2 }, perf: 2 }, msg: '수업 계획이 두 반의 생각으로 더 좋아졌어요.' },
    { t: '두 반 아이들이 결과를 서로 발표하게 한다', e: { st: { lead: 2 }, perf: 2 }, msg: '아이들이 다른 반 결과를 듣고 박수를 쳤어요.' }] },
  te1b: { icon: '🤝', title: '토의 수업에서 아이들이 낸 질문 하나가 너무 좋아서 다른 선생님들이 써도 되냐고 물어요', choices: [
    { t: '질문을 모아 학년 질문 카드로 만든다', e: { st: { creative: 2 }, perf: 2 }, msg: '"아이들이 만든 질문 카드"가 학년 전체에 퍼졌어요.' },
    { t: '질문을 낸 아이에게 먼저 허락을 받는다', e: { st: { care: 2 }, perf: 2 }, msg: '아이가 "제 질문이요?" 하며 뿌듯해했어요.' }] },
  te2a: { icon: '📦', title: '실험 도구 상자를 빌려 간 반이 한 달에 스무 반이 넘었어요. 그런데 부서진 도구가 생겼어요', choices: [
    { t: '학생 관리 도우미를 뽑는다', e: { st: { lead: 2 }, perf: 2 }, msg: '도우미 덕분에 상자가 늘 정리돼요.' },
    { t: '쓰는 법 그림 카드를 상자에 붙인다', e: { st: { detail: 2 }, perf: 2 }, msg: '부서지는 도구가 줄었어요.' }] },
  te2b: { icon: '📚', title: '학급 문고를 채운 뒤, 책 이야기를 하는 아이가 늘었어요. 한 반이 "작은 책 축제"를 열고 싶대요', choices: [
    { t: '학교 전체 책 축제로 키운다', e: { st: { lead: 2 }, perf: 3 }, msg: '첫 책 축제 날, 운동장에 돗자리 도서관이 생겼어요.' },
    { t: '그 반이 스스로 해 보게 돕기만 한다', e: { st: { care: 2 }, perf: 2 }, msg: '아이들이 만든 축제는 작지만 반짝였어요.' }] },
  li0a: { icon: '🦶', title: '다음 달, 발자국 그림을 그려 갔던 아이가 그림을 들고 왔어요. "발자국만 보고도 누구 건지 알아요?"', choices: [
    { t: '함께 "발자국 주인 찾기" 퀴즈를 만든다', e: { st: { creative: 2, care: 1 }, perf: 2 }, msg: '퀴즈 종이가 대출대 옆에 붙었고, 아이 이름이 "출제자"로 적혔어요.' },
    { t: '발자국 화석이 나오는 책을 한 권 더 찾아 준다', e: { st: { inquiry: 2 }, perf: 2 }, msg: '아이가 "이 책 두껍지만 읽을래요!"라고 했어요.' }] },
  li0b: { icon: '🦴', title: '다음 달, 과학 동아리가 찾아와 공룡 전시를 함께 꾸리자고 해요. 아이들이 만든 화석 모형을 어디에 둘까요?', choices: [
    { t: '도서관 입구에 둔다', e: { st: { lead: 2 }, perf: 2 }, msg: '들어오는 사람마다 "우와!" 하며 멈췄어요.' },
    { t: '공룡 책 서가 바로 옆에 둔다', e: { st: { detail: 2 }, perf: 2 }, msg: '모형을 보던 아이들이 바로 옆 책을 빌려 갔어요.' },
    { t: '대출대 앞에 두고 설명 카드를 단다', e: { st: { care: 2 }, perf: 2 }, msg: '동아리 아이들이 쉬는 시간마다 설명하러 왔어요.' }] },
  li1a: { icon: '📖', title: '소개한 책을 읽은 4학년 아이가 "비슷한 책 또 있어요?" 하고 친구 셋을 데려왔어요', choices: [
    { t: '넷이서 돌려 읽을 책 목록을 만들어 준다', e: { st: { care: 2 }, perf: 2 }, msg: '작은 독서 모임이 생겼어요.' },
    { t: '아이들이 직접 추천 카드를 쓰게 한다', e: { st: { creative: 2 }, perf: 2 }, msg: '4학년이 쓴 추천 카드가 3학년에게 인기였어요.' }] },
  li1b: { icon: '👻', title: '설문 1등 "무서운 이야기" 코너를 열었더니 4학년 대출이 세 배가 됐어요. 2등 "동물"은 어떻게 할까요?', choices: [
    { t: '다음 달 동물 코너를 이어서 연다', e: { st: { detail: 2 }, perf: 2 }, msg: '대출 기록을 보고 다음 전시를 고르는 습관이 생겼어요.' },
    { t: '무서운 동물 이야기로 두 주제를 합친다', e: { st: { creative: 2 }, perf: 2 }, msg: '"무서운 동물" 코너는 전교생이 찾아왔어요.' }] },
  li2a: { icon: '🏛️', title: '큰 전시가 끝나자 다른 학교 사서 선생님이 어떻게 했는지 배우러 오셨어요', choices: [
    { t: '전시 방법을 정리해 나눠 준다', e: { st: { detail: 2 }, perf: 2, mentor: 1 }, msg: '우리 도서관 방법이 다른 학교로 퍼졌어요.' },
    { t: '두 학교가 같이 하는 전시를 제안한다', e: { st: { lead: 2 }, perf: 3 }, msg: '두 학교 아이들이 책 편지를 주고받았어요.' }] },
  li2b: { icon: '🔍', title: '"숨은 책" 전시에서 한 아이가 오래된 책 한 권에 푹 빠졌어요. 아이가 그 책의 다음 권을 찾고 있어요', choices: [
    { t: '다른 도서관에서 빌려 온다(상호대차)', e: { st: { care: 2 }, perf: 2 }, msg: '일주일 뒤, 아이가 다음 권을 품에 안고 갔어요.' },
    { t: '희망 도서로 새로 산다', e: { st: { detail: 2 }, perf: 2 }, msg: '새 책 첫 대출자 칸에 그 아이 이름이 적혔어요.' }] },
  ai0a: { icon: '🧪', get title() { return '다음 반이 낯선 사진 다섯 장으로 시험했어요: 찌그러진 캔 ✅ 빛 반사된 캔 ✅ 납작한 캔 ✅ 은박 그릇 ❌ 페트병 뚜껑 ❌'; }, choices: [
    { t: '틀린 두 가지 사진을 더 모은다', e: { st: { inquiry: 2 }, perf: 2 }, msg: '다음 시험에서는 다섯 장 모두 맞혔어요.' },
    { t: '"잘 모르겠어요"라고 말하는 기능을 넣는다', e: { st: { care: 2 }, perf: 2 }, msg: '모를 때 솔직하게 말하니 사람들이 더 믿었어요.' }] },
  ai0b: { icon: '🧪', title: '다음 반이 낯선 사진 다섯 장으로 시험했어요: 찌그러진 캔 ✅ 은박 그릇 ✅ 페트병 뚜껑 ✅ 빛 반사된 캔 ❌ 납작한 캔 ❌', choices: [
    { t: '캔 사진을 여러 각도로 더 모은다', e: { st: { detail: 2 }, perf: 2 }, msg: '이제 캔도 그릇도 다 맞혔어요.' },
    { t: '틀린 사진을 학생들과 함께 분석한다', e: { st: { lead: 2 }, perf: 2 }, msg: '학생들이 "빛 때문이에요!"라고 먼저 찾았어요.' }] },
  ai1a: { icon: '⚡', title: '빨라진 AI를 쓰던 사람이 "빨라서 좋은데 아까 그건 틀렸어요"라고 알려 줬어요', choices: [
    { t: '이번엔 틀리는 경우를 줄인다', e: { st: { inquiry: 2 }, perf: 2 }, msg: '빠르고 정확한 AI에 한 걸음 가까워졌어요.' },
    { t: '틀렸다고 알려 주는 버튼을 만든다', e: { st: { creative: 2 }, perf: 2 }, msg: '사용자들이 고쳐야 할 곳을 함께 찾아 줬어요.' }] },
  ai1b: { icon: '🎯', title: '정확해진 AI 덕분에 한 학교에서 분리배출 1등 반이 나왔대요. 감사 편지가 왔어요', choices: [
    { t: '편지를 팀 벽에 붙인다', e: { life: { happy: 4 }, perf: 1 }, msg: '팀원들이 편지를 보며 힘을 냈어요.' },
    { t: '그 학교에 찾아가 아이들 의견을 더 듣는다', e: { st: { care: 2 }, perf: 2 }, msg: '아이들이 "음식물도 해 주세요!" 하고 다음 숙제를 줬어요.' }] },
  ai2a: { icon: '🌐', title: '모두에게 낸 지 한 달, 생각 못 한 쓰레기 사진이 쏟아져요. 팀이 바빠졌어요', choices: [
    { t: '자주 나온 사진부터 순서를 정해 고친다', e: { st: { detail: 2 }, perf: 3 }, msg: '하나씩 고치자 불편 신고가 줄었어요.' },
    { t: '팀을 둘로 나눠 고치기와 답장을 함께 한다', e: { st: { lead: 2 }, perf: 3 }, msg: '사용자들이 "답장이 빨라요!"라고 했어요.' }] },
  ai2b: { icon: '🏫', title: '한 학기 시험한 학교 학생들이 의견 쪽지 120장을 보냈어요. 그중 "음식물 쓰레기도 알려 줘요"가 제일 많아요', choices: [
    { t: '음식물 기능을 더해 모두에게 낸다', e: { st: { creative: 2 }, perf: 3 }, msg: '학생들이 만든 아이디어로 새 기능이 생겼어요.' },
    { t: '시험한 학생들 이름을 감사 화면에 넣는다', e: { st: { care: 2 }, perf: 2 }, msg: '학생들이 화면에서 자기 이름을 찾고 환호했어요.' }] },
  dr0a: { icon: '🚁', title: '조종 기록을 모으다 보니 중간 섬 충전 덕분에 더 먼 섬까지 갈 수 있다는 걸 알았어요', choices: [
    { t: '배송 가능 지도를 새로 그린다', e: { st: { detail: 2 }, perf: 2 }, msg: '배송 지도에 섬 세 개가 새로 생겼어요.' },
    { t: '배송 기획 담당과 새 섬 일정을 맞춘다', e: { st: { care: 2 }, perf: 2 }, msg: '조종과 기획이 처음으로 함께 계획을 세웠어요.' }] },
  dr0b: { icon: '📦', title: '편성표를 본 책방 주인이 "매주 화요일에 정기 배달해 줄 수 있어요?"라고 물어요', choices: [
    { t: '정기 배달을 약속한다', e: { st: { detail: 2 }, perf: 2 }, msg: '화요일마다 섬 아이들이 책방 앞에서 드론을 기다려요.' },
    { t: '조종 담당에게 날씨 나쁜 날 대책을 먼저 묻는다', e: { st: { inquiry: 2 }, perf: 2 }, msg: '"바람 센 날은 수요일로!" 약속이 더 튼튼해졌어요.' }] },
  po0a: { icon: '🗺️', title: '다음 여름, 주민 이용 지도를 보니 그늘막 아래가 늘 북적였어요. 그런데 정류장 어르신들이 서서 기다리세요', choices: [
    { t: '다음 예산으로 정류장 의자를 약속하고 지킨다', e: { st: { care: 2 }, perf: 2, promise: 1 }, msg: '이듬해 봄, 정류장에 의자가 놓였어요. 어르신이 "약속 지켰네" 하셨어요.' },
    { t: '주민 회의에서 결과를 설명하고 다시 의견을 듣는다', e: { st: { lead: 2 }, perf: 2 }, msg: '주민들이 직접 다음 순서를 정했어요.' }] },
  po0b: { icon: '🗺️', title: '다음 여름, 이용 지도를 보니 작은 그늘막은 늘 꽉 찼고 의자는 아침에만 쓰였어요', choices: [
    { t: '그늘막을 넓히는 약속을 하고 지킨다', e: { st: { detail: 2 }, perf: 2, promise: 1 }, msg: '넓어진 그늘막 아래에서 아이들이 물놀이를 했어요.' },
    { t: '주민 회의에서 결과를 설명하고 남은 약속을 다시 정한다', e: { st: { care: 2 }, perf: 2, promise: 1 }, msg: '"숫자로 보여 주니 이해가 돼요." 주민들이 고개를 끄덕였어요.' }] },
  po1a: { icon: '✅', title: '약속 지킴 달력의 마지막 칸이 채워지는 날, 주민들이 작은 잔치를 열어 주셨어요', choices: [
    { t: '다음 약속도 주민과 함께 정한다', e: { st: { care: 2 }, perf: 2, promise: 1 }, msg: '"이번엔 우리가 같이 지켜요!"' },
    { t: '도와준 공무원·주민 이름을 게시판에 적는다', e: { st: { lead: 2 }, perf: 2 }, msg: '약속은 여럿이 함께 지킨 것이었어요.' }] },
  pf0a: { icon: '🧾', title: '다른 팀의 출입 기록과 맞춰 보니 7시 전에 들어온 사람은 둘이었어요. 아직 알 수 없는 부분도 있어요', choices: [
    { t: '확실한 것과 모르는 것을 나눠 보고서에 쓴다', e: { st: { detail: 3 }, perf: 2 }, msg: '"모르는 건 모른다고 쓴 보고서"라며 칭찬받았어요.' },
    { t: '범죄분석관(프로파일러)에게 사건 흐름 분석을 부탁한다', e: { st: { inquiry: 2 }, perf: 2 }, msg: '과학수사관은 단서를, 범죄분석관은 흐름을 봐요. 함께하니 그림이 맞춰졌어요.' }] },
  pf0b: { icon: '🧾', title: '목격 기록을 다른 팀 사진과 맞춰 보니 시간이 30분으로 좁혀졌어요. 그런데 사진 한 장의 시계가 틀려 있어요', choices: [
    { t: '틀린 시계도 보고서에 적어 둔다', e: { st: { detail: 3 }, perf: 2 }, msg: '작은 차이를 놓치지 않는 게 과학수사의 시작이에요.' },
    { t: '시계가 왜 틀렸는지 현장에 다시 가 본다', e: { st: { inquiry: 2, body: 1 }, perf: 2 }, msg: '정전으로 시계가 멈췄던 거였어요! 수수께끼 하나가 풀렸어요.' }] },
};
// 경력 단계: 직급이나 경력이 쌓이면 맡는 결정이 커진다
function wsTier() { const w = S.wk, y = (w.years || {})[w.job] || 0; return w.level >= 3 || y >= 18 ? 2 : w.level >= 1 || y >= 7 ? 1 : 0; }
function wsState() { return S.wk.story || (S.wk.story = { done: [], pending: [], picks: {} }); }
function wsNow() {
  const w = S.wk; if (!w || w.paused) return null;
  const st = wsState(), due = st.pending.find(p => p.job === w.job && p.due <= w.t && !st.done.includes(p.id));
  if (due) return due.id;
  const sc = (WS[w.job] || []).find(s => s.tier <= wsTier() && !st.done.includes(s.id));
  return sc ? sc.id : null;
}
function wsDef(id) {
  const w = S.wk, sc = (WS[w.job] || []).find(s => s.id === id);
  if (sc) {
    const choices = sc.choices.filter(c => !c.hint || S.stats[c.hint] >= 60).map(c => ({ t: c.t, e: Object.assign({}, c.e), msg: c.now, next: c.next, tag: c.hint ? `✨ ${statName(c.hint)}이(가) 높아서 보이는 방법` : c.help ? '누구든 도움을 청할 수 있어요' : '' }));
    const locked = sc.choices.filter(c => c.hint && S.stats[c.hint] < 60);
    return { id: 'ws:' + id, icon: sc.icon, title: sc.title, choices, tag: '📖 이어지는 이야기', lockHint: locked.length ? `🔒 ${statName(locked[0].hint)} 60이 넘으면 방법이 하나 더 보여요` : '' };
  }
  const f = WF[id]; if (!f) return null;
  return { id: 'ws:' + id, icon: f.icon, title: f.title, choices: f.choices.map(c => Object.assign({}, c)), tag: '🔁 예전 선택이 돌아왔어요' };
}
const _wkPickEventS = wkPickEvent;
wkPickEvent = function () {
  const w = S.wk, id = w && !w.switchNow ? wsNow() : null;
  if (id && !(!w.athDone && ((w.job === 'athlete' && wkAge() >= 34) || (w.job === 'gamer' && wkAge() >= 30)))) {
    w.ev = 'ws:' + id; w.evFriend = activeFriends().length ? pick(activeFriends()) : 0; S.phase = 'wkEvent'; save(); render(); return;
  }
  return _wkPickEventS.apply(this, arguments);
};
const _wkEventDefS = wkEventDef;
wkEventDef = function () {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('ws:')) return wsDef(w.ev.slice(3)) || { icon: '📖', title: '', choices: [{ t: '계속', e: {} }] };
  return _wkEventDefS.apply(this, arguments);
};
const _wkChooseS = wkChoose;
wkChoose = function (i) {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('ws:')) {
    const id = w.ev.slice(3), def = wsDef(id), c = def && def.choices[i], st = wsState();
    if (c && !st.done.includes(id)) {
      st.done.push(id); st.picks[id] = i; st.pending = st.pending.filter(p => p.id !== id);
      if (c.next && !st.done.includes(c.next)) st.pending.push({ id: c.next, due: w.t + 1, job: w.job });
      if (c.e && c.e.promise) w.promise = (w.promise || 0) + c.e.promise;
      if (c.msg) toast(c.msg.length > 40 ? c.msg.slice(0, 40) + '…' : c.msg);
    }
  }
  return _wkChooseS.apply(this, arguments);
};
// 화면: 이야기 갈래 표시와 잠긴 방법 안내
const _wkEventPhaseS = PHASES.wkEvent;
PHASES.wkEvent = function () {
  const html = _wkEventPhaseS.apply(this, arguments), w = S.wk;
  if (!(w && typeof w.ev === 'string' && w.ev.startsWith('ws:'))) return html;
  const def = wsDef(w.ev.slice(3));
  let out = html;
  def.choices.forEach(c => { if (c.tag) out = out.replace(`${wkFill(c.t)}<small>`, `${wkFill(c.t)}<small class="ws-tag">${c.tag}</small><small>`); });
  if (def.lockHint) out = out.replace('</div></div>', `</div><p class="muted ws-lock">${def.lockHint}</p></div>`);
  return out;
};

// 정치인: 약속을 지킨 마을 일꾼 엔딩
HIDDEN_ENDINGS.unshift({ id: 'promiseKeeper', icon: '🏘️', name: '약속을 지킨 마을 일꾼', cond: () => S.wk && S.wk.jobs.includes('politician') && (S.wk.promise || 0) >= 2,
  text: '높은 자리보다 마을 사람들과 한 약속을 끝까지 지켰어요. 그늘막 아래 쉬는 이웃들이 내 인생의 상장이에요.' });

// ================= 5) 판정·문구 =================
// 심사평: 그 대회에 맞는 조언, 다음 같은 대회에서 +1
const REVIEW_TIP2 = {
  body: '바통을 넘길 때 "하나, 둘" 신호를 맞추고 숨을 고르면 더 빨라져요',
  lead: '목소리를 조금 더 크게, 끝까지 또렷하게 전해 보세요',
  creative: '나만의 색을 하나 더 넣어 보세요',
  inquiry: '왜 그런지 이유를 하나 더 찾아보세요',
  detail: '마지막에 한 번 더 확인해 보세요',
  care: '보는 사람 입장에서 한 번 더 생각해 보세요',
};
reviewLine = function (stat, win, what) {
  const v = S.stats[stat] || 0, n = Math.max(1, Math.min(5, Math.round(v / 22) + (win ? 1 : 0)));
  return `🧑‍⚖️ ${what ? what + ' ' : ''}심사평 ${'★'.repeat(n)}${'☆'.repeat(5 - n)} "${REVIEW_GOOD[stat]}. ${REVIEW_TIP2[stat] || ''}." (다음 ${statName(stat)} 대회에서 이 조언을 쓰면 +1)`;
};
const _diceBonusS = diceBonus;
diceBonus = function (d) {
  const r = _diceBonusS(d);
  if (d && d.kind === 'contest' && S.tipFor === d.stat) { r.total++; r.parts.push('지난 심사평 연습 1'); }
  return r;
};
const _diceDoneS = diceDone;
diceDone = function () {
  const d = S.cur && S.cur.dice, used = d && d.kind === 'contest' && S.tipFor === d.stat;
  const r = _diceDoneS.apply(this, arguments);
  if (d && d.kind === 'contest') S.tipFor = used ? null : d.stat;
  return r;
};
// 일 순서 체험: 순서를 바꿔도 되는 일은 둘 다 정답
const JOB_STEP_SWAP = { gamedev: [1, 2], musician: [0, 1], designer: [0, 1] };
function stepsOk(jid, seq) {
  const sw = JOB_STEP_SWAP[jid];
  return seq.filter((v, i) => v === i || (sw && sw.includes(i) && sw.includes(v))).length;
}
// 아이돌: 데뷔 날 팬들이 후렴 동작을 따라 함 / 연습생 선발과 첫 무대를 따로
const _yaRollDoneS = yaRollDone;
yaRollDone = function () {
  const y = S.ya, R = y.roll, info = R ? examInfo(R.kind) : null, debut = R && R.kind === 'exam' && R.win && info && info.jid === 'idol';
  const r = _yaRollDoneS.apply(this, arguments);
  if (debut) {
    const mv = Object.keys(IDOL_MOVE).find(k => S.flags[k]);
    const line = mv ? `🎤 첫 데뷔 무대! 후렴이 나오자 팬들이 연습생 때 내가 만든 "${IDOL_MOVE[mv]}" 동작을 따라 했다.` : '🎤 첫 데뷔 무대! 떨렸지만 끝까지 해냈다. 객석에서 내 이름을 부르는 소리가 들렸다.';
    S.rep.msgs.push(line);
    if (typeof moment === 'function') moment('🎤', '첫 데뷔 무대', mv ? `팬들이 "${IDOL_MOVE[mv]}" 동작을 따라 했어요!` : '내 이름을 부르는 소리가 들렸어요.');
  }
  return r;
};

// ================= 6) 11살의 나로 다른 꿈 도전 =================
const AGE11_KEY = 'jlg_age11';
function snap11() {
  S.snap11 = true;
  try { localStorage.setItem(AGE11_KEY, JSON.stringify({ id: S.gameId || 0, s: JSON.stringify(S) })); } catch (e) {}
}
function load11() {
  try {
    const record = JSON.parse(localStorage.getItem(AGE11_KEY));
    if (!record || !S || !S.gameId || record.id !== S.gameId) return null;
    const past = JSON.parse(record.s);
    return past && past.gameId === S.gameId && past.phase === 'dream' && ageOf(past.turn) === 11 && past.stats && Array.isArray(past.friends) ? past : null;
  } catch (e) { return null; }
}
function replayDreams(past) {
  const lived = new Set([S.dream, S.wk && S.wk.job, ...((S.wk && S.wk.jobs) || [])]);
  const pool = JOBS.filter(j => !lived.has(j.id));
  const score = j => (past.stats[j.main] || 0) + (past.stats[j.sub] || 0) * 0.6;
  pool.sort((a, b) => score(b) - score(a));
  const near = ALT_NEAR[S.dream] || ALT_NEAR[S.wk && S.wk.job] || [];
  const related = pool.find(j => near.includes(j.id)) || pool[0];
  if (!related) return [];
  const other = pool.filter(j => j.id !== related.id);
  const previous = JOBS.find(j => j.id === S.dream);
  const different = other.find(j => !near.includes(j.id) && j.main !== related.main && (!previous || j.main !== previous.main)) || other[0];
  return [related, different].filter(Boolean);
}
function retry11Btn() {
  const past = load11();
  if (!past) return '<p class="muted">이 판에는 11살 기록이 없어요. 새로 태어나 꿈 카드를 열면 다음 엔딩에서 11살로 돌아갈 수 있어요.</p>';
  const cards = replayDreams(past).map(j => `<button class="choice replay-dream" data-a="retry11" data-v="${j.id}">
    <strong>${j.icon} ${j.name}</strong><span>${esc(futureOf(j.id).sit)}</span><small>이 꿈으로 11살부터 시작 ›</small></button>`).join('');
  return `<section class="card replay-dreams"><h2>🌱 11살의 나로 다른 꿈 도전</h2>
    <p>같은 친구, 같은 어린 시절. 이번에는 어떤 일을 해 볼까요?</p>
    <div class="replay-choices">${cards}</div><button class="btn ghost" data-a="retry11">다른 직업 직접 고르기</button></section>`;
}
ACTIONS.retry11 = function (jid) {
  const past = load11();
  if (!past || S.phase !== 'end') return toast('이 판의 11살 기록을 찾을 수 없어요');
  if (jid && !replayDreams(past).some(j => j.id === jid)) return;
  const old = JOBS.find(j => j.id === S.dream);
  const tries = S.retry11 || 0;
  S = past; S.retry11 = tries + 1; S.snap11 = true; S.moments = [];
  S.phase = 'dream'; UI.dreamSel = jid || null; UI.plan = []; UI.keep = null; UI.screen = 'game';
  S.lastDreamTry = old ? old.id : null;
  S.cur = { reason: `11살의 ${esc(S.name)}(으)로 돌아왔어요. 같은 친구, 같은 경험을 가지고 이번엔 다른 꿈에 도전해 봐요!${old ? ` (지난번 꿈: ${old.name})` : ''}` };
  if (jid) return ACTIONS.dreamSet();
  save(); render();
};

// ================= 능력치 이름: 하는 행동으로 설명 =================
const JOB_STAT_DO = {
  gamedev: { body: '그림을 그리고 기기를 다루는 손재주예요', inquiry: '친구들이 어디에서 막히는지 알아채요', creative: '새로운 놀이 규칙을 떠올려요', care: '처음 하는 사람도 쉽게 하게 배려해요', lead: '팀원들과 일정을 맞춰요', detail: '작은 오류도 찾아내요' },
  ai: { body: '자료를 모으러 다니고 기기를 다루는 손재주예요', inquiry: 'AI가 왜 틀렸는지 원인을 찾아요', creative: 'AI로 할 수 있는 새 쓰임을 떠올려요', care: '쓰는 사람이 불편한 점을 살펴요', lead: '팀과 우선순위를 정해요', detail: '자료가 고르게 모였는지 확인해요' },
  teacher: { body: '하루 종일 서서 아이들과 움직여요', inquiry: '아이가 무엇을 헷갈리는지 알아내요', creative: '재미있는 수업 방법을 떠올려요', care: '말 없는 아이의 마음까지 살펴요', lead: '교실을 이끌고 동료와 수업을 짜요', detail: '수업 준비와 기록을 챙겨요' },
  librarian: { body: '책을 나르고 서가를 정리해요', inquiry: '대출 기록에서 아이들이 좋아하는 것을 찾아요', creative: '눈길 가는 전시를 꾸며요', care: '책을 싫어하는 아이에게 맞는 책을 찾아 줘요', lead: '도서부와 전시를 이끌어요', detail: '책을 제자리에 분류해요' },
};
const _hexSvgS = hexSvg;
hexSvg = function () {
  const svg = _hexSvgS.apply(this, arguments), j = typeof statJob === 'function' ? statJob() : null, D = j && JOB_STAT_DO[j];
  if (!D) return svg;
  return svg + `<details class="stat-do"><summary>능력치가 무슨 뜻일까?</summary><ul>${STATS.map(x => `<li>${x.icon}<b>${x.short}</b>: ${D[x.id]}</li>`).join('')}</ul></details>`;
};
