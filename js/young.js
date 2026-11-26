// 진로 준비 (20~25살, 1년 = 1턴, 6턴)
// 흐름: 가치관 고르기 → 졸업 후 길 고르기(대학·전문대·직업훈련·바로 취업·프로 테스트) → 해마다 활동 2개 + 이야기 1개
//       군 복무 2년(남자 캐릭터) 또는 집중 경험 2년(인턴·어학연수·자격증·봉사) → 직업 하루 체험 → 꿈 직업 도전 → 붙으면 첫 직장, 떨어지면 다시 도전·비슷한 직업·다른 길
// 원칙: 바깥 요인(용돈 사정·지역·부모님 바람)은 꿈을 막지 않고 길과 어려움만 바꾼다. 돈 값은 게임용 대략값.

const YA_YEARS = 6;
const YA_VALUES = [
  { id: 'money', name: '돈', icon: '💰', desc: '월급이 넉넉한 일' },
  { id: 'meaning', name: '보람', icon: '💗', desc: '남을 돕고 세상에 보탬이 되는 일' },
  { id: 'time', name: '시간 여유', icon: '⏰', desc: '저녁과 주말이 있는 일' },
  { id: 'fit', name: '좋아하는 일', icon: '⭐', desc: '내 흥미와 적성에 맞는 일' },
];
// 직업별: 전공, 갈 수 있는 길, 도전(꿈 로드맵 5단계), 가치(게임 속 대략값 1~3), 긴 준비
const YA_JOB = {
  athlete: { major: '체육학과', ways: ['pro', 'uni', 'college'], val: { money: 2, meaning: 2, time: 1 } },
  police: { major: '경찰행정학과', ways: ['uni', 'college', 'training', 'work'], val: { money: 2, meaning: 3, time: 1 } },
  firefighter: { major: '소방안전학과', ways: ['uni', 'college', 'work'], val: { money: 2, meaning: 3, time: 1 } },
  smartfarm: { major: '스마트팜학과', ways: ['uni', 'college', 'training', 'work'], val: { money: 2, meaning: 2, time: 2 } },
  doctor: { major: '의예과', ways: ['uni'], val: { money: 3, meaning: 3, time: 1 }, later: '26살부터 병원에서 인턴·레지던트로 수련해요.' },
  biologist: { major: '생명과학과', ways: ['uni'], val: { money: 2, meaning: 2, time: 2 }, later: '대학원에서 연구를 더 하고 연구원이 돼요.' },
  ai: { major: '컴퓨터공학과', ways: ['uni', 'college', 'training'], val: { money: 3, meaning: 2, time: 2 } },
  gamer: { major: 'e스포츠학과', ways: ['pro', 'uni', 'college'], val: { money: 2, meaning: 1, time: 1 } },
  creator: { major: '미디어콘텐츠학과', ways: ['uni', 'college', 'training', 'work'], val: { money: 2, meaning: 1, time: 2 } },
  webtoon: { major: '만화애니메이션학과', ways: ['uni', 'college', 'training', 'work'], val: { money: 2, meaning: 2, time: 1 } },
  chef: { major: '조리학과', ways: ['college', 'training', 'uni', 'work'], val: { money: 2, meaning: 2, time: 1 } },
  teacher: { major: '교육대학교', ways: ['uni'], val: { money: 2, meaning: 3, time: 3 } },
  nurse: { major: '간호학과', ways: ['uni', 'college'], val: { money: 2, meaning: 3, time: 1 } },
  socialworker: { major: '사회복지학과', ways: ['uni', 'college'], val: { money: 1, meaning: 3, time: 2 } },
  ceo: { major: '경영학과', ways: ['uni', 'college', 'training', 'work'], val: { money: 3, meaning: 2, time: 1 } },
  lawyer: { major: '법학과', ways: ['uni'], val: { money: 3, meaning: 2, time: 1 }, later: '법학전문대학원 3년을 마치고 변호사시험을 봐요.' },
  travel: { major: '관광경영학과', ways: ['uni', 'college'], val: { money: 2, meaning: 2, time: 2 } },
  politician: { major: '정치외교학과', ways: ['uni', 'college', 'work'], val: { money: 2, meaning: 3, time: 1 }, later: '의원 곁에서 일을 배우는 보좌관으로 시작해, 경험을 쌓아 선거에 나가요.' },
  civil: { major: '행정학과', ways: ['uni', 'college', 'training', 'work'], val: { money: 2, meaning: 2, time: 3 } },
  librarian: { major: '문헌정보학과', ways: ['uni', 'college'], val: { money: 1, meaning: 2, time: 3 } },
  drone: { major: '드론학과', ways: ['college', 'training', 'uni', 'work'], val: { money: 2, meaning: 1, time: 2 } },
};
const YA_PATHS = {
  uni: { name: '4년제 대학', icon: '🎓', desc: '전공을 깊이 공부해요. 등록금이 들어요.', years: 4, fee: 7000000 },
  college: { name: '전문대학', icon: '🏫', desc: '2~3년 동안 실습 위주로 배워요.', years: 2, fee: 6000000 },
  training: { name: '직업훈련(국비 지원)', icon: '🛠️', desc: '1년 동안 기술을 배워요. 훈련비는 나라가 내 줘요.', years: 1, fee: 0 },
  work: { name: '바로 취업', icon: '💼', desc: '회사에 들어가 일하며 돈을 벌어요. 꿈은 일하면서 준비해요.', years: 0, fee: 0 },
  pro: { name: '프로 입단 테스트', icon: '🏟️', desc: '프로팀 테스트에 바로 도전해요.', years: 0, fee: 0 },
};
const yaJob = id => YA_JOB[id] || { major: '자유전공학부', ways: ['uni', 'college', 'training', 'work'], val: { money: 2, meaning: 2, time: 2 } };
const yaAge = () => 20 + S.ya.t;
const isMil = () => S.ya.mil && S.ya.mil.years.includes(S.ya.t);

// ---------- 해마다 고르는 활동 카드 ----------
// p: 이 길일 때만 (없으면 군 복무 말고 모두), cash: 1년 동안 벌거나 쓰는 돈, dream: 꿈 능력치
const YA_CARDS = [
  { id: 'y_cvs', name: '편의점 야간 아르바이트', icon: '🏪', cash: 4000000, st: { detail: 2 }, life: { health: -4 }, story: '밤새 물건을 채우고 계산대를 지켰다. 피곤했지만 통장이 든든해졌다.' },
  { id: 'y_cafe', name: '카페 아르바이트', icon: '☕', cash: 3500000, st: { care: 2 }, life: { social: 2, health: -2 }, story: '바쁜 점심시간에 주문 30잔을 실수 없이 만들었다.' },
  { id: 'y_tutor', name: '학원 보조 강사', icon: '✏️', cash: 3000000, st: { care: 2, lead: 1 }, story: '중학생들에게 수학 숙제를 봐 주며 설명하는 법을 익혔다.' },
  { id: 'y_cert', name: '자격증 공부', icon: '📜', st: { detail: 3 }, port: '📜 자격증 (컴퓨터활용능력·한국사)', story: '컴퓨터활용능력과 한국사 자격증을 땄다.' },
  { id: 'y_contest', name: '꿈 관련 공모전 도전', icon: '🏆', dream: 3, st: { creative: 1 }, port: '🏆 공모전 출품', story: '밤마다 작품을 다듬어 공모전에 냈다.' },
  { id: 'y_run', name: '러닝 크루와 운동', icon: '🏃', st: { body: 2 }, life: { health: 6 }, story: '주말 아침마다 강변을 5km씩 달렸다.' },
  { id: 'y_home', name: '고향 가족과 시간 보내기', icon: '🏡', life: { happy: 5, social: 2 }, story: '{place}에 내려가 가족과 밥을 먹고 동네를 걸었다.' },
  { id: 'y_trip', name: '친구들과 여행', icon: '🧳', cash: -500000, life: { happy: 6, social: 3 }, story: '친구들과 기차를 타고 바다에 다녀왔다.' },
  { id: 'y_vol', name: '봉사 동아리', icon: '🤝', st: { care: 3 }, life: { social: 2 }, port: '🤝 청년 봉사 활동', story: '주말마다 지역아동센터에서 아이들과 놀아 주었다.' },
  { id: 'y_lang', name: '외국어 공부', icon: '🌏', st: { inquiry: 2, lead: 1 }, port: '🌏 외국어 시험 점수', story: '출퇴근길마다 외국어 단어를 외웠다.' },
  // 대학
  { id: 'y_major', name: '전공 수업과 과제', icon: '📚', p: ['uni', 'college'], dream: 4, life: { happy: -1 }, story: '{major} 과제를 하느라 도서관 불이 꺼질 때까지 있었다.' },
  { id: 'y_club', name: '학과 동아리', icon: '🎸', p: ['uni', 'college'], st: { creative: 2 }, life: { social: 4 }, story: '동아리 공연을 위해 친구들과 매일 연습했다.' },
  { id: 'y_council', name: '학생회 활동', icon: '📣', p: ['uni'], st: { lead: 3 }, life: { social: 1 }, story: '학생회에서 축제 부스 배치를 맡았다.' },
  { id: 'y_lab', name: '교수님 연구실 학부 연구생', icon: '🔬', p: ['uni'], st: { inquiry: 3 }, dream: 1, port: '🔬 학부 연구생', story: '연구실에서 실험 데이터를 정리하는 일을 도왔다.' },
  { id: 'y_exchange', name: '교환학생 한 학기', icon: '✈️', p: ['uni'], cost: 3000000, st: { lead: 2, inquiry: 2 }, life: { happy: 3 }, port: '✈️ 교환학생', story: '다른 나라 학교에서 한 학기 동안 수업을 들었다.' },
  { id: 'y_practice', name: '실습실 실기 연습', icon: '🧰', p: ['college', 'training'], st: { body: 2, detail: 2 }, dream: 1, story: '같은 동작을 백 번 넘게 연습했다.' },
  { id: 'y_field', name: '현장 실습', icon: '🏭', p: ['college', 'training'], dream: 2, port: '🏭 현장 실습', story: '실제 일터에서 선배들이 일하는 모습을 옆에서 배웠다.' },
  { id: 'y_course', name: '훈련 과정 집중', icon: '🛠️', p: ['training'], dream: 3, st: { detail: 1 }, cash: 1000000, story: '훈련 과정을 하루도 빠지지 않아 훈련 장려금도 받았다.' },
  // 일하는 사람
  { id: 'y_learnJob', name: '회사 일 배우기', icon: '🗂️', p: ['work'], st: { detail: 2, lead: 1 }, story: '선배에게 일하는 순서를 하나하나 배웠다.' },
  { id: 'y_night', name: '일하며 야간 대학 다니기', icon: '🌙', p: ['work'], st: { inquiry: 2 }, dream: 2, life: { health: -3 }, port: '🌙 일하며 공부(선취업 후진학)', story: '퇴근하고 저녁마다 대학 수업을 들었다.' },
  { id: 'y_save', name: '청년 적금 들기', icon: '🏦', p: ['work'], save: 6000000, st: { detail: 1 }, story: '월급의 일부를 청년 적금에 꼬박꼬박 넣었다.' },
  { id: 'y_coworker', name: '동료와 동호회', icon: '🏸', p: ['work'], life: { social: 4, happy: 2 }, story: '회사 배드민턴 동호회에서 다른 부서 사람들과 친해졌다.' },
  // 다시 준비하는 해
  { id: 'y_study', name: '독서실에서 공부', icon: '📖', p: ['prep'], st: { inquiry: 3, detail: 1 }, life: { happy: -2 }, story: '아침 8시부터 밤 10시까지 독서실 자리를 지켰다.' },
  { id: 'y_studyGroup', name: '스터디 모임', icon: '👥', p: ['prep'], st: { inquiry: 2, care: 1 }, life: { social: 2 }, story: '같은 시험을 준비하는 사람들과 서로 문제를 내 주었다.' },
  { id: 'y_interview', name: '면접 연습', icon: '🎤', p: ['prep', 'uni', 'college', 'training'], st: { lead: 3 }, port: '🎤 모의 면접', story: '거울 앞에서, 친구 앞에서 면접 대답을 연습했다.' },
  // 프로 선수
  { id: 'y_proTrain', name: '팀 훈련', icon: '⚽', p: ['pro'], dream: 4, life: { health: -2 }, story: '하루 6시간씩 팀 훈련을 했다.' },
  { id: 'y_proRest', name: '컨디션 관리', icon: '🧘', p: ['pro'], st: { body: 1 }, life: { health: 5, happy: 2 }, story: '잠과 식사를 꼼꼼히 챙겼다.' },
  // 군 복무
  { id: 'y_milFit', name: '체력 단련', icon: '💪', p: ['mil'], st: { body: 4 }, life: { health: 3 }, story: '아침 구보와 체력 측정에서 특급을 받았다.' },
  { id: 'y_milCert', name: '군에서 자격증 공부', icon: '📜', p: ['mil'], st: { detail: 3 }, port: '📜 군 복무 중 자격증', story: '일과가 끝나면 자격증 책을 폈다.' },
  { id: 'y_milLead', name: '분대장 맡기', icon: '🎖️', p: ['mil'], st: { lead: 4 }, story: '분대장이 되어 후임들의 고민을 들어 주었다.' },
  { id: 'y_milBook', name: '진중문고 독서', icon: '📚', p: ['mil'], st: { inquiry: 2, creative: 1 }, story: '부대 도서관 책을 한 달에 다섯 권씩 읽었다.' },
  { id: 'y_milLetter', name: '가족에게 편지·전화', icon: '✉️', p: ['mil'], life: { happy: 4, social: 1 }, story: '부모님께 처음으로 손편지를 썼다.' },
  { id: 'y_milFriend', name: '전우와 고민 나누기', icon: '🫂', p: ['mil'], st: { care: 3 }, life: { social: 2 }, story: '밤 근무를 서며 동기와 앞으로의 꿈을 이야기했다.' },
];
// 군 복무 대신 2년 동안 하는 집중 경험 (해마다 1개)
const YA_FOCUS = [
  { id: 'intern', name: '인턴', icon: '🏢', st: { lead: 2, detail: 2 }, dream: 3, port: '🏢 인턴 경험', story: '{dreamName}와(과) 관련된 곳에서 인턴으로 일했다.' },
  { id: 'abroad', name: '어학연수', icon: '🌍', cost: 5000000, st: { lead: 2, inquiry: 3 }, life: { happy: 3 }, port: '🌍 어학연수', story: '다른 나라에서 6개월 동안 말이 트일 때까지 공부했다.' },
  { id: 'license', name: '자격증 따기', icon: '📜', st: { detail: 4 }, dream: 2, port: '📜 전문 자격증', story: '꿈과 관련된 전문 자격증 시험에 합격했다.' },
  { id: 'service', name: '봉사', icon: '🤝', st: { care: 4, lead: 1 }, life: { social: 3 }, port: '🤝 장기 봉사', story: '1년 동안 꾸준히 봉사하며 많은 사람을 만났다.' },
];

