// 이번 학기 기회 카드 (2026-11-23)
// 실제 학교 달력·방학·지역·가족에 맞춘 구체적인 카드. 한 판에 한 번만 쓸 수 있고(⏳), 안 쓰면 그 학기가 지나면 사라진다.
// 돈이 드는 카드(cost)는 현금으로 내고, 모자라면 통장에서 꺼내 낸다(canPay·payFrom). 합쳐도 모자라면 낼 수 없다.
// a: [최소 나이, 최대 나이], m: 1·2학기(0이면 아무 때나), tag: 카드 위 표시, region·family: 그 지역·가족일 때만
// (hand.js 다음에 불러와요)
'use strict';

const OPP_PER_TURN = 2;
const OPP = [
  // ---- 초등 저학년(8~10살) ----
  { id: 'o_dict', name: '받아쓰기 급수 시험 준비', icon: '✍️', a: [8, 9], m: 1, tag: '3월', st: { detail: 3 }, story: '받아쓰기 급수표를 붙여 두고 매일 한 줄씩 연습했다.' },
  { id: 'o_swim', name: '생존 수영 수업', icon: '🏊', a: [8, 10], m: 1, tag: '6월', st: { body: 3 }, life: { health: 2 }, story: '생존 수영 시간에 물에 누워 뜨는 법을 배웠다.' },
  { id: 'o_safe', name: '안전 체험관 가기', icon: '🚒', a: [8, 10], m: 0, tag: '체험', st: { detail: 2, care: 1 }, story: '안전 체험관에서 소화기 쓰는 법을 배웠다.' },
  { id: 'o_bookfair', name: '학교 도서관 책 축제', icon: '📚', a: [8, 11], m: 2, tag: '10월', st: { inquiry: 2, creative: 2 }, story: '도서관 책 축제에서 책갈피 만들기와 퀴즈를 했다.' },
  { id: 'o_multiTable', name: '구구단 외우기 도전', icon: '✖️', a: [8, 9], m: 2, tag: '2학년 2학기', st: { inquiry: 2, detail: 2 }, story: '구구단 9단까지 거꾸로도 외웠다.' },
  { id: 'o_bike', name: '두발자전거 배우기', icon: '🚲', a: [8, 10], m: 1, tag: '봄', st: { body: 3 }, life: { happy: 2 }, story: '몇 번 넘어졌지만 두발자전거로 골목 끝까지 갔다.' },
  { id: 'o_snow', name: '눈사람 만들기 대회', icon: '⛄', a: [8, 12], m: 2, tag: '겨울방학', st: { creative: 2, body: 1 }, life: { happy: 3 }, rest: true, story: '동네 친구들과 내 키만 한 눈사람을 만들었다.' },

  // ---- 초등 고학년(11~13살) ----
  { id: 'o_scout', name: '학교 스카우트 야영', icon: '⛺', a: [10, 13], m: 1, tag: '여름방학', cost: 30000, st: { body: 2, lead: 2, care: 1 }, life: { social: 2 }, story: '야영장에서 텐트를 치고 별을 보며 잤다.' },
  { id: 'o_robotCamp', name: '방학 로봇 교실', icon: '🤖', a: [10, 15], m: 1, tag: '여름방학', cost: 50000, st: { inquiry: 3, creative: 2 }, story: '방학 로봇 교실에서 장애물을 피하는 로봇을 만들었다.' },
  { id: 'o_freeLib', name: '도서관 무료 독서 교실', icon: '📖', a: [9, 14], m: 1, tag: '여름방학', st: { inquiry: 2, creative: 1 }, story: '구립 도서관 독서 교실에서 매일 책 한 권을 읽고 이야기했다.' },
  { id: 'o_gradPhoto', name: '졸업 앨범 사진 찍기', icon: '📸', a: [13, 13], m: 1, tag: '6학년', st: { creative: 1 }, life: { social: 3, happy: 2 }, rest: true, story: '졸업 앨범 사진을 찍으며 친구들과 단체 포즈를 맞췄다.' },
  { id: 'o_shareMarket', name: '아나바다 장터 판매', icon: '🧺', a: [10, 13], m: 2, tag: '11월', st: { lead: 2, detail: 1 }, life: { money: 3 }, story: '안 쓰는 장난감을 장터에서 팔고 값을 흥정해 봤다.' },
  { id: 'o_safetyPatrol', name: '등굣길 교통 봉사', icon: '🦺', a: [11, 13], m: 0, tag: '아침', st: { care: 2, lead: 1, detail: 1 }, story: '아침마다 노란 깃발을 들고 동생들 등굣길을 지켰다.' },
  { id: 'o_middleVisit', name: '중학교 미리 가 보기', icon: '🏫', a: [13, 13], m: 2, tag: '6학년 2학기', st: { inquiry: 1, lead: 1 }, life: { happy: 1 }, story: '가게 될 중학교에 가서 교복 입은 선배들을 봤다.' },
  { id: 'o_eduBroad', name: '방과후 컴퓨터 자격증반', icon: '🖱️', a: [10, 13], m: 0, tag: '방과후', cost: 20000, st: { detail: 2, inquiry: 2 }, story: '방과후 컴퓨터반에서 타자 연습과 문서 만들기를 했다.' },

  // ---- 중학교(14~16살) ----
  { id: 'o_firstExam', name: '중학교 첫 지필 고사 준비', icon: '📝', a: [15, 15], m: 1, tag: '시험 기간', st: { detail: 3, inquiry: 2 }, life: { happy: -2 }, story: '처음 보는 지필 고사라 과목별로 시험 범위표를 만들었다.' },
  { id: 'o_examWeek', name: '시험 2주 전 계획표', icon: '🗓️', a: [15, 19], m: 0, tag: '시험 기간', st: { detail: 3, inquiry: 1 }, life: { happy: -1 }, story: '시험 2주 전부터 하루 계획표를 짜서 지켰다.' },
  { id: 'o_perfEval', name: '음악 실기 평가 연습', icon: '🎶', a: [14, 17], m: 0, tag: '수행평가', st: { creative: 2, detail: 2 }, story: '리코더 실기 평가 곡을 틀리지 않을 때까지 연습했다.' },
  { id: 'o_peEval', name: '체육 수행평가 줄넘기', icon: '🪢', a: [14, 17], m: 0, tag: '수행평가', st: { body: 3, detail: 1 }, story: '체육 수행평가 줄넘기 100개를 넘기려고 매일 연습했다.' },
  { id: 'o_freeJob', name: '자유학기 진로 탐색 수업', icon: '🔎', a: [14, 14], m: 0, tag: '자유학기제', dream: 2, st: { inquiry: 1 }, story: '자유학기 수업에서 관심 직업을 조사해 발표했다.' },
  { id: 'o_campusTour', name: '고등학교 입학 설명회', icon: '🏛️', a: [16, 16], m: 1, tag: '중3', st: { inquiry: 2, detail: 1 }, story: '여러 고등학교 입학 설명회를 듣고 비교표를 만들었다.' },
  { id: 'o_youthCenter', name: '청소년 수련관 동아리', icon: '🏢', a: [13, 18], m: 0, tag: '주말', cost: 10000, st: { creative: 2, lead: 1 }, life: { social: 2 }, story: '청소년 수련관에서 다른 학교 친구들과 댄스 동아리를 했다.' },
  { id: 'o_hanok', name: '한옥 마을 역사 탐방', icon: '🏯', a: [12, 16], m: 2, tag: '체험 학습', st: { inquiry: 2, care: 1 }, life: { happy: 2 }, story: '한옥 마을에서 옛날 집의 구조와 온돌을 살펴봤다.' },
  { id: 'o_school119', name: '심폐소생술 교육', icon: '🫀', a: [13, 19], m: 0, tag: '안전 교육', st: { care: 2, detail: 2 }, story: '심폐소생술 교육에서 마네킹으로 가슴 압박을 연습했다.' },
  { id: 'o_lang', name: '영어 말하기 대회 준비', icon: '🗣️', a: [12, 17], m: 1, tag: '5월', st: { lead: 3, detail: 1 }, life: { happy: -1 }, story: '영어 말하기 원고를 외우고 거울 앞에서 연습했다.' },
  { id: 'o_sciShow', name: '과학 탐구 발표회 준비', icon: '🧫', a: [11, 17], m: 2, tag: '10월', st: { inquiry: 3, detail: 1 }, life: { happy: -1 }, story: '탐구 발표회에 낼 포스터를 밤까지 다듬었다.' },
  { id: 'o_winterBook', name: '겨울방학 독서 기록장', icon: '📔', a: [10, 16], m: 2, tag: '겨울방학', st: { inquiry: 1, creative: 1, detail: 1 }, story: '겨울방학 동안 읽은 책 10권을 기록장에 정리했다.' },

  // ---- 고등학교(17~19살) ----
  { id: 'o_nightStudy', name: '야자 대신 동아리 발표 준비', icon: '🌙', a: [17, 19], m: 0, tag: '동아리', st: { lead: 2, inquiry: 2 }, life: { health: -1 }, story: '야간 자율학습 시간을 빌려 동아리 발표 자료를 만들었다.' },
  { id: 'o_mockTest', name: '전국 모의고사 보기', icon: '📄', a: [17, 19], m: 0, tag: '3·6·9월', st: { inquiry: 2, detail: 2 }, life: { happy: -1 }, story: '모의고사를 보고 틀린 문제를 과목별로 나눠 정리했다.' },
  { id: 'o_univFair', name: '대학 전공 박람회', icon: '🎓', a: [17, 19], m: 1, tag: '7월', dream: 2, st: { inquiry: 1 }, story: '대학 전공 박람회에서 학과 선배에게 수업 이야기를 들었다.' },
  { id: 'o_portfolio', name: '활동 기록 정리하기', icon: '🗂️', a: [17, 19], m: 2, tag: '학년말', st: { detail: 3, lead: 1 }, story: '1년 동안 한 활동을 날짜별로 정리해 두었다.' },
  { id: 'o_license', name: '한국사 능력 시험 공부', icon: '📜', a: [16, 19], m: 0, tag: '자격 시험', cost: 20000, st: { inquiry: 2, detail: 2 }, life: { happy: -1 }, story: '한국사 능력 시험에 신청하고 기출 문제를 풀었다.' },
  { id: 'o_teamProj', name: '공동 교육과정 수업 듣기', icon: '🏫', a: [17, 19], m: 0, tag: '고교학점제', dream: 2, st: { lead: 1 }, story: '다른 학교에서 여는 공동 교육과정 수업을 들으러 다녔다.' },
  { id: 'o_hsVolunteer', name: '지역아동센터 학습 봉사', icon: '🧒', a: [16, 19], m: 0, tag: '봉사', st: { care: 3, lead: 1 }, story: '지역아동센터 동생들에게 숙제를 봐 주었다.' },
  { id: 'o_capstone', name: '졸업 작품 만들기', icon: '🏗️', a: [19, 19], m: 1, tag: '고3', st: { creative: 2, body: 1, detail: 1 }, life: { happy: 1 }, story: '친구들과 졸업 작품을 만들며 역할을 나눴다.' },
  { id: 'o_suneungDay', name: '수능 날 후배 응원하기', icon: '📣', a: [17, 18], m: 2, tag: '11월', st: { care: 2 }, life: { social: 2, happy: 1 }, rest: true, story: '수능 날 아침 시험장 앞에서 선배들을 응원했다.' },
  { id: 'o_partTimeCafe', name: '방학 단기 아르바이트', icon: '☕', a: [17, 19], m: 0, tag: '방학', st: { detail: 2, care: 1 }, life: { money: 15, health: -1 }, story: '방학 동안 부모님 허락을 받고 카페 아르바이트를 했다. 첫 월급을 받았다.' },

  // ---- 계절·명절(아무 학년) ----
  { id: 'o_chuseok', name: '추석에 송편 빚기', icon: '🌕', a: [8, 19], m: 2, tag: '추석', st: { creative: 1, care: 1 }, life: { happy: 2, social: 1 }, rest: true, story: '추석에 가족과 둘러앉아 송편을 빚었다.' },
  { id: 'o_kimjang', name: '김장 돕기', icon: '🥬', a: [9, 19], m: 2, tag: '11월', st: { body: 2, care: 2 }, story: '할머니 댁 김장 날에 배추를 나르고 속을 넣었다.' },
  { id: 'o_parentsDay', name: '어버이날 깜짝 선물', icon: '💐', a: [8, 19], m: 1, tag: '5월', st: { creative: 2, care: 2 }, life: { happy: 1 }, story: '어버이날에 손편지와 카네이션을 만들어 드렸다.' },
  { id: 'o_valley', name: '여름 계곡 물놀이', icon: '🏞️', a: [8, 19], m: 1, tag: '여름방학', life: { happy: 4, health: 2 }, st: { body: 1 }, rest: true, cost: 10000, story: '가족과 계곡에 가서 발을 담그고 수박을 먹었다.' },
  { id: 'o_sunrise', name: '새해 해돋이 보기', icon: '🌅', a: [10, 19], m: 2, tag: '1월 1일', st: { lead: 1 }, life: { happy: 3 }, rest: true, story: '새해 첫 해를 보며 올해 목표 세 가지를 정했다.' },
  { id: 'o_cherry', name: '벚꽃길 산책', icon: '🌸', a: [8, 19], m: 1, tag: '4월', life: { happy: 3, health: 1 }, rest: true, story: '벚꽃이 흩날리는 길을 걸으며 사진을 찍었다.' },
  { id: 'o_rainyHouse', name: '장마철 집콕 놀이', icon: '☔', a: [8, 14], m: 1, tag: '장마', st: { creative: 2 }, life: { happy: 2 }, rest: true, story: '장마 동안 집에서 종이 상자로 성을 만들었다.' },

  // ---- 지역 ----
  { id: 'o_cityMetro', name: '혼자 지하철 타고 박물관 가기', icon: '🚇', a: [12, 19], m: 0, tag: '도시', region: 'city', st: { detail: 2, inquiry: 2 }, story: '노선도를 보고 환승해서 혼자 박물관에 다녀왔다.' },
  { id: 'o_cityLib', name: '시립 도서관 진로 특강', icon: '🏙️', a: [12, 19], m: 0, tag: '도시', region: 'city', dream: 2, story: '시립 도서관 특강에서 직업인의 이야기를 들었다.' },
  { id: 'o_farmHarvest', name: '가을 추수 돕기', icon: '🌾', a: [9, 19], m: 2, tag: '농촌', region: 'farm', st: { body: 3, care: 1 }, story: '콤바인이 지나간 논에서 이삭을 주웠다.' },
  { id: 'o_farmDrone', name: '드론 방제 구경하기', icon: '🚁', a: [10, 19], m: 1, tag: '농촌', region: 'farm', st: { inquiry: 3 }, story: '드론이 논 위를 날며 약을 뿌리는 모습을 봤다.' },
  { id: 'o_seaFestival', name: '바다 축제 일손 돕기', icon: '🦑', a: [10, 19], m: 1, tag: '어촌', region: 'sea', st: { care: 2, body: 1 }, life: { social: 2 }, story: '오징어 축제 부스에서 손님 안내를 도왔다.' },
  { id: 'o_seaBoat', name: '항구에서 배 구경', icon: '⛴️', a: [8, 15], m: 0, tag: '어촌', region: 'sea', st: { inquiry: 2 }, life: { happy: 2 }, story: '선장님께 배의 키와 그물에 대해 들었다.' },
  { id: 'o_mtStar', name: '산골 별 보기 캠프', icon: '🔭', a: [9, 19], m: 1, tag: '산골', region: 'mountain', st: { inquiry: 3 }, life: { happy: 1 }, story: '마을 천문대에서 토성의 고리를 봤다.' },
  { id: 'o_mtSchool', name: '작은 학교 전교생 운동회', icon: '🏃‍♀️', a: [8, 13], m: 2, tag: '산골', region: 'mountain', st: { body: 2, lead: 1 }, life: { social: 3 }, story: '전교생이 스무 명이라 모두가 모든 경기에 나갔다.' },

  // ---- 가족 ----
  { id: 'o_multiCamp', name: '이중 언어 말하기 캠프', icon: '🌏', a: [9, 19], m: 0, tag: '다문화 가족', family: 'multi', st: { lead: 2, inquiry: 1 }, life: { social: 2 }, story: '두 나라 말로 내 꿈을 발표했다.' },
  { id: 'o_grandMarket', name: '할머니와 전통 시장 가기', icon: '🛒', a: [8, 15], m: 0, tag: '조부모님', family: 'grand', st: { detail: 1, care: 2 }, life: { happy: 2 }, story: '할머니와 시장에서 값을 물어보며 장을 봤다.' },
  { id: 'o_grandStory', name: '할아버지 어린 시절 인터뷰', icon: '🎙️', a: [10, 19], m: 0, tag: '조부모님', family: 'grand', st: { inquiry: 2, care: 1 }, story: '할아버지가 어릴 적 하셨던 일 이야기를 녹음했다.' },
  { id: 'o_famMarathon', name: '가족 마라톤 5km', icon: '🏅', a: [9, 19], m: 0, tag: '운동 가족', family: 'sport', st: { body: 3 }, life: { health: 2 }, story: '가족이 함께 5km를 끝까지 달렸다.' },
  { id: 'o_famConcert', name: '가족 음악회 가기', icon: '🎻', a: [8, 19], m: 0, tag: '예술 가족', family: 'art', st: { creative: 3 }, life: { happy: 1 }, story: '오케스트라 공연을 보고 집에 와서 따라 쳐 봤다.' },
  { id: 'o_famShare', name: '가족 나눔 바자회', icon: '🤲', a: [8, 19], m: 0, tag: '나눔 가족', family: 'kind', st: { care: 3 }, life: { social: 1 }, story: '가족과 바자회를 열고 모은 돈을 기부했다.' },
  { id: 'o_famDebate', name: '저녁 식탁 토론', icon: '🍽️', a: [11, 19], m: 0, tag: '이야기 가족', family: 'talk', st: { lead: 2, inquiry: 1 }, story: '"용돈은 얼마가 알맞을까?"로 저녁 내내 이야기했다.' },
  { id: 'o_famLibrary', name: '가족 도서관 데이', icon: '📕', a: [8, 19], m: 0, tag: '책 가족', family: 'book', st: { inquiry: 2, creative: 1 }, story: '토요일마다 가족이 함께 도서관에 갔다.' },
  { id: 'o_famClean', name: '대청소의 날', icon: '🧽', a: [8, 19], m: 0, tag: '정리 가족', family: 'neat', st: { detail: 3 }, life: { happy: 1 }, story: '가족이 구역을 나눠 집 안을 반짝반짝하게 만들었다.' },
];
OPP.forEach(o => { o.opp = true; o.p = 0; o.when = () => false; if (!LIMITED.some(x => x.id === o.id)) LIMITED.push(o); });

