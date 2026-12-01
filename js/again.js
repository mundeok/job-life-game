// 2026-12-01 선생님 요청
// ① 초등학교를 졸업하기 전(13살 2학기까지), 9살 무렵 숙제 장면에서 내가 한 선택이 꼭 돌아와요. 돌아온 자리에서 또 골라요.
// ② '새 학년 친구 사귀기'·'과학의 달 행사'는 다시 뽑혀도 할 일이 달라져요(버전). 두 번째부터는 카드 순간으로 직접 골라요.
// (game.js의 limOf가 limVer를 부르고, hand.js의 startMoment·momentPick을 감싸요. tutorial.js 다음에 불러와요)
'use strict';

// ---------- ① 숙제 장면 → 졸업 전에 돌아오기 ----------
const HW_PICK = { hwTeach: '"쉬는 시간에 같이 풀자."', hwCopy: '"이번만이야." 하고 내 숙제를 보여 줬다', hwAsk: '"선생님께 같이 여쭤보러 가자."' };
function hwRecall(flag) {
  const t = (S.flagAt || {})[flag];
  const grade = t == null ? '' : `${Math.floor(t / 2) + 1}학년 때 `;
  return `<br><small class="muted recall" style="font-size:17px;font-weight:500">📌 ${grade}{friend}의 숙제 앞에서 나는 ${HW_PICK[flag]}</small>`;
}
const hwBackCond = flag => s => !!s.flags[flag] && s.flagAt && s.turn - s.flagAt[flag] >= 3 && s.turn <= 11;