// ---------- 해마다 하나씩 나오는 이야기 ----------
const YA_EVENTS = [
  { id: 'ya_room', icon: '🏠', title: '처음 자취를 시작했어요. 첫 달 생활비가 생각보다 빨리 줄어요', cond: () => S.ya.away && !isMil(), choices: [
    { t: '가계부 앱에 하루 쓴 돈을 적는다', e: { st: { detail: 3 } }, msg: '배달 음식에 쓴 돈이 제일 많았다. 다음 달엔 반으로 줄였다.' },
    { t: '룸메이트와 장을 같이 봐서 나눠 쓴다', e: { st: { care: 2 }, life: { social: 2 } }, cash: 300000, msg: '함께 장을 보니 돈도 아끼고 친구도 생겼다.' },
    { t: '부모님께 전화해서 요리법을 배운다', e: { life: { happy: 3 }, st: { creative: 1 } }, msg: '엄마표 김치찌개를 처음으로 혼자 끓였다.' }] },
  { id: 'ya_team', icon: '🧑‍🤝‍🧑', title: '조별 과제에서 한 명이 연락을 안 받아요', cond: () => ['uni', 'college'].includes(S.ya.path) && !isMil() && yaYearType() !== 'work', choices: [
    { t: '그 친구에게 맡을 부분을 다시 정중하게 부탁한다', e: { st: { lead: 2, care: 1 } }, msg: '사정이 있었대요. 자료 조사를 맡겨 무사히 끝냈다.' },
    { t: '남은 사람끼리 나눠서 먼저 끝낸다', e: { st: { detail: 2 }, life: { happy: -1 } }, msg: '힘들었지만 발표는 잘 마쳤다.' },
    { t: '교수님께 상황을 솔직히 말씀드린다', e: { st: { lead: 1, detail: 1 } }, msg: '교수님이 역할을 다시 나눠 주셨다.' }] },
  { id: 'ya_mistake', icon: '😥', title: '일하다가 큰 실수를 했어요. 손님이 화가 나셨어요', cond: () => !isMil(), choices: [
    { t: '바로 사과하고 어떻게 고칠지 말씀드린다', e: { st: { care: 2, lead: 1 } }, msg: '손님이 나중에 "덕분에 잘 해결됐어요"라고 하셨다.' },
    { t: '선배에게 도움을 요청한다', e: { st: { detail: 1 }, life: { social: 2 } }, msg: '선배도 처음엔 같은 실수를 했대요.' },
    { t: '실수한 순서를 적어 두고 다시는 안 하게 한다', e: { st: { detail: 3 } }, msg: '나만의 확인 목록이 생겼다.' }] },
  { id: 'ya_firstPay', icon: '💵', title: '첫 월급을 받았어요! 어디에 쓸까요?', cond: () => S.ya.job && !S.flags.yaFirstPay, flag: 'yaFirstPay', choices: [
    { t: '부모님께 빨간 내복과 용돈을 드린다', e: { life: { happy: 4, social: 2 } }, cash: -300000, msg: '부모님이 내복을 입고 사진을 찍어 가족 단톡방에 올리셨다.' },
    { t: '절반은 바로 적금에 넣는다', e: { st: { detail: 2 } }, save: 1000000, msg: '통장에 찍힌 숫자를 보니 뿌듯했다.' },
    { t: '나에게 주는 선물로 운동화를 산다', e: { life: { happy: 3 } }, cash: -150000, msg: '열심히 일한 나에게 주는 선물이었다.' }] },
  { id: 'ya_friends', icon: '📱', title: '고등학교 친구들 단톡방에 오랜만에 소식이 올라왔어요', cond: () => S.friends.length > 0, choices: [
    { t: '{friend}에게 먼저 전화해 본다', e: { friend: 5, life: { social: 2 } }, msg: '{friend}도 꿈을 향해 열심히 지내고 있었다.' },
    { t: '주말에 다 같이 만나자고 한다', e: { life: { social: 3, happy: 2 } }, msg: '오랜만에 만나도 어제 본 것처럼 웃었다.' },
    { t: '친구들 소식을 보며 내 계획을 다시 적는다', e: { dream: 2 }, msg: '친구들 덕분에 힘이 났다.' }] },
  { id: 'ya_doubt', icon: '🤔', title: '요즘 "이 길이 나한테 맞을까?" 하는 고민이 들어요', cond: () => !isMil() && S.ya.t >= 1, choices: [
    { t: '진로 상담 센터에서 적성 검사를 받는다', e: { st: { inquiry: 1 }, discover: 'auto' }, msg: '생각지 못한 직업이 나와서 찾아보게 됐다.' },
    { t: '꿈과 관련된 일을 하는 선배를 찾아가 묻는다', e: { dream: 2, life: { social: 1 } }, msg: '선배도 같은 고민을 했대요. "흔들려도 괜찮아."' },
    { t: '좋아하는 마음을 다시 떠올리며 계속 간다', e: { dream: 1, life: { happy: 2 } }, msg: '처음 꿈을 꾼 날을 떠올렸다.' }] },
  { id: 'ya_invest', icon: '📈', title: '모은 돈 100만 원을 어떻게 굴릴까요? (확률이 공개된 게임 속 상품이에요)', cond: () => S.wallet.cash >= 1000000 && !S.flags.yaInvest, flag: 'yaInvest', choices: [
    { t: '예금에 넣는다 (1년 뒤 늘 +3%)', invest: 'safe', e: { st: { detail: 1 } } },
    { t: '주식형 펀드에 넣는다 (50%: +10%, 30%: 그대로, 20%: -10%)', invest: 'stock', e: { st: { inquiry: 1 } } },
    { t: '아직은 공부만 하고 넣지 않는다', e: { st: { inquiry: 2 } }, msg: '경제 책을 두 권 읽었다.' }] },
  { id: 'ya_hometown', icon: '🚆', title: '명절에 고향 {place}에 내려갔어요. 동네가 많이 바뀌었어요', cond: () => !!S.place, choices: [
    { t: '어릴 때 다닌 학교에 들러 본다', e: { life: { happy: 3 } }, msg: '{school}의 운동장이 이렇게 작았나 싶었다.' },
    { t: '고향 청년 모임에 나가 본다', e: { st: { lead: 2 }, life: { social: 2 } }, msg: '고향에서 일하는 청년들의 이야기를 들었다.' },
    { t: '할머니 댁 일을 돕는다', e: { st: { body: 1, care: 2 } }, msg: '할머니가 "다 컸네" 하시며 등을 두드려 주셨다.' }] },
  { id: 'ya_support', icon: '🏛️', title: '청년 지원 제도 안내문을 봤어요', cond: () => !isMil(), choices: [
    { t: '청년 월세 지원을 신청한다', e: { st: { detail: 1 } }, cash: 1200000, msg: '1년 동안 월세 일부를 지원받았다.', req: () => S.ya.away, reqText: '자취할 때' },
    { t: '청년 창업 지원 교육을 듣는다', e: { st: { lead: 2, creative: 1 } }, msg: '사업 계획서 쓰는 법을 배웠다.' },
    { t: '국민내일배움카드로 강좌를 듣는다', e: { dream: 2 }, msg: '나라에서 수강료를 도와주는 강좌를 들었다.' }] },
  { id: 'ya_tired', icon: '🔋', title: '밤샘이 이어져서 몸이 많이 지쳤어요', cond: () => S.life.health <= 55 && !isMil(), choices: [
    { t: '일주일 동안 일찍 자고 산책한다', e: { life: { health: 8, happy: 2 } }, msg: '몸이 가벼워지니 공부도 더 잘 됐다.' },
    { t: '병원에 가서 건강 검진을 받는다', e: { life: { health: 6 }, st: { detail: 1 } }, msg: '큰 문제는 없었다. 쉬는 법을 배웠다.' },
    { t: '할 일 목록을 줄이고 꼭 할 것만 한다', e: { life: { health: 4 }, st: { detail: 2 } }, msg: '덜 해도 괜찮다는 걸 알았다.' }] },
  { id: 'ya_parents', icon: '👪', title: '부모님이 "{hope}은(는) 오래 일할 수 있어서 좋던데, 그쪽은 어떠니?" 하고 물으세요', cond: () => S.parentHope && S.dream && S.dream !== S.parentHope && !S.flags.parentOk, choices: [
    { t: '지금까지 준비한 기록을 보여 드리며 설명한다', e: { flag: 'parentOk', life: { happy: 3 } }, msg: '부모님이 포트폴리오를 한참 보시더니 "열심히 했구나" 하셨다.', req: () => (S.portfolio || []).length >= 6, reqText: '진로 포트폴리오 6개 이상' },
    { t: '{hope}에 대해서도 한번 알아본다', e: { discover: 'hope' }, msg: '생각보다 재미있는 일이었다. 선택지가 하나 늘었다.' },
    { t: '내 꿈을 조금 더 해 보고 다시 말씀드리기로 한다', e: { dream: 1 }, msg: '부모님도 "1년만 더 지켜보자" 하셨다.' }] },
  { id: 'ya_milLeave', icon: '🏞️', title: '휴가를 나왔어요. 무엇을 할까요?', cond: () => isMil(), choices: [
    { t: '가족과 맛있는 밥을 먹는다', e: { life: { happy: 4, social: 1 } }, msg: '집밥이 이렇게 맛있는 줄 몰랐다.' },
    { t: '전역 후 계획을 세운다', e: { dream: 2 }, msg: '전역하고 할 일을 수첩에 적었다.' },
    { t: '{friend}를 만나 그동안 이야기를 나눈다', e: { friend: 5, life: { social: 2 } }, msg: '{friend}가 "멋있어졌다"며 웃었다.' }] },
  { id: 'ya_milJunior', icon: '🪖', title: '새로 온 후임이 많이 긴장한 것 같아요', cond: () => isMil(), choices: [
    { t: '부대 생활 요령을 차근차근 알려 준다', e: { st: { care: 3, lead: 1 } }, msg: '후임이 "덕분에 적응했어요"라고 했다.' },
    { t: '같이 운동하자고 한다', e: { st: { body: 2 }, life: { social: 2 } }, msg: '같이 땀 흘리니 금방 친해졌다.' },
    { t: '간부님께 후임 상황을 말씀드린다', e: { st: { detail: 2 } }, msg: '간부님이 상담 시간을 마련해 주셨다.' }] },
];

