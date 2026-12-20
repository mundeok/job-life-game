// 직업 생활 (26~35살 1년 = 1턴 10턴, 36~59살 2년 = 1턴 12턴) + 은퇴 후 (60살~, 3년 = 1턴, 8턴) + 따뜻한 마무리
// 직업 생활: 해마다 손패에서 할 일 고르기(그 직업에서 실제로 하는 일 + 새 기술·후배·가족·건강·돈) → 이야기 1개 → 2년 결산(월급·승진)
// 기획서 6장(직업별 고충), 9장(은퇴 후), 10장(가족: 결혼·아이는 선택, 성별 상관없음), 12장(돈) 기준. 돈 값은 게임용 대략값.

const WK_TURNS = 22, RT_TURNS = 8;
// 큰 프로젝트 성과(2026-12-19: 한 판 3번까지만 묻게 줄이면서(prolink.js) 한 번의 무게를 키움 → 최고 단계 비율 유지)
const WK_PROJ_PERF = { win: 9, fail: 5 };
// 첫 10년(26~35살)은 1년 = 1턴, 그 뒤는 2년 = 1턴 (2026-11-24 사용자 결정)
const wkAgeAt = t => t < 10 ? 26 + t : 36 + (t - 10) * 2;
const wkAge = () => wkAgeAt(S.wk.t);
const wkYrs = () => S.wk && S.wk.t < 10 ? 1 : 2;
const wkSpan = () => wkYrs() === 1 ? `${wkAge()}살` : `${wkAge()}~${wkAge() + 1}살`;
// 은퇴한 나이(base)부터 81살 무렵까지 8턴(2026-12-18: 직업마다 정년이 달라 base가 56~70살, 60살이면 3년 = 1턴)
const rtAgeAt = t => Math.round(((S.rt && S.rt.base) || 60) + t * ((S.rt && S.rt.step) || 3));
const rtAge = () => rtAgeAt(S.rt.t);
const OFFICE = { id: 'office', name: '회사원', icon: '🏢', main: 'detail', sub: 'lead', road: ['', '', '', '', '회사 입사'] };
const wjob = id => id === 'office' ? OFFICE : (typeof SIDE_JOBS !== 'undefined' && SIDE_JOBS[id]) || job(id);

// 직급 4단계 (게임용)
const WK_LEVELS = {
  athlete: ['신인 선수', '주전 선수', '팀의 주장', '국가대표'], police: ['순경', '경장·경사', '경위', '경찰서장'], firefighter: ['소방사', '소방교', '소방장·위', '소방서장'],
  smartfarm: ['새내기 농부', '스마트팜 운영자', '청년 농업 대표', '농업 법인 대표'], doctor: ['전공의(수련)', '전문의', '과장', '병원장'],
  biologist: ['연구원', '선임 연구원', '책임 연구원', '연구소장'], ai: ['주니어 개발자', '시니어 개발자', '기술 리더', '최고기술책임자'],
  gamer: ['연습생', '주전 선수', '팀의 에이스', '감독'], creator: ['새내기 크리에이터', '구독자 10만', '구독자 100만', '콘텐츠 회사 대표'],
  webtoon: ['신인 작가', '연재 작가', '인기 작가', '스튜디오 대표'], chef: ['막내 요리사', '파트 담당', '수석 요리사', '내 식당 주인'],
  teacher: ['교사', '부장 교사', '교감', '교장'], nurse: ['간호사', '책임 간호사', '수간호사', '간호부장'],
  socialworker: ['사회복지사', '팀장', '부장', '복지관장'], ceo: ['예비 창업가', '작은 회사 대표', '성장하는 회사 대표', '큰 회사 대표'],
  lawyer: ['새내기 변호사', '변호사', '경력 변호사', '법률 사무소 대표'], travel: ['여행 기획자', '팀장', '본부장', '여행 회사 대표'],
  politician: ['보좌관', '지방 의원', '국회의원', '대통령'], civil: ['9급 공무원', '7급 주무관', '팀장', '국장'],
  librarian: ['사서', '주임 사서', '자료실장', '도서관장'], drone: ['드론 조종사', '물류 관리자', '팀장', '드론 물류 회사 대표'],
  office: ['사원', '대리', '팀장', '임원'],
};
const WK_PERF = [10, 21, 35]; // 다음 단계까지 필요한 성과 (승진하면 0부터)
const WK_NEED = [50, 65, 85]; // 승진에 필요한 주 능력치 // 다음 단계까지 필요한 성과
// 연봉(만 원, 첫 단계) 게임용 대략값
const WK_PAY = { athlete: 4000, police: 3300, firefighter: 3300, smartfarm: 3000, doctor: 5000, biologist: 3800, ai: 4500, gamer: 3500, creator: 2800, webtoon: 3000, chef: 2800, teacher: 3300, nurse: 3600, socialworker: 2700, ceo: 3000, lawyer: 6000, travel: 3000, politician: 3500, civil: 3000, librarian: 2900, drone: 3200, office: 3200 };
const LEVEL_PAY = [1, 1.35, 1.75, 2.3];

// 그 직업에서 실제로 하는 일 (손패에 2장씩)
const WK_TASKS = {
  athlete: [['경기 출전', '🏟️', { body: 3 }, 3, '주말 경기에서 끝까지 뛰었다.'], ['전지훈련', '🏋️', { body: 2, detail: 1 }, 2, '겨울 전지훈련에서 체력을 끌어올렸다.'], ['팬 사인회', '✍️', { care: 2 }, 1, '어린이 팬이 사인을 받고 환하게 웃었다.']],
  police: [['동네 순찰', '🚓', { body: 2, care: 1 }, 2, '밤길을 순찰하며 가로등이 꺼진 곳을 신고했다.'], ['사건 수사', '🔎', { inquiry: 2, detail: 1 }, 3, 'CCTV를 하나하나 돌려 보며 단서를 찾았다.'], ['학교 안전 교육', '🏫', { lead: 2 }, 1, '초등학생들에게 길 안전 수업을 했다.']],
  firefighter: [['화재 출동', '🚒', { body: 3 }, 3, '연기 속에서 침착하게 사람들을 대피시켰다.'], ['구급 출동', '🚑', { care: 2, detail: 1 }, 2, '심폐소생술로 쓰러진 분을 도왔다.'], ['소방 시설 점검', '🧯', { detail: 3 }, 1, '시장 상가의 소화기를 하나하나 점검했다.']],
  smartfarm: [['온실 데이터 관리', '📊', { inquiry: 2, detail: 1 }, 2, '온도·습도 그래프를 보며 물 주는 시간을 바꿨다.'], ['새 품종 시험 재배', '🍅', { inquiry: 3 }, 3, '더위에 강한 토마토 품종을 시험했다.'], ['직거래 장터', '🧺', { lead: 2, care: 1 }, 1, '도시 장터에서 손님들에게 채소를 소개했다.']],
  doctor: [['외래 진료', '🩺', { care: 2, inquiry: 1 }, 2, '하루 50명의 환자를 진료했다.'], ['수술', '🏥', { detail: 3 }, 3, '여섯 시간 걸린 수술을 무사히 마쳤다.'], ['의학 논문 공부', '📚', { inquiry: 3 }, 1, '새 치료법 논문을 읽고 동료들과 나눴다.']],
  biologist: [['실험', '🧪', { inquiry: 3 }, 2, '세포 실험을 50번 반복했다.'], ['연구 논문 쓰기', '📝', { detail: 2, inquiry: 1 }, 3, '3년 연구를 논문으로 정리했다.'], ['학회 발표', '🎤', { lead: 2 }, 1, '외국 학회에서 연구를 발표했다.']],
  ai: [['새 기능 개발', '💻', { inquiry: 3 }, 3, '사람들이 쓰기 편한 AI 기능을 만들었다.'], ['오류 고치기', '🐞', { detail: 3 }, 2, '밤새 오류를 찾아 고쳤다.'], ['사용자 인터뷰', '🗣️', { care: 2 }, 1, '실제 사용자에게 불편한 점을 들었다.']],
  gamer: [['리그 경기', '🎮', { inquiry: 2, detail: 1 }, 3, '결승에서 마지막 한 판을 이겼다.'], ['팀 연습', '🧑‍💻', { detail: 2 }, 2, '하루 10시간 팀 전술을 맞췄다.'], ['팬 방송', '📺', { care: 1, creative: 1 }, 1, '팬들과 함께 게임 방송을 했다.']],
  creator: [['영상 기획·촬영', '🎬', { creative: 3 }, 3, '새 시리즈 첫 편을 찍었다.'], ['편집', '✂️', { detail: 2 }, 2, '자막과 효과를 꼼꼼하게 넣었다.'], ['구독자 소통', '💬', { care: 2 }, 1, '댓글에 하나하나 답을 달았다.']],
  webtoon: [['이번 화 그리기', '✏️', { creative: 3 }, 3, '마감 전에 이번 화를 완성했다.'], ['다음 이야기 구상', '🗒️', { creative: 2, inquiry: 1 }, 2, '다음 시즌 줄거리를 짰다.'], ['독자 사인회', '✍️', { care: 2 }, 1, '독자들이 내 캐릭터를 그려 왔다.']],
  chef: [['점심·저녁 장사', '🍳', { body: 2, detail: 1 }, 2, '하루 200그릇을 만들었다.'], ['새 메뉴 개발', '🥘', { creative: 3 }, 3, '제철 재료로 새 메뉴를 만들었다.'], ['후배 요리사 가르치기', '👨‍🍳', { lead: 1, care: 1 }, 1, '칼 쓰는 법부터 차근차근 알려 줬다.']],
  teacher: [['수업 준비와 수업', '📖', { care: 2, creative: 1 }, 2, '아이들이 직접 해 보는 수업을 만들었다.'], ['학급 운영', '🏫', { lead: 3 }, 3, '학급 회의로 반 규칙을 함께 정했다.'], ['학부모 상담', '☎️', { care: 2, detail: 1 }, 1, '아이의 좋은 점을 학부모님께 전했다.']],
  nurse: [['병동 간호', '💉', { care: 3 }, 2, '환자 30명의 상태를 꼼꼼히 살폈다.'], ['응급 처치', '🚑', { detail: 2, body: 1 }, 3, '응급 환자를 빠르게 처치했다.'], ['환자 교육', '🗣️', { care: 2 }, 1, '퇴원하는 환자에게 약 먹는 법을 알려 줬다.']],
  socialworker: [['가정 방문 상담', '🏠', { care: 3 }, 2, '홀로 사는 어르신 댁을 찾아가 이야기를 들었다.'], ['복지 프로그램 기획', '🗂️', { lead: 2, creative: 1 }, 3, '동네 아이들 공부방을 새로 열었다.'], ['지원 서류 정리', '📋', { detail: 2 }, 1, '도움이 필요한 가정의 지원 서류를 챙겼다.']],
  ceo: [['투자 설명회', '💼', { lead: 3 }, 3, '투자자들 앞에서 회사 계획을 발표했다.'], ['새 상품 회의', '💡', { creative: 2, lead: 1 }, 2, '직원들과 새 상품 아이디어를 모았다.'], ['직원 면담', '🤝', { care: 2 }, 1, '직원들의 고민을 한 명씩 들었다.']],
  lawyer: [['재판 변론', '⚖️', { lead: 3 }, 3, '법정에서 의뢰인의 억울함을 설명했다.'], ['사건 서류 검토', '📑', { detail: 3 }, 2, '천 쪽이 넘는 서류를 읽었다.'], ['무료 법률 상담', '🤲', { care: 2 }, 1, '주민센터에서 무료 법률 상담을 했다.']],
  travel: [['여행 상품 기획', '🗺️', { creative: 2, lead: 1 }, 3, '마을 주민이 안내하는 여행을 만들었다.'], ['현지 답사', '🧳', { body: 1, inquiry: 2 }, 2, '새 여행지를 직접 걸어 보았다.'], ['여행객 안내', '🚌', { care: 2 }, 1, '여행객들에게 마을 이야기를 들려주었다.']],
  politician: [['주민 의견 듣기', '👂', { care: 2, lead: 1 }, 2, '시장 골목을 돌며 상인들 이야기를 들었다.'], ['정책·법 만들기', '📜', { inquiry: 2, lead: 1 }, 3, '어린이 놀이터 안전 기준을 만들었다.'], ['토론회', '🎙️', { lead: 2 }, 1, '다른 의견을 가진 사람과 토론했다.']],
  civil: [['민원 처리', '🗃️', { care: 2, detail: 1 }, 2, '하루 40건의 민원을 처리했다.'], ['지역 사업 계획', '🏙️', { detail: 2, lead: 1 }, 3, '동네 공원 만들기 계획을 세웠다.'], ['새 제도 안내', '📢', { care: 1, detail: 1 }, 1, '어르신들께 새 제도를 쉽게 설명했다.']],
  librarian: [['독서 프로그램 운영', '📚', { care: 2, creative: 1 }, 2, '어린이 책 읽기 모임을 열었다.'], ['자료 정리·분류', '🏷️', { detail: 3 }, 2, '새 책 500권에 번호를 붙였다.'], ['디지털 자료실 만들기', '💾', { inquiry: 2 }, 3, '옛 신문을 디지털 자료로 바꿨다.']],
  drone: [['드론 배송', '📦', { detail: 2, body: 1 }, 2, '섬마을로 약과 택배를 날려 보냈다.'], ['비행 경로 설계', '🗺️', { inquiry: 2, detail: 1 }, 3, '더 안전한 하늘길을 설계했다.'], ['장비 정비', '🔧', { body: 2 }, 1, '드론 날개와 배터리를 점검했다.']],
  office: [['보고서 작성', '📄', { detail: 3 }, 2, '한 해 실적을 보고서로 정리했다.'], ['프로젝트 관리', '📈', { lead: 2, detail: 1 }, 3, '여러 부서와 함께 큰 프로젝트를 이끌었다.'], ['거래처 미팅', '🤝', { care: 2 }, 1, '거래처 담당자와 믿음을 쌓았다.']],
};
// 첫 직급(0단계)에는 신입에게 맞는 일로 바꿔 준다 (ROOKIE_TASKS는 polish.js)
function wkTasksNow(id, lv) { const base = WK_TASKS[id] || WK_TASKS.office, r = !lv && typeof ROOKIE_TASKS !== 'undefined' && ROOKIE_TASKS[id]; return r ? base.map((t, i) => r[i] || t) : base; }
// 모든 직업에 섞이는 카드
const WK_CARDS = [
  { id: 'w_over', name: '야근해서 성과 내기', icon: '🌙', perf: 3, life: { health: -6, happy: -2 }, story: '밤늦게까지 일해서 맡은 일을 먼저 끝냈다.' },
  { id: 'w_skill', name: '새 기술 배우기', icon: '🧑‍💻', perf: 1, st: { inquiry: 2 }, skill: 1, story: '새로 나온 AI 도구 쓰는 법을 배웠다.' },
  { id: 'w_junior', name: '후배 가르치기', icon: '🧑‍🏫', st: { care: 2, lead: 1 }, mentor: 1, story: '신입 후배에게 일을 차근차근 알려 줬다.' },
  { id: 'w_home', name: '정시 퇴근, 가족·친구와 저녁', icon: '🍲', life: { happy: 5, social: 4 }, story: '저녁 6시에 퇴근해서 소중한 사람들과 밥을 먹었다.' },
  { id: 'w_gym', name: '꾸준한 운동', icon: '🏃', st: { body: 1 }, life: { health: 7 }, story: '주 3번 운동을 빼먹지 않았다.' },
  { id: 'w_hobby', name: '취미 생활', icon: '🎸', st: { creative: 2 }, life: { happy: 5 }, story: '주말마다 밴드 연습실에 갔다.' },
  { id: 'w_save', name: '월급 일부 저축·투자', icon: '🏦', invest: 1, st: { detail: 1 }, story: '월급날마다 정해 둔 돈을 먼저 저축했다.' },
  { id: 'w_grad', name: '퇴근 후 대학원 공부', icon: '🎓', perf: 1, st: { inquiry: 3 }, life: { health: -3 }, study: 1, story: '퇴근 후 대학원 수업을 들었다.' },
  { id: 'w_vol', name: '주말 봉사', icon: '🤝', st: { care: 2 }, life: { social: 2 }, vol: 1, story: '주말마다 동네 무료 급식소에서 봉사했다.' },
  { id: 'w_kids', name: '아이와 시간 보내기', icon: '🧒', need: 'kids', life: { happy: 6 }, st: { care: 1 }, kidTime: 1, story: '아이 숙제를 봐 주고 함께 공원에 갔다.' },
  { id: 'w_parents', name: '부모님 찾아뵙기', icon: '👵', need: 'age45', life: { happy: 3, social: 2 }, filial: 1, story: '부모님과 함께 산책하며 옛날이야기를 들었다.' },
];

