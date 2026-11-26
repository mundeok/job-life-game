// 진로 경험과 현실 요소 (2026-11-23)
// 1) 꿈 경험 카드: 꿈에 따라 학기마다 1장(🎯). 초등 → 중등 → 고등으로 갈수록 구체적이다. 한 번씩만 쓴다.
//    꿈이 없으면 "여러 직업 맛보기" 카드가 나온다. 낸 꿈 경험은 꿈 로드맵에 ✅로 남고, 3개 이상이면 주 능력치 조건이 5 낮아진다.
// 2) 현실 요소: 부모님의 바람(설득 장면), 재능 힌트(비슷한 다른 직업), 집안 살림(용돈 사정), 지역(먼 대회).
//    바깥 요인은 꿈을 막지 않고, 가는 길과 어려움을 바꾼다. 결정은 언제나 플레이어가 한다.
// (opp.js 다음, 맨 끝에 불러와요)
'use strict';

// ---------- 꿈 경험 카드 ----------
// [학교급(e 초·m 중·h 고), 아이콘, 이름, 능력치, 이야기]
const CAREER_CARDS = {
  athlete: [['e', '⚽', '방과후 축구·야구부', { body: 3 }, '방과후 운동부에서 기본기를 매일 연습했다.'], ['e', '📺', '프로 경기 직접 보러 가기', { body: 1, lead: 1 }, '경기장에서 선수들이 몸 푸는 모습까지 지켜봤다.'],
    ['m', '🏃', '학교 스포츠클럽 대회', { body: 3, lead: 1 }, '스포츠클럽 대회에서 팀과 함께 끝까지 뛰었다.'], ['m', '📓', '운동 일지와 식단 기록', { detail: 2, body: 1 }, '훈련 시간과 먹은 음식을 매일 적었다.'],
    ['h', '🩹', '스포츠 손상 예방 교육', { body: 2, inquiry: 1 }, '다치지 않게 준비 운동하는 법을 배웠다.'], ['h', '🏟️', '프로팀 테스트 준비', { body: 3, lead: 1 }, '프로팀 공개 테스트를 목표로 체력을 끌어올렸다.']],
  police: [['e', '🚓', '경찰서 견학', { care: 1, detail: 1 }, '경찰서에서 112 신고가 어떻게 처리되는지 봤다.'], ['e', '🚸', '어린이 안전 지킴이 활동', { care: 2 }, '학교 앞 횡단보도 안전 지킴이를 했다.'],
    ['m', '🥋', '태권도 단증 따기', { body: 3 }, '태권도 품새를 연습해 단증을 땄다.'], ['m', '🗣️', '경찰관 인터뷰', { lead: 1, inquiry: 1 }, '동네 지구대 경찰관께 하루 일과를 여쭤봤다.'],
    ['h', '⚖️', '청소년 법 교실', { inquiry: 2, care: 1 }, '법 교실에서 지켜야 할 규칙과 권리를 배웠다.'], ['h', '🏃', '체력 시험 대비 운동', { body: 3 }, '경찰 체력 시험 종목을 찾아 매일 연습했다.']],
  firefighter: [['e', '🚒', '119 안전 센터 견학', { care: 1, body: 1 }, '소방차에 올라 장비를 직접 들어 봤다.'], ['e', '🧯', '소화기 사용 체험', { detail: 2 }, '소화기 안전핀을 뽑고 쏘는 법을 배웠다.'],
    ['m', '🫀', '응급처치 자격 교육', { care: 2, detail: 1 }, '응급처치 교육을 받고 수료증을 받았다.'], ['m', '🏋️', '줄 오르기·체력 훈련', { body: 3 }, '체육관에서 줄 오르기를 연습했다.'],
    ['h', '🚑', '소방서 청소년 체험단', { care: 2, body: 1 }, '소방서 체험단으로 구조 훈련을 지켜봤다.'], ['h', '🔥', '재난 안전 캠페인', { lead: 2, care: 1 }, '학교에서 화재 대피 캠페인을 열었다.']],
  smartfarm: [['e', '🌱', '교실 콩나물 키우기', { care: 1, detail: 1 }, '교실에서 콩나물을 키우며 물 주는 날을 기록했다.'], ['e', '🚜', '농장 체험 학습', { body: 2 }, '농장에서 감자를 캐고 흙을 만져 봤다.'],
    ['m', '🌡️', '온도·습도 센서 실험', { inquiry: 2, detail: 1 }, '센서로 화분의 온도와 습도를 재 봤다.'], ['m', '👨‍🌾', '청년 농부 인터뷰', { inquiry: 1, lead: 1 }, '스마트팜을 하는 청년 농부께 이야기를 들었다.'],
    ['h', '🏫', '농업 마이스터고 탐방', { inquiry: 1, body: 1 }, '농업 마이스터고 실습장을 둘러봤다.'], ['h', '💧', '자동 물주기 장치 만들기', { inquiry: 2, body: 1 }, '흙이 마르면 물이 나오는 장치를 만들었다.']],
  doctor: [['e', '🩺', '보건실 도우미', { care: 2 }, '보건 선생님을 도와 반창고를 정리했다.'], ['e', '🦴', '우리 몸 책 읽기', { inquiry: 2 }, '우리 몸 그림책을 보며 뼈 이름을 외웠다.'],
    ['m', '🫀', '심폐소생술 교육', { care: 2, detail: 1 }, '심폐소생술 교육에서 가슴 압박 박자를 익혔다.'], ['m', '🔬', '생명과학 실험 동아리', { inquiry: 3 }, '동아리에서 돼지 심장 모형으로 구조를 공부했다.'],
    ['h', '🏥', '병원 봉사활동', { care: 3 }, '병원에서 길 안내 봉사를 하며 의료진을 지켜봤다.'], ['h', '📚', '의학 계열 전공 탐색', { inquiry: 2, detail: 1 }, '의대와 다른 보건 계열 학과를 비교해 봤다.']],
  biologist: [['e', '🐛', '곤충 관찰 일기', { inquiry: 1, detail: 1 }, '배추흰나비 애벌레가 자라는 걸 매일 그렸다.'], ['e', '🌳', '숲 생태 체험', { inquiry: 2 }, '숲 해설가와 나무껍질을 만져 보며 걸었다.'],
    ['m', '🧫', '현미경 관찰 탐구', { inquiry: 2, detail: 1 }, '연못물 속 작은 생물을 현미경으로 찾았다.'], ['m', '🦎', '국립 생물 자원관 견학', { inquiry: 2 }, '생물 표본실에서 처음 보는 동물들을 봤다.'],
    ['h', '🧬', '과학 탐구 대회 출품', { inquiry: 3, detail: 1 }, '식물 성장 실험으로 탐구 대회에 나갔다.'], ['h', '🎓', '대학 실험실 체험', { inquiry: 2, detail: 1 }, '대학 실험실에서 DNA 추출 실험을 했다.']],
  ai: [['e', '🧩', '블록 코딩 대회', { inquiry: 2 }, '블록 코딩으로 미로 탈출 게임을 만들어 냈다.'], ['e', '🤖', '로봇 체험관', { inquiry: 1, creative: 1 }, '로봇에게 명령을 내려 길을 찾게 했다.'],
    ['m', '🧠', 'AI 체험 교실', { inquiry: 2, creative: 1 }, 'AI에게 그림을 구분하도록 가르쳐 봤다.'], ['m', '💻', '코딩 동아리 프로젝트', { inquiry: 2, detail: 1 }, '동아리 친구들과 급식 메뉴 알림 프로그램을 만들었다.'],
    ['h', '📊', '데이터 분석 프로젝트', { inquiry: 3, detail: 1 }, '학교 설문 데이터를 분석해 그래프로 발표했다.'], ['h', '🏆', '청소년 SW 경진대회', { inquiry: 2, creative: 2 }, 'SW 경진대회에 우리 팀 앱을 냈다.']],
  gamer: [['e', '🎮', '시간 정해 게임하기', { detail: 2 }, '하루 1시간 약속을 지키며 게임을 했다.'], ['e', '🧠', '게임 전략 노트', { inquiry: 2 }, '이긴 판과 진 판의 차이를 노트에 적었다.'],
    ['m', '🏃', '반응 속도 운동', { body: 2, inquiry: 1 }, '손과 눈을 함께 쓰는 운동을 꾸준히 했다.'], ['m', '🎬', '경기 영상 분석', { inquiry: 2, detail: 1 }, '프로 경기 영상을 보며 움직임을 분석했다.'],
    ['h', '👥', '학교 e스포츠 대회 팀장', { lead: 2, inquiry: 1 }, '학교 e스포츠 대회에서 팀 작전을 짰다.'], ['h', '🏢', 'e스포츠 아카데미 상담', { inquiry: 1, lead: 1 }, 'e스포츠 아카데미에서 연습생 생활을 들어 봤다.']],
  creator: [['e', '🎥', '우리 반 소개 영상', { creative: 2 }, '휴대폰으로 우리 반 소개 영상을 찍었다.'], ['e', '📰', '학급 신문 만들기', { creative: 1, lead: 1 }, '학급 신문 기자가 되어 친구를 인터뷰했다.'],
    ['m', '📡', '방송부 활동', { creative: 2, lead: 1 }, '아침 방송 큐 사인을 맡아 진행을 도왔다.'], ['m', '🔐', '저작권·초상권 교육', { detail: 2 }, '남의 사진과 음악을 쓸 때 지킬 점을 배웠다.'],
    ['h', '🎞️', '청소년 영상제 출품', { creative: 3, lead: 1 }, '청소년 영상제에 단편 영상을 냈다.'], ['h', '📈', '채널 기획서 쓰기', { lead: 2, detail: 1 }, '어떤 영상을 누구에게 보여 줄지 기획서를 썼다.']],
  webtoon: [['e', '✏️', '네 컷 만화 그리기', { creative: 2 }, '우리 집 이야기로 네 컷 만화를 그렸다.'], ['e', '📖', '만화 박물관 견학', { creative: 1, inquiry: 1 }, '만화 박물관에서 옛날 만화부터 웹툰까지 봤다.'],
    ['m', '🖌️', '디지털 드로잉 배우기', { creative: 2, detail: 1 }, '태블릿으로 선 따기와 채색을 연습했다.'], ['m', '📚', '이야기 구성 연습', { creative: 2, inquiry: 1 }, '시작·위기·끝이 있는 짧은 이야기를 썼다.'],
    ['h', '🏆', '만화 공모전 출품', { creative: 3, detail: 1 }, '청소년 만화 공모전에 열 쪽짜리 작품을 냈다.'], ['h', '🗂️', '포트폴리오 만들기', { detail: 2, creative: 1 }, '그동안 그린 작품을 골라 포트폴리오를 만들었다.']],
  chef: [['e', '🍙', '주먹밥 만들기 체험', { creative: 1, body: 1 }, '가족과 주먹밥을 만들어 소풍을 갔다.'], ['e', '🥕', '편식 없는 급식 탐구', { inquiry: 1, care: 1 }, '급식 메뉴가 어떻게 정해지는지 영양 선생님께 여쭤봤다.'],
    ['m', '🍳', '가정 시간 요리 실습', { creative: 2, detail: 1 }, '가정 시간에 모둠별로 볶음밥을 만들었다.'], ['m', '🧼', '위생·칼 쓰는 법 배우기', { detail: 2, body: 1 }, '손 씻기부터 칼 잡는 법까지 차근차근 배웠다.'],
    ['h', '📜', '한식 조리사 자격증 준비', { detail: 2, body: 1 }, '조리 기능사 실기 과제를 연습했다.'], ['h', '🍽️', '식당 주방 체험', { body: 2, creative: 1 }, '동네 식당 주방에서 재료 손질을 도왔다.']],
  teacher: [['e', '📝', '선생님 놀이 수업', { care: 1, lead: 1 }, '동생에게 받아쓰기를 내 주는 선생님이 되어 봤다.'], ['e', '🧑‍🏫', '모둠 도우미', { care: 2 }, '모둠에서 잘 모르는 친구를 도왔다.'],
    ['m', '📚', '또래 학습 멘토', { care: 2, inquiry: 1 }, '또래 멘토가 되어 친구에게 수학을 알려 줬다.'], ['m', '🎤', '수업 시연 발표', { lead: 2 }, '10분 동안 반 친구들에게 직접 수업을 해 봤다.'],
    ['h', '🧒', '교육 봉사 동아리', { care: 2, lead: 1 }, '지역 아동센터에서 동생들 공부를 봐 줬다.'], ['h', '🎓', '교육대·사범대 탐색', { inquiry: 1, detail: 1 }, '교육대학교와 사범대학교의 차이를 알아봤다.']],
  nurse: [['e', '🩹', '보건실 도우미', { care: 2 }, '아픈 친구를 보건실까지 데려다줬다.'], ['e', '🧴', '손 씻기 캠페인', { detail: 1, care: 1 }, '손 씻기 순서를 포스터로 만들어 붙였다.'],
    ['m', '🫀', '응급처치 교육', { care: 2, detail: 1 }, '붕대 감기와 지혈하는 법을 배웠다.'], ['m', '👵', '요양원 말벗 봉사', { care: 3 }, '요양원 어르신께 노래를 불러 드렸다.'],
    ['h', '🏥', '간호학과 체험 캠프', { care: 2, detail: 1 }, '간호학과 실습실에서 혈압 재는 법을 배웠다.'], ['h', '🧪', '생명과학 심화 공부', { inquiry: 2, detail: 1 }, '우리 몸의 구조를 깊이 공부했다.']],
  socialworker: [['e', '🤝', '반 친구 마음 챙기기', { care: 2 }, '혼자 있는 친구에게 먼저 말을 걸었다.'], ['e', '🎁', '이웃 돕기 바자회', { care: 1, lead: 1 }, '바자회 수익금을 이웃 돕기에 보탰다.'],
    ['m', '🏠', '복지관 청소년 봉사단', { care: 2, lead: 1 }, '복지관 봉사단으로 어르신 식사를 도왔다.'], ['m', '💬', '또래 상담 동아리', { care: 2, inquiry: 1 }, '또래 상담 동아리에서 듣는 법을 배웠다.'],
    ['h', '📋', '지역 문제 조사 프로젝트', { inquiry: 2, lead: 1 }, '우리 동네에 필요한 복지 시설을 조사했다.'], ['h', '🎓', '사회복지학과 탐색', { inquiry: 1, care: 1 }, '사회복지사가 되는 길과 자격증을 알아봤다.']],
  ceo: [['e', '🍋', '알뜰 시장 가게 열기', { lead: 2 }, '알뜰 시장에서 직접 가격을 정해 팔아 봤다.'], ['e', '💡', '불편 찾기 아이디어 노트', { creative: 2 }, '생활 속 불편한 점을 열 가지 적었다.'],
    ['m', '📊', '청소년 창업 캠프', { lead: 2, creative: 1 }, '창업 캠프에서 아이디어를 발표했다.'], ['m', '💰', '경제 동아리', { inquiry: 1, detail: 1 }, '경제 동아리에서 물건 값이 정해지는 원리를 배웠다.'],
    ['h', '🚀', '사업 계획서 대회', { lead: 2, creative: 2 }, '사업 계획서 대회에 우리 팀 아이디어를 냈다.'], ['h', '👔', '스타트업 대표 인터뷰', { lead: 1, inquiry: 1 }, '스타트업 대표에게 처음 회사를 세운 이야기를 들었다.']],
  lawyer: [['e', '📜', '학급 규칙 만들기', { lead: 1, detail: 1 }, '학급 회의에서 규칙을 정하고 이유를 적었다.'], ['e', '🗣️', '독서 토론', { lead: 1, inquiry: 1 }, '책 속 인물이 옳았는지 친구들과 토론했다.'],
    ['m', '⚖️', '법원 견학', { inquiry: 2 }, '법원에서 재판이 열리는 법정을 둘러봤다.'], ['m', '🎙️', '토론 대회', { lead: 2, inquiry: 1 }, '토론 대회에서 근거를 들어 반론했다.'],
    ['h', '🏛️', '모의 재판 대회', { lead: 2, inquiry: 2 }, '모의 재판에서 변호인 역할을 맡았다.'], ['h', '📚', '법학 관련 책 읽기', { inquiry: 2, detail: 1 }, '청소년을 위한 법 이야기 책을 읽었다.']],
  travel: [['e', '🗺️', '우리 동네 지도 만들기', { creative: 1, detail: 1 }, '우리 동네 가 볼 만한 곳 지도를 그렸다.'], ['e', '🌏', '세계 문화 체험', { care: 1, inquiry: 1 }, '세계 문화 체험관에서 여러 나라 인사를 배웠다.'],
    ['m', '🧳', '가족 여행 계획 세우기', { lead: 2, detail: 1 }, '가족 여행 일정과 예산을 직접 짰다.'], ['m', '♻️', '공정 여행 알아보기', { care: 2 }, '현지 사람에게 도움이 되는 여행 방법을 조사했다.'],
    ['h', '🗣️', '외국어 회화 동아리', { lead: 2 }, '외국어 동아리에서 길 안내 말하기를 연습했다.'], ['h', '🏞️', '지역 관광 홍보 프로젝트', { lead: 1, creative: 2 }, '우리 지역 관광 홍보 영상을 만들었다.']],
  politician: [['e', '🗳️', '학급 회의 진행', { lead: 2 }, '학급 회의 사회를 보며 모든 의견을 들었다.'], ['e', '📮', '건의함 만들기', { lead: 1, care: 1 }, '교실에 건의함을 만들고 의견을 모았다.'],
    ['m', '🏛️', '청소년 의회 참여', { lead: 2, inquiry: 1 }, '청소년 의회에서 학교 앞 안전 문제를 제안했다.'], ['m', '📰', '신문 사설 읽기', { inquiry: 2 }, '신문 사설을 읽고 내 생각을 적었다.'],
    ['h', '🏢', '지방 의회 견학', { inquiry: 1, lead: 1 }, '시의회 회의를 방청석에서 지켜봤다.'], ['h', '🤝', '학생회장 공약 만들기', { lead: 2, care: 1 }, '친구들 의견을 모아 지킬 수 있는 공약을 만들었다.']],
  civil: [['e', '🏢', '주민 센터 견학', { detail: 1, care: 1 }, '주민 센터에서 서류를 떼는 과정을 봤다.'], ['e', '📒', '학급 회계 도우미', { detail: 2 }, '학급비 쓴 내역을 장부에 적었다.'],
    ['m', '📋', '민원 체험', { detail: 1, care: 1 }, '구청 민원실에서 공무원이 하는 일을 들었다.'], ['m', '📊', '우리 지역 통계 조사', { detail: 2, inquiry: 1 }, '우리 지역 인구와 학교 수를 표로 정리했다.'],
    ['h', '🗂️', '공공기관 청소년 기자단', { detail: 1, lead: 1 }, '공공기관 기자단으로 정책 소식을 기사로 썼다.'], ['h', '📝', '한국사 능력 시험', { inquiry: 1, detail: 2 }, '한국사 능력 시험을 보고 합격했다.']],
  librarian: [['e', '📚', '도서 도우미', { detail: 2 }, '도서관에서 반납된 책을 제자리에 꽂았다.'], ['e', '🔖', '책 추천 카드 쓰기', { creative: 1, care: 1 }, '친구에게 추천하는 책 카드를 써서 붙였다.'],
    ['m', '🗃️', '도서부 활동', { detail: 2, inquiry: 1 }, '도서부에서 새 책에 번호를 붙였다.'], ['m', '🔍', '자료 찾기 대회', { inquiry: 2 }, '도서관에서 주제에 맞는 자료를 빨리 찾는 대회에 나갔다.'],
    ['h', '📖', '북 큐레이션 전시', { creative: 1, detail: 2 }, '"진로를 찾는 책" 주제로 책 전시를 꾸몄다.'], ['h', '🎓', '문헌정보학과 탐색', { inquiry: 1, detail: 1 }, '사서가 되는 학과와 자격증을 알아봤다.']],
  drone: [['e', '✈️', '종이비행기 멀리 날리기', { body: 1, inquiry: 1 }, '날개 모양을 바꿔 가며 가장 멀리 나는 비행기를 찾았다.'], ['e', '🚁', '드론 날리기 체험', { body: 1, detail: 1 }, '체험 교실에서 장난감 드론을 띄워 봤다.'],
    ['m', '🛠️', '드론 조립 교실', { body: 2, detail: 1 }, '부품을 하나씩 조립해 드론을 완성했다.'], ['m', '📦', '물류 센터 견학', { detail: 2 }, '물류 센터에서 택배가 나뉘는 과정을 봤다.'],
    ['h', '📜', '드론 조종 자격 준비', { detail: 2, body: 1 }, '드론 조종 자격 이론 공부를 시작했다.'], ['h', '🗺️', '드론 촬영 지도 만들기', { detail: 2, inquiry: 1 }, '학교를 드론으로 찍어 지도를 만들었다.']],
};
// 꿈이 없거나 흔들릴 때: 여러 직업 맛보기
const EXPLORE_CARDS = [
  ['e', '🖍️', '되고 싶은 직업 그리기', { creative: 2 }, '되고 싶은 직업 세 개를 그려 보고 {job}도 알게 됐다.'],
  ['e', '👨‍👩‍👧', '부모님 일터 방문', { care: 1, inquiry: 1 }, '부모님 일터에 가서 하루 일을 지켜봤다. {job} 이야기도 들었다.'],
  ['e', '📺', '직업 소개 영상 보기', { inquiry: 2 }, '직업 소개 영상을 보다가 {job}이라는 직업을 알게 됐다.'],
  ['m', '🎤', '직업인 인터뷰', { lead: 1, inquiry: 1 }, '{job}으로 일하는 분을 인터뷰했다.'],
  ['m', '🧭', '진로 적성 검사', { inquiry: 1, detail: 1 }, '진로 적성 검사에서 {job}이 잘 맞을 수 있다는 결과가 나왔다.'],
  ['m', '🏢', '직업 체험관 하루', { body: 1, care: 1 }, '직업 체험관에서 {job} 일을 해 봤다.'],
  ['h', '🎓', '대학 전공 둘러보기', { inquiry: 2 }, '대학 전공 안내서를 보다가 {job}과 이어지는 학과를 찾았다.'],
  ['h', '💻', '무료 진로 온라인 강의', { inquiry: 1, detail: 1 }, '진로 온라인 강의에서 {job}의 하루를 봤다.'],
  ['h', '🤝', '졸업생 선배 멘토링', { lead: 1, care: 1 }, '졸업한 선배에게 {job} 이야기를 들었다.'],
];
const STAGE_TAG = { e: '꿈 경험', m: '진로 체험', h: '진로 준비' };
(function registerCareerCards() {
  for (const jid in CAREER_CARDS) CAREER_CARDS[jid] = CAREER_CARDS[jid].map(([s, icon, name, st, story], i) =>
    ({ id: `cc_${jid}_${i}`, job: jid, s, icon, name, st, life: { happy: 1 }, story: [story], opp: true, career: true, tag: STAGE_TAG[s], p: 0, when: () => false }));
  EXPLORE_CARDS.forEach(([s, icon, name, st, story], i) => EXPLORE_CARDS[i] = ({ id: `cx_${i}`, s, icon, name, st, life: { happy: 1 }, story: [story], opp: true, career: true, explore: true, special: 'jobTour', tag: '여러 직업 맛보기', p: 0, when: () => false }));
  const all = [].concat(...Object.values(CAREER_CARDS), EXPLORE_CARDS);
  all.forEach(c => { if (!LIMITED.some(x => x.id === c.id)) LIMITED.push(c); });
})();
const STAGE_ORDER = { e: 0, m: 1, h: 2 };
// 이번 학기 꿈 경험 카드 1장
function careerDeal() {
  if (S.turn < 0) return [];
  const st = STAGE_ORDER[stageOf(ageOf(S.turn))], used = S.oppUsed || {};
  let pool;
  const shaky = S.flags.dreamShaky && S.turn - ((S.flagAt || {}).dreamShaky || 0) <= 4;
  const unsure = !S.dream || (shaky && Math.random() < 0.5);
  if (!unsure) pool = CAREER_CARDS[S.dream].filter(c => STAGE_ORDER[c.s] <= st && !used[c.id]);
  if (unsure || !pool.length) pool = EXPLORE_CARDS.filter(c => STAGE_ORDER[c.s] <= st && !used[c.id]);
  if (!pool.length) return [];
  // 지금 학교급 카드를 먼저
  const now = pool.filter(c => STAGE_ORDER[c.s] === st);
  return [{ type: 'lim', id: pick(now.length ? now : pool).id }];
}
function careerDone(jid) { const used = S.oppUsed || {}; return (CAREER_CARDS[jid] || []).filter(c => used[c.id]); }
const EXP_EASY = 3; // 꿈 경험을 이만큼 하면 주 능력치 조건 -5
function needMain(j) { return UNLOCK.main - (careerDone(j.id).length >= EXP_EASY ? 5 : 0); }
function careerBox(j) {
  const used = S.oppUsed || {}, cards = CAREER_CARDS[j.id], n = careerDone(j.id).length;
  return `<div class="exp-list"><b>📌 꿈에 도움 되는 경험 ${n}/${cards.length}</b>${n >= EXP_EASY ? ' <span class="chip up">경험 덕분에 조건 -5</span>' : ` <span class="muted">${EXP_EASY}개 하면 조건이 쉬워져요</span>`}
    ${cards.map(c => `<div class="exp ${used[c.id] ? 'done' : ''}">${used[c.id] ? '✅' : '⬜'} ${c.icon} ${c.name} <small>${STAGE_TAG[c.s]}</small></div>`).join('')}</div>`;
}
function careerEndList(j) {
  const d = careerDone(j.id);
  return d.length ? `<p style="margin-top:8px"><b>📌 꿈에 도움이 된 경험</b><br>${d.map(c => `${c.icon} ${c.name}`).join(' · ')}</p>` : '<p class="muted" style="margin-top:8px">꿈 경험 카드를 내 보면 여기에 쌓여요.</p>';
}

