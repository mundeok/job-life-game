// 같은 꿈을 꾸는 라이벌 친구 (2026-12-15, GPT 재미 평가 제안 6번) — 축구선수·웹툰 작가·요리사는 따로 쓴 장면, 나머지 직업은 RV_GEN(직업마다 만난 곳·무대)
// 12~13살에 같은 꿈을 가진 아이를 대회·학교 행사·동아리에서 만나고, 15살·18살(성장기), 26~32살·33~45살·50~58살(직업 생활)에 다시 만난다.
// 만날 때마다 "내 목표(s)·배우기(l)·함께하기(t)" 중 고르고(대회가 아닌 곳에서는 겨루자는 말을 하지 않는다, 2026-12-20 선생님), 지난번에 고른 말이 📌로 돌아온다. 마지막 만남에서 엔딩 이름이 정해진다.
// 원칙: 승패·순위는 없다. 라이벌은 서로를 자라게 하는 사람이다.
const RV_TXT = {
  athlete: [
    r => `시 대회 결승에서 상대 팀 공격수 ${r}을(를) 만났어요. 경기가 끝나고 ${r}이(가) 다가왔어요. "나도 축구선수가 꿈이야. 너 돌파 진짜 빠르더라."`,
    r => `중학교 유소년팀 선발 테스트 날, 대기실 의자에 ${r}이(가) 앉아 있었어요. 눈이 마주치자 ${r}이(가) 웃었어요.`,
    r => `고등학교 전국 대회. 상대 팀 주장 완장을 찬 사람이 ${r}(이)에요.`,
    (r, me) => me ? `프로 리그 개막전. 상대 팀 명단 맨 위에 ${r}의 이름이 있어요.` : `${r}이(가) 프로 선수가 됐어요. 첫 경기 초대권과 쪽지가 왔어요. "네가 꼭 봐 줬으면 해."`,
    (r, me) => me ? `국가대표 소집 날, 같은 방을 쓰게 된 사람이 ${r}(이)에요.` : `${r}이(가) 국가대표가 됐어요. 큰 경기 전날 밤 전화가 왔어요. "떨려. 우리 어릴 때 얘기 좀 해 줘."`,
    r => `은퇴를 앞둔 ${r}이(가) 말했어요. "우리, 축구부 없는 학교 아이들을 위한 축구 교실 같이 할래?"`,
  ],
  webtoon: [
    r => `학교 만화 공모전. 내 그림 바로 옆에 ${r}의 그림이 걸렸어요. ${r}도 웹툰 작가가 꿈이래요. "네 그림, 칸 나누는 게 멋지다."`,
    r => `중학교 만화 동아리 첫날, 옆자리에 앉은 사람이 ${r}(이)에요. 그새 그림이 훨씬 늘었어요.`,
    r => `청소년 웹툰 공모전 결선. 결선에 오른 다섯 명 중에 ${r}이(가) 있어요.`,
    (r, me) => me ? `같은 주에 나와 ${r}의 첫 연재가 시작됐어요. 독자들이 우리 둘 작품을 나란히 읽어요.` : `${r}의 첫 연재가 시작됐어요. 첫 화 마지막 장면에 우리 학교 운동장이 나와요.`,
    (r, me) => me ? `출판사에서 나와 ${r}에게 둘이 함께 그리는 작품을 제안했어요.` : `${r}의 웹툰이 애니메이션이 된대요. ${r}이(가) 나에게 도움을 청했어요.`,
    r => `${r}이(가) 말했어요. "우리 처음 만난 그 학교에서 만화 교실 열자."`,
  ],
  chef: [
    r => `어린이 요리 대회, 옆 조리대에서 ${r}이(가) 나와 같은 재료로 요리하고 있어요. ${r}도 요리사가 꿈이래요. "너 칼질 엄청 빠르다!"`,
    r => `중학교 요리 동아리 시식회에서 ${r}을(를) 다시 만났어요. ${r}의 접시가 제일 먼저 비었어요.`,
    r => `청소년 요리 경연 대회 결승. 마지막 두 조리대에 나와 ${r}이(가) 섰어요.`,
    (r, me) => me ? `내 식당 길 건너편에 ${r}의 식당이 문을 열었어요. 간판에 "어릴 적 그 대회에서 시작"이라고 쓰여 있어요.` : `${r}이(가) 식당을 열고, 첫 손님으로 나를 초대했어요.`,
    (r, me) => me ? `세계 요리 행사에 우리나라 주방이 두 곳 초대됐어요. 그 두 주방이 나와 ${r}의 주방이에요.` : `${r}이(가) 새 메뉴 이름을 지어 달래요. 우리 어릴 적 이야기를 넣고 싶대요.`,
    r => `${r}이(가) 말했어요. "우리 동네 아이들에게 요리 가르치는 교실, 같이 하자."`,
  ],
};
// 나머지 직업(2026-12-15 "다음"): 직업|어릴 적 만난 곳|중학교|고등학교 때 다시 만난 곳|일을 시작한 날|큰 무대|함께 여는 교실
// athlete는 종목을 아직 안 골랐을 때, baseball은 야구를 고른 운동선수. 축구는 위 RV_TXT.athlete.
const RV_GEN_SRC = `
athlete|구 대회 결승|중학교 운동부|전국 소년 체전 예선|프로 첫 경기|국가대표 경기|운동 교실
baseball|리틀 야구 대회 결승|중학교 야구부|전국 고교 야구 대회|프로 첫 경기|국가대표 경기|야구 교실
gamer|학교 게임 대회|e스포츠 동아리|청소년 e스포츠 대회 결승|프로팀 첫 경기|국제 e스포츠 대회|게임 바르게 하기 교실
idol|동네 노래 대회|방송 댄스 동아리|기획사 공개 오디션|데뷔 무대|큰 공연장 무대|노래와 춤 교실
actor|학예회 연극|연극 동아리|청소년 연극제|첫 촬영|영화제 무대|연극 교실
musician|학교 음악 발표회|관현악 동아리|청소년 음악 콩쿠르 결선|첫 공연|큰 공연장 무대|음악 교실
magician|어린이 마술 대회|마술 동아리|청소년 마술 대회|첫 마술 공연|국제 마술 대회|마술 교실
voice|동화 구연 대회|방송부|청소년 낭독 대회|첫 녹음|큰 애니메이션 더빙|목소리 연기 교실
webtoon|학교 만화 공모전|만화 동아리|청소년 웹툰 공모전 결선|첫 연재|애니메이션 제작|만화 교실
novelist|학교 백일장|문예 동아리|청소년 문학상 결선|첫 책이 나온|큰 문학상 시상식|글쓰기 교실
animator|학교 영상 공모전|애니메이션 동아리|청소년 애니메이션 영화제|첫 작품이 나온|애니메이션 영화제|애니메이션 교실
creator|학교 영상 대회|영상 동아리|청소년 영상 공모전 결선|첫 영상을 올린|큰 창작자 행사|영상 만들기 교실
designer|학교 포스터 대회|디자인 동아리|청소년 디자인 공모전 결선|디자인 회사 첫 출근|큰 디자인 전시회|디자인 교실
architect|우리 동네 모형 만들기 대회|건축 모형 동아리|청소년 건축 공모전 결선|설계 사무소 첫 출근|국제 건축 전시회|집 짓기 교실
gamedev|코딩 게임 만들기 대회|코딩 동아리|청소년 게임 개발 대회 결선|게임 회사 첫 출근|국제 게임 전시회|게임 만들기 교실
chef|어린이 요리 대회|요리 동아리|청소년 요리 경연 대회 결승|식당 첫 출근|세계 요리 행사|요리 교실
baker|어린이 쿠키 만들기 대회|제과 동아리|청소년 제과제빵 대회|빵집 첫 출근|국제 제과 박람회|빵 만들기 교실
store|학교 알뜰 시장|학생 매점 동아리|청소년 창업 장터|첫 매장 문을 연|전국 매장 우수 사례 발표회|가게 놀이 교실
hairdresser|학교 축제 머리 꾸미기 부스|미용 동아리|청소년 헤어 디자인 대회|미용실 첫 출근|헤어 디자인 대회 무대|머리 손질 교실
makeup|학교 축제 분장 부스|분장 동아리|청소년 메이크업 대회|분장실 첫 출근|큰 공연 분장실|분장 교실
smartfarm|학교 텃밭 가꾸기 대회|스마트팜 동아리|청소년 농업 과학 대회|첫 수확|농산물 품평회|텃밭 교실
pettrainer|동네 반려견 행사|동물 사랑 동아리|청소년 반려동물 돌봄 캠프|훈련 센터 첫 출근|반려견 행사 무대|반려동물 돌봄 교실
police|어린이 안전 골든벨|안전 지킴이 동아리|청소년 경찰 체험 캠프|지구대 첫 출근|큰 사건 수사 회의|안전 교실
firefighter|어린이 소방 안전 대회|안전 지킴이 동아리|청소년 소방 캠프|소방서 첫 출근|큰 구조 훈련 대회|소방 안전 교실
doctor|어린이 과학 탐구 대회|생명 과학 동아리|청소년 의학 탐구 캠프|병원 첫 출근|큰 의학 학회|건강 교실
nurse|어린이 응급 처치 대회|보건 동아리|청소년 응급 처치 대회|병원 첫 출근|간호 학회|응급 처치 교실
soldier|어린이 안보 골든벨|체력 단련 동아리|청소년 국방 캠프|부대 첫 출근|국제 평화 유지 활동|안전 교실
pilot|어린이 모형 비행기 대회|항공 동아리|청소년 드론 비행 대회|첫 비행|첫 장거리 국제선 비행|하늘 교실
attendant|어린이 외국어 말하기 대회|외국어 동아리|청소년 서비스 대회|첫 비행|국제선 특별 비행|외국어 인사 교실
vet|동네 반려동물 행사|동물 사랑 동아리|청소년 생명 과학 대회|동물 병원 첫 출근|동물 의학 학회|동물 돌봄 교실
zookeeper|동물원 그림 대회|동물 사랑 동아리|청소년 생태 탐구 대회|동물원 첫 출근|멸종 위기 동물 지키기 행사|동물 교실
profiler|어린이 추리 퀴즈 대회|과학 수사 동아리|청소년 과학 수사 캠프|수사팀 첫 출근|큰 사건 수사 회의|추리 교실
civil|어린이 모의 의회|학생 자치회|청소년 정책 제안 대회|구청 첫 출근|큰 정책 발표회|우리 동네 교실
drone|어린이 드론 대회|드론 동아리|청소년 드론 경진대회 결선|드론 회사 첫 출근|국제 드론 박람회|드론 교실
ceo|학교 알뜰 시장|창업 동아리|청소년 창업 대회 결선|회사를 처음 연|큰 투자 발표회|창업 교실
politician|어린이 모의 의회|학생 자치회|청소년 모의 국회|첫 선거|큰 정책 토론회|우리 마을 회의 교실
socialworker|동네 봉사 활동|나눔 봉사 동아리|청소년 봉사 캠프|복지관 첫 출근|전국 복지 우수 사례 발표회|이웃 돕기 교실
librarian|학교 독서 골든벨|도서부|청소년 독서 토론 대회|도서관 첫 출근|전국 도서관 행사|책 읽기 교실
ai|어린이 코딩 대회|AI 동아리|청소년 AI 경진대회 결선|AI 연구실 첫 출근|국제 AI 학회|AI 교실
travel|우리 고장 소개 대회|여행 탐구 동아리|청소년 여행 코스 공모전|여행사 첫 출근|국제 관광 박람회|우리 동네 여행 교실
teacher|학교 꼬마 선생님 날|또래 멘토 동아리|청소년 교육 봉사 캠프|학교 첫 출근|큰 수업 나눔 대회|공부 도우미 교실
weather|어린이 날씨 탐구 대회|기상 관측 동아리|청소년 기상 과학 대회|첫 날씨 방송|큰 태풍 특보 방송|날씨 교실
announcer|학교 방송 대회|방송부|청소년 아나운서 대회|첫 방송|큰 생방송 무대|말하기 교실
reporter|학교 신문 대회|학교 신문부|청소년 기자단 발표회|첫 기사가 실린|큰 취재 현장|기자 교실
pharmacist|어린이 과학 탐구 대회|화학 실험 동아리|청소년 과학 탐구 대회|약국 첫 출근|약학 학회|약 바르게 먹기 교실
robot|어린이 로봇 대회|로봇 동아리|청소년 로봇 경진대회 결선|로봇 연구실 첫 출근|국제 로봇 대회|로봇 교실
climate|어린이 환경 그림 대회|환경 동아리|청소년 기후 행동 대회|기후 연구소 첫 출근|국제 기후 회의|지구 지키기 교실
counselor|친구 고민 들어 주기 날|또래 상담 동아리|청소년 또래 상담 캠프|상담실 첫 출근|큰 상담 학회|마음 이야기 교실
biologist|어린이 곤충 탐구 대회|생물 탐구 동아리|청소년 생물 탐구 대회 결선|연구소 첫 출근|국제 생물 학회|생물 탐구 교실
lawyer|어린이 모의 재판|토론 동아리|청소년 모의 법정 대회|법률 사무소 첫 출근|큰 재판|법과 약속 교실
astronaut|어린이 물로켓 대회|천문 동아리|청소년 우주 과학 캠프|우주 훈련을 시작한|우주 비행|우주 교실
`;
const RV_PRAISE = { sport: '너 진짜 빠르더라!', stage: '너 무대에서 진짜 빛나더라.', create: '네 작품, 진짜 멋지다.', shift: '너 끝까지 침착하더라.', shop: '너 손이 엄청 빠르다!' };
// 겨루는 자리가 아닌 직업은 그 일다운 칭찬(2026-12-20 선생님: 꼬마 선생님 날인데 경쟁 구도가 억지)
const RV_PRAISE_JOB = {
  teacher: '너 설명 진짜 쉽게 잘하더라.', counselor: '너는 친구 말을 끝까지 잘 들어 주더라.', socialworker: '너 어르신들한테 진짜 다정하더라.',
  civil: '너 의견 말하는 거 진짜 또박또박하더라.', politician: '너 의견 말하는 거 진짜 또박또박하더라.', lawyer: '너 말에는 까닭이 딱딱 있더라.',
  pettrainer: '강아지가 너한테 금방 가더라.', vet: '강아지가 너한테 금방 가더라.', store: '너 손님한테 설명 진짜 잘하더라.', ceo: '너 손님한테 설명 진짜 잘하더라.',
  hairdresser: '너 손 진짜 꼼꼼하더라.', makeup: '너 손 진짜 꼼꼼하더라.',
};
// 대회처럼 겨루는 자리인지(아니면 겨루자는 보기 대신 다른 말)
const RV_CONTEST = /대회|공모전|결승|결선|콩쿠르|오디션|체전|골든벨|백일장|경진|품평회|연극제|영화제|모의 법정/;
const RV_GEN = {};
const RV_CTX = {};
RV_GEN_SRC.trim().split('\n').forEach(l => {
  const [id, c0, c1, c2, w, big, cls] = l.split('|');
  const jn = () => (typeof job === 'function' && job(id === 'baseball' ? 'athlete' : id) || {}).name || '그 일';
  RV_CTX[id] = [RV_CONTEST.test(c0) ? 'c' : 'n', 'n', RV_CONTEST.test(c2) ? 'c' : 'n'];
  const pr = RV_PRAISE_JOB[id] || RV_PRAISE[typeof wfGroup === 'function' ? wfGroup(id === 'baseball' ? 'athlete' : id) : ''] || '너 생각하는 게 진짜 멋지다.';
  RV_GEN[id] = [
    r => `${c0}${/날$/.test(c0) ? '에' : '에서'} ${r}을(를) 만났어요. ${r}도 ${jn()}이(가) 꿈이래요. "${pr}"`,
    r => `${c1} 첫날, 옆자리에 앉은 사람이 ${r}(이)에요. 그새 실력이 훨씬 늘었어요.`,
    r => `${c2}에서 ${r}을(를) 또 만났어요. "역시 너도 왔구나!"`,
    (r, me) => me ? `${w} 날, 같은 해에 ${jn()}이(가) 된 ${r}에게서 연락이 왔어요. "드디어 우리 둘 다 해냈네!"` : `${r}이(가) ${jn()}이(가) 됐어요. ${w} 날, 사진과 쪽지를 보냈어요. "네 덕분이야. 어릴 때 우리 기억나?"`,
    (r, me) => me ? `${big}에 초대된 사람 명단에 나와 ${r}의 이름이 나란히 있어요.` : `${r}이(가) ${big}에 나가게 됐어요. 전날 밤 전화가 왔어요. "떨려. 우리 어릴 때 얘기 좀 해 줘."`,
    r => `${r}이(가) 말했어요. "우리 처음 만난 동네에서 아이들을 위한 ${cls}, 같이 열자."`,
  ];
});
// 이 사람의 장면 묶음: 축구·웹툰·요리는 따로 쓴 장면, 나머지는 RV_GEN
function rvTxtOf(jobId, sp) {
  if (jobId === 'athlete') return sp === 'soccer' ? RV_TXT.athlete : RV_GEN[sp === 'baseball' ? 'baseball' : 'athlete'];
  return RV_TXT[jobId] || RV_GEN[jobId] || null;
}
function rvSpNow(s) { return s.flags.sportSoccer ? 'soccer' : s.flags.sportBaseball ? 'baseball' : ''; }
function rvTxt(R) { return rvTxtOf(R.job, R.sp == null ? 'soccer' : R.sp); } // 예전 저장(sp 없음)은 축구였다
// 성장기 세 만남은 그 자리가 대회(c)인지 아닌지(n)에 따라 보기 글이 다르다. 보기 순서·종류(s/l/t)는 같다.
const RV_OPT_GROW = [
  { c: [['"다음엔 더 연습해서 꼭 다시 겨뤄 보자!"', 's'], ['"어떻게 연습하는지 알려 줄래?"', 'l'], ['"우리 같이 연습할래?"', 't']],
    n: [['"고마워! 다음엔 나도 새로운 걸 하나 해 와서 보여 줄게."', 's'], ['"너는 어떻게 했어? 나도 알려 줄래?"', 'l'], ['"다음엔 우리 둘이 같이 해 보자!"', 't']] },
  { c: [['"이번엔 내가 먼저 해낼 거야. 지켜봐!"', 's'], ['"네가 잘하는 걸 나도 배우고 싶어. 비결이 뭐야?"', 'l'], ['"같은 팀으로 함께하자."', 't']],
    n: [['"너 그새 엄청 늘었네! 나도 이번 학기 목표를 하나 세워 볼게."', 's'], ['"어떻게 그렇게 늘었어? 비결 좀 알려 줘."', 'l'], ['"이번엔 우리 같은 조로 해 보자."', 't']] },
  { c: [['"결과가 어떻든, 오늘 내 최고를 보여 줄게."', 's'], ['"끝나면 서로 잘한 점 하나씩 말해 주자."', 'l'], ['"시작 전에 같이 파이팅 하자."', 't']],
    n: [['"여기서 나만의 목표 하나는 꼭 해내고 갈 거야."', 's'], ['"끝나면 서로 배운 것 하나씩 말해 주자."', 'l'], ['"이번엔 우리 같은 조가 되면 좋겠다. 같이 다니자!"', 't']] },
];
const RV_OPT = [
  RV_OPT_GROW[0].c, RV_OPT_GROW[1].c, RV_OPT_GROW[2].c,
  [['"네 소식 들으니 힘이 난다. 나도 내 자리에서 더 잘해 볼게."', 's'], ['"너를 보며 내 걸 고쳐 볼게. 너도 나한테 하나 알려 줘."', 'l'], ['"우리 둘이 함께 할 수 있는 일을 찾아보자."', 't']],
  [['"우리 둘 다 자기 최고를 보여 주자."', 's'], ['"네가 더 빛나게 내가 도울게."', 'l'], ['"둘이 함께 만든 걸로 보여 주자."', 't']],
  [['"좋아! 계획은 내가 짤게. 아이들이 어제의 자기를 넘어서게."', 's'], ['"좋아! 너는 가르치고, 나는 아이들 이야기를 들을게."', 'l'], ['"좋아! 우리 둘 이야기부터 들려주자."', 't']],
];
// 이 만남의 보기: 축구·웹툰·요리(RV_TXT)는 모두 대회·선발 자리라 c, 나머지는 RV_CTX
function rvWho() {
  if (S.rival) return S.rival;
  UI.rvPre = UI.rvPre || { name: rvName(), job: S.dream, sp: rvSpNow(S) };
  return UI.rvPre;
}
function rvOptList(stage) {
  if (stage > 2) return RV_OPT[stage];
  const R = rvWho(), sp = R.sp == null ? 'soccer' : R.sp;
  const key = R.job === 'athlete' ? (sp === 'soccer' ? null : sp === 'baseball' ? 'baseball' : 'athlete') : (RV_TXT[R.job] ? null : R.job);
  const ctx = key && RV_CTX[key] ? RV_CTX[key][stage] : 'c';
  return RV_OPT_GROW[stage][ctx] || RV_OPT[stage];
}
const RV_EFF = { s: { dream: 3, life: { happy: 1 } }, l: { st: { inquiry: 2 }, dream: 2 }, t: { life: { social: 3 }, dream: 2 } };
const RV_MSG = { s: '서로 눈빛이 반짝였다. 다음이 기다려졌다.', l: '서로 몰랐던 방법을 하나씩 알게 됐다.', t: '둘이 하니 어려운 일도 웃으며 했다.' };
const RV_END = { s: '평생 서로를 키운 라이벌', l: '서로의 선생님이 된 두 사람', t: '처음부터 끝까지 한 팀' };
const RV_WK = [[26, 32], [33, 45], [50, 58]];
function rvS() { return S.rival; }
function rvName() {
  const used = S.friends.map(f => f.name);
  return pick(FRIEND_NAMES.filter(n => !used.includes(n) && n !== S.name)) || '한결';
}
function rvPrev() { const R = rvS(); return R && R.picks.length ? R.picks[R.picks.length - 1] : null; }
function rvTag(stage) {
  const R = rvS(), p = rvPrev();
  if (!R || !p) return `🤝 같은 꿈을 꾸는 친구`;
  return `📌 ${p.age}살 때 나는 ${R.name}에게: ${p.t.replace(/^"|"$/g, '')}`;
}
// 지금 같은 일을 하고 있을 때만 "나도"(2026-12-19 선생님: 은퇴해서 해설가인데 "국가대표 소집 날 같은 방" 장면이 나옴)
function rvMe() {
  const R = rvS(), w = S.wk; if (!R || !w || w.paused || w.job !== R.job) return false;
  if (R.job === 'athlete') { const sp = rvSpNow(S); if ((R.sp == null ? 'soccer' : R.sp) !== sp) return false; if (S.pro && S.pro.retired) return false; }
  return true;
}
// 예전에 같은 일을 했지만 지금은 다른 일(은퇴 뒤 두 번째 진로·전직)이면 장면 앞에 지금의 나를 한 줄
function rvWasLine() {
  const R = rvS(), w = S.wk; if (!R || !w || rvMe() || !(w.jobs || []).includes(R.job)) return '';
  const nm = typeof wjob === 'function' && wjob(w.job) ? wjob(w.job).name : '';
  return nm ? `이제는 ${nm}(으)로 일하는 나. ` : '';
}
// 운동선수 라이벌이 마흔 가까이 되면 '국가대표가 됐다' 대신 지도자로
function rvLate(st, t, R) {
  if (R.job === 'athlete' && st === 4 && rvMe() && (R.sp == null || R.sp === 'soccer') && !(S.wk.level >= 3 || (S.pro && S.pro.nat)))
    return `국가대표 명단이 발표된 날, ${R.name}의 이름이 불렸어요. 내 이름은 아직 없어요. 그날 밤 ${R.name}에게서 먼저 전화가 왔어요. "다음엔 꼭 같이 가자."`;
  if (R.job === 'athlete' && st === 4 && typeof wkAge === 'function' && wkAge() >= 36 && !rvMe())
    return `${R.name}이(가) 국가대표팀 코치가 됐어요. 첫 경기 전날 밤 전화가 왔어요. "떨려. 우리 어릴 때 얘기 좀 해 줘."`;
  return t;
}
function rvOpts(stage) { return rvOptList(stage).map(([t, k]) => ({ t, k, e: Object.assign({}, RV_EFF[k]), msg: RV_MSG[k] })); }
function rvPick(stage, i, age) {
  const R = rvS(), o = rvOptList(stage)[i];
  R.picks.push({ age, t: o[0], k: o[1] }); R.stage = stage + 1;
  if (stage === 5) {
    const cnt = { s: 0, l: 0, t: 0 }; R.picks.forEach(p => cnt[p.k]++); cnt[o[1]] += 1;
    const k = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    R.end = RV_END[k];
    S.log.push({ age, t: `🤝 ${R.name}와(과) ${R.end}` });
    (S.shine = S.shine || []).push({ age, icon: '🤝', t: `${R.name}와(과) ${R.end}` });
    if (typeof moment === 'function') moment('🤝', R.end, `${R.name}와(과) 처음 만난 지 ${age - R.picks[0].age}년. 같은 꿈이 두 사람을 평생 이어 줬어요.`);
  }
}