// 직업별 고충 (기획서 6장 표)
const WK_HARD = {
  athlete: ['중요한 경기를 앞두고 다쳤어요', [['재활에 집중한다', { life: { health: 8 }, perf: -1 }], ['후배에게 기회를 준다', { st: { care: 3 }, mentor: 1 }], ['코치와 무리 없는 복귀 계획을 세운다', { st: { detail: 2 }, life: { health: 4 } }]]],
  police: ['밤샘 잠복 근무가 이어져요', [['동료와 교대 시간을 나눈다', { life: { social: 3, health: 3 } }], ['틈틈이 체력 관리를 한다', { st: { body: 2 }, life: { health: 4 } }], ['가족에게 영상 통화를 한다', { life: { happy: 4 } }]]],
  firefighter: ['힘든 출동 뒤 마음이 무거워요', [['전문 상담을 받는다', { life: { happy: 6, health: 2 } }], ['동료들과 이야기를 나눈다', { life: { social: 4, happy: 2 } }], ['휴가를 내고 쉰다', { life: { health: 6 }, perf: -1 }]]],
  smartfarm: ['태풍이 온대요', [['온실 시설을 미리 점검한다', { st: { detail: 3 } }], ['농작물 재해 보험에 든다', { cash: -1000000, st: { detail: 1 } }], ['이웃 농가와 함께 대비한다', { life: { social: 4 }, st: { care: 1 } }]]],
  doctor: ['응급 환자가 몰려와 밤을 새웠어요', [['동료 의사와 나눠서 맡는다', { life: { social: 3 }, perf: 1 }], ['교대 후 꼭 잠을 챙긴다', { life: { health: 6 } }], ['끝까지 맡아서 지킨다', { perf: 2, life: { health: -4 } }]]],
  biologist: ['100번째 실험도 실패했어요', [['실험 방법을 바꿔 본다', { st: { inquiry: 3 } }], ['다른 연구자와 함께 한다', { life: { social: 3 }, perf: 1 }], ['잠깐 쉬며 생각을 정리한다', { life: { happy: 4, health: 2 } }]]],
  ai: ['새 기술이 나와 다시 공부해야 해요', [['주말에 새 기술을 공부한다', { st: { inquiry: 3 }, skill: 1 }], ['팀원과 나눠 배우고 서로 가르친다', { life: { social: 3 }, skill: 1 }], ['내가 잘하는 분야를 더 깊게 판다', { st: { detail: 2 }, perf: 1 }]]],
  gamer: ['연패로 팀 분위기가 나빠요', [['경기 영상을 함께 분석한다', { st: { inquiry: 2 }, perf: 1 }], ['팀원들과 솔직하게 대화한다', { life: { social: 4 } }], ['하루 푹 쉬고 다시 시작한다', { life: { health: 5, happy: 2 } }]]],
  creator: ['속상한 댓글이 달렸어요', [['응원 댓글에 집중한다', { life: { happy: 4 } }], ['잠시 쉬어 간다고 알린다', { life: { health: 4, happy: 2 }, perf: -1 }], ['주변 사람에게 도움을 청한다', { life: { social: 3, happy: 2 } }]]],
  webtoon: ['연재 마감이 코앞이에요', [['밤새 그려서 마감을 지킨다', { perf: 2, life: { health: -5 } }], ['독자에게 휴재를 알리고 쉰다', { life: { health: 5 }, perf: -1 }], ['어시스턴트와 일을 나눈다', { st: { lead: 2 }, cash: -1000000 }]]],
  chef: ['명절에도 가게를 열어야 해요', [['가족과 다른 날 모이기로 한다', { life: { happy: 2, social: 2 } }], ['직원들과 교대로 쉰다', { st: { lead: 2 }, life: { social: 2 } }], ['명절 특별 메뉴로 손님을 맞는다', { perf: 2, st: { creative: 1 } }]]],
  teacher: ['마음을 열지 않는 학생이 있어요', [['천천히 다가가 이야기를 듣는다', { st: { care: 3 } }], ['동료 교사와 상의한다', { life: { social: 2 }, st: { lead: 1 } }], ['상담 선생님과 함께 돕는다', { st: { care: 2, detail: 1 }, perf: 1 }]]],
  nurse: ['밤 근무가 계속돼 지쳤어요', [['수면 시간을 꼭 지킨다', { life: { health: 6 } }], ['동료들과 서로 돕는다', { life: { social: 4 } }], ['다른 부서로 옮겨 달라고 신청한다', { life: { happy: 3 }, perf: -1 }]]],
  socialworker: ['도와야 할 사람이 너무 많아요', [['팀원들과 사례를 나눠 맡는다', { life: { social: 3 }, perf: 1 }], ['나를 돌보는 시간을 갖는다', { life: { happy: 4, health: 3 } }], ['지역 기관과 연결해 함께 돕는다', { st: { lead: 2 } }]]],
  ceo: ['투자를 받지 못했어요', [['사업 계획을 고친다', { st: { detail: 2, inquiry: 1 } }], ['작게 다시 시작한다', { cash: -2000000, perf: 1 }], ['선배 창업가에게 조언을 듣는다', { life: { social: 3 }, st: { lead: 1 } }]]],
  lawyer: ['어려운 사건을 맡게 됐어요', [['자료를 꼼꼼히 조사한다', { st: { detail: 3 }, perf: 1 }], ['선배 변호사에게 조언을 듣는다', { life: { social: 2 }, st: { lead: 1 } }], ['팀을 꾸려 함께 맡는다', { st: { lead: 2 }, perf: 1 }]]],
  travel: ['날씨 때문에 여행이 취소됐어요', [['대신 갈 일정을 바로 만든다', { st: { creative: 2 }, perf: 1 }], ['온라인 여행 프로그램을 연다', { st: { inquiry: 2 } }], ['손님에게 솔직하게 알리고 환불한다', { st: { care: 2 }, life: { social: 2 } }]]],
  politician: ['약속한 일을 지키기 어려운 상황이에요', [['주민에게 솔직하게 설명한다', { st: { care: 2 }, life: { social: 2 } }], ['다른 방법을 찾아 본다', { st: { inquiry: 2 }, perf: 1 }], ['주민 의견을 다시 듣는다', { st: { care: 1, lead: 1 } }]]],
  civil: ['낯선 부서로 옮기게 됐어요', [['새 일을 처음부터 배운다', { st: { inquiry: 2 } }], ['전 부서 경험을 살린다', { st: { detail: 2 }, perf: 1 }], ['선배에게 인수인계를 꼼꼼히 받는다', { st: { detail: 1 }, life: { social: 2 } }]]],
  librarian: ['전자책이 늘며 도서관 이용자가 줄었어요', [['새 독서 프로그램을 기획한다', { st: { creative: 2 }, perf: 1 }], ['디지털 자료실을 만든다', { st: { inquiry: 2 }, skill: 1 }], ['학교와 함께 책 읽기 행사를 연다', { st: { lead: 2 } }]]],
  drone: ['강풍으로 배송이 밀렸어요', [['일정을 다시 짠다', { st: { detail: 2 } }], ['안전을 먼저 지킨다', { st: { care: 1 }, life: { health: 1 } }], ['바람에 강한 새 장비를 공부한다', { st: { inquiry: 2 }, skill: 1 }]]],
  office: ['맡은 프로젝트가 엎어질 위기예요', [['팀원들과 원인을 찾는다', { st: { inquiry: 2 }, perf: 1 }], ['윗사람에게 솔직히 보고한다', { st: { lead: 2 } }], ['작게 나눠 다시 시작한다', { st: { detail: 2 } }]]],
};