EVENTS.push(
  { id: 'hwSeed', icon: '📓', talk: true, must: true, once: true, w: 9,
    title: '수학 숙제를 하나도 못 했어… 곧 선생님이 걷으실 텐데 어떡하지?',
    cond: s => s.turn >= 2 && s.turn <= 5,
    choices: [
      { t: '"쉬는 시간에 같이 풀자. 내가 푼 방법 알려 줄게."', e: { flag: 'hwTeach', friend: 5, st: { care: 2, inquiry: 1 } }, msg: '{friend}가 마지막 문제를 혼자 풀고 "아, 이거구나!" 했어요.' },
      { t: '"이번만이야." 하고 내 숙제를 보여 준다', e: { flag: 'hwCopy', friend: 4 }, msg: '{friend}가 고맙다고 했지만, 공책을 돌려받는 내 마음이 조금 이상했어요.' },
      { t: '"선생님께 같이 여쭤보러 가자."', e: { flag: 'hwAsk', friend: 2, st: { detail: 1, lead: 1 } }, msg: '선생님이 "물어보러 온 게 멋지다"며 {friend}에게 하루를 더 주셨어요.' },
    ] },
  { id: 'hwBackTeach', icon: '📒', back: true, must: true, once: true, w: 9, flagFriend: 'hwTeach',
    get title() { return `단원평가 전날, {friend}가 손으로 정리한 노트를 들고 찾아왔어요. "그때 네가 알려 준 방법으로 정리해 봤어. 이번엔 내가 알려 줄게!"${hwRecall('hwTeach')}`; },
    cond: hwBackCond('hwTeach'),
    choices: [
      { t: '{friend}의 노트로 같이 공부한다', e: { friend: 6, st: { inquiry: 2 } }, msg: '{friend}가 그린 그림 설명이 선생님 설명보다 쉬웠어요. 둘 다 시험을 잘 봤어요.' },
      { t: '"이 노트, 반 친구들한테도 보여 주자!" 하고 제안한다', e: { friend: 4, st: { lead: 2, care: 1 }, life: { social: 3 } }, msg: '{friend}의 노트가 복사돼서 반 친구들 책상마다 놓였어요. {friend}의 얼굴이 빨개졌어요.' },
      { t: '"내가 문제를 낼게, 네가 설명해 봐." 하고 바꿔서 해 본다', e: { friend: 5, st: { inquiry: 1, detail: 1 }, life: { happy: 2 } }, msg: '{friend}가 설명하다 막히면 노트를 펼쳤어요. 가르치면서 둘 다 더 확실히 알게 됐어요.' },
    ] },
  { id: 'hwBackCopy', icon: '📒', back: true, must: true, once: true, w: 9, flagFriend: 'hwCopy',
    get title() { return `단원평가 전날, {friend}가 텅 빈 노트를 들고 찾아왔어요. "그때 숙제 보여 줘서 고마웠는데… 사실 그 단원을 아직도 몰라. 같이 공부해 줄 수 있어?"${hwRecall('hwCopy')}`; },
    cond: hwBackCond('hwCopy'),
    choices: [
      { t: '그때 못 한 설명을 지금 차근차근 해 준다', e: { friend: 6, st: { care: 2, inquiry: 1 } }, msg: '이번에는 {friend}가 마지막 문제를 혼자 풀었어요. "보여 준 것보다 이게 훨씬 좋다!"' },
      { t: '둘 다 헷갈리는 건 선생님께 같이 여쭤본다', e: { friend: 4, st: { inquiry: 2 }, life: { social: 1 } }, msg: '선생님이 둘을 위해 쉬운 문제를 세 개 더 내 주셨어요.' },
      { t: '"오늘은 내 공부도 바빠. 공부 모임을 같이 찾아보자."', e: { friend: 1, st: { detail: 2 } }, msg: '{friend}는 방과후 공부 모임에 들어갔어요. 다음 날 "모임 덕분에 이해했어!"라고 알려 줬어요.' },
    ] },
  { id: 'hwBackAsk', icon: '📒', back: true, must: true, once: true, w: 9, flagFriend: 'hwAsk',
    get title() { return `단원평가 전날, {friend}가 "질문 노트"를 들고 찾아왔어요. "그때부터 모르는 걸 여기 적어 뒀어. 시험 전에 선생님께 같이 물어보러 갈래?"${hwRecall('hwAsk')}`; },
    cond: hwBackCond('hwAsk'),
    choices: [
      { t: '같이 가서 {friend}의 질문부터 여쭤본다', e: { friend: 5, st: { inquiry: 2 } }, msg: '질문 노트의 물음표가 하나씩 지워졌어요. {friend}가 "이제 하나도 안 무서워." 했어요.' },
      { t: '내 질문도 노트에 적어서 보탠다', e: { friend: 4, st: { detail: 2, inquiry: 1 } }, msg: '노트 한 장이 둘의 질문으로 꽉 찼어요. 둘 다 시험에서 그 문제를 맞혔어요.' },
      { t: '"우리 반에 질문 상자를 만들자!" 하고 선생님께 말씀드린다', e: { friend: 3, st: { lead: 3 }, life: { social: 2 } }, msg: '교실 뒤에 질문 상자가 생겼어요. 첫 주에만 쪽지가 열일곱 장 모였어요.' },
    ] },
);
// 비슷한 숙제 장면(tCopy)이 겹치지 않게
{ const t = EVENTS.find(e => e.id === 'tCopy'); if (t) { const c = t.cond; t.cond = s => c(s) && !(s.seen || {}).hwSeed; } }