// ---------- 현실 요소 ----------
const ECON = {
  rich: { name: '넉넉한 편', mult: 1.3, costMult: 0.5, note: '돈이 드는 활동은 부모님이 절반을 보태 주세요.' },
  normal: { name: '보통', mult: 1, costMult: 1, note: '' },
  tight: { name: '아껴 쓰는 편', mult: 0.7, costMult: 1, note: '무료 프로그램과 장학 기회가 더 자주 보여요.' },
};
function econOf() { return ECON[(typeof S !== 'undefined' && S && S.econ) || 'normal']; }
const PARENT_HOPES = {
  sport: ['athlete', 'police'], book: ['doctor', 'librarian', 'teacher'], art: ['webtoon', 'chef', 'creator'],
  kind: ['teacher', 'nurse', 'socialworker'], talk: ['lawyer', 'teacher', 'politician'], neat: ['civil', 'librarian'],
  multi: ['travel', 'teacher'], grand: ['civil', 'doctor', 'teacher'],
};
function setupRealLife() {
  const r = Math.random();
  S.econ = r < 0.25 ? 'rich' : r < 0.75 ? 'normal' : 'tight';
  S.parentHope = pick(PARENT_HOPES[S.family] || JOBS.map(j => j.id));
}
function parentOk() { return !!S.flags.parentOk; }
function hopeLine() {
  if (!S.parentHope) return '';
  const h = job(S.parentHope);
  const ended = S.phase === 'end' && S.wk; // 한평생 엔딩에서는 지난 일로
  if (S.dream === S.parentHope || parentOk()) return `<div class="muted" style="font-size:14px;margin-top:6px">👪 ${ended ? '부모님은 내 꿈을 늘 응원해 주셨어요' : '부모님이 내 꿈을 응원해요'}</div>`;
  return `<div class="muted" style="font-size:14px;margin-top:6px">👪 ${ended ? `부모님은 ${h.icon} ${h.name}을(를) 바라셨지만, 길은 내가 정했어요` : `부모님은 ${h.icon} ${h.name}을(를) 바라세요 · 결정은 내가 해요`}</div>`;
}
function oppCost(d) { return d.cost ? Math.round(d.cost * (parentOk() ? 0.5 : econOf().costMult) / 1000) * 1000 : 0; }
function altJob() {
  if (!S.dream) return null;
  const dm = job(S.dream).main;
  return JOBS.find(j => j.main === S.talent && j.sub === dm && j.id !== S.dream) || JOBS.find(j => j.main === S.talent && j.id !== S.dream) || null;
}