// 직업 생활 이야기 (cond: 나올 때, w: 무게)
const WK_EVENTS = [
  { id: 'wk_hard', icon: '😓', w: 4, hard: true },
  { id: 'wk_ai', icon: '🤖', title: '일터에 AI 프로그램이 들어왔어요', cond: () => wkAge() >= 30, choices: [
    { t: 'AI 쓰는 법을 먼저 배워 동료에게도 알려 준다', e: { st: { inquiry: 3 }, skill: 1, perf: 1 }, msg: '일이 빨라졌고 동료들도 고마워했다.' },
    { t: '지금까지 하던 내 방식을 지킨다', e: { st: { detail: 2 } }, msg: '익숙한 방식이 편했지만, 몇 년 뒤 다시 배워야 할 것 같다.' },
    { t: 'AI가 못 하는 일(사람 마음 살피기)을 더 잘한다', e: { st: { care: 3 } }, msg: '사람만 할 수 있는 일이 무엇인지 알게 됐다.' }] },
  { id: 'wk_climate', icon: '🌍', title: '기후 변화로 내 일에도 바뀌는 것이 생겼어요', cond: () => wkAge() >= 34, choices: [
    { t: '친환경 방법을 공부해 일에 적용한다', e: { st: { inquiry: 2 }, skill: 1 }, msg: '일하는 방식이 조금씩 바뀌었다.' },
    { t: '일터에서 에너지 아끼기 캠페인을 연다', e: { st: { lead: 2 } }, msg: '일터 전기 요금이 줄었다.' },
    { t: '지금은 맡은 일에 집중한다', e: { perf: 1 }, msg: '변화는 천천히 따라가기로 했다.' }] },
  { id: 'wk_newjob', icon: '✨', title: '세상에 새로운 직업이 생겼대요', cond: () => wkAge() >= 36, choices: [
    { t: '어떤 일인지 찾아본다', e: { st: { inquiry: 2 }, newJob: 1 }, msg: '세상은 계속 새로운 일을 만들어 낸다.' },
    { t: '내 일과 합쳐 볼 방법을 생각한다', e: { st: { creative: 2 }, perf: 1 }, msg: '두 일을 섞은 아이디어를 노트에 적었다.' },
    { t: '젊은 후배들에게 소개해 준다', e: { st: { care: 2 }, mentor: 1 }, msg: '후배가 그 일에 관심을 보였다.' }] },
  { id: 'wk_offer', icon: '📨', title: '다른 회사에서 더 많은 월급을 줄 테니 함께 일하자고 해요', cond: () => S.wk.job !== 'politician' && wkAge() <= 50, choices: [
    { t: '옮긴다 (월급이 오르고 새로 적응해요)', e: { move: 1, life: { happy: -1 } }, msg: '새 일터에서 처음부터 다시 적응했다.' },
    { t: '지금 일터에 남는다 (다음 단계에 도움)', e: { perf: 2 }, msg: '함께 일하던 동료들이 반겼다.' },
    { t: '아예 새 직업에 도전한다', e: { switchJob: 1 }, msg: '' }] },
  { id: 'wk_junior', icon: '🧑‍🏫', title: '후배가 일을 가르쳐 달라고 해요', cond: () => S.wk.level >= 1, choices: [
    { t: '시간을 내서 가르친다', e: { st: { care: 3 }, life: { social: 2 }, mentor: 1 }, msg: '후배가 "선배 덕분이에요"라고 했다.' },
    { t: '내 일에 먼저 집중한다', e: { perf: 2 }, msg: '이번엔 내 일을 먼저 끝냈다.' },
    { t: '후배들끼리 공부 모임을 만들어 준다', e: { st: { lead: 2 }, mentor: 1 }, msg: '모임이 일터 전통이 됐다.' }] },
  { id: 'wk_burn', icon: '🔋', title: '일이 너무 많아 몸과 마음이 지쳤어요', cond: () => S.life.health <= 50 || S.life.happy <= 50, choices: [
    { t: '휴가를 내고 푹 쉰다', e: { life: { health: 8, happy: 5 }, perf: -1 }, msg: '쉬고 오니 일이 다시 즐거워졌다.' },
    { t: '일을 나눠 달라고 동료들에게 말한다', e: { life: { health: 4 }, st: { lead: 1 } }, msg: '말하길 잘했다. 혼자 다 할 필요는 없었다.' },
    { t: '상담 센터에서 이야기를 나눈다', e: { life: { happy: 6 } }, msg: '마음이 한결 가벼워졌다.' }] },
  { id: 'wk_meet', icon: '💞', w: 5, title: '소중한 사람을 만났어요', cond: () => !S.wk.partner && !S.wk.single && wkAge() >= 28 && wkAge() <= 40, choices: [
    { t: '함께 가정을 꾸린다', e: { partner: 1, life: { happy: 6, social: 3 } }, msg: '소중한 사람과 가족이 되었다.' },
    { t: '지금은 내 꿈과 일에 집중한다', e: { single: 1, perf: 1, life: { happy: 2 } }, msg: '나만의 속도로 살기로 했다.' }] },
  { id: 'wk_child', icon: '👶', w: 9, title: '아이를 키울지, 키운다면 어떻게 돌볼지 함께 이야기해요', cond: () => S.wk.partner && !S.wk.kids && !S.wk.childAsked && wkAge() >= 28 && wkAge() <= 46, choices: [
    { t: '육아휴직을 한다 (그동안 월급이 줄어요)', e: { kids: 1, leave: 1, life: { happy: 8, social: 3 } }, msg: '아이의 첫 걸음마를 곁에서 봤다.' },
    { t: '가족과 나눠서 돌보며 일을 계속한다', e: { kids: 1, share: 1, life: { happy: 4, health: -2 } }, msg: '바빴지만 가족 모두 함께 키웠다.' },
    { t: '잠시 일을 쉬고 아이를 돌본다 (그동안 월급이 없어요)', e: { kids: 1, pause: 1, life: { happy: 9 } }, msg: '아이와 보낸 시간은 무엇과도 바꿀 수 없었다.' },
    { t: '집에서 일하거나 근무 시간을 줄인다 (월급 조금 줄어요)', e: { kids: 1, homeWork: 1, life: { happy: 5 } }, msg: '' },
    { t: '아이 없이 둘이서 사는 삶을 고른다', e: { life: { happy: 4, social: 2 } }, msg: '둘만의 여행과 취미를 즐기며 행복하게 지냈다.' }] },
  { id: 'wk_back', icon: '🔁', title: '다시 일터로 돌아왔어요. 적응이 필요해요', cond: () => S.wk.backDue, choices: [
    { t: '재취업 교육을 받는다', e: { st: { inquiry: 2 }, back: 1 }, msg: '새로 바뀐 것을 빠르게 배웠다.' },
    { t: '예전 직장 동료에게 도움을 받는다', e: { life: { social: 3 }, back: 1 }, msg: '동료들이 따뜻하게 반겨 주었다.' },
    { t: '새로운 직업에 도전한다', e: { back: 1, switchJob: 1 }, msg: '' }] },
  { id: 'wk_solo', icon: '🧳', title: '혼자만의 시간이 생겼어요', cond: () => S.wk.single && wkAge() >= 32, choices: [
    { t: '조카를 돌보며 놀아 준다', e: { life: { happy: 4, social: 3 } }, msg: '조카가 "삼촌·이모가 최고!"라고 했다.' },
    { t: '반려동물을 입양한다', e: { life: { happy: 6 }, pet: 1 }, msg: '보호소에서 만난 강아지와 가족이 됐다.' },
    { t: '혼자 세계여행을 떠난다', e: { life: { happy: 7 }, cash: -5000000, st: { lead: 1, inquiry: 1 } }, msg: '여섯 나라를 돌며 많은 사람을 만났다.' }] },
  { id: 'wk_kidDream', icon: '🧒', title: '아이가 자기 꿈을 이야기해요', cond: () => S.wk.kids && wkAge() >= 42, choices: [
    { t: '어떤 꿈이든 응원한다', e: { life: { happy: 5 } }, msg: '아이가 꿈 이야기를 신나게 했다.' },
    { t: '내 일 이야기를 들려준다', e: { st: { care: 2 }, legacy: 1 }, msg: '아이가 내 일에 관심을 보였다.' },
    { t: '함께 직업 체험관에 간다', e: { life: { happy: 3, social: 2 } }, msg: '아이와 여러 직업을 체험했다.' }] },
  { id: 'wk_kidOut', icon: '🏡', title: '아이가 자라 독립했어요', cond: () => S.wk.kids && wkAge() >= 52, choices: [
    { t: '새 취미를 시작한다', e: { st: { creative: 2 }, life: { happy: 4 } }, msg: '그림 교실에 등록했다.' },
    { t: '배우자와 여행을 떠난다', e: { life: { happy: 6 } }, cash: -3000000, msg: '둘이서 오랜만에 여행을 했다.' },
    { t: '아이에게 응원 편지를 쓴다', e: { st: { care: 2 }, life: { happy: 3 } }, msg: '아이가 답장을 보내왔다.' }] },
  { id: 'wk_parents', icon: '👵', title: '부모님 무릎이 예전 같지 않으세요', cond: () => wkAge() >= 46, choices: [
    { t: '주말마다 찾아뵙는다', e: { filial: 1, life: { social: 3 } }, msg: '부모님이 손꼽아 주말을 기다리셨다.' },
    { t: '함께 산책하며 운동을 도와드린다', e: { filial: 1, life: { health: 2, happy: 2 } }, msg: '천천히 걸으며 이야기를 많이 나눴다.' },
    { t: '형제·친척과 돌봄 시간을 나눈다', e: { life: { social: 3 } }, msg: '가족이 함께 시간표를 짰다.' }] },
  { id: 'wk_house', icon: '🏠', title: '내 집 마련을 고민하고 있어요', cond: () => !S.wk.house && wkAge() >= 32 && wkAge() <= 50, choices: [
    { t: '모은 돈에 주택 대출을 더해 집을 산다', e: { house: 'buy' }, msg: '' },
    { t: '전세로 살며 돈을 더 모은다', e: { st: { detail: 1 } }, msg: '조금 더 모은 뒤에 사기로 했다.' },
    { t: '꼭 집을 사지 않아도 된다고 생각한다', e: { life: { happy: 2 } }, msg: '살고 싶은 곳에서 편하게 살기로 했다.' }] },
  { id: 'wk_invest', icon: '📈', title: '모은 돈 1,000만 원을 어떻게 굴릴까요? (확률이 공개된 게임 속 상품)', cond: () => S.wallet.cash >= 10000000 && (S.wk.invested || 0) < 2, choices: [
    { t: '예금·적금 (늘 +6%)', e: { invest: 'safe' } },
    { t: '주식·펀드 (50%: +25%, 30%: 그대로, 20%: -20%)', e: { invest: 'stock' } },
    { t: '부동산 펀드 (60%: +12%, 30%: 그대로, 10%: -10%)', e: { invest: 'land' } }] },
  { id: 'wk_friend', icon: '📞', title: '어릴 적 친구 {friend}에게서 연락이 왔어요', cond: () => S.friends.length > 0, choices: [
    { t: '만나서 밤새 이야기한다', e: { friend: 6, life: { happy: 4 } }, msg: '{friend}는 {fjob}(으)로 일하고 있었다. 서로 응원했다.' },
    { t: '서로 일을 도와줄 방법을 찾는다', e: { friend: 4, perf: 1 }, msg: '{friend}와 함께 작은 일을 해냈다.' },
    { t: '어릴 적 동네에 함께 가 본다', e: { friend: 5, life: { happy: 3 } }, msg: '{school} 앞 문구점이 아직 있었다.' }] },
  { id: 'wk_volunteer', icon: '🙌', title: '우리 동네에 도움이 필요한 일이 생겼어요', cond: () => true, choices: [
    { t: '내 직업 기술로 재능 기부를 한다', e: { vol: 2, st: { care: 2 } }, msg: '내 일이 동네에 도움이 됐다.' },
    { t: '동네 모임을 만들어 함께 돕는다', e: { vol: 1, st: { lead: 2 } }, msg: '이웃들과 처음 인사를 나눴다.' },
    { t: '기부금을 보낸다', e: { cash: -500000, vol: 1 }, msg: '작지만 마음을 보탰다.' }] },
  { id: 'wk_promoTest', icon: '📋', title: '{growTest}을(를) 앞두고 있어요', cond: () => S.wk.level < 3 && S.wk.perf >= WK_PERF[S.wk.level] - 3, choices: [
    { t: '밤늦게까지 마지막 준비를 한다', e: { perf: 3, life: { health: -3 } }, msg: '준비한 만큼 다 보여 줬다.' },
    { t: '평소 하던 대로 정직하게 보여 준다', e: { perf: 2 }, msg: '꾸준히 해 온 일이 그대로 보였다.' },
    { t: '이번엔 동료에게 기회를 양보한다', e: { st: { care: 3 }, life: { social: 3 } }, msg: '동료가 진심으로 고마워했다.' }] },
];