// ---------- 직업 하루 체험 (아침·점심·저녁 3장면) ----------
const JOB_DAY = {
  athlete: [['아침 7시, 팀 훈련이 시작됐어요', '전력 질주 반복 훈련에 끝까지 참여한다', '코치님께 내 약점을 물어본다'], ['오후, 경기 영상을 분석해요', '내 실수 장면을 다시 돌려 본다', '상대 팀 패턴을 노트에 적는다'], ['저녁, 다친 선배가 재활 중이에요', '재활 운동을 함께 도와준다', '부상 예방 스트레칭을 배운다'], '경기장에 선 순간의 짜릿함', '부상 걱정과 매일 이어지는 훈련'],
  police: [['아침, 지구대 근무를 시작해요', '순찰차를 타고 동네를 돈다', '어제 사건 기록을 정리한다'], ['낮, 길 잃은 어르신이 오셨어요', '집 주소를 찾아 모셔다드린다', '가족에게 연락할 방법을 찾는다'], ['저녁, 학교 앞 교통 지도를 해요', '아이들이 안전하게 건너게 돕는다', '위험한 곳을 지도에 표시한다'], '동네가 안전해지는 보람', '밤 근무와 긴장되는 순간'],
  firefighter: [['아침, 소방차와 장비를 점검해요', '호스와 장비를 하나하나 확인한다', '선배에게 장비 쓰는 법을 배운다'], ['낮, 구급 출동 벨이 울렸어요', '응급처치를 옆에서 돕는다', '환자 가족을 안심시킨다'], ['저녁, 초등학교 소방 안전 교실', '아이들과 소화기 사용을 연습한다', '대피 방법을 쉽게 설명한다'], '사람을 구했을 때의 보람', '위험한 현장과 불규칙한 근무'],
  smartfarm: [['아침, 온실 온도와 습도를 확인해요', '센서 숫자를 보고 창문을 연다', '작물 잎 색을 살펴본다'], ['낮, 토마토 잎에 벌레가 생겼어요', '천적 곤충을 풀어 준다', '피해 범위를 기록한다'], ['저녁, 수확한 채소를 포장해요', '온라인 주문을 확인해 보낸다', '포장 디자인을 바꿔 본다'], '내가 키운 작물을 수확하는 기쁨', '날씨와 병충해 걱정'],
  doctor: [['아침, 병동 회진을 따라가요', '환자의 말을 꼼꼼히 듣는다', '검사 결과를 함께 살펴본다'], ['낮, 외래 진료실에 환자가 많아요', '쉬운 말로 병을 설명한다', '진료 기록을 정확히 쓴다'], ['저녁, 응급실 호출이 왔어요', '선배 의사를 따라 뛰어간다', '필요한 검사를 미리 준비한다'], '아픈 사람이 나아 웃을 때', '긴 근무 시간과 무거운 책임'],
  biologist: [['아침, 실험실에서 세포를 키워요', '배양 접시를 조심스럽게 옮긴다', '실험 노트에 날짜와 조건을 적는다'], ['낮, 실험 결과가 예상과 달라요', '실험을 처음부터 다시 해 본다', '다른 연구원과 원인을 토론한다'], ['저녁, 연구 발표 준비', '그래프를 알아보기 쉽게 다듬는다', '어려운 말을 쉬운 말로 바꾼다'], '아무도 몰랐던 것을 처음 알아낼 때', '결과가 나올 때까지 긴 기다림'],
  ai: [['아침, 팀 회의에서 오늘 할 일을 정해요', '내가 맡을 기능을 고른다', '어려운 부분을 질문한다'], ['낮, 프로그램에서 오류가 났어요', '한 줄씩 원인을 찾는다', '동료와 함께 화면을 보며 고친다'], ['저녁, AI가 엉뚱한 답을 해요', '학습 데이터를 다시 살펴본다', '사용하는 사람 입장에서 시험해 본다'], '내가 만든 기능을 많은 사람이 쓸 때', '끝없이 생기는 오류와 빠른 변화'],
  gamer: [['아침, 개인 연습 시간이에요', '손이 굳지 않게 기본기를 반복한다', '어제 경기 다시 보기를 한다'], ['낮, 팀 전략 회의', '내 의견을 분명하게 말한다', '감독님 작전을 노트에 적는다'], ['저녁, 연습 경기에서 졌어요', '팀원에게 먼저 괜찮다고 말한다', '진 원인을 함께 찾는다'], '팬들의 응원 속에서 이길 때', '짧은 선수 생활과 성적 부담'],
  creator: [['아침, 영상 기획 회의를 해요', '구독자 댓글에서 아이디어를 찾는다', '촬영 대본을 쓴다'], ['낮, 촬영 중 소리가 안 나와요', '장비를 하나씩 확인한다', '다른 장소로 옮겨 다시 찍는다'], ['저녁, 편집하고 올려요', '자막을 꼼꼼하게 단다', '재미있는 장면을 앞으로 옮긴다'], '내 이야기에 많은 사람이 공감할 때', '조회수 걱정과 나쁜 댓글'],
  webtoon: [['아침, 이번 화 콘티를 짜요', '장면 순서를 포스트잇으로 정한다', '독자 반응을 떠올리며 고친다'], ['낮, 마감이 다가와요', '배경을 빠르게 그리는 법을 쓴다', '어시스턴트와 일을 나눈다'], ['저녁, 편집자와 회의', '고칠 점을 메모한다', '내 의도를 차근차근 설명한다'], '독자들이 다음 화를 기다릴 때', '매주 돌아오는 마감'],
  chef: [['아침, 재료를 손질해요', '채소를 같은 크기로 썬다', '재료 신선도를 확인한다'], ['낮, 점심 주문이 몰려와요', '순서대로 침착하게 만든다', '동료에게 빠르게 도움을 청한다'], ['저녁, 새 메뉴를 만들어 봐요', '제철 재료로 맛을 낸다', '손님 입장에서 맛을 본다'], '손님이 맛있게 먹고 웃을 때', '뜨거운 주방과 긴 서 있는 시간'],
  teacher: [['아침, 교실 문을 열어요', '아이들 한 명 한 명과 인사한다', '오늘 수업 자료를 점검한다'], ['낮, 수업 중 한 아이가 이해를 못 해요', '다른 예시로 다시 설명한다', '짝 활동으로 서로 가르치게 한다'], ['저녁, 학부모 상담', '아이의 좋은 점부터 말한다', '함께할 방법을 정한다'], '아이들이 자라는 모습을 볼 때', '많은 업무와 신경 쓸 일'],
  nurse: [['아침, 병동 인수인계를 받아요', '환자 상태를 꼼꼼히 적는다', '약 시간과 양을 다시 확인한다'], ['낮, 환자가 불안해해요', '손을 잡고 차분히 설명한다', '의사에게 상태를 알린다'], ['저녁, 응급 상황이 생겼어요', '정해진 순서대로 움직인다', '동료와 역할을 나눈다'], '환자가 고맙다고 할 때', '교대 근무와 바쁜 병동'],
  socialworker: [['아침, 복지관 프로그램을 준비해요', '어르신 체조 음악을 고른다', '참가자 명단을 확인한다'], ['낮, 도움이 필요한 가정을 방문해요', '이야기를 끝까지 들어 드린다', '받을 수 있는 지원을 찾아본다'], ['저녁, 지원 기록을 정리해요', '빠진 서류가 없는지 본다', '다음 방문 계획을 세운다'], '누군가의 삶이 나아지는 것을 볼 때', '마음이 무거운 사연들'],
  ceo: [['아침, 직원들과 회의해요', '이번 달 목표를 함께 정한다', '직원들 의견을 먼저 듣는다'], ['낮, 투자자에게 발표해요', '숫자로 계획을 보여 준다', '왜 이 일을 하는지 이야기한다'], ['저녁, 손님 불만이 들어왔어요', '직접 사과하고 고친다', '같은 일이 안 생기게 규칙을 만든다'], '내 아이디어가 세상에 나올 때', '실패 위험과 큰 책임'],
  lawyer: [['아침, 사건 서류를 읽어요', '중요한 문장에 밑줄을 긋는다', '비슷한 옛 판결을 찾는다'], ['낮, 의뢰인을 만나요', '억울한 이야기를 끝까지 듣는다', '앞으로의 과정을 쉽게 설명한다'], ['저녁, 법정에 낼 글을 써요', '근거를 차례대로 정리한다', '반대쪽 주장을 미리 생각한다'], '억울한 사람을 도왔을 때', '읽을 서류가 아주 많은 일'],
  travel: [['아침, 여행 상품을 기획해요', '마을 주민과 함께하는 코스를 짠다', '이동 시간과 비용을 계산한다'], ['낮, 여행지 답사를 가요', '사진과 메모로 기록한다', '현지 가게 주인과 이야기한다'], ['저녁, 여행객 문의가 왔어요', '친절하게 일정을 설명한다', '날씨가 나쁠 때 다른 계획을 준비한다'], '여행객이 좋은 추억을 얻을 때', '갑자기 생기는 문제와 주말 근무'],
  politician: [['아침, 주민 간담회에 가요', '주민들 이야기를 받아 적는다', '불편한 점을 직접 둘러본다'], ['낮, 정책 회의를 해요', '다른 의견을 가진 사람과 토론한다', '자료로 근거를 보여 준다'], ['저녁, 연설을 준비해요', '쉬운 말로 고쳐 쓴다', '약속할 수 있는 것만 적는다'], '동네가 더 나아지는 결정을 할 때', '쏟아지는 비판과 바쁜 일정'],
  civil: [['아침, 주민센터 창구를 열어요', '서류를 꼼꼼하게 확인한다', '어르신 서류 작성을 돕는다'], ['낮, 새 제도 안내문을 만들어요', '누구나 이해하게 쉽게 쓴다', '틀린 정보가 없는지 확인한다'], ['저녁, 민원 전화가 왔어요', '차분하게 이야기를 듣는다', '담당 부서를 정확히 연결한다'], '주민들의 불편을 덜어 줄 때', '반복되는 업무와 민원'],
  librarian: [['아침, 새 책을 정리해요', '분류 번호를 붙인다', '추천 도서 목록을 만든다'], ['낮, 어린이 책 읽기 시간', '그림책을 실감 나게 읽어 준다', '아이들 질문에 답한다'], ['저녁, 찾는 자료가 어디 있는지 물어요', '검색 방법을 알려 준다', '함께 서가로 가서 찾는다'], '딱 맞는 책을 찾아 줬을 때', '조용하지만 많은 정리 일'],
  drone: [['아침, 비행 전 날씨를 확인해요', '바람 세기를 측정한다', '배터리와 프로펠러를 점검한다'], ['낮, 섬마을로 택배를 보내요', '비행 경로를 정확히 입력한다', '착륙 장소의 안전을 확인한다'], ['저녁, 비행 기록을 정리해요', '이상한 점이 없었는지 적는다', '다음 비행 계획을 세운다'], '하늘길로 물건을 빠르게 전할 때', '날씨에 따라 바뀌는 일정'],
};