// ---------- ② 다시 뽑혀도 할 일이 달라지는 카드 ----------
function rocketRec() {
  if (!S.rocket) { const b = 18 + Math.floor(Math.random() * 15); S.rocket = { first: b, best: b }; }
  return S.rocket;
}
// 버전: min·max 나이, need(앞 버전 조건), name·story·q(질문)·a(선택). 순서대로 아직 안 한 것부터, 다 했으면 가장 오래전에 한 것.
const LIM_VER = {
  scienceMonth: [
    { name: '과학의 달: 물로켓 쏘기', story: () => [`과학의 달 행사에서 처음 물로켓을 쏘아 올렸다. ${rocketRec().first}m 날아갔다!`] },
    { name: '과학의 달: 물로켓 두 번째', max: 13, story: () => ['과학의 달 행사에 또 나갔다. 운동장에 페트병 로켓이 줄지어 서 있었다.'],
      q: () => `작년에 내 물로켓은 ${rocketRec().best}m 날아갔어요. 올해는 처음 물로켓을 쏘는 1학년 동생들도 함께 나왔어요.`,
      a: [
        { t: '내 기록에 재도전한다: 물 양과 날개 각도를 바꿔 본다', e: { st: { inquiry: 2, detail: 1 } }, run: r => { const o = r.best; r.best += 6 + Math.floor(Math.random() * 9); r.self = 1; return `물을 3분의 1만 넣고 날개를 곧게 폈더니 ${r.best}m! 내 기록을 ${r.best - o}m 넘었다.`; } },
        { t: '처음 쏘는 1학년 동생의 발사를 도와준다', e: { st: { care: 2, lead: 1 } }, run: r => { r.helped = 1; return '동생의 로켓이 하늘로 쑥 올라가자 동생이 펄쩍펄쩍 뛰었다. "고마워요! 내년에도 같이 해요!"'; } },
        { t: '로켓 대신 "달걀 낙하산" 대회에 나가 본다', e: { st: { creative: 2, inquiry: 1 } }, run: r => { r.egg = 1; return '비닐봉지 낙하산을 단 달걀이 3층에서 떨어졌는데… 안 깨졌다!'; } },
      ] },
    { name: '과학의 달: 우리 반 과학 부스', max: 13, need: () => S.rocket, story: () => ['과학의 달에 우리 반이 과학 부스를 맡았다.'],
      q: () => rocketRec().helped ? '작년에 발사를 도와준 동생이 "올해도 같이 해요!" 하며 로켓을 들고 왔어요. 올해는 우리 반이 과학 부스도 맡았어요.'
        : `내 최고 기록은 ${rocketRec().best}m예요. 올해는 우리 반이 과학 부스를 맡았어요.`,
      get a() {
        const r = (typeof S !== 'undefined' && S && S.rocket) || {};
        return [
          r.helped
            ? { t: '그 동생과 한 팀이 되어 둘이 만든 로켓을 쏜다', e: { st: { care: 1, inquiry: 1 }, life: { happy: 2 } }, run: r => { r.best += 3; return `둘이 만든 로켓이 ${r.best}m 날아갔다. 동생이 "우리 기록이에요!" 하고 외쳤다.`; } }
            : { t: `${r.best || 30}m를 넘으려고 2단 로켓을 만들어 본다`, e: { st: { inquiry: 2, creative: 1 } }, run: r => { if (Math.random() < 0.6) { const o = r.best; r.best += 5 + Math.floor(Math.random() * 8); return `2단 로켓 성공! ${r.best}m, 내 기록보다 ${r.best - o}m 더 날았다.`; } return '두 번째 단이 안 떨어져서 기록은 그대로였다. 대신 왜 그런지 알아냈다. 내년엔 될 것 같다!'; } },
          { t: '부스에서 동생들에게 로켓 만드는 법을 알려 준다', e: { st: { care: 2, lead: 1 } }, run: () => '"날개는 세 개, 똑같은 간격으로!" 내 말을 따라 만든 로켓이 열 개도 넘게 날았다.' },
          { t: '부스 안내판과 "역대 기록표"를 만든다', e: { st: { detail: 2, creative: 1 } }, run: r => `기록표 맨 위에 내 이름과 ${r.best}m가 적혔다. 동생들이 그 숫자를 넘겠다며 줄을 섰다.` },
        ];
      } },
    { name: '과학의 달: 물로켓 탐구 발표', min: 12, max: 15, story: () => ['과학의 달에 "물로켓은 왜 날아갈까?"를 탐구해 발표했다.'],
      q: () => `처음 쏜 물로켓은 ${rocketRec().first}m, 지금 최고 기록은 ${rocketRec().best}m예요. 이번엔 그 까닭을 탐구해 발표해요.`,
      a: [
        { t: '물 양을 바꿔 가며 다섯 번 쏘고 그래프를 그린다', e: { st: { inquiry: 3, detail: 1 } }, run: () => '물을 3분의 1 넣었을 때 가장 멀리 날았다. 그래프 한 장으로 발표가 끝났다.' },
        { t: '초등학교 후배들 앞에서 시범을 보이며 설명한다', e: { st: { lead: 2, care: 1 } }, run: () => '"우와!" 소리에 떨리던 목소리가 점점 커졌다.' },
        { t: '로켓 말고 요즘 궁금한 주제로 바꿔 발표한다', e: { st: { creative: 2 }, dream: 1 }, run: () => '내가 고른 주제라 질문이 쏟아져도 신났다.' },
      ] },
    { name: '과학의 달: 학교 신문 과학 기사', min: 14, story: () => ['과학의 달 기사를 학교 신문에 썼다.'],
      q: () => '학교 신문에 과학의 달 기사를 맡았어요. 무엇을 쓸까요?',
      a: [
        { t: '내 물로켓 기록이 자란 이야기를 그래프로 쓴다', e: { st: { detail: 2, inquiry: 1 } }, run: r => `"${r.first}m에서 ${r.best}m까지" 제목이 걸린 기사를 후배들이 오려 갔다.` },
        { t: '요즘 새로 나온 과학 기술을 조사해 쓴다', e: { st: { inquiry: 3 } }, run: () => '조사하다 보니 기사보다 궁금한 게 더 많아졌다.' },
        { t: '행사에 나온 후배들을 인터뷰해 싣는다', e: { st: { lead: 1, care: 2 } }, run: () => '"선배처럼 멀리 쏘고 싶어요." 그 한 줄이 기사 제목이 됐다.' },
      ] },
  ],
  newClass: [
    { name: '새 학년 친구 사귀기' },
    { name: '새 학년: 작년 친구와 다른 반', max: 13, story: () => ['새 반에서 아는 친구 없이 첫날을 시작했다.'],
      q: () => '새 반에 들어가 보니 {friend}는 옆 반이 됐어요. 우리 반에는 아는 친구가 한 명도 없어요.',
      a: [
        { t: '짝에게 먼저 이름을 묻고 좋아하는 걸 물어본다', e: { st: { lead: 1 }, life: { social: 3 } }, run: () => '짝이 나랑 같은 만화를 좋아했다! 첫날부터 수다가 끊이지 않았다.' },
        { t: '쉬는 시간마다 옆 반 {friend}에게 놀러 간다', e: { life: { happy: 2 }, friendPlus: 4 }, run: () => '{friend}가 "너 올 줄 알았어!" 하며 웃었다. 반은 달라도 우리는 그대로였다.' },
        { t: '반 친구들에게 같이 할 놀이를 제안한다', e: { st: { lead: 2 }, life: { social: 2 } }, run: () => '얼음땡 한 판에 반 친구 이름을 절반이나 외웠다.' },
      ] },
    { name: '새 학년: 자기소개 빙고', max: 13, story: () => ['새 학년 첫날 자기소개 빙고를 했다.'],
      q: () => '새 학년 첫날, 선생님이 "자기소개 빙고"를 하재요. 칸마다 친구의 특징을 물어서 채워야 해요.',
      a: [
        { t: '아직 말 안 해 본 친구에게 먼저 묻는다', e: { st: { lead: 1, care: 1 }, life: { social: 3 } }, run: () => '조용하던 친구가 줄넘기 2단 뛰기를 백 번 한대요. 내일 보여 주기로 했다.' },
        { t: '내 칸에 재미있는 비밀 하나를 적는다', e: { st: { creative: 2 }, life: { happy: 2 } }, run: () => '"매운 떡볶이를 열 개 먹을 수 있어요" 한 줄에 반이 웃음바다가 됐다.' },
        { t: '빙고를 먼저 끝내고 못 채운 친구를 도와준다', e: { st: { care: 2 }, life: { social: 2 } }, run: () => '마지막 칸을 채운 친구가 "고마워, 너도 내 칸에 넣을게!" 했다.' },
      ] },
    { name: '새 학년: 반 단체 대화방', min: 12, story: () => ['새 학기 반 단체 대화방에 첫 인사가 올라왔다.'],
      q: () => '새 학기, 반 단체 대화방이 생겼어요. 그런데 첫 인사가 하나도 안 올라와요.',
      a: [
        { t: '내가 먼저 인사와 자기소개를 올린다', e: { st: { lead: 2 }, life: { social: 2 } }, run: () => '내 인사 아래로 "안녕!"이 줄줄이 달렸다.' },
        { t: '조용한 친구도 답할 수 있게 "좋아하는 급식 메뉴는?" 하고 묻는다', e: { st: { care: 2, lead: 1 } }, run: () => '말 한마디 없던 친구가 "돈가스!"라고 답했다. 다음 날 급식이 돈가스였다.' },
        { t: '대화방 대신 내일 직접 얼굴 보고 인사하기로 한다', e: { life: { social: 3, happy: 1 } }, run: () => '얼굴 보고 인사하니 더 빨리 친해졌다.' },
      ] },
    { name: '새 학년: 꿈이 비슷한 친구', min: 16, story: () => ['새 반에서 꿈이 비슷한 친구를 만났다.'],
      q: () => '새 반에 나와 가고 싶은 길이 비슷한 친구가 있대요.',
      a: [
        { t: '같이 진로 동아리를 만들자고 한다', e: { st: { lead: 2 }, dream: 1 }, run: () => '동아리 이름을 정하는 데만 점심시간이 다 갔다.' },
        { t: '서로 알고 있는 정보를 나눈다', e: { st: { inquiry: 2 }, life: { social: 1 } }, run: () => '내가 몰랐던 학과를 친구가 알려 줬다.' },
        { t: '경쟁자 말고 응원하는 사이가 되자고 한다', e: { st: { care: 2 }, life: { happy: 2 } }, run: () => '시험 전날마다 "할 수 있어" 문자를 주고받기로 했다.' },
      ] },
  ],
};
function limVerIdx(id) {
  const vs = LIM_VER[id]; if (!vs || typeof S === 'undefined' || !S || S.turn == null || S.turn < 0) return -1;
  const age = ageOf(S.turn), used = (S.limUsed || {})[id] || {};
  const ok = vs.map((v, i) => i).filter(i => (i === 0 ? !Object.keys(used).length : Object.keys(used).length > 0)
    && (vs[i].min == null || age >= vs[i].min) && (vs[i].max == null || age <= vs[i].max) && (!vs[i].need || vs[i].need()));
  if (!ok.length) return -1;
  const fresh = ok.find(i => used[i] == null);
  if (fresh != null) return fresh;
  return ok.slice().sort((a, b) => used[a] - used[b])[0];
}
function limVer(d) {
  const i = limVerIdx(d.id); if (i < 0) return d;
  const v = LIM_VER[d.id][i];
  return Object.assign({}, d, { name: v.name, story: v.story ? v.story() : d.story, verIdx: i });
}