// 운동선수·프로게이머는 선수 생활이 짧다: 두 번째 진로
const SECOND_CAREER = {
  athlete: [['teacher', '체육 교사'], ['creator', '스포츠 해설가'], ['ceo', '운동 센터 창업'], ['office', '구단 프런트 직원']],
  gamer: [['creator', '게임 방송인'], ['ai', '게임 개발자'], ['office', 'e스포츠 구단 직원'], ['teacher', '코치']],
};

// ---------- 시작 ----------
function startWork() {
  const y = S.ya || {};
  S.stats20 = S.stats20 || Object.assign({}, S.stats);
  S.wk = { t: 0, job: y.job || null, level: 0, perf: 0, done: [], jobs: [], changes: 0, mentor: 0, skill: 0, vol: 0, filial: 0, years: {} };
  S.rep = newRep();
  if (!S.wk.job) { S.phase = 'wkStart'; save(); render(); return; }
  wkSetJob(S.wk.job, true);
  wkStartTurn();
}
function wkSetJob(id, first) {
  const w = S.wk;
  if (w.job && w.job !== id && !first) { w.changes++; }
  w.job = id; w.level = first && id !== 'office' && S.ya && S.ya.workYears >= 2 ? 0 : 0; w.perf = 0;
  if (!w.jobs.includes(id)) w.jobs.push(id);
  w.since = wkAge();
  if (id !== 'office' && job(id)) discover(id);
}
function wkTitle() { const w = S.wk, jn = (wjob(w.job) || {}).name || '일하는 중', lv = w.paused ? '육아 중' : wkLevelName(); return lv === jn ? jn : `${jn} · ${lv}`; }
function wkNextName() { const w = S.wk, lv = WK_LEVELS[w.job] || WK_LEVELS.office; return lv[Math.min(3, w.level + 1)]; }
function wkLevelName() { const w = S.wk; return (WK_LEVELS[w.job] || WK_LEVELS.office)[w.level]; }
function wkStartTurn() {
  const w = S.wk;
  S.rep = newRep(); UI.wkPick = [];
  if (w.paused) { S.rep.stories.push('🏡 일을 쉬며 아이를 돌봤다.'); }
  w.proj = null;
  w.evFriend = activeFriends().length ? pick(activeFriends()) : 0;
  if (!w.paused && (typeof wkProjDue === 'function' ? wkProjDue() : w.t % 3 === 1) && w.t < WK_TURNS && typeof WK_PROJECT !== 'undefined' && WK_PROJECT[w.job]) { w.projOpts = typeof wkProjPick === 'function' ? wkProjPick() : WK_PROJECT[w.job]; S.phase = 'wkProject'; save(); render(); return; }
  wkDeal();
}
function wkDeal() {
  const w = S.wk, TL = wkTasksNow(w.job, w.level), tasks = shuffle(TL).slice(0, 2).map(t => `task:${TL.indexOf(t)}`);
  const gen = shuffle(WK_CARDS.filter(c => !c.need || (c.need === 'kids' ? w.kids && !w.kidOut : wkAge() >= 45))).slice(0, 3).map(c => c.id);
  const opp = typeof WK_OPP !== 'undefined' ? shuffle(WK_OPP.filter(o => !(w.oppUsed || []).includes(o.id) && wkAge() >= o.age[0] && wkAge() <= o.age[1] && (!o.fit || o.fit(wjob(w.job) || {}, w.job)) && (!o.need || (o.need === 'family' ? w.partner || w.kids : activeFriends().length > 0)))) : [];
  w.hand = w.paused ? shuffle(WK_CARDS.filter(c => !c.perf || c.id === 'w_skill')).slice(0, 5).map(c => c.id) : [...tasks, ...gen.slice(0, 2), ...(opp[0] ? ['opp:' + opp[0].id] : gen.slice(2, 3))];
  if (w.kids && !w.paused && !w.hand.includes('w_kids')) w.hand[w.hand.length - 1] = 'w_kids';
  S.phase = 'wkPlan'; save(); render();
}
function wkCard(id) {
  if (id.startsWith('task:')) {
    const t = wkTasksNow(S.wk.job, S.wk.level)[+id.slice(5)];
    return { id, name: t[0], icon: t[1], st: t[2], perf: t[3], story: t[4], task: true };
  }
  if (id.startsWith('opp:')) { const o = WK_OPP.find(x => x.id === id.slice(4)); return Object.assign({}, o, { id, opp: true }); }
  return WK_CARDS.find(c => c.id === id);
}
function wkBlocker() {
  const w = S.wk; if (w.paused || w.level >= 3) return '';
  const j = wjob(w.job), need = WK_NEED[w.level], have = S.stats[j.main], perfOk = w.perf >= WK_PERF[w.level];
  if (!perfOk && have >= need) return '';
  const nm = (WK_LEVELS[w.job] || WK_LEVELS.office)[w.level + 1];
  return `<div class="msg" style="font-size:15px">🎯 다음 단계 <b>${nm}</b>: 성과 ${Math.min(w.perf, WK_PERF[w.level])}/${WK_PERF[w.level]} ${perfOk ? '✅' : ''} · ${statName(j.main)} ${have}/${need} ${have >= need ? '✅' : '← 이 능력을 키우는 카드를 골라 보세요'}</div>`;
}
function wkEnergy() { return Math.max(1, (S.life.health >= 70 ? 3 : 2) - (S.wk && S.wk.proj ? 1 : 0)); }
function wkApply(d, msgs) {
  const w = S.wk;
  const f = wkYrs() === 1 ? 0.6 : 1; // 1년 턴은 2년 턴보다 조금만 쌓인다
  for (const k in d.st || {}) addStat(k, d.st[k] > 0 ? Math.max(1, Math.round(d.st[k] * f)) : d.st[k]);
  for (const k in d.life || {}) addLife(k, d.life[k]);
  if (d.perf) w.perf = Math.max(0, Math.round((w.perf + d.perf * (w.leaveNow ? 0.5 : 1) * (d.perf > 0 ? f : 1)) * 10) / 10);
  if (d.skill) w.skill += d.skill;
  if (d.mentor) w.mentor += d.mentor;
  if (d.vol) w.vol += d.vol;
  if (d.filial) w.filial += d.filial;
  if (d.study) w.study = (w.study || 0) + 1;
  if (d.kidTime) w.kidTime = (w.kidTime || 0) + 1;
  if (d.cash) { if (d.cash > 0) addCash(d.cash); else { payFrom(-d.cash); S.wallet.spent += -d.cash; } }
  if (d.invest) { const v = Math.min(S.wallet.cash, 8000000); addCash(-v); S.wallet.savings += v; S.flags.bank = true; if (v) msgs.push(`🏦 ${won(v)}을 적금에 넣었다.`); }
}
function wkPlanGo() {
  const w = S.wk;
  (UI.wkPick || []).forEach(id => {
    const d = wkCard(id);
    if (d.opp) {
      (w.oppUsed = w.oppUsed || []).push(d.id.slice(4));
      if (d.cost) { const c = Math.min(d.cost, S.wallet.cash + S.wallet.savings), fc = Math.min(c, S.wallet.cash); addCash(-fc); S.wallet.savings -= c - fc; S.wallet.spent += c; }
      if (d.friend && S.friends[w.evFriend]) addFriend(w.evFriend, d.friend);
      if (d.port && typeof portAdd === 'function') portAdd(d.port);
      if (d.cash) S.wallet.received += d.cash;
    }
    wkApply(Object.assign({}, d, { cash: d.cash }), S.rep.msgs); S.rep.stories.push(`${d.icon} ${wkFill(d.story)}`);
  });
  wkPickEvent();
}
function wkPickEvent() {
  const w = S.wk;
  // 선수 은퇴 시기
  if (!w.athDone && ((w.job === 'athlete' && wkAge() >= 34) || (w.job === 'gamer' && wkAge() >= 30))) { w.athDone = true; w.ev = 'second'; S.phase = 'wkEvent'; save(); render(); return; }
  if (w.switchNow) { S.phase = 'wkSwitch'; save(); render(); return; }
  const jobLeft = () => (WK_JOB_EV[w.job] || []).map((x, i) => `${w.job}:${i}`).filter(k => !(w.jobEvDone || []).includes(k));
  const pool = WK_EVENTS.filter(e => e.jobEv ? !w.paused && jobLeft().length > 0 : !w.done.includes(e.id)).filter(e => e.jobEv ? true : e.hard ? !!WK_HARD[w.job] && !w.paused : (!e.cond || e.cond()));
  if (!pool.length) return wkEndTurn();
  let sum = pool.reduce((a, e) => a + (e.w || 1), 0), r = Math.random() * sum, ev = pool[0];
  for (const e of pool) { r -= e.w || 1; if (r <= 0) { ev = e; break; } }
  w.ev = ev.id; w.evFriend = activeFriends().length ? pick(activeFriends()) : 0;
  if (ev.jobEv) { w.jobEvKey = pick(jobLeft()); (w.jobEvDone = w.jobEvDone || []).push(w.jobEvKey); }
  S.phase = 'wkEvent'; save(); render();
}
function wkEventDef() {
  const w = S.wk;
  if (w.ev === 'second') {
    const opts = SECOND_CAREER[w.job];
    return { icon: '🏅', title: `${wjob(w.job).name} 생활을 마무리할 때가 왔어요. 두 번째 진로는?`, choices: opts.map(([id, nm]) => ({ t: `${nm}(으)로 새 출발한다`, e: { second: id, secondName: nm }, msg: `${nm}(으)로 두 번째 인생을 시작했다.` })) };
  }
  if (w.ev === 'wk_job') { const [jid, i] = w.jobEvKey.split(':'), x = WK_JOB_EV[jid][+i]; return { id: 'wk_job', icon: x[0], title: x[1], choices: x[2].map(([t, e, msg]) => ({ t, e, msg })) }; }
  if (w.ev === 'wk_hard') { const h = WK_HARD[w.job]; return { icon: '😓', title: h[0], choices: h[1].map(([t, e]) => ({ t, e, msg: '어려움을 이겨 내는 방법을 하나 더 알게 됐다.' })) }; }
  return WK_EVENTS.find(e => e.id === w.ev);
}
function wkFill(t) {
  const w = S.wk, fr = S.friends[w.evFriend];
  return fill(String(t).replace(/\{friend\}/g, fr ? fr.name : '친구').replace(/\{fjob\}/g, fr ? wjob(fr.job || fr.dream).name : '좋아하는 일')
    .replace(/\{school\}/g, (S.school && S.school.e) || '초등학교')
    .replace(/\{dreamJob\}/g, S.dream ? job(S.dream).name : '꿈').replace(/\{childDream\}/g, S.childDream && S.childDream !== 'none' ? job(S.childDream).name : '꿈')
    .replace(/\{nextStep\}/g, () => wkNextName()).replace(/\{growTest\}/g, () => wkGrowTest()).replace(/\{place\}/g, typeof placeShort === 'function' ? placeShort() : '우리 동네'));
}
function wkChoose(i) {
  const w = S.wk, ev = wkEventDef(), c = ev.choices[i], e = c.e || {};
  w.done.push(w.ev);
  const msgs = S.rep.msgs;
  wkApply(e, msgs);
  if (e.friend && S.friends[w.evFriend]) addFriend(w.evFriend, e.friend);
  if (c.cash) { addCash(c.cash); S.wallet.spent += -c.cash; }
  if (e.partner) { w.partner = true; S.log.push({ age: wkAge(), t: '💞 소중한 사람과 가족이 됨' }); moment('💞', '소중한 사람과 가족이 되었어요', `${wkAge()}살의 봄`); }
  if (e.single) { w.single = true; S.log.push({ age: wkAge(), t: '🌿 나만의 속도로 살기로 함' }); }
  if (e.kids) { w.kids = true; S.log.push({ age: wkAge(), t: '👶 가족이 늘었어요' }); moment('👶', '가족이 늘었어요!', '작은 손이 내 손가락을 꼭 잡았어요.'); }
  if (e.leave) { w.leaveNow = true; w.leaveTurn = w.t; w.backDue = true; }
  if (e.share) w.shared = true;
  if (e.pause) { w.paused = true; w.pauseTurn = w.t; }
  if (e.homeWork) { const home = ['ai', 'webtoon', 'creator', 'office', 'travel', 'lawyer', 'gamedev', 'caster', 'ceo'].includes(w.job); w.shortWork = w.t + 2; msgs.push(home ? `🏠 일주일에 사흘은 집에서 일하기로 했다. ${wjob(w.job).name} 일은 그대로 하면서 아이 곁에 있었다.` : `🏠 ${wjob(w.job).name} 일을 하루 6시간 단축 근무로 바꿔 아이 곁에 있었다.`); S.log.push({ age: wkAge(), t: home ? '🏠 집에서 일하며 아이 돌봄' : '🏠 단축 근무로 아이 돌봄' }); }
  if (e.back) { w.backDue = false; w.leaveNow = false; if (w.paused) { w.paused = false; w.reblooms = true; S.log.push({ age: wkAge(), t: '🌸 다시 일터로' }); } }
  if (e.legacy) w.legacy = true;
  if (e.pet) S.pet = S.pet || '복실이';
  if (e.newJob) { const hj = pick(HIDDEN_JOBS); B.jobs[hj.id] = true; saveBook(); msgs.push(`📘 숨은 직업 "${hj.name}"을(를) 알게 됐다.`); }
  if (e.move) { w.moved = (w.moved || 0) + 1; w.payBonus = (w.payBonus || 0) + 0.15; S.log.push({ age: wkAge(), t: '📨 더 좋은 조건으로 이직' }); }
  if (e.switchJob) w.switchNow = true;
  if (e.dreamGo) {
    const old = w.job; wkSetJob(S.dream); w.retrain = true; if (wkAge() >= 50) w.dreamLate = true;
    msgs.push(`🌠 ${wjob(old).name}을(를) 내려놓고 어릴 적 꿈 ${job(S.dream).name}에 다시 도전했다. 처음부터 새로 배운다.`);
    S.log.push({ age: wkAge(), t: `🌠 꿈 ${job(S.dream).name}(으)로 다시 도전` });
    if (typeof portAdd === 'function') portAdd(`🌠 꿈 ${job(S.dream).name}에 다시 도전`);
    moment(job(S.dream).icon, `꿈을 향해 다시 출발!`, `${wkAge()}살, ${job(S.dream).name}의 길을 걷기 시작해요. 늦은 때란 없어요.`);
  }
  if (e.second) { const old = w.job; wkSetJob(e.second); w.secondName = e.secondName; w.level = 0; w.perf = 5; S.log.push({ age: wkAge(), t: `🏅 ${wjob(old).name} 은퇴 → ${e.secondName}` }); }
  if (e.house === 'buy') {
    const price = 400000000, have = Math.min(S.wallet.cash + S.wallet.savings, price * 0.4);
    const fromCash = Math.min(S.wallet.cash, have); addCash(-fromCash); S.wallet.savings -= have - fromCash;
    S.wallet.debt += price - have; w.house = true; S.wallet.house = price;
    msgs.push(`🏠 ${won(price)}짜리 집을 샀다. 모은 돈 ${won(have)}에 주택 대출 ${won(price - have)}을 받았다. 앞으로 월급에서 조금씩 갚는다.`);
    S.log.push({ age: wkAge(), t: '🏠 내 집 마련 (주택 대출)' });
  }
  if (e.invest) {
    const amt = 10000000; addCash(-amt); w.invested = (w.invested || 0) + 1;
    let r = 0.06; const x = Math.random();
    if (e.invest === 'stock') r = x < 0.5 ? 0.25 : x < 0.8 ? 0 : -0.2;
    if (e.invest === 'land') r = x < 0.6 ? 0.12 : x < 0.9 ? 0 : -0.1;
    S.wallet.savings += Math.round(amt * (1 + r)); S.wallet.interest += Math.round(amt * r); S.flags.bank = true;
    msgs.push(`📈 ${wkYrs()}년 뒤 ${r > 0 ? `${Math.round(r * 100)}% 올라` : r < 0 ? `${Math.round(-r * 100)}% 내려` : '그대로'} ${won(amt * (1 + r))}이 됐다.${r < 0 ? ' 투자는 내릴 수도 있다는 걸 배웠다.' : ''}`);
  }
  if (ev.id === 'wk_ai' || ev.id === 'wk_climate' || ev.id === 'wk_newjob') { w.era = (w.era || 0) + 1; if (e.skill || e.newJob) w.eraLearn = (w.eraLearn || 0) + 1; }
  if (c.msg) msgs.push(`${ev.icon} ${wkFill(c.msg)}`);
  if (w.switchNow) { S.phase = 'wkSwitch'; save(); render(); return; }
  wkEndTurn();
}
// 선수 생활은 짧다: 운동선수는 32살, 프로게이머는 28살이 넘으면 새로 시작할 수 없다
function tooLate(id) { return (id === 'athlete' && wkAge() > 32) || (id === 'gamer' && wkAge() > 28); }
function wkSwitchOpts() {
  const w = S.wk;
  const list = JOBS.filter(j => j.id !== w.job && !tooLate(j.id)).sort((a, b) => (canDo(b) - canDo(a)) || fit(b) - fit(a)).slice(0, 3).map(j => j.id);
  if (S.dream && S.dream !== w.job && !list.includes(S.dream) && !tooLate(S.dream)) list.unshift(S.dream);
  return list.slice(0, 3);
}
function wkSwitchTo(id) {
  const w = S.wk; w.switchNow = false;
  if (id === 'stay') { S.rep.msgs.push('🤔 고민 끝에 지금 일을 계속하기로 했다.'); return wkEndTurn(); }
  const old = w.job;
  wkSetJob(id); w.retrain = true;
  S.rep.msgs.push(`🔀 ${wjob(old).name}에서 ${job(id).name}(으)로 진로를 바꿨다. 처음부터 새로 배우며 시작한다.`);
  S.log.push({ age: wkAge(), t: `🔀 ${job(id).name}(으)로 전직` });
  if (S.dream === id && !w.dreamLate && wkAge() >= 50) w.dreamLate = true;
  if (typeof portAdd === 'function') portAdd(`🔀 ${job(id).name}(으)로 전직`);
  wkEndTurn();
}
function wkEndTurn() {
  const w = S.wk, st = S.rep.stories;
  // 월급과 생활비 (2년)
  if (!w.paused) {
    const base = (WK_PAY[w.job] || 3000) * 10000;
    let pay = Math.round(base * LEVEL_PAY[w.level] * (1 + (w.payBonus || 0)) * (w.leaveNow ? 0.6 : 1) * (w.retrain ? 0.7 : 1) * (w.shortWork > w.t ? 0.8 : 1) * wkYrs() / 100000) * 100000;
    if (w.job === 'creator' || w.job === 'ceo' || w.job === 'webtoon') pay = Math.round(pay * (0.6 + Math.random() * 0.9) / 100000) * 100000;
    const live = (w.kids ? 100000000 : w.partner ? 80000000 : 60000000) * wkYrs() / 2;
    S.wallet.received += pay; S.wallet.spent += live;
    addCash(pay - live);
    st.push(`💵 ${wkYrs()}년 동안 번 돈 ${won(pay)}, 생활비 ${won(live)}${w.leaveNow ? ' (육아휴직 급여 포함)' : ''}.`);
  } else {
    S.wallet.spent += 15000000 * wkYrs(); addCash(-Math.min(S.wallet.cash, 15000000 * wkYrs()));
  }
  if (w.proj) {
    const P = wkProjInfo(), r = rnd(6) + 1, win = r + P.bonus >= P.target;
    if (win) { w.perf += WK_PROJ_PERF.win; addLife('happy', 5); const bonus = 5000000 * (1 + w.level); addCash(bonus); S.wallet.received += bonus; w.projWin = (w.projWin || 0) + 1;
      st.push(`📌 「${w.proj.name}」 성공! (🎲${r} + ${P.bonus} = ${r + P.bonus}) 보너스 ${won(bonus)}을 받았다.`); moment('📌', `「${w.proj.name}」 성공!`, `🎲 ${r} + 보너스 ${P.bonus} = ${r + P.bonus}`); if (typeof portAdd === 'function') portAdd(`📌 ${w.proj.name} 성공`); }
    else { w.perf += WK_PROJ_PERF.fail; addStat(wjob(w.job).main, 3); st.push(`📌 「${w.proj.name}」은(는) 아쉽게 목표에 못 미쳤다. (🎲${r} + ${P.bonus} = ${r + P.bonus}) 그래도 ${statName(wjob(w.job).main)}이(가) 늘었다.`); }
    (w.projDone = w.projDone || []).push(w.proj.name);
    w.proj = null;
  }
  wkRepay(st);
  if (S.wallet.cash > 30000000) { const v = S.wallet.cash - 30000000; addCash(-v); S.wallet.savings += v; S.flags.bank = true; }
  // 승진
  if (!w.paused && w.level < 3 && w.perf >= WK_PERF[w.level] && S.stats[wjob(w.job).main] >= WK_NEED[w.level]) {
    w.perf -= WK_PERF[w.level]; w.level++; const nm = wkLevelName();
    const gm = wkGrowMsg(w.job, w.level);
    const upAge = wkAgeAt(w.t + 1); // 이번 턴이 끝난 뒤의 나이(다음 화면에 보이는 나이)
    moment(wjob(w.job).icon, gm, `${upAge}살, 쌓아 온 노력이 인정받았어요.`); st.push(`🎉 ${gm}`);
    S.log.push({ age: upAge, t: `🎉 ${nm}` }); if (typeof portAdd === 'function') portAdd(`🎉 ${wjob(w.job).name} · ${nm}`);
    if (w.job === 'politician' && w.level === 3) { S.flags.president = true; moment('🇰🇷', '대통령이 되었어요', '국민 모두를 위한 약속을 지켜 나가요.'); }
    if (w.level === 1 && typeof rookieReward === 'function') rookieReward(w.job, st);
    if (w.level === 3) w.top = true;
    if (w.job === 'athlete' && w.level === 3) { // 2026-12-19 선생님: 국가대표가 주장보다 되기 어렵다 → 마지막 단계
      S.flags.olympic = true;
      if (Math.random() < 0.3) { S.flags.gold = true; moment('🥇', '올림픽 금메달!', '시상대 맨 위에서 애국가를 들었어요.'); st.push('🥇 올림픽에 나가 금메달을 땄다! 온 나라가 함께 기뻐했다.'); S.log.push({ age: wkAge(), t: '🥇 올림픽 금메달' }); }
      else st.push('🏟️ 국가대표로 올림픽에 나갔다. 메달은 못 땄지만 평생 잊지 못할 경험이었다.');
    }
  } else if (!w.paused && w.level < 3 && w.perf >= WK_PERF[w.level]) st.push(`📌 ${wkNextName()}이(가) 되려면 ${statName(wjob(w.job).main)}이(가) ${WK_NEED[w.level]} 이상이어야 해요. 일하며 능력을 더 키워 보세요.`);
  if (w.leaveNow && w.t > w.leaveTurn) w.leaveNow = false;
  if (w.paused && w.t >= w.pauseTurn + 1) w.backDue = true;
  w.retrain = false;
  w.years[w.job] = (w.years[w.job] || 0) + wkYrs();
  if (wkYrs() === 2 || w.t % 2) {
    if (S.life.health > 20) addLife('health', -lifeDrop(S.life.health, wkAge() >= 45 ? 1 : 0));
    addLife('happy', -lifeDrop(S.life.happy, 1));
    addLife('social', -lifeDrop(S.life.social, 1));
  }
  S.feed.push({ age: wkAge(), label: wkTitle(), lines: [...S.rep.stories, ...S.rep.msgs, ...S.rep.notes.filter(n => /🎉|도감/.test(n))] });
  S.feed = S.feed.slice(-90);
  S.lastRep = { st: S.rep.st, life: S.rep.life, cash: S.rep.cash || 0, notes: [] };
  UI.freshFeed = true;
  w.t++;
  if (w.t >= WK_TURNS) return startRetire();
  if (w.paused && w.backDue) { /* 다음 턴에 다시 일하기 이야기 */ }
  flash('직업 생활', `${wkAge()}살`, wkTitle());
  wkStartTurn();
}