// ---------- 시작: 고3 졸업 뒤 ----------
function startYoung() {
  S.net19 = netWorth();
  S.ya = { t: 0, path: null, values: [], job: null, tries: 0, done: [], log: [] };
  S.rep = newRep();
  flash('진로 준비', '20살', '어른이 되었어요');
  S.log.push({ age: 20, t: '🎉 성인이 됨 · 진로 준비 시작' });
  S.phase = 'yaValues'; save(); render();
}
function yaYearType() {
  if (isMil()) return 'mil';
  if (S.ya.job) return 'work';
  if (S.ya.prep) return 'prep';
  return S.ya.path;
}
function yaLabel() {
  const ty = yaYearType(), y = S.ya;
  if (!y.path) return '고등학교 졸업';
  if (ty === 'mil') return `군 복무 ${y.mil.years.indexOf(y.t) + 1}년 차`;
  if (ty === 'work') return y.job === 'office' ? `회사 ${y.workYears + 1}년 차` : `${job(y.job).name} · ${typeof WK_LEVELS !== 'undefined' && WK_LEVELS[y.job] ? WK_LEVELS[y.job][0] : '신입'} ${y.workYears + 1}년 차`;
  if (ty === 'prep') return '다시 도전 준비';
  if (ty === 'pro') return '프로 입단 준비';
  const studied = (y.studyYears || 0) + 1;
  return ty === 'uni' ? `대학교 ${Math.min(4, studied)}학년` : ty === 'college' ? `전문대 ${Math.min(3, studied)}학년` : '직업훈련';
}
// HUD
const _hudBase = hud;
hud = function () {
  if (!S.ya || S.phase === 'end') return _hudBase();
  const dj = S.dream ? job(S.dream) : null, p = dreamProgress();
  return `<header class="hud">
    <div class="avatar">🧑</div>
    <div class="who"><small>${esc(S.name)} · ${typeof placeShort === 'function' ? placeShort() : ''}</small><b>${yaAge()}<span>살</span></b></div>
    <div class="when">${S.ya.job && yaYearType() === 'work' ? `<span>💼 ${yaLabel()}</span><small>진로 준비 기간 ${S.ya.t + 1} / ${YA_YEARS}년</small>` : `<span>진로 준비 · ${yaLabel()}</span>${S.ya.major ? `<em>${S.ya.major}</em>` : ''}<small>${S.ya.t + 1} / ${YA_YEARS} 년</small>`}</div>
    <div class="grow"></div>
    ${dj ? `<div class="dream-mini"><small>🎯 꿈 · ${dj.icon} ${dj.name}</small><div class="progress"><b style="width:${Math.round(p * 100)}%"></b></div></div>` : '<div class="dream-mini"><small>🎯 꿈을 찾는 중</small></div>'}
    <button class="btn small hud-btn" data-a="book" aria-label="도감">📖</button>
    <button class="btn small hud-btn" data-a="home" aria-label="처음으로">🏠</button>
  </header>`;
};
// 고3이 끝나면 성장기 엔딩 대신 진로 준비로
const _advanceBase = advance;
advance = function () {
  if (!S.ya && S.turn + 1 >= TURNS) { S.turn = TURNS - 1; return startYoung(); }
  return _advanceBase();
};

// ---------- 가치관 ----------
function valStars(jid) {
  const v = yaJob(jid).val, fitv = jid === S.dream ? 3 : (S.stats[job(jid).main] >= 60 ? 2 : 1);
  return { money: v.money, meaning: v.meaning, time: v.time, fit: fitv };
}
function valMatch(jid) { const s = valStars(jid); return S.ya.values.reduce((a, k) => a + s[k], 0); }
const starTxt = n => '★'.repeat(n) + '☆'.repeat(3 - n);

// ---------- 길 고르기 ----------
function pathOk(path, jid) { return !jid || yaJob(jid).ways.includes(path) || jid === 'politician' || jid === 'civil'; }
function yaPathOpts() {
  const out = ['uni', 'college', 'training', 'work'];
  if (S.dream === 'athlete' || S.dream === 'gamer') out.unshift('pro');
  return out;
}
function yaFee(path) {
  const base = YA_PATHS[path].fee;
  return base;
}
function yaStartPath(path) {
  const y = S.ya;
  y.path = path; y.studyYears = 0; y.workYears = 0;
  const j = S.dream ? yaJob(S.dream) : null;
  if (path === 'uni' || path === 'college') y.major = j && pathOk(path, S.dream) ? j.major : '자유전공학부';
  if (path === 'work') { y.job = 'office'; y.major = null; }
  // 군 복무: 남자 캐릭터는 2년(1년 6개월을 게임에서는 2턴). 체육요원이면 대체복무
  if (S.gender === '남자' && !S.flags.altService) y.mil = { years: path === 'uni' ? [1, 2] : [1, 2], kind: null };
  else y.focusYears = [1, 2];
  // 꿈에 도전하는 해
  const milN = y.mil ? 2 : 0;
  y.examT = path === 'pro' ? 0 : path === 'uni' ? Math.min(5, 3 + milN === 5 ? 5 : 4) : path === 'college' ? 2 + milN : path === 'training' ? (milN ? 3 : 1) : 3;
  if (path === 'uni' && !milN) y.examT = 4;
  if (path === 'uni' && milN) y.examT = 5;
  y.jobDayT = Math.min(y.examT, milN ? 3 : 2);
  if (y.jobDayT === y.examT && y.examT > 0) y.jobDayT = y.examT - 1;
  if (path === 'pro') y.jobDayT = 3;
  S.log.push({ age: 20, t: `${YA_PATHS[path].icon} ${YA_PATHS[path].name}${y.major ? ` · ${y.major}` : ''}${y.uniName ? ` (${y.uniName})` : ''}` });
  if (typeof portAdd === 'function') portAdd(`${YA_PATHS[path].icon} ${YA_PATHS[path].name}${y.major ? ` ${y.major}` : ''} 진학`);
}