// 무료 프로그램(아껴 쓰는 집이면 더 자주)
[
  { id: 'o_freeCode', name: '교육청 무료 코딩 캠프', icon: '🆓', a: [11, 17], m: 1, tag: '무료', free: true, st: { inquiry: 2, detail: 1 }, story: '교육청에서 여는 무료 코딩 캠프에 다녀왔다.' },
  { id: 'o_freeCareer', name: '청소년 진로 체험 센터', icon: '🆓', a: [12, 19], m: 0, tag: '무료', free: true, dream: 2, story: '청소년 진로 체험 센터에서 무료로 직업 체험을 했다.' },
  { id: 'o_freeArt', name: '문화센터 무료 미술 교실', icon: '🆓', a: [8, 15], m: 0, tag: '무료', free: true, st: { creative: 3 }, story: '구립 문화센터 무료 미술 교실에서 수채화를 배웠다.' },
  { id: 'o_freeSport', name: '주민센터 무료 탁구 교실', icon: '🆓', a: [8, 19], m: 0, tag: '무료', free: true, st: { body: 2 }, life: { social: 1 }, story: '주민센터 탁구 교실에서 이웃 어른들과 탁구를 쳤다.' },
  { id: 'o_freeMentor', name: '대학생 멘토링(무료)', icon: '🆓', a: [12, 19], m: 0, tag: '무료', free: true, st: { inquiry: 2, lead: 1 }, story: '대학생 멘토 선생님과 매주 공부 계획을 세웠다.' },
].forEach(o => { o.opp = true; o.p = 0; o.when = () => false; OPP.push(o); LIMITED.push(o); });

