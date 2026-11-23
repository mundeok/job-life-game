// 손패를 다채롭게 (2026-11-23)
// 1) 학교급마다 같은 활동도 이름·이야기가 바뀐다(ACT_STAGE). 능력치 효과와 카드 성장은 그대로.
// 2) 중·고등학교에만 나오는 카드(HAND_EXTRA, ACTIVITIES에 더함).
// 3) 두 카드를 함께 내면 조합 보너스(HAND_COMBOS). 고를 때 미리 보여 준다.
// 4) 카드 순간: 학기를 시작하면 낸 카드 1장에서 짧은 선택 장면(CARD_MOMENTS).
// (game.js 다음, scenes.js 앞에 불러와요)
'use strict';

function stageOf(age) { return age <= 13 ? 'e' : age <= 16 ? 'm' : 'h'; }

// ---------- 학교급별 이름·이야기 ----------
// e: 초등, m: 중학교, h: 고등학교. 없으면 원래 이름(ACTIVITIES)을 쓴다.
const ACT_STAGE = {
  sport: { e: { name: '피구·축구 하기', story: ['점심시간에 피구를 하다 마지막까지 살아남았다.', '운동장에서 친구들과 공을 찼다.'] },
    m: { name: '방과후 축구 리그', story: ['반 대항 축구 리그에서 끝까지 뛰었다.', '방과후 축구에서 처음으로 골을 넣었다.'] },
    h: { name: '주말 풋살 모임', story: ['주말 아침 풋살장에서 땀을 쫙 뺐다.', '풋살 모임에서 다른 학교 친구도 사귀었다.'] } },
  run: { m: { name: '아침 운동장 달리기', story: ['1교시 전에 운동장 세 바퀴를 달렸다.', '체력 검사 오래달리기 기록이 늘었다.'] },
    h: { name: '저녁 동네 러닝', story: ['저녁마다 하천 길을 30분씩 달렸다.', '달리고 나니 공부할 때 머리가 맑았다.'] } },
  make: { m: { name: '메이커 교실 3D 펜', story: ['3D 펜으로 작은 열쇠고리를 만들었다.', '메이커 교실에서 나무 연필꽂이를 만들었다.'] },
    h: { name: '아두이노 만들기', story: ['센서로 불이 켜지는 무드등을 만들었다.', '선을 잘못 꽂아 몇 번이나 다시 연결했다.'] } },
  garden: { m: { name: '학교 옥상 텃밭', story: ['옥상 텃밭에서 방울토마토를 땄다.', '물 주기 당번표를 만들어 친구들과 나눠 맡았다.'] },
    h: { name: '스마트 화분 키우기', story: ['흙 습도 센서를 꽂은 화분을 길렀다.', '자라는 모습을 사진으로 매주 기록했다.'] } },
  science: { e: { name: '과학 실험', story: ['식초와 베이킹소다로 화산을 터뜨렸다.', '자석이 왜 붙는지 실험해 봤다.'] },
    m: { name: '과학실 탐구 실험', story: ['현미경으로 양파 세포를 관찰했다.', '실험 결과를 표와 그래프로 정리했다.'] },
    h: { name: '탐구 동아리 실험', story: ['직접 정한 주제로 한 달 동안 실험했다.', '실험 보고서를 써서 선생님께 칭찬을 들었다.'] } },
  read: { e: { name: '도서관 책 읽기', story: ['도서관에서 책을 세 권 빌려 다 읽었다.', '위인전을 읽고 독서 기록장을 썼다.'] },
    m: { name: '독서 토론 책 읽기', story: ['토론할 책을 읽고 내 생각을 메모했다.', '친구와 같은 책을 읽고 다른 생각을 나눴다.'] },
    h: { name: '전공 관련 책 읽기', story: ['꿈과 관련된 책을 찾아 한 권 다 읽었다.', '어려운 책이었지만 모르는 말을 찾아 가며 읽었다.'] } },
  coding: { e: { name: '블록 코딩', story: ['블록 코딩으로 미로 게임을 만들었다.', '고양이 캐릭터가 춤추게 만들었다.'] },
    m: { name: '파이썬 기초 코딩', story: ['처음으로 글자로 코드를 써서 계산기를 만들었다.', '오류 메시지를 하나씩 읽으며 고쳤다.'] },
    h: { name: '앱 만들기 코딩', story: ['우리 반 시간표 앱을 만들었다.', '친구들이 내 앱을 써 보고 의견을 줬다.'] } },
  draw: { m: { name: '웹툰 그리기', story: ['우리 반 이야기로 네 컷 웹툰을 그렸다.', '태블릿으로 그림 그리는 법을 익혔다.'] },
    h: { name: '포트폴리오 그림', story: ['포트폴리오에 넣을 그림을 한 장 완성했다.', '같은 그림을 세 번 다시 그리며 고쳤다.'] } },
  music: { m: { name: '기타 독학', story: ['영상을 보며 기타 코드 네 개를 익혔다.', '손끝이 아팠지만 한 곡을 끝까지 쳤다.'] },
    h: { name: '합창·밴드 연습', story: ['합창 대회에서 내 파트를 지켜 냈다.', '밴드 연습실에서 친구들과 박자를 맞췄다.'] } },
  cook: { m: { name: '가족 저녁 차리기', story: ['가족 저녁으로 김치볶음밥을 만들었다.', '장보기부터 설거지까지 혼자 해냈다.'] },
    h: { name: '나만의 레시피 요리', story: ['냉장고 재료로 나만의 요리를 만들었다.', '레시피를 노트에 적어 두었다.'] } },
  video: { m: { name: '브이로그 편집', story: ['학교생활 브이로그를 찍어 편집했다.', '자막과 음악을 넣으니 훨씬 재밌어졌다.'] },
    h: { name: '단편 영화 찍기', story: ['친구들과 5분짜리 단편 영화를 찍었다.', '장면 순서를 바꾸며 밤늦게 편집했다.'] } },
  volunteer: { m: { name: '복지관 봉사', story: ['복지관 어르신께 말벗이 되어 드렸다.', '어르신들과 윷놀이를 하며 웃었다.'] },
    h: { name: '교육 봉사 멘토링', story: ['동네 초등학생에게 수학을 가르쳐 줬다.', '아이가 "이제 알겠어요!" 할 때 뿌듯했다.'] } },
  help: { m: { name: '친구 공부 도와주기', story: ['수학을 어려워하는 친구에게 풀이를 알려 줬다.', '쉬는 시간에 친구 숙제를 같이 봐 줬다.'] },
    h: { name: '후배 고민 들어 주기', story: ['후배의 진로 고민을 끝까지 들어 줬다.', '내가 써 둔 공부 노트를 후배에게 물려줬다.'] } },
  speech: { m: { name: '수행평가 발표 준비', story: ['발표 자료를 만들고 거울 앞에서 연습했다.', '떨렸지만 친구들 눈을 보며 발표했다.'] },
    h: { name: '토론·면접 말하기', story: ['토론 수업에서 반대 의견에 차분히 답했다.', '1분 자기소개를 녹음해 들어 보며 고쳤다.'] } },
  council: { m: { name: '학생회 활동', story: ['학생회 회의에서 급식 의견을 전했다.', '등굣길 캠페인을 친구들과 함께 했다.'] },
    h: { name: '학생회 행사 기획', story: ['축제 일정표를 짜고 역할을 나눴다.', '행사가 끝나고 고칠 점을 정리했다.'] } },
  diary: { m: { name: '플래너 쓰기', story: ['한 주 계획을 플래너에 적고 지켰다.', '못 지킨 계획은 이유를 적어 두었다.'] },
    h: { name: '진로 일지 쓰기', story: ['오늘 배운 것과 꿈 이야기를 일지에 적었다.', '일지를 다시 읽으니 내가 많이 컸다.'] } },
  budget: { m: { name: '용돈 가계부 앱', story: ['가계부 앱에 쓴 돈을 하나하나 적었다.', '간식비가 생각보다 많아서 깜짝 놀랐다.'] },
    h: { name: '한 달 예산 세우기', story: ['한 달 예산을 먼저 나누고 그 안에서 썼다.', '남은 돈을 통장에 옮겨 두었다.'] } },
  tidy: { m: { name: '책상·사물함 정리', story: ['사물함을 정리하다 잃어버린 체육복을 찾았다.', '과목별로 파일을 나눠 꽂았다.'] },
    h: { name: '공부방 정리', story: ['책상 위를 비우고 공부에 필요한 것만 두었다.', '시험 계획표를 벽에 붙였다.'] } },
  study: { e: { name: '학습지 풀기', story: ['학습지를 밀리지 않고 다 풀었다.', '틀린 문제에 별표를 하고 다시 풀었다.'] },
    m: { name: '수행평가 준비', story: ['수행평가 주제를 정하고 자료를 모았다.', '마감 전날이 아니라 일주일 전에 끝냈다.'] },
    h: { name: '야간 자율학습', story: ['야간 자율학습 시간에 문제집 한 단원을 끝냈다.', '졸릴 때는 잠깐 걷고 와서 다시 앉았다.'] } },
  game: { m: { name: '친구들과 온라인 게임', story: ['친구들과 팀을 짜서 게임을 했다.', '게임 속 작전을 같이 짜며 웃었다.'] },
    h: { name: '주말 게임 한 판', story: ['시험이 끝나고 주말에 실컷 게임을 했다.', '오랜만에 하니 더 재밌었다.'] } },
  play: { e: { with: '놀이터에서 놀기' }, m: { with: '분식집 가기', story: ['{friend}와 떡볶이를 먹으며 수다를 떨었다.', '{friend}와 학교 끝나고 코인노래방에 갔다.'] },
    h: { with: '카페에서 수다', story: ['{friend}와 카페에서 서로 진로 고민을 나눴다.', '{friend}와 시험 끝난 날 영화를 봤다.'] } },
  rest: { m: { name: '주말 늦잠 자기', story: ['알람 없이 푹 자고 일어났다.', '주말 내내 좋아하는 음악을 들으며 쉬었다.'] },
    h: { name: '아무 계획 없는 하루', story: ['하루는 공부를 내려놓고 푹 쉬었다.', '산책하고 낮잠 자고 나니 다시 힘이 났다.'] } },
};
function stageAct(a) {
  if (!a || typeof S === 'undefined' || !S || S.turn == null || S.turn < 0) return a;
  const v = (ACT_STAGE[a.id] || {})[stageOf(ageOf(S.turn))];
  return v ? Object.assign({}, a, v) : a;
}

