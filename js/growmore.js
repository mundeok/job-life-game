// 성장기 보강 (2026-11-24 선생님 피드백)
// 1) 꿈과 이어진 선택지: 꿈이 있으면 이벤트에 그 직업다운 구체적 행동이 하나 더 나온다(🎯).
// 2) 같은 내용 반복 막기: 같은 이벤트는 8학기 안에 다시 안 나오고 한 판에 2번까지. 카드 순간도 한 판에 2번까지,
//    활동 카드 이야기는 바로 전 문장과 다른 것으로.
// (trywork.js 다음에 불러와요)
'use strict';

// ---------- 0) 조사 바로잡기: "조종사이(가)" → "조종사가", "요리사(으)로" → "요리사로" ----------
function hasBatchim(ch) { const c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c <= 11171 ? c % 28 : -1; }
function josaFix(str) {
  return String(str)
    // "운동선수(축구·야구)이(가)", 「병동 안전 개선」을(를), <b>이름</b>이(가)처럼 괄호·따옴표·태그 뒤 조사는 그 앞 글자에 맞춘다
    .replace(/([가-힣])((?:\([^()<>]{1,20}\))?(?:<\/[a-z]+>|[」』"'”’])*)(이\(가\)|\(이\)가|을\(를\)|은\(는\)|와\(과\)|\(으\)로)/g, (m, ch, par, j) => par ? ch + par + josaFix(ch + j).slice(1) : m)
    .replace(/([가-힣])\(으\)로/g, (m, ch) => { const b = hasBatchim(ch); return ch + (b > 0 && b !== 8 ? '으로' : '로'); })
    .replace(/([가-힣])이\(가\)/g, (m, ch) => ch + (hasBatchim(ch) > 0 ? '이' : '가'))
    .replace(/([가-힣])\(이\)가/g, (m, ch) => ch + (hasBatchim(ch) > 0 ? '이' : '가'))
    .replace(/([가-힣])을\(를\)/g, (m, ch) => ch + (hasBatchim(ch) > 0 ? '을' : '를'))
    .replace(/([가-힣])은\(는\)/g, (m, ch) => ch + (hasBatchim(ch) > 0 ? '은' : '는'))
    .replace(/([가-힣])와\(과\)/g, (m, ch) => ch + (hasBatchim(ch) > 0 ? '과' : '와'))
    .replace(/([가-힣])과\(와\)/g, (m, ch) => ch + (hasBatchim(ch) > 0 ? '과' : '와'))
    .replace(/([가-힣])\(이\)에요/g, (m, ch) => ch + (hasBatchim(ch) > 0 ? '이에요' : '예요'))
    .replace(/([가-힣])\(이\)(라는|라고|였다|었다|다)/g, (m, ch, t) => ch + (hasBatchim(ch) > 0 ? '이' : '') + t);
}
// {friend} 뒤 조사를 이름 받침에 맞게: {friend}가 → {friend}이(가)
const FRIEND_JOSA = { '가': '이(가)', '와': '와(과)', '는': '은(는)', '를': '을(를)' };
function friendJosa(t) { return String(t).replace(/\{friend\}(가|와|는|를)(?!\()/g, (m, j) => '{friend}' + FRIEND_JOSA[j]); }
const _fill0 = fill;
fill = function (t, ...rest) { return josaFix(_fill0.call(this, friendJosa(t), ...rest)); };
const _wkFill0 = wkFill;
wkFill = function (t, ...rest) { return josaFix(_wkFill0.call(this, friendJosa(t), ...rest)); };
const _yaFill0 = yaFill;
yaFill = function () { return josaFix(_yaFill0.apply(this, arguments)); };
// 연표·엔딩 등 fill을 거치지 않는 화면 글도 한 번에 바로잡기
(function () {
  const d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  if (!d || !d.set) return;
  Object.defineProperty(Element.prototype, 'innerHTML', { configurable: true, get: d.get,
    set(v) { d.set.call(this, typeof v === 'string' && v.indexOf('(') >= 0 ? josaFix(v) : v); } });
})();

// ---------- 1) 꿈과 이어진 선택지 ----------
// [혼자 하는 일, 친구와 함께, 알아보고 배우기]
const DREAM_ACT = {
  athlete: ['저녁마다 줄넘기와 달리기로 체력을 기른다', '친구와 패스·캐치볼 연습을 한다', '좋아하는 선수 경기 영상을 보며 움직임을 공부한다'],
  police: ['아침마다 팔굽혀펴기 20개를 한다', '친구와 등굣길 위험한 곳 지도를 만든다', '경찰관이 하는 일을 책으로 찾아본다'],
  firefighter: ['집 소화기 위치와 사용법을 확인한다', '친구와 학교 대피로를 걸어 본다', '심폐소생술 영상을 보며 순서를 익힌다'],
  smartfarm: ['베란다 화분에 상추를 심고 물 준 날을 기록한다', '친구와 학교 텃밭 물 주기 당번을 한다', '온도·습도 센서 원리를 찾아본다'],
  doctor: ['우리 몸 책을 펴고 뼈 이름을 외운다', '다친 친구에게 배운 응급 처치를 해 준다', '의사가 되는 길을 찾아 공책에 적는다'],
  biologist: ['동네 개미를 관찰하고 관찰 일지를 쓴다', '친구와 학교 화단 식물 이름 찾기를 한다', '궁금한 생물 하나를 정해 자료를 모은다'],
  ai: ['블록 코딩으로 작은 프로그램을 만든다', '친구와 퀴즈 프로그램을 함께 코딩한다', 'AI가 어떻게 배우는지 영상을 찾아본다'],
  gamer: ['게임 시간을 정해 두고 그 안에서 집중해 연습한다', '친구와 팀을 짜서 작전을 맞춰 본다', '프로 선수 경기를 보며 작전을 노트에 적는다'],
  creator: ['오늘 있었던 일을 1분 영상으로 찍어 본다', '친구와 짧은 영상을 함께 기획한다', '좋아하는 영상의 첫 10초를 분석해 본다'],
  webtoon: ['오늘 일을 네 컷 만화로 그린다', '친구를 캐릭터로 그려 선물한다', '좋아하는 웹툰 칸 나누기를 따라 그려 본다'],
  chef: ['저녁 반찬 하나를 직접 만들어 본다', '친구와 간식 레시피를 바꿔 만들어 본다', '제철 채소가 무엇인지 찾아본다'],
  teacher: ['동생에게 오늘 배운 것을 설명해 준다', '친구에게 모르는 문제를 쉽게 알려 준다', '좋은 선생님은 어떻게 가르치는지 관찰한다'],
  nurse: ['가족 약 먹는 시간표를 만들어 준다', '아픈 친구 가방을 들어 주고 보건실에 데려간다', '손 씻기 바른 방법을 찾아 연습한다'],
  socialworker: ['이웃 어르신께 먼저 인사하고 안부를 묻는다', '친구와 나눔 상자를 만든다', '우리 동네 복지관이 하는 일을 찾아본다'],
  ceo: ['아이디어 노트에 불편한 점과 해결책을 적는다', '친구와 알뜰 시장 가게를 열어 본다', '작은 가게 사장님께 장사 이야기를 여쭤본다'],
  lawyer: ['오늘 일을 두 사람 입장에서 생각해 본다', '친구 다툼을 차분히 들어 주고 중재한다', '어린이 법 이야기책을 읽는다'],
  travel: ['우리 동네 숨은 명소 지도를 그린다', '친구와 하루 여행 계획표를 짜 본다', '가 보고 싶은 나라 문화를 찾아본다'],
  politician: ['우리 반이 바뀌면 좋을 점을 적어 본다', '친구들 의견을 모아 학급 회의에 낸다', '우리 동네 의원이 하는 일을 찾아본다'],
  civil: ['이번 주 계획표를 짜서 지킨다', '친구와 반 물건 정리 당번을 한다', '주민센터에서 하는 일을 찾아본다'],
  librarian: ['읽은 책을 독서 기록장에 정리한다', '친구에게 재미있는 책을 추천한다', '도서관 책 번호가 어떻게 정해지는지 알아본다'],
  drone: ['종이비행기 날개를 바꿔 가며 날려 본다', '친구와 장난감 드론 장애물 길을 만든다', '드론 비행 규칙을 찾아본다'],
  idol: ['좋아하는 노래 안무를 거울 앞에서 연습한다', '친구와 장기 자랑 무대를 준비한다', '발성 연습 영상을 보며 호흡을 익힌다'],
  vet: ['우리 집 반려동물(또는 화분)을 돌보며 일지를 쓴다', '친구와 유기 동물 보호소 이야기를 나눈다', '동물 몸의 생김새를 책으로 찾아본다'],
  attendant: ['밝게 인사하는 연습을 한다', '친구와 영어로 길 안내 놀이를 한다', '비행기 안전 수칙을 찾아본다'],
  gamedev: ['보드게임 규칙을 내 마음대로 바꿔 만들어 본다', '친구에게 내가 만든 게임을 시켜 보고 의견을 듣는다', '게임이 어떻게 만들어지는지 영상을 찾아본다'],
  baker: ['저울로 재료를 재며 쿠키를 구워 본다', '친구와 간식을 만들어 나눠 먹는다', '빵이 왜 부푸는지 찾아본다'],
  profiler: ['숨은그림찾기와 추리 퍼즐을 푼다', '친구와 잃어버린 물건 찾기 추리를 한다', '과학수사에 쓰이는 과학 원리를 찾아본다'],
  voice: ['동화책을 인물마다 목소리를 바꿔 읽는다', '친구와 만화 장면 더빙 놀이를 한다', '내 목소리를 녹음해 들으며 발음을 고친다'],
  pettrainer: ['강아지가 꼬리로 무엇을 말하는지 관찰한다', '친구네 강아지와 "앉아" 놀이를 해 본다', '칭찬으로 가르치는 훈련법을 찾아본다'],
  makeup: ['색연필로 어울리는 색 조합표를 만든다', '친구와 연극 분장을 도와준다', '피부를 지키는 방법을 찾아본다'],
  astronaut: ['밤하늘 별자리를 찾아 그린다', '친구와 페트병 로켓을 날린다', '우주 정거장 생활을 찾아본다'],
  pilot: ['구름과 바람을 관찰해 날씨 일기를 쓴다', '친구와 종이비행기 멀리 날리기를 한다', '비행기가 뜨는 원리를 찾아본다'],
  designer: ['입고 싶은 옷을 그림으로 그린다', '친구와 헌 옷으로 새 옷 꾸미기를 한다', '옷감마다 다른 느낌을 만져 보고 적는다'],
  actor: ['거울 앞에서 여러 표정을 지어 본다', '친구와 짧은 연극을 만들어 본다', '좋아하는 배우의 연기를 따라 해 본다'],
  musician: ['좋아하는 노래 멜로디를 악기로 따라 친다', '친구와 노래 가사를 바꿔 만든다', '화음이 무엇인지 찾아본다'],
  architect: ['블록으로 우리 집 모형을 만든다', '친구와 꿈의 학교 설계도를 그린다', '멋진 건물 사진을 모아 왜 멋진지 적는다'],
  robot: ['조립 블록으로 움직이는 로봇을 만든다', '친구와 코딩 로봇 경주를 한다', '로봇 센서가 어떻게 보는지 찾아본다'],
  announcer: ['신문 기사 하나를 소리 내어 또박또박 읽는다', '친구와 학급 뉴스 진행 놀이를 한다', '바른 발음 연습 영상을 보며 따라 한다'],
  reporter: ['오늘 일을 짧은 기사로 써 본다', '친구를 인터뷰해 학급 신문에 싣는다', '가짜 뉴스 구별하는 법을 찾아본다'],
  pharmacist: ['가족 약 먹는 시간을 정리해 드린다', '친구에게 바른 손 씻기를 알려 준다', '약 봉투에 적힌 글을 읽고 뜻을 찾아본다'],
  counselor: ['오늘 기분을 감정 일기에 쓴다', '속상한 친구 이야기를 끝까지 들어 준다', '마음을 다룬 책을 찾아 읽는다'],
  zookeeper: ['동물원 동물 하나를 정해 관찰 일지를 쓴다', '친구와 동물 퀴즈 대회를 한다', '멸종 위기 동물을 찾아본다'],
  soldier: ['아침 체력 운동을 빠짐없이 한다', '친구와 학교 안전 점검을 해 본다', '재난 때 군인이 하는 일을 찾아본다'],
  hairdresser: ['인형 머리를 여러 모양으로 묶어 본다', '동생이나 친구 머리를 예쁘게 묶어 준다', '얼굴형에 어울리는 머리 모양을 찾아본다'],
  animator: ['공책 귀퉁이에 움직이는 플립북을 그린다', '친구와 점토 스톱모션을 찍는다', '만화 영화가 움직이는 원리를 찾아본다'],
  weather: ['기온을 재서 날씨 그래프를 그린다', '친구와 내일 날씨 맞히기 내기를 한다', '구름 이름과 생기는 원리를 찾아본다'],
  climate: ['우리 집 분리배출을 맡아서 한다', '친구와 교실 전기 끄기 지킴이를 한다', '우리 동네 기온이 어떻게 변했는지 찾아본다'],
  magician: ['카드 마술 하나를 백 번 연습한다', '친구들 앞에서 작은 마술 공연을 한다', '마술 속 과학 원리를 찾아본다'],
  novelist: ['오늘 일을 짧은 이야기로 바꿔 쓴다', '친구와 이어 쓰기 이야기를 만든다', '좋아하는 책의 첫 문장을 모아 공책에 적는다'],
};
// 꿈 보기는 그 장면의 물음에 꿈으로 답할 수 있는 곳에만 붙인다(2026-12-20 선생님: "학원에 다녀야 할까요?"에
// "동생에게 오늘 배운 것을 설명해 준다"가 붙어 질문과 안 맞음). 장면마다 [보기 글, 결과 글], {d} = 꿈 직업 이름.
// 전에는 아무 장면에나 60% 확률로 붙었다(DREAM_ACT의 일반 행동). 이제 아래 장면에서만, 늘 같은 글로.
const DREAM_FIT = {
  bestFriend: ['{friend}에게 내 꿈 {d} 이야기를 하고, 둘이서 {d} 놀이를 해 본다', '{friend}도 내 꿈 놀이가 재밌대요. 단짝끼리 비밀 계획이 하나 생겼어요.'],
  contest: ['내 꿈 {d}과(와) 이어진 대회를 찾아 나간다', '꿈과 이어진 대회라 준비하는 시간도 즐거웠어요.'],
  scienceFair: ['세 주제 대신 내 꿈 {d}과(와) 이어진 실험 주제를 새로 정한다', '꿈과 이어진 주제라 자료를 찾는 손이 빨라졌어요.'],
  fieldTrip: ['{d}이(가) 일하는 곳을 체험 학습 장소로 제안한다', '친구들도 "거기 재밌겠다!" 하며 손을 들어 줬어요.'],
  onlineClass: ['{d}과(와) 이어진 강의를 골라 끝까지 듣는다', '꿈과 이어진 강의라 다음 화가 기다려졌어요.'],
  aiNews: ['AI가 {d}의 일을 어떻게 바꿀지 찾아본다', 'AI가 돕는 일과 사람이 꼭 해야 하는 일이 보였어요.'],
  inventNews: ['발명품을 {d}의 일에도 쓸 수 있게 바꿔 본다', '꿈과 발명이 하나로 이어졌어요.'],
  hsSciRE: ['내 꿈 {d}과(와) 이어진 연구 주제를 정한다', '1년 동안 할 연구가 꿈 공책의 첫 장이 됐어요.'],
  mentoring: ['후배들에게 내 꿈 {d} 이야기와 준비한 것을 들려준다', '후배들이 눈을 반짝이며 질문을 쏟아냈어요.'],
};
function dreamChoiceFor(ev) {
  if (!S || !S.dream || !DREAM_ACT[S.dream] || ageOf(S.turn) < 11 || !ev || !ev.choices || ev.choices.length >= 4) return null;
  const f = DREAM_FIT[ev.id]; if (!f) return null;
  const j = job(S.dream), st = {}; st[j.main] = 2;
  const d = x => x.split('{d}').join(j.name);
  return { t: d(f[0]), e: { st, dream: 2, life: { happy: 1 } }, msg: `🎯 ${d(f[1])}`, unlock: `🎯 꿈 ${j.name}`, dreamAct: true };
}
const _curEvent = curEvent;
curEvent = function () {
  const ev = _curEvent();
  if (!ev || !S.cur || S.cur.kind !== 'event') return ev;
  const dc = dreamChoiceFor(ev);
  return dc ? Object.assign({}, ev, { choices: [...ev.choices, dc] }) : ev;
};

// ---------- 2) 같은 내용 반복 막기 ----------
// 같은 이벤트는 8학기 안에 다시 안 나오고(꼭 이어지는 화해 이야기 빼고), 한 판에 2번까지
const REPEAT_OK = ['reconcile', 'goalReached'];
EVENTS.forEach(e => { if (!e.once && !e.max && !REPEAT_OK.includes(e.id)) e.max = 2; });
const _pickEvent = pickEvent;
pickEvent = function () {
  S.seenAt = S.seenAt || {};
  const hidden = [];
  EVENTS.forEach(e => {
    const at = S.seenAt[e.id];
    if (at != null && S.turn - at < 8 && !REPEAT_OK.includes(e.id) && !e.must) { hidden.push([e, e.cond]); e.cond = () => false; }
  });
  try { _pickEvent.apply(this, arguments); }
  finally { hidden.forEach(([e, c]) => { e.cond = c; }); }
  if (S.cur && S.cur.kind === 'event') S.seenAt[S.cur.id] = S.turn;
};
// 카드 순간: 한 판에 같은 장면은 2번까지, 바로 전 학기에 본 장면은 안 나온다
const _startMoment = startMoment;
startMoment = function (picked) {
  S.momentSeen = S.momentSeen || {};
  const ok = picked.filter(c => (S.momentSeen[c.id] || 0) < 2);
  const r = _startMoment(ok);
  if (r && S.moment) S.momentSeen[S.moment.id] = (S.momentSeen[S.moment.id] || 0) + 1;
  return r;
};

// ---------- 3) 작품 평가: 결과물에 심사평과 별점 ----------
const REVIEW_GOOD = { creative: '아이디어가 새롭고 눈에 띄어요', inquiry: '조사와 근거가 탄탄해요', detail: '마무리가 꼼꼼해요', lead: '발표가 자신감 있고 또렷해요', care: '보는 사람을 배려한 마음이 느껴져요', body: '끝까지 힘이 넘쳐요' };
const REVIEW_TIP = { creative: '나만의 색을 조금 더 넣어 보세요', inquiry: '왜 그런지 이유를 하나 더 찾아보세요', detail: '작은 실수를 한 번 더 확인해 보세요', lead: '목소리를 조금 더 크게 내 보세요', care: '보는 사람 입장을 한 번 더 생각해 보세요', body: '체력을 조금 더 길러 보세요' };
function reviewLine(stat, win, what) {
  const v = S.stats[stat] || 0;
  const n = Math.max(1, Math.min(5, Math.round(v / 22) + (win ? 1 : 0)));
  const low = STATS.map(x => x.id).filter(k => k !== stat).sort((a, b) => S.stats[a] - S.stats[b])[0];
  return `🧑‍⚖️ ${what ? what + ' ' : ''}심사평 ${'★'.repeat(n)}${'☆'.repeat(5 - n)} "${REVIEW_GOOD[stat]}. ${REVIEW_TIP[low]}."`;
}
const _diceDone = diceDone;
diceDone = function () {
  const d = S.cur && S.cur.dice;
  if (d && d.kind === 'contest' && UI.roll) S.rep.msgs.push(reviewLine(d.stat, UI.roll.win, '대회'));
  return _diceDone.apply(this, arguments);
};

// ---------- 4) 덱 만들기: 새 학년마다 카드 1장 넣고 1장 빼기 ----------
const DECK_CARDS = [
  { id: 'dk_lab', name: '토요 과학 교실', icon: '🧫', st: { inquiry: 4, detail: 1 }, life: { happy: 1 }, minAge: 9, story: ['토요일 과학 교실에서 직접 실험을 설계했다.', '과학 교실 선생님께 질문을 열 개나 했다.'] },
  { id: 'dk_orch', name: '청소년 오케스트라', icon: '🎻', st: { creative: 3, lead: 1 }, life: { social: 2 }, minAge: 10, story: ['오케스트라 합주에서 내 파트를 끝까지 지켰다.', '지휘자 손끝을 보며 박자를 맞췄다.'] },
  { id: 'dk_league', name: '지역 스포츠 리그', icon: '🥅', st: { body: 4, lead: 1 }, life: { health: 2 }, rest: true, minAge: 9, story: ['동네 리그 경기에서 끝까지 뛰었다.', '리그 친구들과 작전을 짰다.'] },
  { id: 'dk_care', name: '마을 돌봄 봉사단', icon: '🫶', st: { care: 4, lead: 1 }, life: { social: 2 }, minAge: 10, story: ['봉사단과 경로당 어르신들께 말벗이 되어 드렸다.', '동생들 숙제를 봐 주는 봉사를 했다.'] },
  { id: 'dk_council', name: '학생 자치회', icon: '🗳️', st: { lead: 4, detail: 1 }, life: { social: 1 }, minAge: 11, story: ['자치회 회의에서 급식 의견을 모았다.', '학교 행사 계획을 자치회에서 짰다.'] },
  { id: 'dk_note', name: '오답 노트 습관', icon: '📒', st: { detail: 4, inquiry: 1 }, life: { happy: -1 }, minAge: 10, story: ['틀린 문제를 오답 노트에 옮겨 적었다.', '오답 노트를 다시 풀어 보니 다 맞았다.'] },
  { id: 'dk_maker', name: '메이커 스페이스', icon: '🛠️', st: { creative: 2, inquiry: 2, body: 1 }, life: { happy: 2 }, minAge: 10, story: ['메이커 스페이스에서 3D 프린터로 열쇠고리를 뽑았다.', '고장 난 장난감을 뜯어 고쳤다.'] },
  { id: 'dk_lang', name: '외국어 화상 교실', icon: '🌐', st: { lead: 2, inquiry: 2 }, life: { social: 1 }, minAge: 11, story: ['외국 친구와 화상으로 학교 이야기를 나눴다.', '영어로 자기소개를 해냈다.'] },
  { id: 'dk_camp', name: '가족 주말 캠핑', icon: '🏕️', st: { body: 2, care: 1 }, life: { happy: 4, health: 2 }, rest: true, minAge: 9, story: ['캠핑장에서 별을 보며 가족과 이야기했다.', '텐트를 내 손으로 쳤다.'] },
  { id: 'dk_book', name: '작은 도서관 독서회', icon: '📚', st: { inquiry: 2, care: 2 }, life: { happy: 2 }, rest: true, minAge: 9, story: ['독서회에서 책 속 인물 이야기를 나눴다.', '어른들과 같은 책을 읽고 생각을 말했다.'] },
  { id: 'dk_art', name: '미술관 스케치 교실', icon: '🖼️', st: { creative: 4 }, life: { happy: 2 }, rest: true, minAge: 9, story: ['미술관 그림을 보며 스케치북을 채웠다.', '화가처럼 빛과 그림자를 그려 봤다.'] },
  { id: 'dk_code', name: '코딩 동아리', icon: '👾', st: { inquiry: 3, detail: 1, creative: 1 }, life: { happy: 1 }, minAge: 10, story: ['동아리에서 우리 학교 퀴즈 앱을 만들었다.', '오류를 찾아 친구와 함께 고쳤다.'] },
  { id: 'dk_drama', name: '어린이 연극 교실', icon: '🎭', st: { creative: 2, lead: 2 }, life: { social: 2 }, minAge: 9, story: ['연극 교실에서 주인공 친구 역할을 맡았다.', '무대 위에서 대사를 크게 외쳤다.'] },
  { id: 'dk_farm', name: '마을 공동 텃밭', icon: '🥬', st: { body: 2, care: 2, inquiry: 1 }, life: { health: 2 }, rest: true, minAge: 9, story: ['이웃들과 공동 텃밭에서 감자를 캤다.', '텃밭 일지를 쓰며 싹이 트는 날을 기록했다.'] },
  { id: 'dk_debate', name: '토론 교실', icon: '🎙️', st: { lead: 3, inquiry: 2 }, life: { social: 1 }, minAge: 12, story: ['찬반 토론에서 근거 세 개를 들었다.', '상대 의견을 듣고 내 생각을 고쳤다.'] },
];
DECK_CARDS.forEach(c => { c.deck = true; if (!ACTIVITIES.some(a => a.id === c.id)) ACTIVITIES.push(c); });
// 2026-11-25 선생님: 학년마다 하면 많아서 초(8살)·중(14살)·고(17살) 입학 때 3번만(8살엔 9살 카드부터 미리)
const DECK_AGES = [8, 14, 17];
const _startTurn = startTurn;
startTurn = function () {
  _startTurn.apply(this, arguments);
  const age = ageOf(S.turn), sem = semOf(S.turn);
  S.deckDone = S.deckDone || {};
  if (sem === 1 && DECK_AGES.includes(age) && !S.deckDone[age] && S.phase === 'plan') {
    S.deckDone[age] = true;
    const have = S.deckIn || [];
    const offer = shuffle(DECK_CARDS.filter(c => !have.includes(c.id) && Math.max(age, 9) >= (c.minAge || 0))).slice(0, 3).map(c => c.id);
    if (offer.length) { UI.deck = { offer, add: null, out: null }; S.deckOffer = offer; S.phase = 'deck'; save(); render(); }
  }
};
function deckRemovable() {
  const age = ageOf(S.turn), out = S.deckOut || [];
  const list = ACTIVITIES.filter(a => !a.deck && !out.includes(a.id) && (!a.minAge || age >= a.minAge) && !a.needPet && !a.friend);
  return list.length > 10 ? list : [];
}
function deckGo() {
  const D = UI.deck || {};
  if (D.add) { (S.deckIn = S.deckIn || []).push(D.add); const c = actOf(D.add); note(`🃏 새 카드 「${c.name}」을(를) 내 카드 묶음에 넣었어요!`); }
  if (D.out) { (S.deckOut = S.deckOut || []).push(D.out); const c = actOf(D.out); note(`🗂️ 「${c.name}」 카드는 이제 안 나와요.`); }
  UI.deck = null; S.deckOffer = null;
  S.hand = deal(); S.phase = 'plan'; save(); render();
}
Object.assign(PHASES, {
  deck() {
    const D = UI.deck || (UI.deck = { offer: S.deckOffer || [], add: null, out: null });
    const card = id => { const c = actOf(id); return `${c.icon} ${c.name}<small>${Object.keys(c.st || {}).map(k => `${statIcon(k)}${c.st[k] > 0 ? '+' : ''}${c.st[k]}`).join(' ')}</small>`; };
    const rem = deckRemovable();
    return `<div class="card"><h2>🃏 새 학교 카드 묶음 정리</h2><p class="muted">새 학교에 들어갔어요! 새 카드 1장을 넣고, 이제 그만할 카드 1장을 뺄 수 있어요. 넣은 카드는 앞으로 손패에 자주 나와요.</p>
      <h3>① 넣을 카드 고르기</h3><div class="choice-grid">${D.offer.map(id => `<button class="choice ${D.add === id ? 'on' : ''}" data-a="deckAdd" data-v="${id}">${card(id)}</button>`).join('')}</div>
      <h3 style="margin-top:12px">② 뺄 카드 고르기 (안 빼도 돼요)</h3><div class="choice-grid small">${rem.map(a => `<button class="choice ${D.out === a.id ? 'on' : ''}" data-a="deckOut" data-v="${a.id}">${a.icon} ${stageAct(a).name}</button>`).join('')}</div>
      <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-a="deckSkip">이번엔 그대로</button><button class="btn orange" data-a="deckGo" ${D.add ? '' : 'disabled'}>정리 끝 ▶</button></div></div>`;
  },
});
Object.assign(ACTIONS, {
  deckAdd(v) { UI.deck.add = UI.deck.add === v ? null : v; refreshPlay(); },
  deckOut(v) { UI.deck.out = UI.deck.out === v ? null : v; refreshPlay(); },
  deckGo() { deckGo(); },
  deckSkip() { UI.deck = { add: null, out: null }; deckGo(); },
  deckAuto() { UI.deck = UI.deck || { offer: S.deckOffer || [] }; UI.deck.add = pick(UI.deck.offer); UI.deck.out = Math.random() < 0.5 ? pick(deckRemovable()).id : null; deckGo(); },
});