// 빚 갚기: 2년마다 남은 빚의 20%(적어도 2천만 원, 1년 턴은 절반)를 현금, 모자라면 통장에서 갚는다
function wkRepay(st) {
  const wl = S.wallet; if (!(wl.debt > 0)) return;
  const yr = wkYrs() / 2, due = Math.min(wl.debt, Math.max(20000000 * yr, Math.round(wl.debt * 0.2 * yr / 100000) * 100000));
  const fromCash = Math.min(due, Math.max(0, wl.cash)), fromSav = Math.min(due - fromCash, Math.max(0, wl.savings));
  addCash(-fromCash); wl.savings -= fromSav; wl.debt -= fromCash + fromSav;
  if (fromCash + fromSav > 0) st.push(`💳 대출을 ${won(fromCash + fromSav)} 갚았다${fromSav ? ` (통장에서 ${won(fromSav)})` : ''}. ${wl.debt > 0 ? `남은 빚 ${won(wl.debt)}` : '🎉 빚을 다 갚았다!'}`);
  else st.push(`💳 이번엔 대출을 갚을 돈이 모자랐다. 생활비를 아끼거나 수입을 늘려 보자. (남은 빚 ${won(wl.debt)})`);
  if (wl.debt <= 0) { wl.debt = 0; S.log.push({ age: wkAge(), t: '🎉 대출을 모두 갚음' }); }
}
// ---------- 은퇴 후 ----------
const RT_CARDS = [
  { id: 'r_give', name: '재능 기부', icon: '🎁', st: { care: 2 }, life: { happy: 4 }, give: 1, story: '{give}' },
  { id: 'r_second', name: '두 번째 직업', icon: '🌳', st: { inquiry: 1 }, life: { happy: 3 }, cash: 10000000, second: 1, story: '{second}(으)로 일하며 사람들을 만났다.' },
  { id: 'r_learn', name: '평생 학습', icon: '📚', st: { inquiry: 2, creative: 1 }, life: { happy: 3 }, learn: 1, story: '{learn}' },
  { id: 'r_home', name: '고향으로 귀농·귀촌', icon: '🌾', st: { body: 1 }, life: { happy: 4, health: 3 }, hometown: 1, story: '고향 {place}로 돌아가 작은 텃밭을 가꿨다.' },
  { id: 'r_vol', name: '마을 봉사', icon: '🙌', st: { care: 2 }, life: { social: 4 }, vol: 1, story: '등굣길 지킴이로 아이들과 아침 인사를 나눴다.' },
  { id: 'r_mentor', name: '후배·제자 멘토', icon: '🧑‍🏫', need: 'mentor', st: { lead: 1, care: 1 }, life: { happy: 4 }, story: '예전에 가르친 후배가 이제 팀장이 되어 조언을 구하러 왔다.' },
  { id: 'r_trip', name: '여행', icon: '✈️', cash: -5000000, life: { happy: 6 }, story: '오래 가 보고 싶던 나라를 여행했다.' },
  { id: 'r_hobby', name: '취미(등산·바둑·악기)', icon: '🎻', st: { creative: 1 }, life: { happy: 4, health: 2 }, story: '동네 친구들과 등산 모임을 만들었다.' },
  { id: 'r_family', name: '손주·가족과 시간', icon: '👨‍👩‍👧', need: 'kids', life: { happy: 6, social: 3 }, story: '손주에게 내 인생 이야기를 들려주었다.' },
  { id: 'r_health', name: '가벼운 운동', icon: '🚶', life: { health: 7 }, story: '매일 아침 공원을 한 바퀴 걸었다.' },
];
const RT_GIVE = {
  doctor: '마을 회관에서 무료 건강 상담을 했다.', chef: '동네 아이들에게 무료 요리 교실을 열었다.', teacher: '마을 도서관에서 아이들 공부를 봐 주었다.',
  nurse: '경로당에서 혈압을 재 드리며 건강을 살폈다.', lawyer: '무료 법률 상담소에서 이웃의 고민을 들었다.', ai: '어르신들께 스마트폰 쓰는 법을 가르쳤다.',
  police: '어린이 교통안전 지킴이를 했다.', firefighter: '안전 체험관에서 아이들에게 소화기 쓰는 법을 알려 주었다.', athlete: '동네 유소년 축구 교실을 맡았다.',
  creator: '어르신 유튜브 교실을 열었다.', webtoon: '동네 아이들과 만화 그리기 수업을 했다.', smartfarm: '귀농한 젊은이들에게 농사 기술을 알려 주었다.',
  librarian: '작은 도서관을 열어 책을 빌려 주었다.', socialworker: '홀로 사시는 어르신들 말벗이 되어 드렸다.', civil: '마을 행정 일을 도왔다.',
};
const RT_SECOND = ['숲 해설가', '문화관광 해설사', '박물관 도슨트', '시니어 카페 창업', '마을 버스 기사', '학교 보안관'];
const RT_LEARN = ['대학에 다시 입학해 역사를 공부했다.', '피아노를 배워 작은 연주회를 열었다.', '그림을 배워 동네 전시회에 작품을 냈다.', '외국어를 배워 해외 펜팔 친구가 생겼다.'];
const RT_EVENTS = [
  { id: 'rt_grand', icon: '👧', title: '손주가 "할머니·할아버지는 꿈이 뭐였어요?" 하고 물어요', cond: () => S.wk && S.wk.kids, choices: [
    { t: '어릴 적 꿈부터 지금까지 이야기해 준다', e: { life: { happy: 5 } }, msg: '손주가 눈을 반짝이며 들었다.' },
    { t: '"너는 무엇이 되고 싶니?" 하고 되묻는다', e: { st: { care: 2 } }, msg: '손주의 꿈 이야기를 한참 들었다.' }] },
  { id: 'rt_junior', icon: '🧑‍💼', title: '옛 직장 후배가 조언을 구하러 찾아왔어요', cond: () => S.wk && S.wk.mentor >= 1, choices: [
    { t: '내 경험을 솔직하게 들려준다', e: { st: { lead: 1 }, life: { happy: 4 } }, msg: '후배가 "선배 말씀 덕분에 결정했어요" 했다.', mentorBack: 1 },
    { t: '후배 스스로 답을 찾게 질문해 준다', e: { st: { care: 2 } }, msg: '후배가 스스로 답을 찾았다.', mentorBack: 1 }] },
  { id: 'rt_phone', icon: '📱', title: '동네에 스마트폰 교실이 생겼어요', choices: [
    { t: '배우러 간다', e: { st: { inquiry: 2 }, life: { social: 2 } }, msg: '가족과 영상 통화를 할 수 있게 됐다.', learn: 1 },
    { t: '가르치는 봉사를 한다', e: { st: { care: 2 }, life: { social: 3 } }, msg: '또래 친구들이 고마워했다.', vol: 1 }] },
  { id: 'rt_knee', icon: '🦵', title: '무릎이 예전 같지 않아요', choices: [
    { t: '가벼운 운동을 꾸준히 한다', e: { life: { health: 6 } }, msg: '아쿠아로빅 교실에 다니기 시작했다.' },
    { t: '무리 없는 취미로 바꾼다', e: { life: { happy: 4 }, st: { creative: 1 } }, msg: '서예를 배우기 시작했다.' }] },
  { id: 'rt_student', icon: '💐', title: '옛 제자가 꽃다발을 들고 찾아왔어요', cond: () => S.wk && (S.wk.jobs.includes('teacher') || S.wk.mentor >= 3), choices: [
    { t: '반갑게 맞이하고 지난 이야기를 나눈다', e: { life: { happy: 6 } }, msg: '"선생님 덕분에 지금의 제가 있어요."', student: 1 }] },
  { id: 'rt_friends', icon: '🍵', title: '어릴 적 친구들이 다 같이 모였어요', choices: [
    { t: '어릴 적 이야기로 밤을 새운다', e: { life: { happy: 5, social: 3 } }, msg: '{school} 시절 이야기에 모두 웃었다.' },
    { t: '함께 여행 계획을 세운다', e: { life: { happy: 4 } }, msg: '친구들과 기차 여행을 떠났다.' }] },
];