// ---------- 중·고등학교 전용 카드 ----------
const HAND_EXTRA = [
  { id: 'clubShow', name: '동아리 공연 연습', icon: '🎸', minAge: 14, st: { creative: 2, lead: 2 }, life: { social: 2, happy: 1 },
    story: ['동아리 공연 순서를 맞추느라 늦게까지 남았다.', '무대 동선을 친구들과 몇 번이나 맞춰 봤다.'] },
  { id: 'groupTask', name: '모둠 수행평가', icon: '👥', minAge: 14, st: { detail: 2, lead: 1, care: 1 }, life: { social: 1 },
    story: ['모둠 친구들과 역할을 나눠 보고서를 만들었다.', '자료 조사 담당을 맡아 꼼꼼히 찾았다.'] },
  { id: 'studyCafe', name: '친구와 도서관 공부', icon: '📚', minAge: 14, st: { inquiry: 2, detail: 1 }, life: { social: 1, happy: -1 },
    story: ['친구와 도서관에서 서로 모르는 문제를 물어봤다.', '같이 공부하니 덜 지루했다.'] },
  { id: 'careerFair', name: '진로 박람회 가기', icon: '🧭', minAge: 16, dream: 2, st: { inquiry: 1 }, life: { happy: 1 },
    story: ['진로 박람회에서 여러 학과 부스를 돌았다.', '박람회에서 관심 있는 직업 상담을 받았다.'] },
  { id: 'certStudy', name: '자격증 공부', icon: '📜', minAge: 17, st: { detail: 3, inquiry: 1 }, life: { happy: -2 },
    story: ['컴퓨터 자격증 문제집을 한 권 풀었다.', '기출 문제를 시간 재며 풀어 봤다.'] },
  { id: 'eduMentor', name: '진로 멘토 찾아가기', icon: '🙋', minAge: 17, dream: 2, st: { lead: 2 }, life: { social: 1 },
    story: ['꿈과 관련된 일을 하는 졸업생 선배를 만났다.', '선배에게 고등학교 때 꼭 해 볼 일을 물었다.'] },
];
HAND_EXTRA.forEach(a => { if (!ACTIVITIES.some(x => x.id === a.id)) ACTIVITIES.push(a); });