// 학기를 시작하면 버전 카드를 먼저 기록하고, 질문이 있는 버전이면 그 카드 순간을 꼭 보여 줘요.
const _startMomentV = startMoment;
startMoment = function (picked) {
  let hit = null;
  for (const c of picked) {
    if (c.type !== 'lim' || !LIM_VER[c.id]) continue;
    const i = limVerIdx(c.id); if (i < 0) continue;
    ((S.limUsed = S.limUsed || {})[c.id] = S.limUsed[c.id] || {})[i] = S.turn;
    if (LIM_VER[c.id][i].q && !hit) hit = { id: c.id, vi: i };
  }
  if (hit) {
    S.moment = { id: hit.id, vi: hit.vi, lim: true, friend: pick(activeFriends()) };
    S.lastMoment = hit.id;
    S.phase = 'moment'; save(); render();
    return true;
  }
  return _startMomentV(picked);
};
const _momentPickV = momentPick;
momentPick = function (i) {
  const m = S.moment;
  if (!m || !m.lim) return _momentPickV(i);
  const v = LIM_VER[m.id][m.vi], a = v.a[+i], ctx = { friend: m.friend }, d = limOf(m.id);
  if (!a) return;
  applyEff(softEff(a.e), ctx);
  if (a.e.friendPlus && m.friend != null) addFriend(m.friend, a.e.friendPlus);
  const msg = a.run ? a.run(rocketRec()) : '';
  if (msg) { UI.choiceReply = fill(msg, ctx); S.rep.msgs.push(`${d.icon} ${UI.choiceReply}`); }
  S.moment = null;
  pickEvent();
};
const _momentPhaseV = PHASES.moment;
PHASES.moment = function () {
  const m = S.moment;
  if (!m || !m.lim) return _momentPhaseV();
  const v = LIM_VER[m.id][m.vi], d = limOf(m.id), ctx = { friend: m.friend };
  return `${missionChip()}<div class="card event-card story-focus"><div class="back-tag">🃏 다시 돌아온 행사 · ${d.icon} ${esc(v.name)}</div><div class="ic">${d.icon}</div>
    <h2>${fill(v.q(), ctx)}</h2>
    <div class="answer-list">${v.a.map((a, i) => `<button class="choice" data-a="momentPick" data-v="${i}">${fill(a.t, ctx)}${effPreview(a.e)}</button>`).join('')}</div></div>`;
};