// ---------- 한 해 ----------
function yaStartYear() {
  const y = S.ya;
  S.rep = newRep();
  y.hand = null; UI.yaPick = [];
  if (isMil() && !y.mil.kind) { S.phase = 'yaMil'; save(); render(); return; }
  if ((y.focusYears || []).includes(y.t) && !y.job && !y.prep) { S.phase = 'yaFocus'; save(); render(); return; }
  yaDeal();
}
function yaDeal() {
  const y = S.ya, ty = yaYearType();
  const pool = YA_CARDS.filter(c => ty === 'mil' ? (c.p || []).includes('mil') : (!c.p || c.p.includes(ty)));
  const own = shuffle(pool.filter(c => c.p)), common = shuffle(pool.filter(c => !c.p));
  y.hand = [...own.slice(0, 3), ...common].slice(0, 5).map(c => c.id);
  // 꿈 직업에 들어간 뒤: 그 직업에서 실제로 하는 일 3장 + 신입 카드 + 생활 카드
  if (ty === 'work' && y.job !== 'office' && typeof WK_TASKS !== 'undefined' && WK_TASKS[y.job]) {
    y.hand = [...wkTasksNow(y.job, 0).map((t, i) => `ytask:${i}`), 'y_rookie', ...shuffle(['y_save', 'y_run', 'y_home', 'y_trip', 'y_lang'])].slice(0, 6);
  }
  if (ty === 'mil') y.hand = shuffle(pool).slice(0, 5).map(c => c.id);
  S.phase = 'yaPlan'; save(); render();
}
const yaCard = id => {
  if (id.startsWith('ytask:')) { const t = wkTasksNow(S.ya.job, 0)[+id.slice(6)]; return { id, name: t[0], icon: t[1], st: t[2], dream: 1, story: t[4], task: true }; }
  if (id === 'y_rookie') { const jn = job(S.ya.job).name; return { id, name: `${jn} 선배에게 배우기`, icon: '🧑‍🏫', st: { [job(S.ya.job).main]: 2, care: 1 }, life: { social: 2 }, story: `${jn} 선배가 신입 때 겪은 일과 요령을 알려 주었다.` }; }
  return YA_CARDS.find(c => c.id === id);
};
function yaEnergy() { return S.life.health >= 75 ? 3 : 2; }
function yaApply(d, scale = 1) {
  for (const k in d.st || {}) addStat(k, Math.round(d.st[k] * scale));
  for (const k in d.life || {}) addLife(k, d.life[k]);
  if (d.dream) applyEff({ dream: Math.round(d.dream * scale) });
  if (d.cash) { if (d.cash > 0) { addCash(d.cash); S.wallet.received += d.cash; } else { payFrom(-d.cash); S.wallet.spent += -d.cash; } }
  if (d.cost) { const short = payFrom(d.cost); S.wallet.spent += d.cost - short; if (short) { S.wallet.debt += short; S.rep.stories.push(`💳 모자란 ${won(short)}은 대출을 받았다.`); } }
  if (d.save) { S.ya.pendingSave = (S.ya.pendingSave || 0) + d.save; S.flags.bank = true; }
  if (d.port && typeof portAdd === 'function') portAdd(d.port);
}
function yaFill(t) {
  const y = S.ya || {};
  return fill(String(t)
    .replace(/\{place\}/g, typeof placeShort === 'function' ? placeShort() : '고향')
    .replace(/\{major\}/g, y.major || '전공')
    .replace(/\{dreamName\}/g, S.dream ? job(S.dream).name : '관심 있는 일')
    .replace(/\{school\}/g, (S.school && (S.school.e || S.school.m)) || '초등학교'));
}
function yaPlanGo() {
  const y = S.ya;
  (UI.yaPick || []).forEach(id => { const d = yaCard(id); yaApply(d, 0.62 / 0.62); S.rep.stories.push(`${d.icon} ${yaFill(d.story)}`); });
  if (y.t === 0 && !y.asianDone && (S.dream === 'athlete' || S.dream === 'gamer') && S.stats[job(S.dream).main] >= 75) { y.asianDone = true; return yaRollStart('asian'); }
  if (y.t === y.jobDayT && !y.dayDone) { S.phase = 'yaDayPick'; save(); render(); return; }
  yaPickEvent();
}
function yaPickEvent() {
  const y = S.ya;
  const pool = YA_EVENTS.filter(e => !y.done.includes(e.id) && (!e.cond || e.cond()));
  if (!pool.length) return yaEndYear();
  const ev = pick(pool);
  y.ev = ev.id;
  y.evFriend = activeFriends().length ? pick(activeFriends()) : 0;
  S.phase = 'yaEvent'; save(); render();
}
function yaChoose(i) {
  const y = S.ya, ev = YA_EVENTS.find(e => e.id === y.ev), c = ev.choices[i];
  y.done.push(ev.id);
  if (ev.flag) S.flags[ev.flag] = true;
  const e = Object.assign({}, c.e || {});
  if (e.discover === 'auto') e.discover = pick(JOBS.filter(j => j.id !== S.dream)).id;
  if (e.discover === 'hope') e.discover = S.parentHope;
  applyEff(e, { friend: y.evFriend });
  if (c.cash) { if (c.cash > 0) { addCash(c.cash); S.wallet.received += c.cash; } else { payFrom(-c.cash); S.wallet.spent += -c.cash; } }
  if (c.save) { const v = Math.min(S.wallet.cash, c.save); S.wallet.savings += v; S.flags.bank = true; addCash(-v); } // 가진 현금만큼만 옮긴다(돈이 생기지 않게)
  let msg = c.msg ? yaFill(c.msg).replace(/\{friend\}/g, S.friends[y.evFriend] ? S.friends[y.evFriend].name : '친구') : '';
  if (c.invest) {
    const amt = 1000000; addCash(-amt);
    let r = 0.03;
    if (c.invest === 'stock') { const x = Math.random(); r = x < 0.5 ? 0.1 : x < 0.8 ? 0 : -0.1; }
    S.wallet.savings += Math.round(amt * (1 + r)); S.wallet.interest += Math.round(amt * r); S.flags.bank = true;
    msg = c.invest === 'stock' ? `1년 뒤 펀드는 ${r > 0 ? '10% 올랐다' : r < 0 ? '10% 내렸다. 길게 보기로 했다' : '그대로였다'}. (${won(amt * (1 + r))})` : `1년 뒤 예금은 ${won(amt * 1.03)}이 됐다.`;
  }
  if (msg) S.rep.msgs.push(`${ev.icon} ${msg}`);
  yaEndYear();
}

// 한 해 끝: 등록금·생활비·월급, 피드
function yaEndYear() {
  const y = S.ya, ty = yaYearType(), econ = S.econ || 'normal';
  const st = S.rep.stories;
  if (ty === 'uni' || ty === 'college') {
    y.studyYears = (y.studyYears || 0) + 1;
    let fee = YA_PATHS[ty].fee, living = y.away ? 6000000 : 0;
    let parent = econ === 'rich' ? 1 : econ === 'normal' ? 0.5 : 0;
    let schol = econ === 'tight' ? 0.9 : 0;
    if (S.stats.inquiry >= 60 || S.stats.detail >= 60) schol = Math.min(1, schol + 0.3);
    const fromParent = Math.round(fee * parent), fromSchol = Math.round((fee - fromParent) * schol);
    let need = fee - fromParent - fromSchol + (econ === 'rich' ? 0 : living * (econ === 'normal' ? 0.5 : 1));
    need = Math.round(need / 10000) * 10000;
    st.push(`🎓 1년 등록금 ${won(fee)}${living ? `, 자취 생활비 ${won(living)}` : ''}: ${fromParent ? `부모님 ${won(fromParent)}` : ''}${fromSchol ? `${fromParent ? ', ' : ''}장학금 ${won(fromSchol)}` : ''}${need ? ` · 내가 낼 돈 ${won(need)}` : ' · 내가 낼 돈 없음'}`);
    if (need) {
      const short = payFrom(need); S.wallet.spent += need - short;
      if (short) { S.wallet.debt += short; st.push(`💳 모자란 ${won(short)}은 학자금 대출을 받았다. 취업한 뒤 월급에서 조금씩 갚는다.`); }
    }
  } else if (ty === 'training') { y.studyYears = (y.studyYears || 0) + 1; st.push('🛠️ 훈련비는 나라에서 지원받았다.'); }
  else if (ty === 'prep') { const fee = 3000000; const short = payFrom(fee); S.wallet.spent += fee - short; if (short) S.wallet.debt += short; st.push(`📖 준비하는 데 학원비와 교재비 ${won(fee)}이 들었다.`); }
  else if (ty === 'mil') { S.wallet.savings += 5000000; S.flags.bank = true; st.push('🪖 군 월급 일부를 장병 적금에 넣었다. (+500만 원)'); }
  else if (ty === 'work' || ty === 'pro') {
    const pay = ty === 'pro' ? 24000000 : y.job === 'office' ? 26000000 : typeof WK_PAY !== 'undefined' && WK_PAY[y.job] ? Math.round(WK_PAY[y.job] * 10000 * 0.8 / 100000) * 100000 : 32000000, live = 15000000;
    y.workYears = (y.workYears || 0) + 1;
    addCash(pay - live); S.wallet.received += pay; S.wallet.spent += live;
    st.push(`💵 1년 월급 ${won(pay)}에서 생활비 ${won(live)}을 쓰고 ${won(pay - live)}을 모았다.`);
    if (y.pendingSave) { const v = Math.min(y.pendingSave, Math.max(0, S.wallet.cash)); addCash(-v); S.wallet.savings += v; y.pendingSave = 0; if (v) st.push(`🏦 월급에서 ${won(v)}을 청년 적금에 넣었다.`); }
    if (S.wallet.debt > 0) {
      const due = Math.min(S.wallet.debt, Math.max(5000000, Math.round(S.wallet.debt * 0.3 / 100000) * 100000));
      const fc = Math.min(due, Math.max(0, S.wallet.cash)), fs = Math.min(due - fc, Math.max(0, S.wallet.savings));
      addCash(-fc); S.wallet.savings -= fs; S.wallet.debt -= fc + fs;
      st.push(`💳 학자금 대출을 ${won(fc + fs)} 갚았다. ${S.wallet.debt > 0 ? `(남은 빚 ${won(S.wallet.debt)})` : '🎉 학자금 대출을 다 갚았다!'}`);
    }
  }
  addLife('health', -lifeDrop(S.life.health, 0));
  addLife('happy', -lifeDrop(S.life.happy, 1));
  addLife('social', -lifeDrop(S.life.social, 1));
  S.feed.push({ age: yaAge(), label: S.ya.yearLabel || yaLabel(), lines: [...S.rep.stories, ...S.rep.msgs, ...S.rep.notes.filter(n => /달성|도감/.test(n))] }); S.ya.yearLabel = null;
  S.feed = S.feed.slice(-60);
  S.lastRep = { st: S.rep.st, life: S.rep.life, cash: S.rep.cash || 0, notes: [] };
  UI.freshFeed = true;
  if (y.t === y.examT && !y.job) return yaRollStart('exam');
  yaNextYear();
}
function yaNextYear() {
  const y = S.ya;
  y.t++;
  if (y.prep && y.t > y.examT) y.prep = false;
  if (y.t >= YA_YEARS) return yaFinish();
  flash('진로 준비', `${yaAge()}살`, yaLabel());
  yaStartYear();
}