// ---------- 조합 ----------
// a, b: 카드 id. 둘 다 내면 보너스. 목록에 있는 조합은 고를 때 손패 위에 보여 준다.
const HAND_COMBOS = [
  { a: 'science', b: 'read', icon: '🧪', name: '탐구 보고서', e: { st: { inquiry: 2, detail: 1 } }, story: '실험하고 책에서 찾은 내용을 묶어 탐구 보고서를 썼다.' },
  { a: 'science', b: 'coding', icon: '📊', name: '데이터 과학자', e: { st: { inquiry: 2, detail: 1 } }, story: '실험 결과를 코딩으로 그래프로 그려 봤다.' },
  { a: 'garden', b: 'cook', icon: '🥗', name: '텃밭 밥상', e: { st: { care: 1, creative: 1 }, life: { happy: 3 } }, story: '직접 키운 채소로 샐러드를 만들어 가족과 먹었다.' },
  { a: 'draw', b: 'video', icon: '🎞️', name: '애니메이션', e: { st: { creative: 3 } }, story: '그림을 한 장씩 찍어 짧은 애니메이션을 만들었다.' },
  { a: 'music', b: 'clubShow', icon: '🎤', name: '우리 밴드 무대', e: { st: { creative: 1, lead: 1 }, life: { social: 2, happy: 2 } }, story: '연습한 곡으로 동아리 무대에 올랐다.' },
  { a: 'sport', b: 'play', icon: '🤝', name: '우리 동네 팀', e: { life: { social: 2 }, friendPlus: 3 }, story: '{friend}와 같은 팀이 되어 손발을 맞췄다.' },
  { a: 'run', b: 'rest', icon: '💪', name: '운동과 휴식', e: { life: { health: 3 } }, story: '열심히 달리고 푹 쉬니 몸이 가벼워졌다.' },
  { a: 'volunteer', b: 'help', icon: '🌈', name: '나눔 습관', e: { st: { care: 2 }, life: { social: 1 } }, story: '도우면 도울수록 할 수 있는 일이 늘었다.' },
  { a: 'speech', b: 'council', icon: '📣', name: '학급 회의 진행자', e: { st: { lead: 2 } }, story: '발표 연습 덕분에 회의를 술술 진행했다.' },
  { a: 'diary', b: 'budget', icon: '📒', name: '기록 습관', e: { st: { detail: 2 } }, story: '일기와 용돈 기록을 같이 쓰니 하루가 한눈에 보였다.' },
  { a: 'study', b: 'tidy', icon: '🗂️', name: '공부 정리법', e: { st: { detail: 1, inquiry: 1 }, life: { happy: 1 } }, story: '책상을 정리하고 나니 공부가 술술 됐다.' },
  { a: 'make', b: 'coding', icon: '🤖', name: '움직이는 발명품', e: { st: { creative: 1, inquiry: 1, body: 1 } }, story: '만든 장난감에 코드를 넣어 움직이게 했다.' },
  { a: 'studyCafe', b: 'study', icon: '🧑‍🤝‍🧑', name: '스터디 친구', e: { st: { inquiry: 1 }, life: { happy: 2 } }, story: '친구와 같이 하니 어려운 공부도 버틸 만했다.' },
  { a: 'careerFair', b: 'diary', icon: '🗺️', name: '진로 지도', e: { dream: 2 }, story: '박람회에서 들은 내용을 일지에 정리해 내 진로 지도를 그렸다.' },
  { a: 'game', b: 'coding', icon: '🕹️', name: '게임 만들기', e: { st: { creative: 2, inquiry: 1 } }, story: '하던 게임을 따라 나만의 작은 게임을 만들어 봤다.' },
];
// 카드 순간·조합의 능력치는 절반만(카드 효과에 더해지는 덤이라서)
const EXTRA_ST = 0.5;
function softEff(e) {
  const o = Object.assign({}, e);
  if (e.st) { o.st = {}; for (const k in e.st) o.st[k] = e.st[k] > 0 ? Math.max(1, Math.round(e.st[k] * EXTRA_ST)) : e.st[k]; }
  if (e.dream) o.dream = Math.max(1, Math.round(e.dream * EXTRA_ST));
  return o;
}
function comboOf(ids) { return HAND_COMBOS.filter(c => ids.includes(c.a) && ids.includes(c.b)); }
function handComboBox() {
  if (!S.hand) return '';
  const all = S.hand.map(c => c.id), sel = S.hand.filter(c => (UI.plan || []).includes(c.k)).map(c => c.id);
  const can = comboOf(all);
  if (!can.length) return '';
  const icon = id => (cardDef({ type: actOf(id) ? 'act' : 'lim', id }) || {}).icon || '';
  return `<div class="combo-box">${can.map(c => { const on = sel.includes(c.a) && sel.includes(c.b);
    return `<span class="combo ${on ? 'on' : ''}">${icon(c.a)}+${icon(c.b)} ${c.icon} ${c.name}${on ? ' ✔' : ''}</span>`; }).join('')}
    <span class="muted">두 카드를 함께 내면 보너스!</span></div>`;
}
function applyCombos(picked) {
  const ids = picked.map(c => c.id);
  for (const c of comboOf(ids)) {
    const fr = (picked.find(p => p.friend != null) || {}).friend;
    applyEff(softEff(c.e), { friend: fr });
    if (c.e.friendPlus && fr != null) addFriend(fr, c.e.friendPlus);
    S.counts['combo_' + c.name] = (S.counts['combo_' + c.name] || 0) + 1;
    S.combosDone = (S.combosDone || 0) + 1;
    S.rep.stories.push(`${c.icon} 조합 "${c.name}": ${fill(c.story, { friend: fr })}`);
  }
}