// ---------- 성장기 1~3번째 만남 ----------
const RV_GROW = [
  { id: 'rvMeet', age: [12, 13] }, { id: 'rvMeet2', age: [15, 17] }, { id: 'rvMeet3', age: [18, 19] },
].map((d, stage) => ({
  id: d.id, icon: '🤝', must: true, once: true, w: 1, rv: stage, talk: false,
  cond: s => {
    if (s.age < d.age[0] || s.age > d.age[1]) return false;
    if (stage === 0) return !S.rival && !!s.dream && s.dream !== 'office' && !!rvTxtOf(s.dream, rvSpNow(s));
    return !!S.rival && !S.rival.end && (stage === 2 ? S.rival.stage >= 1 && S.rival.stage <= 2 : S.rival.stage === stage);
  },
  get title() {
    if (stage === 0 && !S.rival) { rvWho(); return rvTxtOf(UI.rvPre.job, UI.rvPre.sp)[0](UI.rvPre.name); }
    return rvTxt(S.rival)[stage](S.rival.name);
  },
  get choices() { return rvOpts(stage); },
}));
EVENTS.push(...RV_GROW);
choose = (f => function (i) {
  const ev = S.cur && S.cur.kind === 'event' ? EVENTS.find(e => e.id === S.cur.id) : null;
  if (ev && ev.rv != null) {
    if (ev.rv === 0 && !S.rival) { const pre = UI.rvPre || { name: rvName(), job: S.dream, sp: rvSpNow(S) }; S.rival = { name: pre.name, job: pre.job, sp: pre.sp, stage: 0, picks: [] }; UI.rvPre = null; S.log.push({ age: ageOf(S.turn), t: `🤝 같은 꿈을 꾸는 ${S.rival.name}을(를) 만남` }); }
    rvPick(ev.rv, i, ageOf(S.turn));
  }
  return f.apply(this, arguments);
})(choose);
PHASES.event = (f => function () {
  const h = f.apply(this, arguments);
  const ev = S.cur && S.cur.kind === 'event' ? EVENTS.find(e => e.id === S.cur.id) : null;
  if (!ev || ev.rv == null) return h;
  const h2 = h.replace('card event-card', 'card event-card rv-card');
  const i2 = h2.indexOf('<div class="ic">');
  return i2 < 0 ? h2 : h2.slice(0, i2) + `<div class="back-tag">${rvTag(ev.rv)}</div>` + h2.slice(i2);
})(PHASES.event);