// ---------- 주사위 (입시·꿈 도전·아시안게임·특기병) ----------
function examInfo(kind) {
  const y = S.ya;
  if (kind === 'admit') {
    const how = y.admitHow;
    const stat = how === 'susi' ? null : 'inquiry';
    const parts = [];
    let b = 0;
    if (how === 'susi') { const pf = Math.min(3, Math.floor((S.portfolio || []).length / 4)); b += pf; parts.push(`진로 포트폴리오 ${pf}`); const d = Math.floor((S.stats.detail) / 30); b += d; parts.push(`꼼꼼함 ${S.stats.detail}점 → ${d}`); }
    else { const s = Math.floor(S.stats.inquiry / 25); b += s; parts.push(`탐구력 ${S.stats.inquiry}점 → ${s}`); }
    return { title: how === 'susi' ? '수시 (학생부·면접)' : '정시 (수능)', icon: '📝', target: y.major === '의예과' ? 8 : y.major === '교육대학교' ? 7 : 5, bonus: b, parts };
  }
  if (kind === 'asian') {
    const s = Math.floor(S.stats[job(S.dream).main] / 25);
    return { title: S.dream === 'gamer' ? '아시안게임 e스포츠 국가대표 결승' : '아시안게임 결승', icon: '🥇', target: 8, bonus: s, parts: [`${statName(job(S.dream).main)} ${S.stats[job(S.dream).main]}점 → ${s}`] };
  }
  if (kind === 'mil') {
    const sp = MIL_SPECIAL.find(m => m.id === y.milTry), s = Math.floor(S.stats[sp.stat] / 25);
    return { title: `${sp.name} 선발`, icon: '🪖', target: 7, bonus: s, parts: [`${statName(sp.stat)} ${S.stats[sp.stat]}점 → ${s}`] };
  }
  // 꿈 직업 도전
  const jid = y.examJob || S.dream || 'office';
  const j = job(jid), parts = [];
  let b = Math.floor(S.stats[j.main] / 25); parts.push(`${statName(j.main)} ${S.stats[j.main]}점 → ${b}`);
  if (canDo(j)) { b += 1; parts.push('준비 완료 1'); }
  const exp = typeof careerDone === 'function' ? careerDone(jid).length : 0;
  if (exp >= 3) { b += 1; parts.push('꿈 경험 1'); }
  if ((S.portfolio || []).length >= 10) { b += 1; parts.push('포트폴리오 1'); }
  if (!pathOk(y.path, jid)) { b -= 2; parts.push('다른 길로 도전 -2'); }
  if (y.tries) { b += 1; parts.push('다시 도전 1'); }
  if (y.failNote) { b += 1; parts.push('실패 노트 1'); }
  if (y.alt) { b += 1; parts.push('비슷한 직업 1'); }
  return { title: j.road[4], icon: j.icon, target: ['doctor', 'lawyer', 'athlete', 'gamer'].includes(jid) ? 9 : jid === 'office' ? 7 : 8, bonus: b, parts, jid };
}
function yaRollStart(kind) {
  S.ya.roll = { kind, r: null };
  S.phase = 'yaRoll'; save(); render();
}
function yaRoll() {
  const R = S.ya.roll; if (R.r) return;
  const info = examInfo(R.kind);
  R.r = rnd(6) + 1; R.win = R.r + info.bonus >= info.target;
  save(); refreshPlay();
}
function yaRollDone() {
  const y = S.ya, R = y.roll, info = examInfo(R.kind), win = R.win;
  y.roll = null;
  if (R.kind === 'admit') {
    if (win) { S.rep.msgs.push(`🎉 ${y.major}에 합격했다!`); S.log.push({ age: 20, t: `🎉 ${y.major} 합격` }); }
    else { S.phase = 'yaAdmitFail'; save(); render(); return; }
    return yaBeginYears();
  }
  if (R.kind === 'asian') {
    if (win) { S.flags.altService = true; if (y.mil) { y.mil = null; y.focusYears = [1, 2]; } S.log.push({ age: 20, t: '🥇 아시안게임 금메달 · 체육요원으로 대체 복무' }); S.rep.msgs.push('🥇 아시안게임 금메달! 체육요원으로 복무하며 선수 생활을 이어 간다.'); portAdd('🥇 아시안게임 금메달'); addLife('happy', 8); }
    else { S.rep.msgs.push('🥈 아쉽게 은메달. 국가대표로 뛴 경험은 큰 힘이 됐다.'); addStat(job(S.dream).main, 3); portAdd('🥈 아시안게임 국가대표'); }
    if (y.t === y.jobDayT && !y.dayDone) { S.phase = 'yaDayPick'; save(); render(); return; }
    return yaPickEvent();
  }
  if (R.kind === 'mil') {
    const sp = MIL_SPECIAL.find(m => m.id === y.milTry);
    if (win) { y.mil.kind = sp.id; S.rep.msgs.push(`🪖 ${sp.name}에 뽑혔다! ${sp.story}`); if (sp.job) discover(sp.job); portAdd(`🪖 ${sp.name}`); S.log.push({ age: yaAge(), t: `🪖 ${sp.name}로 복무` }); }
    else { y.mil.kind = 'normal'; S.rep.msgs.push(`🪖 ${sp.name}에는 아쉽게 뽑히지 않아 일반병으로 복무한다. 어디서든 배울 것이 있다.`); S.log.push({ age: yaAge(), t: '🪖 일반병으로 복무' }); }
    return yaDeal();
  }
  // 꿈 직업 도전 결과
  const jid = info.jid;
  if (win) {
    y.job = jid === 'office' ? 'office' : jid; y.workYears = 0; y.prep = false;
    const later = YA_JOB[jid] && YA_JOB[jid].later;
    S.log.push({ age: yaAge(), t: `🏅 ${info.title} 합격${jid !== 'office' ? ` · ${job(jid).name}의 길` : ''}` });
    S.rep.msgs.push(`🏅 ${info.title}에 합격했다!${later ? ` ${later}` : ''}`);
    portAdd(`🏅 ${info.title} 합격`);
    if (jid !== 'office') discover(jid);
    addLife('happy', 8);
    if (typeof moment === 'function') moment(jid !== 'office' ? job(jid).icon : '💼', `${info.title} 합격!`, y.tries ? `${y.tries + 1}번째 도전 끝에 이뤘어요. 포기하지 않은 내가 자랑스러워요.` : `${yaAge()}살, 꿈의 문이 열렸어요.`);
    const fe = S.feed[S.feed.length - 1]; if (fe) fe.lines.push(`🏅 ${info.title}에 합격했다!`);
    return yaNextYear();
  }
  y.tries = (y.tries || 0) + 1; y.failStep = 0;
  const fe = S.feed[S.feed.length - 1]; if (fe) fe.lines.push(`😢 ${info.title}에 아쉽게 떨어졌다.`);
  S.phase = 'yaFail'; save(); render();
}
function yaBeginYears() {
  S.ya.t = 0;
  flash('진로 준비', '20살', yaLabel());
  yaStartYear();
}
// 비슷한 직업: 같은 주 능력치거나 보조 능력치가 맞는 직업 2개
function altJobs(jid) {
  const j = job(jid);
  return JOBS.filter(x => x.id !== jid && (x.main === j.main || x.main === j.sub)).sort((a, b) => fit(b) - fit(a)).slice(0, 2).map(x => x.id);
}

// ---------- 군 복무 ----------
const MIL_SPECIAL = [
  { id: 'cook', name: '조리병', stat: 'creative', job: 'chef', story: '부대 식당에서 수백 명의 밥을 책임진다.' },
  { id: 'medic', name: '의무병', stat: 'care', job: 'nurse', story: '의무실에서 아픈 동료들을 돌본다.' },
  { id: 'drone', name: '드론병', stat: 'detail', job: 'drone', story: '드론을 날려 넓은 지역을 살핀다.' },
  { id: 'it', name: '정보통신병', stat: 'inquiry', job: 'ai', story: '부대 통신망과 컴퓨터를 관리한다.' },
];

// ---------- 끝: 엔딩으로 ----------
function yaFinish() {
  const y = S.ya;
  y.t = YA_YEARS - 1;
  y.result = y.job ? (y.job === 'office' ? 'office' : 'job') : 'still';
  S.log.push({ age: 25, t: y.job && y.job !== 'office' ? `💼 첫 직업: ${job(y.job).name}` : y.job ? '💼 회사에 다니며 꿈을 준비 중' : '🌱 꿈을 향해 계속 준비 중' });
  finish();
}