// ---------- 카드 순간 ----------
// 학기를 시작하면 낸 카드 1장에서 짧은 장면이 나와요. 고르는 데 따라 결과가 달라져요.
const MOMENT_RATE = 0.65;
const CARD_MOMENTS = {
  sport: { q: '경기 중에 같은 편 친구가 실수해서 골을 먹었어요.', a: [
    { t: '"괜찮아! 다음에 넣자!" 하고 어깨를 두드린다', e: { st: { care: 2 }, life: { social: 2 } }, msg: '그 친구가 다음 공격에서 멋진 패스를 줬다.' },
    { t: '내가 수비로 내려가 빈자리를 막는다', e: { st: { body: 2, lead: 1 } }, msg: '수비가 단단해져서 더는 골을 안 먹었다.' },
    { t: '경기 끝나고 다 같이 작전을 다시 짠다', e: { st: { lead: 2, inquiry: 1 } }, msg: '다음 경기 작전이 생겼다.' }] },
  run: { q: '달리기 기록이 몇 주째 그대로예요.', a: [
    { t: '자세를 영상으로 찍어 고쳐 본다', e: { st: { detail: 2, body: 1 } }, msg: '팔을 너무 높이 흔들고 있었다.' },
    { t: '거리를 줄이고 대신 매일 달린다', e: { st: { body: 2 }, life: { health: 1 } }, msg: '조금씩 매일 하니 기록이 1초 줄었다.' },
    { t: '기록 말고 달리는 기분을 즐기기로 한다', e: { life: { happy: 3 } }, msg: '마음이 편해지니 발도 가벼워졌다.' }] },
  make: { q: '만들던 작품이 자꾸 무너져요.', a: [
    { t: '아래를 넓게 바꿔 처음부터 다시 만든다', e: { st: { body: 2, inquiry: 1 } }, msg: '아래가 튼튼해지니 높이 쌓을 수 있었다.' },
    { t: '무너진 모양을 살려 다른 작품으로 바꾼다', e: { st: { creative: 3 } }, msg: '실수가 오히려 멋진 모양이 됐다.' },
    { t: '잘 만드는 친구에게 비결을 묻는다', e: { st: { lead: 1, inquiry: 1 }, life: { social: 2 } }, msg: '친구가 접착 순서를 알려 줬다.' }] },
  garden: { q: '며칠 비가 와서 텃밭 잎이 누렇게 변했어요.', a: [
    { t: '누런 잎을 따 주고 물 빠지는 길을 판다', e: { st: { body: 2, care: 1 } }, msg: '일주일 뒤 새 잎이 올라왔다.' },
    { t: '왜 그런지 책과 인터넷에서 찾아본다', e: { st: { inquiry: 3 } }, msg: '뿌리가 숨을 못 쉬어서 그렇다는 걸 알았다.' },
    { t: '할머니께 여쭤본다', e: { st: { care: 1 }, life: { social: 2 } }, msg: '할머니가 볏짚을 깔아 주라고 하셨다.' }] },
  science: { q: '실험이 예상과 다르게 나왔어요!', a: [
    { t: '처음부터 똑같이 한 번 더 해 본다', e: { st: { detail: 2, inquiry: 1 } }, msg: '두 번째에도 같은 결과! 진짜 결과였다.' },
    { t: '예상과 다른 이유를 가설로 세워 본다', e: { st: { inquiry: 3 } }, msg: '온도가 달랐던 게 이유 같았다.' },
    { t: '"실패도 결과다" 하고 그대로 기록한다', e: { st: { detail: 1, inquiry: 1 }, life: { happy: 1 } }, msg: '선생님이 정직한 기록이라고 칭찬하셨다.' }] },
  read: { q: '읽던 책이 중간부터 너무 어려워요.', a: [
    { t: '모르는 낱말을 찾아 가며 끝까지 읽는다', e: { st: { inquiry: 2, detail: 1 } }, msg: '마지막 장에서 모든 게 이해됐다.' },
    { t: '같은 내용의 쉬운 책부터 읽는다', e: { st: { inquiry: 1, creative: 1 }, life: { happy: 1 } }, msg: '쉬운 책을 읽고 나니 어려운 책도 읽혔다.' },
    { t: '덮고 재밌는 다른 책을 고른다', e: { st: { creative: 2 }, life: { happy: 2 } }, msg: '새 책에 푹 빠져서 하루 만에 다 읽었다.' }] },
  coding: { q: '프로그램이 실행되자마자 멈춰요.', a: [
    { t: '한 줄씩 지워 가며 문제를 찾는다', e: { st: { detail: 3 } }, msg: '쉼표 하나가 빠져 있었다.' },
    { t: '친구에게 내 코드를 설명해 본다', e: { st: { inquiry: 1, lead: 1 }, life: { social: 1 } }, msg: '설명하다가 스스로 실수를 찾았다.' },
    { t: '잠깐 쉬고 내일 다시 본다', e: { life: { health: 1, happy: 1 }, st: { inquiry: 1 } }, msg: '다음 날 보니 바로 보였다.' }] },
  draw: { q: '그림에 물감을 쏟았어요!', a: [
    { t: '번진 모양을 살려 구름으로 바꾼다', e: { st: { creative: 3 } }, msg: '쏟은 물감이 노을 진 하늘이 됐다.' },
    { t: '새 종이에 더 꼼꼼히 다시 그린다', e: { st: { detail: 2, creative: 1 } }, msg: '두 번째 그림이 더 좋았다.' },
    { t: '친구와 웃으며 같이 치운다', e: { life: { social: 2, happy: 1 } }, msg: '치우면서 오히려 더 친해졌다.' }] },
  music: { q: '연주회 전날, 한 부분이 자꾸 틀려요.', a: [
    { t: '그 부분만 천천히 열 번 연습한다', e: { st: { detail: 3 } }, msg: '손가락이 기억하기 시작했다.' },
    { t: '틀려도 멈추지 않는 연습을 한다', e: { st: { creative: 1, lead: 1 }, life: { happy: 1 } }, msg: '무대에서 한 번 틀렸지만 끝까지 쳤다.' },
    { t: '선생님께 쉬운 연주법을 여쭤본다', e: { st: { inquiry: 1, creative: 1 }, life: { social: 1 } }, msg: '손가락 순서를 바꾸니 훨씬 쉬웠다.' }] },
  cook: { q: '요리가 너무 짜게 됐어요.', a: [
    { t: '물과 채소를 더 넣어 맛을 맞춘다', e: { st: { creative: 2, inquiry: 1 } }, msg: '짠맛이 줄고 양도 늘었다.' },
    { t: '레시피를 다시 보고 실수를 적어 둔다', e: { st: { detail: 2 } }, msg: '소금을 두 번 넣었었다.' },
    { t: '가족에게 솔직히 말하고 같이 웃는다', e: { st: { care: 1 }, life: { happy: 2 } }, msg: '"다음엔 더 맛있겠다!"는 말을 들었다.' }] },
  video: { q: '영상 조회수가 생각보다 적어요.', a: [
    { t: '앞부분 5초를 더 재밌게 바꾼다', e: { st: { creative: 2, inquiry: 1 } }, msg: '고친 영상은 끝까지 보는 친구가 늘었다.' },
    { t: '조회수보다 내가 만들고 싶은 걸 만든다', e: { st: { creative: 2 }, life: { happy: 2 } }, msg: '만드는 게 다시 즐거워졌다.' },
    { t: '친구들에게 솔직한 의견을 묻는다', e: { st: { lead: 1, care: 1 }, life: { social: 1 } }, msg: '"너무 길어!"라는 의견이 제일 많았다.' }] },
  volunteer: { q: '봉사하러 갔는데 할 일이 생각과 달라요.', a: [
    { t: '맡은 일을 끝까지 성실히 한다', e: { st: { care: 2, detail: 1 } }, msg: '담당 선생님이 다음에도 와 달라고 하셨다.' },
    { t: '어떤 도움이 더 필요한지 여쭤본다', e: { st: { care: 2, lead: 1 } }, msg: '내가 잘하는 일을 맡게 됐다.' },
    { t: '같이 온 친구와 역할을 나눈다', e: { st: { lead: 1 }, life: { social: 2 } }, msg: '둘이 하니 금방 끝났다.' }] },
  help: { q: '도와주던 친구가 "그만 알려 줘도 돼." 하고 시무룩해요.', a: [
    { t: '친구가 혼자 풀 때까지 옆에서 기다린다', e: { st: { care: 3 } }, msg: '친구가 혼자 풀고 활짝 웃었다.' },
    { t: '"너도 나한테 하나 알려 줘!" 하고 바꿔 본다', e: { st: { care: 1, lead: 1 }, life: { social: 2 } }, msg: '친구가 그림 그리는 법을 알려 줬다.' },
    { t: '선생님께 친구에게 맞는 방법을 여쭤본다', e: { st: { inquiry: 1, care: 1 } }, msg: '그림으로 설명하니 친구가 더 잘 알아들었다.' }] },
  speech: { q: '발표 중간에 하려던 말이 하얗게 잊혔어요.', a: [
    { t: '심호흡하고 메모를 보며 다시 한다', e: { st: { lead: 2, detail: 1 } }, msg: '끝까지 해냈고 박수를 받았다.' },
    { t: '"잠깐 까먹었어요!" 하고 웃으며 넘어간다', e: { st: { lead: 2 }, life: { happy: 1 } }, msg: '친구들도 같이 웃어서 분위기가 풀렸다.' },
    { t: '친구들에게 질문을 던져 시간을 번다', e: { st: { lead: 1, creative: 1 }, life: { social: 1 } }, msg: '질문 덕분에 하려던 말이 다시 떠올랐다.' }] },
  council: { q: '회의에서 두 의견이 팽팽하게 맞서요.', a: [
    { t: '다수결로 정한다', e: { st: { lead: 2 } }, msg: '빨리 정해졌지만 몇 명은 아쉬워했다.' },
    { t: '두 의견을 섞은 방법을 찾는다', e: { st: { lead: 1, creative: 2 } }, msg: '모두가 고개를 끄덕였다.' },
    { t: '한 주 동안 둘 다 해 보고 정한다', e: { st: { inquiry: 1, detail: 1, lead: 1 } }, msg: '직접 해 보니 답이 보였다.' }] },
  diary: { q: '쓰다 보니 일기가 며칠 밀렸어요.', a: [
    { t: '밀린 날을 사진을 보며 떠올려 쓴다', e: { st: { detail: 2 } }, msg: '사진 속 날들이 다시 생생해졌다.' },
    { t: '오늘부터 한 줄 일기로 바꾼다', e: { st: { detail: 1 }, life: { happy: 2 } }, msg: '부담이 줄어 매일 쓰게 됐다.' },
    { t: '그림일기로 바꿔 본다', e: { st: { creative: 2 } }, msg: '그림으로 그리니 더 재밌었다.' }] },
  budget: { q: '기록해 보니 이번 달 간식비가 너무 많아요.', a: [
    { t: '다음 달 간식비 한도를 정한다', e: { st: { detail: 2 } }, msg: '한도를 정하니 고민하고 사게 됐다.' },
    { t: '간식을 집에서 챙겨 다닌다', e: { st: { detail: 1, care: 1 }, life: { money: 3 } }, msg: '한 달에 3천 원을 아꼈다.' },
    { t: '좋아서 산 거니 괜찮다고 생각한다', e: { life: { happy: 2 } }, msg: '대신 꼭 먹고 싶은 것만 사기로 했다.' }] },
  tidy: { q: '정리하다가 옛날 물건이 잔뜩 나왔어요.', a: [
    { t: '안 쓰는 건 나눔 상자에 넣는다', e: { st: { care: 2, detail: 1 } }, msg: '동생과 친구가 몇 개 가져갔다.' },
    { t: '추억 상자를 만들어 모아 둔다', e: { st: { detail: 1, creative: 1 }, life: { happy: 2 } }, msg: '어릴 적 그림을 보며 한참 웃었다.' },
    { t: '자리마다 이름표를 붙인다', e: { st: { detail: 3 } }, msg: '이제 물건이 제자리로 돌아간다.' }] },
  study: { q: '공부하다 졸음이 쏟아져요.', a: [
    { t: '10분만 자고 다시 한다', e: { life: { health: 2 }, st: { detail: 1 } }, msg: '짧게 자고 나니 머리가 맑아졌다.' },
    { t: '일어서서 소리 내어 공부한다', e: { st: { inquiry: 1, detail: 1 } }, msg: '소리 내어 읽으니 더 잘 외워졌다.' },
    { t: '오늘은 접고 일찍 잔다', e: { life: { health: 3, happy: 1 } }, msg: '다음 날 아침 두 배로 집중했다.' }] },
  game: { q: '게임 속 친구가 밤늦게 한 판만 더 하재요.', a: [
    { t: '"내일 하자!" 하고 끈다', e: { st: { detail: 1 }, life: { health: 2 } }, msg: '푹 자고 상쾌하게 일어났다.' },
    { t: '딱 한 판만 하고 끈다', e: { life: { happy: 2 } }, msg: '약속대로 한 판만 하고 껐다.' },
    { t: '게임 작전을 같이 정리하자고 한다', e: { st: { inquiry: 2 } }, msg: '작전 노트가 생겼다.' }] },
  play: { q: '{friend}와 놀다가 하고 싶은 게 달라요.', a: [
    { t: '{friend}가 하고 싶은 걸 먼저 한다', e: { st: { care: 2 }, friendPlus: 3 }, msg: '{friend}가 다음엔 내가 고르라고 했다.' },
    { t: '가위바위보로 정한다', e: { life: { happy: 2 }, friendPlus: 1 }, msg: '이긴 쪽, 진 쪽 다 즐겁게 놀았다.' },
    { t: '둘 다 할 수 있는 새 놀이를 만든다', e: { st: { creative: 2 }, friendPlus: 2 }, msg: '둘만 아는 놀이가 생겼다.' }] },
  rest: { q: '푹 쉬려는데 할 일이 자꾸 생각나요.', a: [
    { t: '할 일을 종이에 적고 마음 편히 쉰다', e: { st: { detail: 1 }, life: { happy: 2 } }, msg: '적고 나니 걱정이 사라졌다.' },
    { t: '폰을 끄고 산책을 한다', e: { life: { health: 2, happy: 1 } }, msg: '바람을 쐬니 머리가 맑아졌다.' },
    { t: '쉬는 것도 일이라고 생각하고 낮잠을 잔다', e: { life: { health: 3 } }, msg: '일어나니 개운했다.' }] },
  clubShow: { q: '공연 일주일 전, 한 친구가 연습에 자꾸 늦어요.', a: [
    { t: '따로 만나 무슨 일인지 물어본다', e: { st: { care: 2 }, life: { social: 1 } }, msg: '학원 시간이 겹쳤던 거였다. 연습 시간을 옮겼다.' },
    { t: '연습 시간표를 다시 짜서 단체방에 올린다', e: { st: { lead: 2, detail: 1 } }, msg: '다들 시간표대로 모이기 시작했다.' },
    { t: '그 친구 파트를 내가 같이 연습해 둔다', e: { st: { creative: 2 } }, msg: '공연 날 두 파트 다 자신 있었다.' }] },
  groupTask: { q: '모둠 보고서 마감이 내일인데 절반이 비어 있어요.', a: [
    { t: '오늘 밤 화상으로 모여 같이 끝낸다', e: { st: { lead: 2 }, life: { health: -1, social: 1 } }, msg: '밤 9시에 다 같이 끝냈다.' },
    { t: '빈 부분을 나눠 각자 맡는다', e: { st: { detail: 2, lead: 1 } }, msg: '나눠 하니 금방 채워졌다.' },
    { t: '선생님께 솔직히 말씀드리고 하루를 부탁드린다', e: { st: { care: 1 }, life: { happy: 1 } }, msg: '다음부터는 일정을 미리 짜기로 했다.' }] },
  studyCafe: { q: '같이 공부하던 친구가 자꾸 말을 걸어요.', a: [
    { t: '"50분 공부, 10분 수다" 규칙을 정한다', e: { st: { detail: 2 }, life: { social: 1 } }, msg: '규칙 덕분에 둘 다 집중했다.' },
    { t: '이어폰을 끼고 각자 공부한다', e: { st: { inquiry: 2 } }, msg: '오늘 목표를 다 끝냈다.' },
    { t: '오늘은 같이 놀고 내일 열심히 한다', e: { life: { happy: 3 }, st: { inquiry: -1 } }, msg: '오랜만에 실컷 웃었다.' }] },
  careerFair: { q: '박람회 부스가 너무 많아요. 어디부터 갈까요?', a: [
    { t: '내 꿈과 관련된 부스를 먼저 간다', e: { dream: 2 }, msg: '궁금했던 걸 다 물어봤다.' },
    { t: '처음 들어 보는 직업 부스에 간다', e: { st: { inquiry: 2 }, action: 'randomDiscover' }, msg: '이런 직업도 있는 줄 몰랐다.' },
    { t: '친구와 나눠 돌고 정보를 바꾼다', e: { st: { lead: 1 }, life: { social: 2 } }, msg: '두 배로 많은 부스를 알게 됐다.' }] },
  certStudy: { q: '모의 시험에서 합격 점수보다 5점 모자랐어요.', a: [
    { t: '틀린 문제 유형만 모아 다시 푼다', e: { st: { detail: 3 } }, msg: '다음 모의 시험에서 합격 점수를 넘었다.' },
    { t: '하루 공부 시간을 30분 늘린다', e: { st: { inquiry: 1, detail: 1 }, life: { health: -1 } }, msg: '조금씩 점수가 올랐다.' },
    { t: '같은 시험 보는 친구와 스터디를 만든다', e: { st: { lead: 1, detail: 1 }, life: { social: 1 } }, msg: '서로 모르는 걸 채워 줬다.' }] },
  eduMentor: { q: '멘토 선배가 "궁금한 거 하나만 물어봐."라고 해요.', a: [
    { t: '"이 일을 하면서 제일 힘든 게 뭐예요?"', e: { dream: 1, st: { inquiry: 1 } }, msg: '솔직한 대답에 마음의 준비가 됐다.' },
    { t: '"고등학생 때 뭘 했으면 좋았을까요?"', e: { dream: 2 }, msg: '선배가 꼭 해 볼 일 세 가지를 알려 줬다.' },
    { t: '"나중에 또 연락드려도 될까요?"', e: { st: { lead: 1 }, life: { social: 2 } }, msg: '선배가 흔쾌히 연락처를 줬다.' }] },
};
// 카드 순간을 고를지 정하고, 있으면 화면을 바꾼다. 없으면 false.
function startMoment(picked) {
  if (Math.random() > MOMENT_RATE) return false;
  const cands = picked.filter(c => CARD_MOMENTS[c.id] && c.id !== S.lastMoment);
  if (!cands.length) return false;
  const c = pick(cands);
  S.moment = { id: c.id, friend: c.friend != null ? c.friend : pick(activeFriends()) };
  S.lastMoment = c.id;
  S.phase = 'moment'; save(); render();
  return true;
}
function momentPick(i) {
  const m = S.moment, mo = CARD_MOMENTS[m.id], a = mo.a[+i], d = stageAct(actOf(m.id));
  const ctx = { friend: m.friend };
  applyEff(softEff(a.e), ctx);
  if (a.e.friendPlus && m.friend != null) addFriend(m.friend, a.e.friendPlus);
  if (a.e.action === 'randomDiscover') discover(pick(JOBS.filter(x => !B.jobs[x.id]).concat(JOBS)).id);
  S.rep.msgs.push(`${d.icon} ${fill(a.msg, ctx)}`);
  S.moment = null;
  pickEvent();
}
Object.assign(PHASES, {
  moment() {
    const m = S.moment, mo = CARD_MOMENTS[m.id], d = stageAct(actOf(m.id)), ctx = { friend: m.friend };
    const nm = d.friend ? `${S.friends[m.friend].name}와(과) ${d.with || '놀기'}` : d.name;
    return `${missionChip()}<div class="card event-card"><div class="back-tag">🃏 카드 순간 · ${d.icon} ${esc(nm)}</div><div class="ic">${d.icon}</div>
      <h2>${fill(mo.q, ctx)}</h2>
      <div class="answer-list">${mo.a.map((a, i) => `<button class="choice" data-a="momentPick" data-v="${i}">${fill(a.t, ctx)}${effPreview(a.e)}</button>`).join('')}</div></div>`;
  },
});
Object.assign(ACTIONS, { momentPick(v) { momentPick(v); } });