function startRetire() {
  S.stats60 = Object.assign({}, S.stats);
  const w = S.wk;
  const base = Math.max(50, Math.min(74, w.t >= 1 ? wkAge() : 60)), step = base === 60 ? 3 : (81 - base) / 7;
  S.rt = { t: 0, done: [], give: 0, second: null, learn: 0, vol: 0, hometown: false, mentorBack: 0, student: 0, base, step };
  S.log.push({ age: base, t: `🎊 ${wkTitle()}(으)로 은퇴` });
  flash('은퇴 후', `${base}살`, '새로운 시작');
  S.phase = 'rtIntro'; save(); render();
}
function rtStartTurn() {
  S.rep = newRep(); UI.rtPick = [];
  const r = S.rt, w = S.wk;
  const pool = RT_CARDS.filter(c => !c.need || (c.need === 'kids' ? w.kids : w.mentor >= 1));
  r.hand = shuffle(pool).slice(0, 5).map(c => c.id);
  if (S.life.health < 50 && !r.hand.includes('r_health')) r.hand[4] = 'r_health'; // 건강이 낮으면 운동 카드는 꼭 보이게
  S.phase = 'rtPlan'; save(); render();
}
function rtEnergy() { return S.life.health >= 70 ? 3 : S.life.health >= 45 ? 2 : 1; }
function rtFill(t) {
  const r = S.rt;
  return wkFill(String(t).replace('{give}', RT_GIVE[S.wk.job] || '내가 일하며 배운 것을 이웃에게 나눴다.')
    .replace('{second}', r.second || (r.second = pick(RT_SECOND)))
    .replace('{learn}', pick(RT_LEARN))
    .replace('{place}', typeof placeShort === 'function' ? placeShort() : '고향'));
}
function rtPlanGo() {
  const r = S.rt;
  (UI.rtPick || []).forEach(id => {
    const d = RT_CARDS.find(c => c.id === id);
    for (const k in d.st || {}) addStat(k, d.st[k]);
    for (const k in d.life || {}) addLife(k, d.life[k]);
    if (d.cash) { addCash(d.cash); if (d.cash > 0) S.wallet.received += d.cash; else S.wallet.spent += -d.cash; }
    if (d.give) r.give++; if (d.learn) r.learn++; if (d.vol) r.vol++; if (d.second) r.secondN = (r.secondN || 0) + 1;
    if (d.second && !r.secondLogged) { r.secondLogged = true; S.log.push({ age: rtAge(), t: `🌳 두 번째 직업: ${r.second || (r.second = pick(RT_SECOND))}` }); }
    if (d.hometown && !r.hometown) { r.hometown = true; S.log.push({ age: rtAge(), t: `🌾 고향 ${typeof placeShort === 'function' ? placeShort() : ''}(으)로 돌아감` }); }
    S.rep.stories.push(`${d.icon} ${rtFill(d.story)}`);
  });
  const pool = RT_EVENTS.filter(e => !r.done.includes(e.id) && (!e.cond || e.cond()));
  if (!pool.length || Math.random() < 0.1) return rtEndTurn();
  const evd = pick(pool); r.ev = evd.id;
  if (evd.friendPick) { const fi = evd.friendPick(); if (fi != null) S.wk.evFriend = fi; }
  S.phase = 'rtEvent'; save(); render();
}
function rtChoose(i) {
  const r = S.rt, ev = RT_EVENTS.find(e => e.id === r.ev), c = ev.choices[i];
  r.done.push(ev.id);
  applyEff(c.e, { friend: S.wk.evFriend });
  if (c.mentorBack) r.mentorBack++; if (c.student) r.student++; if (c.learn) r.learn++; if (c.vol) r.vol++;
  S.rep.msgs.push(`${ev.icon} ${rtFill(c.msg)}`);
  rtEndTurn();
}
function rtEndTurn() {
  const r = S.rt;
  if (S.wallet.debt > 0) { const p = Math.min(S.wallet.debt, S.wallet.savings); S.wallet.debt -= p; S.wallet.savings -= p; }
  S.wallet.received += 30000000; S.wallet.spent += 30000000; // 연금과 생활비 (3년)
  addLife('health', -Math.max(0, Math.min(1 + Math.floor(r.t / 3), S.life.health - 25))); // 나이 들어 조금씩 줄지만 25 아래로는 나이 때문에 줄지 않음
  addLife('happy', -lifeDrop(S.life.happy, 2)); // 2026-12-17 밸런스: 은퇴 뒤 장면이 늘어 끝 행복이 90 가까이 돼서 조금 더 줄어들게
  addLife('social', -lifeDrop(S.life.social, 0));
  S.feed.push({ age: rtAge(), label: '은퇴 후', lines: [...S.rep.stories, ...S.rep.msgs] });
  S.feed = S.feed.slice(-90);
  S.lastRep = { st: S.rep.st, life: S.rep.life, cash: S.rep.cash || 0, notes: [] };
  UI.freshFeed = true;
  r.t++;
  if (r.t >= RT_TURNS) return lifeEnd();
  flash('은퇴 후', `${rtAge()}살`, '');
  rtStartTurn();
}
// 생의 마지막: 85~95살, 따뜻하게
function lifeEnd() {
  const r = S.rt;
  const healthBonus = Math.round((S.life.health - 40) / 10);
  r.lastAge = Math.max(85, Math.min(95, 86 + healthBonus + rnd(4)));
  if (r.lastAge >= 95 && Math.random() < 0.3) r.lastAge = 100;
  S.log.push({ age: r.lastAge, t: '🌅 가족과 친구들 곁에서 편안히 긴 여행을 마침' });
  S.phase = 'lifeLast'; save(); render();
}
function lastWords() {
  const w = S.wk || {}, r = S.rt || {}, out = [];
  if (w.kids) out.push(['👨‍👩‍👧 가족', w.kidTime >= 2 ? '"함께 공원에 가던 주말이 제일 행복했어요. 고마워요."' : '"늘 열심히 일하던 모습을 보며 자랐어요. 존경해요."']);
  else if (w.partner) out.push(['💞 함께한 사람', '"당신과 함께여서 참 좋은 인생이었어요."']);
  else out.push(['🧳 나의 삶', '"나만의 속도로, 하고 싶은 일을 하며 잘 살았다."']);
  const fr = S.friends.slice().sort((a, b) => b.score - a.score)[0];
  if (fr) out.push([`👫 친구 ${fr.name}`, fr.score >= 70 ? `"초등학교 때부터 평생 단짝이었지. 고마웠어."` : `"어릴 적 함께 뛰놀던 날들이 기억나."`]);
  if (w.mentor >= 2 || r.mentorBack) out.push(['🧑‍💼 후배', '"선배가 가르쳐 준 대로 지금도 일하고 있어요."']);
  if (r.student || (w.jobs || []).includes('teacher')) out.push(['💐 제자', '"선생님 덕분에 꿈을 꾸게 됐어요."']);
  if (r.vol >= 2 || (w.vol || 0) >= 3) out.push(['🏘️ 이웃', '"우리 동네를 따뜻하게 만들어 주셨어요."']);
  return out;
}