// ---------- 화면 ----------
function yaEffChips(d) {
  const out = [];
  for (const k in d.st || {}) out.push(`${statIcon(k)}${d.st[k] > 0 ? '+' : ''}${d.st[k]}`);
  for (const k in d.life || {}) out.push(`${LIFE.find(l => l.id === k).icon}${d.life[k] > 0 ? '+' : ''}${d.life[k]}`);
  if (d.dream) out.push(`🎯+${d.dream}`);
  if (d.cash) out.push(`💰${d.cash > 0 ? '+' : ''}${won(d.cash)}`);
  if (d.cost) out.push(`💸${won(d.cost)}`);
  if (d.save) out.push(`🏦 적금 ${won(d.save)}`);
  return out.join(' ');
}
Object.assign(PHASES, {
  yaValues() {
    const sel = S.ya.values;
    return `<div class="card event-card"><div class="ic">🧭</div><h2>고등학교를 졸업했어요! 일을 고를 때 무엇이 가장 중요한가요?</h2>
      <p>2개를 골라요. 정답은 없어요.</p>
      <div class="choice-grid">${YA_VALUES.map(v => `<button class="choice ${sel.includes(v.id) ? 'on' : ''}" data-a="yaVal" data-v="${v.id}"><span class="ic">${v.icon}</span>${v.name}<small style="display:block" class="muted">${v.desc}</small></button>`).join('')}</div>
      <button class="btn orange" style="margin-top:16px" data-a="yaValGo" ${sel.length === 2 ? '' : 'disabled'}>이 가치로 정하기</button></div>`;
  },
  yaPath() {
    const dj = S.dream ? job(S.dream) : null;
    const ex = S.flags.hsSkill ? '특성화고에서 배운 기술로 바로 취업하는 친구도 많아요.' : S.flags.hsSci ? '과학고 친구들은 대부분 이공계 대학에 가요.' : '';
    return `<div class="card event-card"><div class="ic">🛤️</div><h2>졸업 후 어떤 길로 갈까요?</h2>
      <p>${dj ? `꿈은 <b>${dj.icon} ${dj.name}</b>. 이 꿈은 ${yaJob(S.dream).ways.map(w => YA_PATHS[w].name).join(', ')} 길로 갈 수 있어요.` : '아직 꿈이 없다면 여러 길을 경험하며 찾아도 괜찮아요.'} ${ex}</p>
      <div class="answer-list">${yaPathOpts().map(p => { const P = YA_PATHS[p]; const ok = pathOk(p, S.dream);
        return `<button class="choice" data-a="yaPath" data-v="${p}">${P.icon} ${P.name}<small>${P.desc}${S.dream && !ok ? ' · 이 길로는 꿈 직업에 바로 도전하기 어려워요(조금 돌아가요)' : S.dream ? ' · 꿈으로 가는 길이에요' : ''}</small></button>`; }).join('')}</div></div>`;
  },
  yaUni() {
    const y = S.ya;
    const near = typeof placeShort === 'function' ? placeShort() : '집';
    return `<div class="card event-card"><div class="ic">🏫</div><h2>${y.major}에 지원해요</h2>
      <h3>어떤 대학에 지원할까요?</h3>
      <div class="choice-grid">
        <button class="choice ${y.away === false ? 'on' : ''}" data-a="yaAway" data-v="0"><span class="ic">🏡</span>${near} 근처 대학<small style="display:block" class="muted">집에서 다녀요. 생활비가 적게 들어요.</small></button>
        <button class="choice ${y.away === true ? 'on' : ''}" data-a="yaAway" data-v="1"><span class="ic">🏙️</span>다른 도시 대학<small style="display:block" class="muted">자취해요. 생활비가 들지만 새로운 경험이 많아요.</small></button></div>
      <h3 style="margin-top:14px">어떤 방법으로 지원할까요?</h3>
      <div class="choice-grid">
        <button class="choice ${y.admitHow === 'susi' ? 'on' : ''}" data-a="yaHow" data-v="susi"><span class="ic">📂</span>수시<small style="display:block" class="muted">학생부와 진로 포트폴리오·면접으로 (포트폴리오 ${(S.portfolio || []).length}개)</small></button>
        <button class="choice ${y.admitHow === 'jeongsi' ? 'on' : ''}" data-a="yaHow" data-v="jeongsi"><span class="ic">✏️</span>정시<small style="display:block" class="muted">수능 점수로 (탐구력 ${S.stats.inquiry})</small></button></div>
      <button class="btn orange" style="margin-top:16px" data-a="yaUniGo" ${y.away != null && y.admitHow ? '' : 'disabled'}>원서 내기</button></div>`;
  },
  yaAdmitFail() {
    const y = S.ya;
    return `<div class="card event-card"><div class="ic">📮</div><h2>${y.major}에는 아쉽게 떨어졌어요</h2><p>입시는 한 번으로 끝나지 않아요. 어떻게 할까요?</p>
      <div class="answer-list">
        <button class="choice" data-a="yaAdmit" data-v="retry">1년 더 준비해서 다시 도전한다 (재수)<small>1년 늦게 시작하지만 같은 전공에 다시 도전해요</small></button>
        <button class="choice" data-a="yaAdmit" data-v="other">합격한 다른 대학의 같은 학과로 간다<small>바로 대학 생활을 시작해요</small></button>
        <button class="choice" data-a="yaAdmit" data-v="college">전문대학에서 실습 위주로 배운다<small>${pathOk('college', S.dream) ? '꿈으로 가는 다른 길이에요' : '꿈 직업은 조금 돌아가야 해요'}</small></button></div></div>`;
  },
  yaMil() {
    const opts = MIL_SPECIAL;
    const athlete = S.dream === 'athlete' && S.stats.body >= 70;
    return `<div class="card event-card"><div class="ic">🪖</div><h2>군 복무를 시작해요 (1년 6개월)</h2><p>대부분 일반병이에요. 특기병은 뽑히기 어려워요.</p>
      <div class="answer-list">
        <button class="choice" data-a="yaMilPick" data-v="normal">일반병으로 복무한다<small>체력·꼼꼼함·인간관계가 자라요</small></button>
        ${athlete ? '<button class="choice" data-a="yaMilPick" data-v="sangmu">국군체육부대(상무)에 지원한다<small>복무하면서 선수 생활을 이어 가요</small></button>' : ''}
        ${opts.map(m => `<button class="choice" data-a="yaMilPick" data-v="${m.id}">${m.name}에 지원한다<small>🎲 ${statIcon(m.stat)}${statName(m.stat)} 판정 · ${m.story}</small></button>`).join('')}</div></div>`;
  },
  yaFocus() {
    return `<div class="card event-card"><div class="ic">🧭</div><h2>올해 가장 집중할 경험을 하나 골라요</h2><p>군 복무를 하지 않는 2년 동안 해마다 하나씩 골라요.</p>
      <div class="answer-list">${YA_FOCUS.map(f => `<button class="choice" data-a="yaFocus" data-v="${f.id}">${f.icon} ${f.name}<small>${yaEffChips(f)}${f.cost && !canPay(f.cost) ? ' · 돈이 모자라면 대출을 받아요' : ''}</small></button>`).join('')}</div></div>`;
  },
  yaPlan() {
    const y = S.ya, en = yaEnergy(), sel = UI.yaPick || [];
    return `<div class="card"><h2>${yaAge()}살 · ${yaLabel()}</h2><p class="muted">올해 할 일을 ${en}개 골라요.${en === 3 ? ' (건강해서 하나 더!)' : ''} 돈을 벌면 몸이 지치고, 쉬면 돈이 안 모여요.</p>
      <div class="choice-grid">${y.hand.map(id => { const d = yaCard(id), on = sel.includes(id);
        return `<button class="choice ${on ? 'on' : ''}" data-a="yaPick" data-v="${id}"><span class="ic">${d.icon}</span>${d.name}${d.task ? '<small style="display:block;color:var(--brand)">내 직업의 일</small>' : ''}<small style="display:block" class="muted">${yaEffChips(d)}</small></button>`; }).join('')}</div>
      <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn orange" data-a="yaPlanGo" ${sel.length >= Math.min(en, y.hand.length) ? '' : 'disabled'}>${sel.length < Math.min(en, y.hand.length) ? `${Math.min(en, y.hand.length) - sel.length}개 더 골라요` : '1년 보내기 ▶'}</button></div></div>`;
  },
  yaEvent() {
    const y = S.ya, ev = YA_EVENTS.find(e => e.id === y.ev), fr = S.friends[y.evFriend];
    const f = t => yaFill(t).replace(/\{friend\}/g, fr ? fr.name : '친구').replace(/\{hope\}/g, S.parentHope ? job(S.parentHope).name : '');
    return `<div class="card event-card"><div class="ic">${ev.icon}</div><h2>${f(ev.title)}</h2>
      <div class="answer-list">${ev.choices.map((c, i) => { const ok = !c.req || c.req();
        return `<button class="choice ${ok ? '' : 'locked'}" data-a="yaChoose" data-v="${i}" ${ok ? '' : 'disabled'}>${f(c.t)}${ok ? (typeof effPreview === 'function' ? effPreview(c.e) : '') : `<small>🔒 ${c.reqText}</small>`}</button>`; }).join('')}</div></div>`;
  },
  yaRoll() {
    const R = S.ya.roll, info = examInfo(R.kind);
    const res = R.r ? `<div class="dice-math">🎲 ${R.r} + 보너스 ${info.bonus} = <b>${R.r + info.bonus}</b> (목표 ${info.target} 이상)</div>
      <h2>${R.win ? '🎉 합격!' : '아쉽게 떨어졌어요'}</h2><button class="btn orange" data-a="yaRollDone">계속</button>` :
      `<p class="muted">보너스: ${info.parts.join(' + ')} = <b>+${info.bonus}</b><br><small>능력치는 25점마다 보너스 1이에요.</small></p><button class="btn orange" data-a="yaRoll">🎲 주사위 굴리기</button>`;
    return `<div class="card event-card"><div class="ic">${info.icon}</div><h2>${info.title}</h2><div class="dice">${R.r ? dieFace(R.r) : '🎲'}</div>${res}</div>`;
  },
  yaFail() {
    const y = S.ya, jid = y.examJob || S.dream, alts = jid && jid !== 'office' ? altJobs(jid) : [];
    const canRetry = y.t < YA_YEARS - 1, jn = jid && jid !== 'office' ? job(jid).name : '회사';
    const bf = S.bf != null && S.friends[S.bf] ? S.friends[S.bf] : S.friends.slice().sort((a, b) => b.score - a.score)[0];
    if (!y.failStep) {
      return `<div class="card event-card fail-scene"><div class="ic">📄</div><h2>${jid && jid !== 'office' ? job(jid).road[4] : '입사 시험'} 결과 발표 날</h2>
        <p class="fail-line">합격자 명단을 한 줄 한 줄 내려 보았다.<br><b>내 이름은 없었다.</b></p>
        ${bf ? `<div class="msg" style="text-align:left"><b>💬 ${bf.name}</b> "괜찮아. 네가 얼마나 열심히 했는지 내가 다 알아. 오늘은 떡볶이 먹자."</div>` : ''}
        <div class="msg" style="text-align:left"><b>🏠 가족</b> "떨어진 게 끝이 아니야. ${y.tries >= 2 ? '세 번째 도전도, 다른 길도 다 응원해.' : '어떤 길을 고르든 우리는 네 편이야.'}"</div>
        <p class="muted">그날 밤, 일기장을 펼쳤어요. 무엇을 쓸까요?</p>
        <div class="answer-list">
          <button class="choice" data-a="yaFailMood" data-v="cry">"너무 속상하다." 솔직한 마음을 그대로 쓴다<small>😊 마음이 조금 가벼워져요</small></button>
          <button class="choice" data-a="yaFailMood" data-v="note">부족했던 점과 다음 계획을 적는다 (실패 노트)<small>🎲 다시 도전할 때 보너스 +1</small></button>
          <button class="choice" data-a="yaFailMood" data-v="look">${jn}과(와) 비슷한 다른 일을 찾아 적어 본다<small>🔎 다른 길의 하루를 미리 볼 수 있어요</small></button></div></div>`;
    }
    const peek = id => { const d = JOB_DAY[id]; return d ? `<small>🪪 그 길의 하루: ${d[0][0]}</small>` : ''; };
    return `<div class="card event-card"><div class="ic">🌱</div><h2>실패가 아니라 길을 고르는 순간이에요</h2>
      <p>${jn}의 꿈은 사라지지 않아요. 다시 도전할 수도, 비슷한 일에서 꿈을 이룰 수도 있어요.</p>
      <div class="answer-list">
        ${canRetry ? `<button class="choice" data-a="yaFailPick" data-v="retry">1년 더 준비해서 다시 도전한다<small>다음 해 주사위 보너스 +${y.failNote ? 2 : 1}${y.failNote ? ' (실패 노트 포함)' : ''}</small></button>` : '<button class="choice" data-a="yaFailPick" data-v="later">26살에 다시 도전하기로 계획을 세운다<small>진로 준비는 끝나도 꿈은 이어져요</small></button>'}
        ${!y.alt ? alts.map(a => `<button class="choice" data-a="yaFailPick" data-v="alt:${a}">비슷한 직업 ${job(a).icon} ${job(a).name}에 도전한다<small>${job(a).road[4]} · 가치 맞음 ${starTxt(Math.min(3, Math.round(valMatch(a) / 2)))}</small>${y.failMood === 'look' ? peek(a) : ''}</button>`).join('') : ''}
        <button class="choice" data-a="yaFailPick" data-v="work">회사에 들어가 일하면서 길을 찾는다<small>월급을 받으며 다음 기회를 준비해요. 꿈의 기회는 나중에도 찾아와요</small></button></div></div>`;
  },
  yaDayPick() {
    const ids = [S.dream, ...(S.dream ? altJobs(S.dream) : shuffle(JOBS).slice(0, 2).map(j => j.id))].filter(Boolean).slice(0, 3);
    while (ids.length < 3) { const j = pick(JOBS).id; if (!ids.includes(j)) ids.push(j); }
    return `<div class="card event-card"><div class="ic">🪪</div><h2>직업 하루 체험! 어떤 일터에서 하루를 보내 볼까요?</h2>
      <p>실제 일하는 사람 옆에서 아침부터 저녁까지 함께해요.</p>
      <div class="choice-grid">${ids.map(id => `<button class="choice" data-a="yaDay" data-v="${id}"><span class="ic">${job(id).icon}</span>${job(id).name}${id === S.dream ? '<small style="display:block" class="muted">지금 꿈</small>' : ''}</button>`).join('')}</div></div>`;
  },
  yaDay() {
    const y = S.ya, d = JOB_DAY[y.day.job], j = job(y.day.job), step = y.day.step;
    if (step < 3) {
      const [sit, a, b] = d[step];
      return `<div class="card event-card"><div class="ic">${j.icon}</div><small class="muted">${j.name} 하루 체험 · ${['아침', '낮', '저녁'][step]}</small><h2>${sit}</h2>
        ${y.day.lines.map(l => `<div class="msg">${l}</div>`).join('')}
        <div class="answer-list"><button class="choice" data-a="yaDayStep" data-v="0">${a}</button><button class="choice" data-a="yaDayStep" data-v="1">${b}</button></div></div>`;
    }
    return `<div class="card event-card"><div class="ic">${j.icon}</div><h2>${j.name}의 하루가 끝났어요</h2>
      ${y.day.lines.map(l => `<div class="msg">${l}</div>`).join('')}
      <p>😊 좋았던 점: ${d[3]}<br>😓 힘든 점: ${d[4]}</p><h3>이 일이 나와 맞을까요?</h3>
      <div class="answer-list">
        <button class="choice" data-a="yaDayEnd" data-v="yes">${S.dream === y.day.job ? '역시 내 꿈이 맞아! 더 열심히 준비한다' : `${j.name}을(를) 새 꿈으로 정한다`}</button>
        <button class="choice" data-a="yaDayEnd" data-v="no">${S.dream && S.dream !== y.day.job ? `좋은 경험이었지만 지금 꿈(${job(S.dream).name})을 이어 간다` : '힘든 점도 알았으니 조금 더 생각해 본다'}</button></div></div>`;
  },
});
Object.assign(ACTIONS, {
  yaVal(v) { const s = S.ya.values, i = s.indexOf(v); if (i >= 0) s.splice(i, 1); else if (s.length < 2) s.push(v); else { s.shift(); s.push(v); } refreshPlay(); },
  yaValGo() { S.log.push({ age: 20, t: `🧭 중요한 가치: ${S.ya.values.map(v => YA_VALUES.find(x => x.id === v).name).join(', ')}` }); S.phase = 'yaPath'; save(); render(); },
  yaPath(v) {
    const y = S.ya; y.path = v;
    if (v === 'uni') { y.major = S.dream && pathOk('uni', S.dream) ? yaJob(S.dream).major : '자유전공학부'; y.away = null; y.admitHow = null; S.phase = 'yaUni'; save(); render(); return; }
    if (v === 'college') y.away = false;
    yaStartPath(v);
    if (v === 'pro') { y.examJob = S.dream; return yaRollStart('exam'); }
    yaBeginYears();
  },
  yaAway(v) { S.ya.away = v === '1'; refreshPlay(); },
  yaHow(v) { S.ya.admitHow = v; refreshPlay(); },
  yaUniGo() { yaStartPath('uni'); yaRollStart('admit'); },
  yaAdmit(v) {
    const y = S.ya;
    if (v === 'retry') { y.prep = true; y.examT = Math.min(5, y.examT + 1); y.retryAdmit = true; S.log.push({ age: 20, t: '📖 재수를 결심함' }); }
    if (v === 'other') S.rep.msgs.push(`🏫 다른 대학 ${y.major}에 입학했다. 어느 대학이든 내가 하기 나름이다.`);
    if (v === 'college') { y.path = 'college'; y.away = false; y.major = S.dream && pathOk('college', S.dream) ? yaJob(S.dream).major : '실무학과'; yaStartPath('college'); }
    yaBeginYears();
  },
  yaMilPick(v) {
    const y = S.ya;
    if (v === 'normal') { y.mil.kind = 'normal'; S.log.push({ age: yaAge(), t: '🪖 일반병으로 입대' }); return yaDeal(); }
    if (v === 'sangmu') { y.mil.kind = 'sangmu'; S.log.push({ age: yaAge(), t: '🪖 국군체육부대(상무) 입대' }); portAdd('🪖 상무 선수'); applyEff({ dream: 4 }); return yaDeal(); }
    y.milTry = v; yaRollStart('mil');
  },
  yaFocus(v) {
    const f = YA_FOCUS.find(x => x.id === v);
    yaApply(f); S.rep.stories.push(`${f.icon} ${yaFill(f.story)}`);
    (S.ya.focusDone = S.ya.focusDone || []).push(v);
    yaDeal();
  },
  yaPick(v) { const p = UI.yaPick || (UI.yaPick = []), i = p.indexOf(v); if (i >= 0) p.splice(i, 1); else if (p.length < yaEnergy()) p.push(v); else toast('올해는 여기까지! 하나를 빼 보세요'); refreshPlay(); },
  yaPlanGo() { yaPlanGo(); },
  yaChoose(v) { yaChoose(+v); },
  yaRoll() { yaRoll(); },
  yaRollDone() { yaRollDone(); },
  yaFailMood(v) {
    const y = S.ya; y.failStep = 1; y.failMood = v;
    if (v === 'cry') { addLife('happy', 4); S.rep.msgs.push('📔 일기장에 속상한 마음을 다 쏟아 냈다. 쓰고 나니 조금 가벼워졌다.'); }
    if (v === 'note') { y.failNote = true; addStat('detail', 2); S.rep.msgs.push('📔 실패 노트를 썼다. 다음엔 무엇을 바꿀지 알 것 같다.'); }
    if (v === 'look') { addStat('inquiry', 2); S.rep.msgs.push('📔 비슷한 일을 찾아 적어 보니 길이 하나가 아니었다.'); }
    save(); refreshPlay();
  },
  yaFailPick(v) {
    const y = S.ya;
    if (v === 'retry') { y.prep = !y.job; y.examT = y.t + 1; S.log.push({ age: yaAge(), t: '💪 다시 도전하기로 함' }); return yaNextYear(); }
    if (v === 'later') { y.later = true; S.log.push({ age: 25, t: '🗓️ 26살에 다시 도전하기로 계획' }); return yaNextYear(); }
    if (v === 'work') { y.job = 'office'; y.workYears = 0; y.prep = false; S.log.push({ age: yaAge(), t: '💼 회사에 들어가 일하며 길을 찾음' }); return yaNextYear(); }
    if (v.startsWith('alt:')) { y.alt = true; y.examJob = v.slice(4); discover(y.examJob); S.log.push({ age: yaAge(), t: `🔀 비슷한 직업 ${job(y.examJob).name}에 도전` }); return yaRollStart('exam'); }
  },
  yaDay(v) { S.ya.day = { job: v, step: 0, lines: [] }; discover(v); S.phase = 'yaDay'; save(); render(); },
  yaDayStep(v) {
    const y = S.ya, j = job(y.day.job), d = JOB_DAY[y.day.job][y.day.step];
    addStat(v === '0' ? j.main : j.sub, 2);
    y.day.lines.push(`✔️ ${d[+v + 1]}`);
    y.day.step++; save(); refreshPlay();
  },
  yaDayEnd(v) {
    const y = S.ya, jid = y.day.job;
    y.dayDone = true;
    portAdd(`🪪 ${job(jid).name} 하루 체험`);
    S.rep.stories.push(`🪪 ${job(jid).name} 하루 체험: ${y.day.lines.map(l => l.replace('✔️ ', '')).join(' → ')}`);
    if (v === 'yes') {
      if (S.dream === jid) { applyEff({ dream: 3 }); S.rep.msgs.push('🎯 하루 체험으로 꿈이 더 단단해졌다.'); }
      else { setDream(jid, '직업 하루 체험을 하고'); }
    } else S.rep.msgs.push('🤔 일의 좋은 점과 힘든 점을 함께 알게 됐다.');
    S.log.push({ age: yaAge(), t: `🪪 ${job(jid).name} 하루 체험` });
    y.day = null;
    yaPickEvent();
  },
});