// ---------- 현실 요소 이벤트 ----------
const REAL_EVENTS = [
  { id: 'parentTalk', icon: '👪', title: '부모님이 "{hope} 쪽은 어떠니? 그 길이 더 안정적일 것 같은데." 하고 걱정하세요', w: 6, once: true,
    cond: s => s.age >= 12 && s.dream && s.parentHope && s.dream !== s.parentHope && !s.flags.parentOk,
    choices: [
      { t: '꿈 로드맵과 경험을 보여 드리며 계획을 설명한다', req: () => dreamProgress() >= 0.4 || careerDone(S.dream).length >= 2, reqText: '꿈 진행 40% 또는 꿈 경험 2개',
        e: { flag: 'parentOk', life: { happy: 4, social: 2 }, energy: 1 }, msg: '부모님이 "그렇게까지 생각했구나. 응원할게!" 하셨다. 이제 돈이 드는 활동은 부모님이 절반을 보태 주신다.' },
      { t: '부모님이 바라는 {hope} 일도 같이 알아본다', e: { st: { inquiry: 1, care: 2 }, flag: 'parentLater', action: 'discoverHope' }, msg: '같이 알아보니 두 직업에 비슷한 점도 있었다. 부모님도 내 이야기를 더 들어 주셨다.' },
      { t: '지금은 말 대신 꾸준히 노력하는 모습을 보여 드린다', e: { st: { detail: 2 }, flag: 'parentLater' }, msg: '말보다 행동으로 보여 드리기로 했다.' },
      { t: '부모님 말씀도 일리가 있어서 꿈을 다시 생각해 본다', e: { flag: 'dreamShaky' }, action: 'suggestDream', get sug() { return S.parentHope; }, msg: '' },
    ] },
  { id: 'parentProud', icon: '💐', title: '꾸준히 노력하는 모습을 보신 부모님이 "네 꿈을 응원할게."라고 하셨어요', w: 25, once: true, back: true,
    cond: s => s.flags.parentLater && !s.flags.parentOk && (dreamProgress() >= 0.65 || careerDone(s.dream || 'x').length >= 3),
    choices: [
      { t: '"고마워요!" 하고 꼭 안아 드린다', e: { flag: 'parentOk', life: { happy: 5, social: 2 } }, msg: '이제 돈이 드는 활동은 부모님이 절반을 보태 주신다.' },
      { t: '다음 목표를 부모님과 같이 세운다', e: { flag: 'parentOk', dream: 2 }, msg: '부모님과 함께 다음 학기 계획을 세웠다.' },
    ] },
  { id: 'parentSame', icon: '😊', title: '내 꿈 이야기를 들은 부모님이 무척 기뻐하세요', w: 5, once: true,
    cond: s => s.age >= 11 && s.dream && s.dream === s.parentHope && !s.flags.parentOk,
    choices: [
      { t: '어떻게 준비하면 좋을지 여쭤본다', e: { flag: 'parentOk', dream: 2 }, msg: '부모님이 아는 분을 소개해 주시기로 했다.' },
      { t: '"부모님 때문이 아니라 내가 좋아서 골랐어요."라고 말씀드린다', e: { flag: 'parentOk', st: { lead: 2 }, life: { happy: 2 } }, msg: '부모님이 그 말이 더 기쁘다고 하셨다.' },
    ] },
  { id: 'talentPath', icon: '🌟', title: '선생님이 "너는 {talent}에 재능이 있구나. {alt}처럼 재능과 꿈을 함께 살리는 길도 있어."라고 하셨어요', w: 6, once: true,
    cond: s => s.age >= 12 && s.talentFound && s.dream && job(s.dream).main !== s.talent && !!altJob(),
    choices: [
      { t: '{alt}이(가) 어떤 일을 하는지 찾아본다', e: { st: { inquiry: 1 }, action: 'discoverAlt' }, msg: '재능을 살리는 직업이 생각보다 많았다.' },
      { t: '지금 꿈에서 재능을 살릴 방법을 찾는다', e: { talent: 3, dream: 1 }, msg: '꿈과 재능을 함께 쓰는 방법을 노트에 적었다.' },
      { t: '{alt}(으)로 꿈을 바꿔 볼까 생각해 본다', action: 'suggestDream', get sug() { return (altJob() || {}).id; }, e: {}, msg: '' },
    ] },
  { id: 'farFinal', icon: '🚌', title: '꿈과 관련된 큰 대회 본선이 멀리 도시에서 열려요', w: 5, once: true,
    cond: s => s.age >= 12 && s.dream && s.region !== 'city',
    choices: [
      { t: '새벽 첫차를 타고 간다 (교통비 2만 원)', req: s => canPay(20000), reqText: '돈 2만 원 필요', e: { dream: 4, life: { health: -2, money: -10 } }, msg: '버스에서 졸았지만 본선 무대는 정말 멋졌다.' },
      { t: '온라인 예선에 먼저 참가한다', e: { dream: 2, st: { detail: 1 } }, msg: '집에서 영상으로 예선에 참가했다.' },
      { t: '우리 지역 대회부터 나가 본다', e: { dream: 2, life: { social: 2 } }, msg: '지역 대회에서 같은 꿈을 꾸는 친구를 만났다.' },
    ] },
  { id: 'cityAcademy', icon: '🏙️', title: '반 친구들이 거의 다 학원에 다녀요. 나도 다녀야 할까요?', w: 4, once: true,
    cond: s => s.age >= 12 && s.region === 'city',
    choices: [
      { t: '부모님과 상의해 학원을 하나 다닌다 (한 달 15만 원 정도)', e: { st: { inquiry: 2, detail: 2 }, life: { happy: -2 } }, msg: '부모님이 학원비를 내 주셨다. 숙제가 많아졌다.' },
      { t: '무료 인터넷 강의와 친구 스터디로 공부한다', e: { st: { inquiry: 2, detail: 1 }, life: { happy: -1 } }, msg: '돈은 들지 않았지만 스스로 계획을 지켜야 했다.' },
      { t: '지금 하는 꿈 활동을 그대로 이어 간다', e: { dream: 2, life: { happy: 1 } }, msg: '남과 다르게 가도 괜찮다고 생각했다.' },
    ] },
  { id: 'scholarCamp', icon: '🎓', title: '장학 재단에서 꿈 캠프를 무료로 보내 줄 학생을 뽑는대요', w: 6, once: true,
    cond: s => s.age >= 12 && s.dream && s.econ === 'tight',
    choices: [
      { t: '꿈 계획서를 정성껏 써서 지원한다', e: { dream: 4, st: { detail: 2 }, flag: 'scholar' }, msg: '선발됐다! 무료로 꿈 캠프에 다녀왔다.' },
      { t: '친구와 함께 지원서를 써 본다', e: { dream: 3, friend: 4, flag: 'scholar' }, msg: '둘 다 뽑혀서 같이 캠프에 갔다.' },
      { t: '이번에는 무료 온라인 강의로 대신한다', e: { dream: 2 }, msg: '집에서도 배울 수 있는 게 많았다.' },
    ] },
  { id: 'richTrip', icon: '✈️', title: '부모님이 방학에 해외 박물관 여행을 가자고 하세요', w: 4, once: true,
    cond: s => s.age >= 11 && s.econ === 'rich',
    choices: [
      { t: '여행 가서 박물관을 꼼꼼히 본다', e: { st: { inquiry: 3, creative: 1 }, life: { happy: 3 } }, msg: '교과서에서 본 유물을 직접 봤다.' },
      { t: '대신 꿈과 관련된 캠프에 가고 싶다고 말씀드린다', e: { dream: 4 }, msg: '부모님이 내 생각을 존중해 주셨다.' },
      { t: '여행 경비 일부를 기부하자고 제안한다', e: { st: { care: 3 }, life: { happy: 2 } }, msg: '가족이 함께 기부처를 골랐다.' },
    ] },
  { id: 'busyParents', icon: '🏠', title: '부모님이 요즘 일이 바쁘셔서 집안일을 더 맡게 됐어요', w: 4, once: true,
    cond: s => s.age >= 11 && s.econ === 'tight',
    choices: [
      { t: '동생 저녁을 챙기고 숙제를 봐 준다', e: { st: { care: 3 }, life: { health: -1 } }, msg: '동생이 "최고!" 하고 엄지를 들었다.' },
      { t: '집안일 표를 만들어 가족이 나눠 맡는다', e: { st: { detail: 2, lead: 2 } }, msg: '표 덕분에 집안일이 금방 끝났다.' },
      { t: '부모님께 힘내시라고 편지를 쓴다', e: { st: { care: 2 }, life: { happy: 2 } }, msg: '부모님이 편지를 지갑에 넣고 다니신대요.' },
    ] },
];
REAL_EVENTS.forEach(e => { if (!EVENTS.some(x => x.id === e.id)) EVENTS.push(e); });