// ---------- 직업 생활 4~6번째 만남 ----------
function rvDue() {
  const R = rvS(), w = S.wk;
  if (!R || R.end || !w || w.paused || w.switchNow) return false;
  if (R.stage < 3) R.stage = 3;
  const win = RV_WK[R.stage - 3], a = wkAge();
  if (!win) return false; // 60살 넘어 일할 때(정년 없는 직업): 직업 생활 만남은 다 지남
  if (a < win[0]) return false;
  if (a > win[1]) { R.stage++; return rvDue(); } // 그 나이를 지나쳤으면 다음 만남으로
  return w.t - (R.lastT == null ? -9 : R.lastT) >= 2;
}
wkPickEvent = (f => function () {
  const w = S.wk;
  if (w && w.ev !== 'second' && rvDue()) { w.ev = 'rv:' + S.rival.stage; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('rv:')) {
    if (UI.rvCache && UI.rvCache.ev === w.ev) return UI.rvCache.def;
    const st = +w.ev.slice(3), R = S.rival;
    return { icon: '🤝', title: rvWasLine() + rvLate(st, rvTxt(R)[st](R.name, rvMe()), R), tag: rvTag(st), choices: rvOpts(st).map(o => ({ t: o.t, e: { life: (o.e.life || { happy: 2 }), st: o.e.st, mentor: st === 5 ? 1 : 0 }, msg: o.msg })) };
  }
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('rv:')) {
    const st = +w.ev.slice(3), def = wkEventDef();
    UI.rvCache = { ev: w.ev, def };
    rvPick(st, i, wkAge()); S.rival.lastT = w.t;
    try { return f.apply(this, arguments); } finally { UI.rvCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
PHASES.wkEvent = (f => function () {
  const h = f.apply(this, arguments), w = S.wk;
  if (!(w && typeof w.ev === 'string' && w.ev.startsWith('rv:'))) return h;
  return h.replace('<div class="card event-card">', '<div class="card event-card rv-card">');
})(PHASES.wkEvent);

// ---------- 오른쪽 패널·칭호·엔딩 ----------
sidePanel = (f => function () {
  const h = f.apply(this, arguments), R = S.rival;
  if (!R || S.phase === 'end') return h;
  const line = `<div class="card" style="font-size:15px">🤝 같은 꿈 친구: <b>${esc(R.name)}</b> (${job(R.job).icon} ${esc(job(R.job).name)}) · 만남 ${R.picks.length}/6</div>`;
  const at = h.lastIndexOf('<div class="card"><h3>친구');
  return at < 0 ? h + line : h.slice(0, at) + line + h.slice(at);
})(sidePanel);
TITLES.push({ id: 'rivalLife', name: '평생의 라이벌', g: '희귀', hint: '같은 꿈을 꾸는 친구를 여섯 번 만남' });
titleChecks = (f => function (give) { f.apply(this, arguments); if (S.rival && S.rival.end) give('rivalLife'); })(titleChecks);
endingCard = (f => function () {
  const h = f.apply(this, arguments), R = S.rival;
  if (!R || !R.picks.length) return h;
  return h + `<div class="card tale-end rv-end"><h3>🤝 같은 꿈을 꾼 친구, ${esc(R.name)}</h3>${R.end ? `<div class="te-title">${esc(R.end)}</div>` : ''}
    <div class="timeline">${R.picks.map(p => `<div><b>${p.age}살</b><span>${esc(p.t)}</span></div>`).join('')}</div></div>`;
})(endingCard);