// ---------- 화면 ----------
const _hudYa = hud;
hud = function () {
  if (S.phase === 'end' || (!S.wk && !S.rt)) return _hudYa();
  const inRt = !!S.rt;
  const age = inRt ? (S.phase === 'lifeLast' ? S.rt.lastAge : rtAge()) : wkAge();
  const w = S.wk;
  const lv = w.paused ? '육아 중' : wkLevelName(), jn = wjob(w.job || 'office').name;
  const label = inRt ? `은퇴 후 · ${jn} 출신` : `직업 생활 · ${jn}${lv !== jn ? ` · ${lv}` : ''}`;
  const prog = inRt ? `${Math.min(S.rt.t + 1, RT_TURNS)} / ${RT_TURNS}` : `${Math.min(w.t + 1, WK_TURNS)} / ${WK_TURNS}`;
  const perfBar = !inRt && w.job && w.level < 3 ? `<div class="dream-mini"><small>📈 다음 목표: ${wkNextName()}</small><div class="progress"><b style="width:${Math.min(100, Math.round(w.perf / WK_PERF[w.level] * 100))}%"></b></div></div>` : '<div class="dream-mini"></div>';
  return `<header class="hud">
    <div class="avatar">${age >= 60 ? '🧓' : '🧑‍💼'}</div>
    <div class="who"><small>${esc(S.name)} · ${typeof placeShort === 'function' ? placeShort() : ''}</small><b>${age}<span>살</span></b></div>
    <div class="when"><span>${label}</span><small>${prog} 턴 · ${inRt ? '3년' : `${wkYrs()}년`} = 1턴</small></div>
    <div class="grow"></div>${perfBar}
    <button class="btn small hud-btn" data-a="book" aria-label="도감">📖</button>
    <button class="btn small hud-btn" data-a="home" aria-label="처음으로">🏠</button>
  </header>`;
};
function lifeChips(d) {
  const out = [];
  for (const k in d.st || {}) out.push(`${statIcon(k)}${d.st[k] > 0 ? '+' : ''}${d.st[k]}`);
  for (const k in d.life || {}) out.push(`${LIFE.find(l => l.id === k).icon}${d.life[k] > 0 ? '+' : ''}${d.life[k]}`);
  if (d.perf) out.push(`📈성과${d.perf > 0 ? '+' : ''}${d.perf}`);
  if (d.cash) out.push(`💰${d.cash > 0 ? '+' : ''}${won(d.cash)}`);
  if (d.mentor) out.push('🧑‍🏫후배');
  if (d.skill) out.push('🆕기술');
  if (d.invest) out.push('🏦저축');
  return out.join(' ');
}
Object.assign(PHASES, {
  wkStart() {
    const opts = [S.dream, ...(S.dream ? altJobs(S.dream) : [])].filter(Boolean);
    return `<div class="card event-card"><div class="ic">🌱</div><h2>26살, 다시 한번 일을 찾아요</h2><p>다시 도전할까요, 할 수 있는 일부터 시작할까요?</p>
      <div class="answer-list">${opts.map(id => `<button class="choice" data-a="wkFirst" data-v="${id}">${job(id).icon} ${job(id).name}에 도전한다<small>${job(id).road[4]} · 🎲 ${statName(job(id).main)} 판정</small></button>`).join('')}
        <button class="choice" data-a="wkFirst" data-v="office">회사에 들어가 일을 시작한다<small>회사원으로 일하며 기회를 찾아요</small></button></div></div>`;
  },
  wkRoll() {
    const R = S.wk.roll, j = job(R.job), b = Math.floor(S.stats[j.main] / 25) + 1 + (canDo(j) ? 1 : 0);
    return `<div class="card event-card"><div class="ic">${j.icon}</div><h2>${typeof entryTitle === 'function' ? entryTitle(R.job) : j.road[4]}</h2><div class="dice">${R.r ? dieFace(R.r) : '🎲'}</div>
      ${R.r ? `<div class="dice-math">🎲 ${R.r} + 보너스 ${b} = <b>${R.r + b}</b> (목표 7 이상)</div><h2>${R.r + b >= 7 ? '🎉 합격!' : '이번에도 아쉬워요. 회사에 다니며 다음 기회를 노려요'}</h2><button class="btn orange" data-a="wkRollDone">계속</button>`
        : `<p class="muted">보너스 ${b} (다시 도전 1 포함)</p><button class="btn orange" data-a="wkRoll">🎲 주사위 굴리기</button>`}</div>`;
  },
  wkPlan() {
    const w = S.wk, en = wkEnergy(), sel = UI.wkPick || [];
    return `<div class="card"><h2>${wkSpan()} · ${wjob(w.job).icon} ${wkTitle()}</h2>
      <p class="muted">${wkYrs()}년 동안 무엇에 힘을 쏟을까요? ${en}개를 골라요.${w.proj ? ` (📌 ${w.proj.name}에 힘을 쏟느라 1개 적어요)` : ''}</p>
      ${typeof wkNewsBox === 'function' ? wkNewsBox() : ''}${typeof wkFlowStrip === 'function' ? wkFlowStrip() : ''}${typeof paySlipBox === 'function' ? paySlipBox(S.wk.t === 0) : ''}${wkBlocker()}
      <div class="choice-grid">${w.hand.map(id => { const d = wkCard(id), on = sel.includes(id);
        return `<button class="choice ${on ? 'on' : ''}" data-a="wkPick" data-v="${id}"><span class="ic">${d.icon}</span>${wkFill(d.name)}${d.flow ? '<small style="display:block;color:var(--brand)">📅 이번 시기의 큰 일</small>' : d.task ? '<small style="display:block;color:var(--brand)">내 직업의 일</small>' : d.opp ? `<small style="display:block;color:var(--accent)">⏳ 이번 ${wkYrs()}년뿐${d.cost ? ` · ${won(d.cost)}` : ''}</small>` : ''}<small style="display:block" class="muted">${lifeChips(d)}</small></button>`; }).join('')}</div>
      <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn orange" data-a="wkPlanGo" ${sel.length >= Math.min(en, w.hand.length) ? '' : 'disabled'}>${sel.length < Math.min(en, w.hand.length) ? `${Math.min(en, w.hand.length) - sel.length}개 더 골라요` : `${wkYrs()}년 보내기 ▶`}</button></div></div>`;
  },
  wkEvent() {
    const ev = wkEventDef();
    return `<div class="card event-card">${ev.tag ? `<div class="back-tag">${ev.tag}</div>` : ''}<div class="ic">${ev.icon}</div><h2>${wkFill(ev.title)}</h2>
      <div class="answer-list">${ev.choices.map((c, i) => `<button class="choice" data-a="wkChoose" data-v="${i}">${wkFill(c.t)}<small>${lifeChips(c.e || {})}</small></button>`).join('')}</div></div>`;
  },
  wkSwitch() {
    const opts = wkSwitchOpts();
    return `<div class="card event-card"><div class="ic">🔀</div><h2>어떤 직업으로 바꿔 볼까요?</h2><p>직급은 처음부터지만, 쌓은 경험은 그대로예요.</p>
      <div class="answer-list">${opts.map(id => `<button class="choice" data-a="wkSwitch" data-v="${id}">${job(id).icon} ${job(id).name}${id === S.dream ? ' (어릴 때 꿈!)' : ''}<small>${canDo(job(id)) ? '지금 능력으로 도전할 수 있어요' : '조금 더 배워야 해요'}</small></button>`).join('')}
        <button class="choice" data-a="wkSwitch" data-v="stay">지금 일을 계속한다</button></div></div>`;
  },
  wkProject() {
    const w = S.wk, P = wkProjInfo();
    return `<div class="card event-card"><div class="ic">📌</div><h2>${wkAge()}살, 큰 프로젝트를 맡아 볼래요?</h2>
      <p>받으면 이번 ${wkYrs()}년 동안 고를 카드가 1개 줄어요. ${wkYrs()}년 뒤 🎲 주사위 + 보너스 ${P.bonus}(${P.parts.join(' + ')})가 ${P.target} 이상이면 성공!${P.target > 8 ? ' 자리가 높아질수록 더 큰 일을 맡아 목표도 높아요.' : ''}</p>
      <div class="answer-list">${w.projOpts.map((nm, i) => `<button class="choice" data-a="wkProj" data-v="${i}">「${nm}」을(를) 맡는다<small>성공하면 📈성과 +${WK_PROJ_PERF.win} · 😊+5 · 💰 보너스 / 실패해도 배움이 남아요</small></button>`).join('')}
        <button class="choice" data-a="wkProj" data-v="no">이번엔 맡지 않는다<small>카드를 평소대로 골라요</small></button></div></div>`;
  },
  rtIntro() {
    const w = S.wk;
    return `<div class="card event-card"><div class="ic">🎊</div><h2>${S.rt.base || 60}살, ${wjob(w.job).name}(으)로 일한 시간을 마치고 은퇴했어요</h2>
      <p>${w.years[w.job] || 2}년 동안 ${wjob(w.job).name}(으)로 일했어요. 이제 3년에 한 번씩, 하고 싶었던 일을 골라요. 건강할수록 더 많은 일을 할 수 있어요.</p>
      <button class="btn orange" data-a="rtGo">은퇴 후의 삶 시작 ▶</button></div>`;
  },
  rtPlan() {
    const r = S.rt, en = rtEnergy(), sel = UI.rtPick || [];
    return `<div class="card"><h2>${rtAge()}~${rtAgeAt(r.t + 1) - 1}살 · 은퇴 후</h2><p class="muted">${en}개를 골라요. (건강할수록 많이 고를 수 있어요)</p>
      <div class="choice-grid">${r.hand.map(id => { const d = RT_CARDS.find(c => c.id === id), on = sel.includes(id);
        return `<button class="choice ${on ? 'on' : ''}" data-a="rtPick" data-v="${id}"><span class="ic">${d.icon}</span>${d.name}<small style="display:block" class="muted">${lifeChips(d)}</small></button>`; }).join('')}</div>
      <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn orange" data-a="rtPlanGo" ${sel.length >= Math.min(en, r.hand.length) ? '' : 'disabled'}>${sel.length < Math.min(en, r.hand.length) ? `${Math.min(en, r.hand.length) - sel.length}개 더 골라요` : '3년 보내기 ▶'}</button></div></div>`;
  },
  rtEvent() {
    const ev = RT_EVENTS.find(e => e.id === S.rt.ev);
    return `<div class="card event-card"><div class="ic">${ev.icon}</div><h2>${rtFill(ev.title)}</h2>
      <div class="answer-list">${ev.choices.map((c, i) => `<button class="choice" data-a="rtChoose" data-v="${i}">${rtFill(c.t)}<small>${lifeChips(c.e || {})}</small></button>`).join('')}</div></div>`;
  },
  lifeLast() {
    const r = S.rt;
    return `<div class="card event-card"><div class="ic">🌅</div><h2>${r.lastAge}살, 가족과 친구들 곁에서 편안히 긴 여행을 마쳤어요</h2>
      <p>${esc(S.name)}을(를) 기억하는 사람들이 한 마디씩 남겼어요.</p>
      ${lastWords().map(([who, said]) => `<div class="msg" style="text-align:left"><b>${who}</b> ${said}</div>`).join('')}
      <button class="btn orange" style="margin-top:16px" data-a="lifeAlbum">📔 나의 한평생 돌아보기</button></div>`;
  },
});
Object.assign(ACTIONS, {
  wkProj(v) { const w = S.wk; w.proj = v === 'no' ? null : { name: w.projOpts[+v] }; if (!w.proj) S.rep.msgs.push('🙅 이번엔 큰 프로젝트 대신 내 속도로 일하기로 했다.'); wkDeal(); },
  wkFirst(v) { if (v === 'office') { wkSetJob('office', true); return wkStartTurn(); } S.wk.roll = { job: v, r: null }; S.phase = 'wkRoll'; save(); render(); },
  wkRoll() { const R = S.wk.roll; if (!R.r) { R.r = rnd(6) + 1; save(); refreshPlay(); } },
  wkRollDone() {
    const R = S.wk.roll, j = job(R.job), b = Math.floor(S.stats[j.main] / 25) + 1 + (canDo(j) ? 1 : 0), win = R.r + b >= 7;
    S.wk.roll = null;
    if (win) { wkSetJob(R.job, true); S.log.push({ age: 26, t: `🏅 ${j.road[4]} 합격 · ${j.name}` }); S.flags.comeback = true; if (typeof portAdd === 'function') portAdd(`🏅 ${j.road[4]} 합격`); }
    else { wkSetJob('office', true); S.log.push({ age: 26, t: '💼 회사에 들어가 일을 시작함' }); }
    wkStartTurn();
  },
  wkPick(v) { const p = UI.wkPick || (UI.wkPick = []), i = p.indexOf(v); if (i >= 0) p.splice(i, 1); else if (p.length < wkEnergy()) p.push(v); else toast(`${wkYrs()}년 동안 할 수 있는 건 여기까지! 하나를 빼 보세요`); refreshPlay(); },
  wkPlanGo() { wkPlanGo(); },
  wkChoose(v) { wkChoose(+v); },
  wkSwitch(v) { wkSwitchTo(v); },
  rtGo() { rtStartTurn(); },
  rtPick(v) { const p = UI.rtPick || (UI.rtPick = []), i = p.indexOf(v); if (i >= 0) p.splice(i, 1); else if (p.length < rtEnergy()) p.push(v); else toast('이번엔 여기까지! 하나를 빼 보세요'); refreshPlay(); },
  rtPlanGo() { rtPlanGo(); },
  rtChoose(v) { rtChoose(+v); },
  lifeAlbum() { finish(); },
});
// 진로 준비가 끝나면 직업 생활로
yaFinish = function () {
  const y = S.ya;
  y.t = YA_YEARS - 1;
  y.result = y.job ? (y.job === 'office' ? 'office' : 'job') : 'still';
  S.log.push({ age: 25, t: y.job && y.job !== 'office' ? `💼 첫 직업: ${job(y.job).name}` : y.job ? '💼 회사에 다니며 꿈을 준비 중' : '🌱 꿈을 향해 계속 준비 중' });
  flash('직업 생활', '26살', '일을 시작해요');
  startWork();
};