// ---------- 자유학기제: 꿈 경험 카드를 더 ----------
const _careerDeal1 = careerDeal;
careerDeal = function () {
  const out = _careerDeal1();
  if (S.turn >= 0 && ageOf(S.turn) === 14 && out.length) {
    const more = _careerDeal1().filter(c => !out.some(o => o.id === c.id));
    if (more.length) out.push(more[0]);
  }
  return out;
};

// ---------- 진로 포트폴리오 ----------
function portAdd(t) {
  const age = S.rt && typeof rtAge === 'function' ? rtAge() : S.wk && typeof wkAge === 'function' ? wkAge() : S.ya && typeof yaAge === 'function' ? yaAge() : ageOf(Math.max(0, S.turn));
  (S.portfolio = S.portfolio || []).push({ age, t });
}
const _oppUse1 = oppUse;
oppUse = function (d) { _oppUse1(d); if (d.career) portAdd(`${d.icon} ${d.name}${d.explore ? '' : ` (${STAGE_TAG[d.s]})`}`); };
// choose()가 부르는 함수: 선택지에 port가 있으면 포트폴리오에 남기고, 진로 동작을 처리한다
function careerAction(act, c) {
  if (c.port) portAdd(fill(c.port));
  if (act === 'vacExp' && c.card) {
    const d = limOf(c.card);
    (S.oppUsed = S.oppUsed || {})[d.id] = 1;
    if (d.explore) { const jj = pick(JOBS.filter(x => !B.jobs[x.id]).concat(JOBS)); discover(jj.id); S.rep.msgs.push(`🔎 ${jj.icon} ${jj.name}(이)라는 직업을 알게 됐다.`); portAdd(`${d.icon} ${d.name} → ${jj.name} 알게 됨`); }
    else portAdd(`${d.icon} ${d.name} (방학 진로 체험)`);
  }
  if (act === 'counselRec' && c.rec) discover(c.rec);
}
function portfolioCard() {
  const p = S.portfolio || [];
  return `<div class="card"><h3>📁 나의 진로 포트폴리오</h3>${p.length ? `<div class="timeline">${p.map(x => `<div><b>${x.age}살</b><span>${x.t}</span></div>`).join('')}</div>`
    : '<p class="muted">꿈 경험 카드나 방학 진로 체험을 하면 여기에 쌓여요.</p>'}
    <p class="muted" style="font-size:14px;margin-top:8px">${S.wk ? '경험이 쌓여 하나의 길이 됐어요. 어떤 경험이 가장 도움이 됐나요?' : '진로 준비 단계에서 면접이나 지원서를 쓸 때 이 기록이 도움이 돼요.'}</p></div>`;
}