// ---------- 엔딩에 붙일 카드 ----------
function yaEndCard() {
  const y = S.ya; if (!y) return '';
  const P = YA_PATHS[y.path] || { icon: '', name: '' };
  const fj = y.job && y.job !== 'office' ? job(y.job) : null;
  const vals = y.values.map(v => YA_VALUES.find(x => x.id === v));
  const st = fj ? valStars(fj.id) : null;
  const mil = y.mil ? (y.mil.kind === 'normal' ? '일반병' : y.mil.kind === 'sangmu' ? '상무 선수' : (MIL_SPECIAL.find(m => m.id === y.mil.kind) || {}).name) : null;
  const focus = (y.focusDone || []).map(id => YA_FOCUS.find(f => f.id === id).name);
  return `<div class="card ya-end"><h3>🛤️ 나의 진로 준비 (20~25살)</h3>
    <div>${P.icon} ${P.name}${y.major ? ` · ${y.major}` : ''}${y.away ? ' (자취)' : ''}</div>
    ${mil ? `<div>🪖 군 복무: ${mil}</div>` : S.flags.altService ? '<div>🥇 체육요원 대체 복무</div>' : focus.length ? `<div>🧭 집중 경험: ${focus.join(', ')}</div>` : ''}
    ${fj ? `<p style="font-weight:700;color:var(--good)">💼 첫 직업: ${fj.icon} ${fj.name}${YA_JOB[fj.id] && YA_JOB[fj.id].later ? `<br><span class="muted" style="font-weight:400">${YA_JOB[fj.id].later}</span>` : ''}</p>`
      : y.job ? '<p>💼 회사에 다니며 다음 기회를 준비하고 있어요.</p>' : `<p>🌱 ${S.dream ? `${job(S.dream).name}의 꿈을 향해` : '나에게 맞는 일을 찾아'} 계속 준비하고 있어요. 늦어도 괜찮아요.</p>`}
    <div class="muted" style="font-size:15px">🧭 내가 고른 가치: ${vals.map(v => `${v.icon} ${v.name}`).join(', ')}</div>
    ${st ? `<div style="font-size:15px">${vals.map(v => `${v.name} ${starTxt(st[v.id])}`).join(' · ')}</div>` : ''}
    ${S.wallet.debt ? `<div class="muted" style="font-size:14px">💳 남은 학자금 대출 ${won(S.wallet.debt)}: 취업하면 월급에서 조금씩 갚아요.</div>` : ''}</div>`;
}