// ---------- 엔딩: 전 생애 칭호와 카드 ----------
function lifeTitles(give) {
  const w = S.wk, r = S.rt; if (!w) return;
  const finalJob = w.job;
  if (S.dream && w.jobs.includes(S.dream)) give('dreamDone');
  if (S.childDream && S.childDream !== 'none' && w.jobs.includes(S.childDream)) give('childPromise');
  if (w.changes >= 2) give('challenger');
  if (w.dreamLate) give('lateBloom');
  if (Object.values(w.years).some(v => v >= 30)) give('master');
  if (w.top) give('top');
  if (w.era >= 2 && w.eraLearn >= w.era) give('future');
  if (w.mentor >= 5) give('senior');
  if (S.flags.altService || (S.portfolio || []).some(p => /아시안게임/.test(p.t))) give('national');
  if (S.flags.president) give('president');
  if (S.flags.olympic) give('national');
  if (S.flags.gold) give('gold');
  if (S.capsule && w.jobs.includes(S.capsule.job)) give('capsule');
  if (w.jobs.some(id => HIDDEN_JOBS.some(h => h.id === id))) give('hiddenPath');
  if (r) {
    if (r.vol + (w.vol || 0) >= 4) give('lamp');
    if (r.learn >= 3) give('student');
    if (r.give >= 2) give('donor');
    if ((r.secondN || 0) >= 2) give('secondSpring');
    if (r.lastAge >= 100) give('hundred');
    if (r.hometown) give('hometown');
    if (r.student || (w.jobs.includes('teacher') && w.mentor >= 2)) give('teacherRespect');
  }
  if (w.kids && S.life.happy >= 70) give('warmHome');
  if (w.shared || w.leaveNow === false && w.leaveTurn != null) give('together');
  if (w.single && S.life.happy >= 65) give('myWay');
  if (w.filial >= 2) give('filial');
  if (w.reblooms) give('rebloom');
  if (w.legacy && w.kids) give('family');
  if (S.family === 'multi' && ['travel', 'politician', 'lawyer'].includes(finalJob)) give('bridge');
  if (S.life.health >= 70 && S.life.happy >= 70 && S.life.social >= 70 && netWorth() > 0) give('balance');
  if (S.dream && S.dream !== finalJob && w.jobs.length > 1 && S.life.happy >= 70) give('newPath');
}
function lifeEndCard() {
  const w = S.wk, r = S.rt; if (!w) return '';
  const jobsTxt = w.jobs.map(id => `${wjob(id).icon} ${wjob(id).name} (${w.years[id] || 0}년)`).join(' → ');
  return `<div class="card"><h3>💼 나의 직업 생활 (26~59살)</h3>
    <div>${jobsTxt}</div>
    <div>마지막 단계: ${wkLevelName()} (${(WK_LEVELS[w.job] || WK_LEVELS.office).length}단계 중 ${w.level + 1}단계)${w.secondName ? ` · 두 번째 진로: ${w.secondName}` : ''}</div>
    <div class="muted" style="font-size:15px">${w.partner ? '💞 가족과 함께' : w.single ? '🌿 나만의 속도로' : ''}${w.kids ? ' · 👶 아이를 키움' : ''}${w.house ? ' · 🏠 내 집 마련' : ''} · 🧑‍🏫 후배 ${w.mentor}번 가르침 · 🆕 새 기술 ${w.skill}번</div>
    ${r ? `<h3 style="margin-top:12px">🌳 은퇴 후 (${r.base || 60}살~)</h3><div style="font-size:15px">${(typeof rtSummary === 'function' && r.cnt ? rtSummary(r) : [r.give ? `🎁 재능 기부 ${r.give}번` : '', r.secondLogged ? `🌳 ${r.second}` : '', r.learn ? `📚 평생 학습 ${r.learn}번` : '', r.vol ? `🙌 봉사 ${r.vol}번` : '', r.hometown ? '🌾 고향으로' : ''].filter(Boolean).join(' · ')) || '편안하게 쉬며 지냈어요'}</div>` : ''}</div>`;
}