// ---------- 방학 진로 체험 (이벤트처럼 꼭 나옴) ----------
// turn 5: 10살 겨울방학, 10: 13살 여름방학, 19: 17살 겨울방학
const VAC_TURNS = { 5: '겨울방학', 10: '여름방학', 19: '겨울방학' };
function vacOpts() {
  const st = STAGE_ORDER[stageOf(ageOf(S.turn))], used = S.oppUsed || {};
  const scaleSt = st0 => { const o = {}; for (const k in st0) o[k] = Math.max(1, Math.round(st0[k] * ACT_SCALE * 1.3)); return o; };
  const toChoice = d => ({ t: `${d.icon} ${d.name}`, card: d.id, action: 'vacExp', e: { st: scaleSt(d.st), life: { happy: 2 } }, msg: fill(d.story[0].replace('{job}', '여러 직업')) });
  const mine = S.dream ? CAREER_CARDS[S.dream].filter(c => !used[c.id] && STAGE_ORDER[c.s] <= st) : [];
  const now = mine.filter(c => STAGE_ORDER[c.s] === st);
  const dreamPick = shuffle(now.length >= 2 ? now : mine).slice(0, 2);
  const ex = shuffle(EXPLORE_CARDS.filter(c => !used[c.id] && STAGE_ORDER[c.s] <= st)).slice(0, 3 - dreamPick.length);
  return [...dreamPick, ...ex].map(toChoice).concat([{ t: '🏖️ 이번 방학은 가족과 푹 쉰다', e: { life: { happy: 4, health: 3 } }, msg: '방학 동안 푹 쉬고 나니 다시 힘이 났다.' }]);
}
const CAREER_EVENTS = [
  { id: 'vacation', icon: '🏕️', title: '{vac}이에요! 방학 동안 어떤 진로 체험을 해 볼까요?', w: 1, once: false, must: true, extra: true, show: true,
    cond: s => !!VAC_TURNS[s.turn] && !(s.vacDone || {})[s.turn],
    get choices() {
      if (typeof S === 'undefined' || !S || !S.cur || S.cur.id !== 'vacation') return [];
      if (!S.cur.vacOpts) { S.cur.vacOpts = vacOpts(); (S.vacDone = S.vacDone || {})[S.turn] = 1; }
      return S.cur.vacOpts;
    } },
  { id: 'roleModel', icon: '🌟', title: '{dream}(으)로 일하는 분을 직접 만날 기회가 생겼어요!', w: 8, once: true,
    cond: s => s.age >= 13 && !!s.dream,
    choices: [
      { t: '질문 다섯 개를 준비해 인터뷰한다', e: { dream: 3, st: { lead: 1 } }, port: '🌟 롤모델 인터뷰: {dream}', msg: '"이 일을 하며 가장 보람찬 순간"을 들었다. 내 꿈이 더 또렷해졌다.' },
      { t: '하루 동안 따라다니며 일하는 모습을 본다', e: { dream: 2, st: { detail: 2 } }, port: '🌟 롤모델 하루 따라다니기: {dream}', msg: '생각보다 준비할 게 많은 일이었다. 그래도 더 해 보고 싶어졌다.' },
      { t: '"어릴 때 무엇을 했나요?"만 꼭 물어본다', e: { dream: 2, st: { inquiry: 1 } }, port: '🌟 롤모델에게 들은 조언: {dream}', msg: '롤모델도 처음엔 잘 몰랐대요. 여러 가지를 해 본 게 도움이 됐대요.' },
      { t: '수줍어서 멀리서 강연만 듣는다', e: { dream: 1, life: { happy: 1 } }, msg: '다음에는 꼭 질문해 보기로 했다.' },
    ] },
  { id: 'counselYear', icon: '🧭', title: '{grade} 진로 상담 시간이에요. 선생님이 지금까지의 기록을 함께 보셨어요.<br><small class="muted" style="font-size:17px;font-weight:500">📋 {counsel}</small>', w: 1, must: true, extra: true,
    cond: s => !!COUNSEL_TURNS[s.turn] && !(s.counselDone || {})[s.turn],
    get choices() {
      if (typeof S === 'undefined' || !S || !S.cur || S.cur.id !== 'counselYear') return [];
      if (!S.cur.cOpts) { S.cur.cOpts = counselOpts(); (S.counselDone = S.counselDone || {})[S.turn] = 1; }
      return S.cur.cOpts;
    } },
];
const COUNSEL_TURNS = { 11: '6학년', 16: '중학교 3학년', 20: '고등학교 2학년' };
function topFit() { return JOBS.slice().sort((a, b) => (S.stats[b.main] * 2 + S.stats[b.sub]) - (S.stats[a.main] * 2 + S.stats[a.sub])); }
function counselText() {
  const top = STATS.map(x => x.id).sort((a, b) => S.stats[b] - S.stats[a]).slice(0, 2).map(statName).join('·');
  if (!S.dream) return `잘하는 것: ${top} · 아직 꿈을 정하지 않았어요. 잘 어울리는 직업: ${topFit().slice(0, 2).map(j => j.name).join(', ')}`;
  const j = job(S.dream), n = careerDone(j.id).length, gap = Math.max(0, mainNeed(j) - S.stats[j.main]);
  return `꿈: ${j.name} · 잘하는 것: ${top} · 꿈 경험 ${n}개 · ${gap ? `${statName(j.main)}을(를) ${gap} 더 올리면 도전할 수 있어요` : '능력치는 도전할 만큼 됐어요'}`;
}
function counselOpts() {
  const fit = topFit().filter(j => j.id !== S.dream)[0];
  const o = [];
  if (S.dream) o.push({ t: '지금 꿈으로 다음 학기 계획을 세운다', e: { dream: 2, st: { detail: 1 } }, port: `🧭 ${COUNSEL_TURNS[S.turn]} 진로 상담: ${job(S.dream).name} 계획 세움`, msg: '선생님과 다음 학기에 할 꿈 경험을 정했다.' });
  o.push({ t: `잘 어울린다는 ${fit.name}도 알아본다`, action: 'counselRec', rec: fit.id, e: { st: { inquiry: 1 } }, port: `🧭 ${COUNSEL_TURNS[S.turn]} 진로 상담: ${fit.name} 알아봄`, msg: `${fit.name}이(가) 하는 일을 알아봤다. 선택지가 하나 더 생겼다.` });
  o.push({ t: S.dream ? '꿈을 바꿀지 다시 생각해 본다' : '꿈 카드를 다시 골라 본다', action: 'suggestDream', sug: fit.id, e: {}, msg: '' });
  o.push({ t: '진로 검사를 받아 본다', action: 'interestTest', e: {}, port: `🧭 ${COUNSEL_TURNS[S.turn]} 진로 검사`, msg: '' });
  return o;
}
CAREER_EVENTS.forEach(e => { if (!EVENTS.some(x => x.id === e.id)) EVENTS.push(e); });