function oppPool() {
  const age = ageOf(S.turn), sem = semOf(S.turn), used = S.oppUsed || {};
  return OPP.filter(o => age >= o.a[0] && age <= o.a[1] && (!o.m || o.m === sem) && !used[o.id]
    && (!o.region || o.region === S.region) && (!o.family || o.family === S.family)
    && (typeof homeOk !== 'function' || homeOk(o)));
}
// deal()이 부르는 함수: 이번 학기 기회 카드 몇 장
function oppDeal(room) {
  const pool = oppPool();
  // 지역·가족·학년 딱 맞는 카드를 조금 더 자주
  const w = o => ((o.place ? 4 : o.region || o.family || o.sido ? 3 : 1) + (o.a[1] - o.a[0] <= 2 ? 1 : 0)) * (o.free && S.econ === 'tight' ? 3 : 1);
  const out = [];
  while (out.length < Math.min(room, OPP_PER_TURN) && pool.length) {
    let sum = pool.reduce((a, o) => a + w(o), 0), r = Math.random() * sum, i = 0;
    for (; i < pool.length; i++) { r -= w(pool[i]); if (r <= 0) break; }
    out.push(pool.splice(Math.min(i, pool.length - 1), 1)[0]);
  }
  return out.map(o => ({ type: 'lim', id: o.id }));
}
function oppUse(d) {
  (S.oppUsed = S.oppUsed || {})[d.id] = 1;
  const c = costOf(d);
  if (c && canPay(c)) { payFrom(c); S.wallet.spent += c; S.rep.stories.push(`💸 ${d.name}에 ${won(c)}을 냈다.${c < d.cost ? ' (부모님이 절반을 보태 주셨다)' : ''}`); }
}
function costOf(d) { return typeof oppCost === 'function' ? oppCost(d) : (d.cost || 0); }
function oppCostOk(d) { return !d.cost || canPay(costOf(d)); }
