// 선택지 더하기 (2026-11-23)
// events.js의 이벤트에 구체적인 선택지를 덧붙인다. 아이가 실제로 할 법한 행동으로 쓴다.
// t: 원래 선택지 문장을 바꿈(효과는 그대로), add: 누구나 고를 수 있는 선택지,
// lock: 성격 카드·능력치·친한 친구가 있어야 보이는 선택지(없으면 숨김, 있으면 "✨ ~ 덕분에" 표시)

const HAS = c => ({ req: s => s.cards.includes(c), why: `${CARDS[c].icon} ${CARDS[c].name}` });
const STAT = (k, v) => ({ req: s => s.stats[k] >= v, why: `${STATS.find(x => x.id === k).icon} ${STATS.find(x => x.id === k).name} ${v} 이상` });
const CLOSE = { req: s => s.friends.some(f => !f.moved && f.score >= 60), why: '💛 친한 친구' };

const CHOICE_MORE = {
  // ---- 지역·가족 ----
  grandmaGarden: { t: { 0: '할머니와 상추 모종을 같이 심는다', 1: '오늘은 놀고 다음 주에 돕는다' },
    add: { t: '텃밭 식물 이름표를 만들어 꽂아 드린다', e: { st: { creative: 2, detail: 2 }, life: { social: 1 } }, msg: '할머니가 이름표를 보고 활짝 웃으셨어요.' },
    lock: [HAS('curious'), { t: '흙 속 지렁이가 왜 좋은지 여쭤본다', e: { st: { inquiry: 4 }, discover: 'smartfarm' }, msg: '지렁이가 흙을 숨 쉬게 해 준대요. 요즘은 센서로 흙을 살피는 스마트팜도 있대요.' }] },
  seaFarm: { t: { 0: '양식장에서 물고기 먹이 주는 걸 본다', 1: '바닷가에서 친구들과 수영한다' },
    add: { t: '갯벌에서 조개와 게를 관찰한다', e: { st: { inquiry: 2, detail: 1 }, life: { health: 1 } }, msg: '작은 게가 옆으로 걷는 모습을 한참 봤어요.' } },
  forest: { t: { 0: '숲 해설가 선생님을 따라 걷는다', 1: '이번 주말은 집에서 쉰다' },
    add: { t: '나뭇잎을 주워 숲 지도를 그린다', e: { st: { creative: 2, detail: 2 } }, msg: '나무마다 잎 모양이 달라서 신기했어요.' } },
  museum: { add: { t: '대학생 해설 봉사자에게 질문한다', e: { st: { inquiry: 2, lead: 2 } }, msg: '질문을 하니 전시가 두 배로 재미있어졌어요.' },
    lock: [HAS('imaginative'), { t: '전시를 보고 100년 뒤 도시를 상상해 그린다', e: { st: { creative: 4 } }, msg: '하늘을 나는 버스가 있는 도시를 그렸어요.' }] },
  multiLang: { add: { t: '외갓집 나라 말 인사 다섯 개를 배운다', e: { st: { inquiry: 2, detail: 1 }, life: { social: 2 } }, msg: '서툰 인사에도 다들 크게 웃어 주셨어요.' } },
  sibling: { t: { 0: '기저귀 가는 걸 옆에서 돕는다', 1: '동생에게 자장가를 불러 준다' },
    add: { t: '동생 사진으로 성장 앨범을 만든다', e: { st: { creative: 2, detail: 2 } }, msg: '한 달 만에 동생이 이렇게 컸어요!' } },
  trip: { t: { 0: '바다에서 모래성을 쌓고 논다', 1: '역사 유적지에서 해설을 듣는다' },
    add: { t: '여행 계획표를 내가 짜 본다', e: { st: { detail: 2, lead: 2 }, life: { happy: 2 } }, msg: '내가 짠 순서대로 다니니 뿌듯했어요.' },
    lock: [HAS('curious'), { t: '여행지 옛이야기를 미리 조사해 가족에게 들려준다', e: { st: { inquiry: 3, lead: 1 }, life: { happy: 2 } }, msg: '가족들이 꼬마 해설가라고 불러 줬어요.' }] },
  pet: { add: { t: '보호센터 산책 봉사부터 해 본다', e: { st: { care: 2, body: 1 }, discover: 'vet' }, msg: '강아지를 돌보는 일이 생각보다 할 게 많았어요.' } },
  looseTooth: { t: { 0: '실을 묶고 용기 내서 혼자 뺀다' },
    add: { t: '흔들리는 이를 사진 찍어 관찰 일기를 쓴다', e: { st: { inquiry: 1, detail: 1 }, life: { happy: 1 } }, msg: '아랫니 밑에서 새 이가 올라오고 있었어요.' } },

  // ---- 친구 ----
  bestFriend: { t: { 0: '학교 끝나고 매일 놀이터에서 논다' },
    add: { t: '둘만의 교환 일기를 시작한다', e: { friend: 12, st: { creative: 2 }, action: 'setBf' }, msg: '공책 한 권이 금방 가득 찼어요.' } },
  reunion: { t: { 0: '주말에 버스를 타고 만나러 간다', 1: '요즘 이야기를 담아 답장을 길게 쓴다' },
    add: { t: '영상 통화로 서로의 학교를 보여 준다', e: { friend: 12, life: { happy: 3 }, flag: 'reunion' }, msg: '새 학교 운동장이 엄청 넓었어요.' } },
  transfer: { t: { 0: '반 친구들 마음을 모아 편지를 써 준다', 1: '마지막 날 둘이서 학교를 한 바퀴 걷는다' },
    add: { t: '연락처와 사진을 주고받는다', e: { friend: 3, life: { social: 1 }, flag: 'letter' }, msg: '사진 뒤에 "꼭 연락해!"라고 썼어요.' } },
  friendDream: { t: { 1: '그 직업 영상을 같이 찾아본다' },
    add: { t: '내 꿈 이야기도 털어놓는다', e: { friend: 5, life: { happy: 2 } }, msg: '서로의 꿈을 알게 되니 더 가까워졌어요.' } },
  fight: { lock: [HAS('funny'), { t: '웃긴 그림을 그린 사과 쪽지를 건넨다', e: { friend: 9, life: { happy: 2, social: 1 } }, msg: '{friend}가 쪽지를 보고 웃음을 터뜨렸어요. 화해했어요!' }] },
  newKid: { lock: [HAS('warm'), { t: '좋아하는 게 뭔지 묻고 맞는 동아리를 소개해 준다', e: { flag: 'welcomer', st: { care: 3 }, life: { social: 4 } }, msg: '전학생 얼굴이 금방 밝아졌어요.' }] },
  election: { t: { 1: '친구 선거 포스터를 같이 만든다' },
    add: { t: '공약을 듣고 꼼꼼히 비교해서 투표한다', e: { st: { detail: 2, inquiry: 1 } }, msg: '지킬 수 있는 약속인지 따져 보고 골랐어요.' },
    lock: [CLOSE, { t: '친한 친구와 반장·부반장 짝꿍으로 나간다', e: { st: { lead: 3 }, friend: 4, life: { social: 2 } }, msg: '둘이 함께 만든 공약이 반에서 인기였어요.' }] },
  tLonely: { add: { t: '"나도 그런 적 있어. 점심 먹고 도서관 같이 갈래?"', e: { friend: 7, st: { care: 2 } }, msg: '도서관이 둘만의 아지트가 됐어요.' } },
  tFamily: { add: { t: '"어디로 가는지 같이 지도에서 찾아볼까?"', e: { friend: 6, life: { happy: 2 } }, msg: '생각보다 가까워서 둘 다 안심했어요.' } },
  tCompare: { add: { t: '"우리 서로 잘하는 거 세 개씩 찾아 주기 하자."', e: { friend: 8, st: { creative: 1 }, life: { social: 1 } }, msg: '{friend}는 내가 몰랐던 내 장점도 찾아 줬어요.' },
    lock: [CLOSE, { t: '"너랑 있으면 늘 웃게 돼. 그게 네 재능이야."', e: { friend: 10, life: { happy: 2 } }, msg: '{friend}가 쑥스럽게 웃었어요.' }] },
  tCrushAdvice: { add: { t: '"먼저 인사부터 해 봐. 매일 한 번씩!"', e: { friend: 5, st: { care: 1 } }, msg: '일주일 뒤, 둘이 같이 웃고 있는 걸 봤어요.' } },
  tThanks: { add: { t: '"그럼 이번 주말에 같이 자전거 타자!"', e: { friend: 5, life: { health: 3 } }, msg: '바람을 가르며 달리니 머리가 맑아졌어요.' } },
  dSecret: { add: { t: '"그건 직접 물어봐." 하고 다른 이야기로 바꾼다', e: { friend: 5, st: { lead: 1 } }, msg: '비밀은 지키고 분위기도 지켰어요.' } },

  // ---- 꿈·진로 ----
  youthTeam: { add: { t: '팀 연습을 구경하며 기술을 메모한다', e: { st: { inquiry: 2, detail: 1 } }, msg: '코치님이 하는 말을 공책에 빼곡히 적었어요.' } },
  youthMatch: { add: { t: '수비로 내려가 골문을 지킨다', e: { st: { body: 2, care: 1 } }, msg: '골키퍼가 고맙다고 하이파이브를 해 줬어요.' } },
  captain: { add: { t: '부주장을 맡아 주장을 돕겠다고 한다', e: { st: { lead: 2, care: 2 } }, msg: '주장과 둘이서 팀 분위기를 챙겼어요.' } },
  proTrainee: { add: { t: '팀원들 경기 장면을 영상으로 정리해 준다', e: { st: { creative: 2, detail: 2 }, life: { social: 1 } }, msg: '팀원들이 내 영상으로 작전을 짰어요.' } },
  dreamCamp: { t: { 1: '이번 방학은 가족과 보낸다' },
    add: { t: '캠프에 다녀온 선배에게 후기를 묻는다', e: { dream: 2, life: { social: 2 } }, msg: '선배가 준비물부터 꿀팁까지 알려 줬어요.' } },
  mentorTeacher: { t: { 1: '"아직 잘 모르겠어요."라고 솔직히 말한다' },
    add: { t: '꿈과 함께 걱정되는 점도 말씀드린다', e: { dream: 2, st: { care: 1 }, life: { happy: 2 } }, msg: '선생님도 그런 걱정을 했었대요.' },
    lock: [HAS('brave'), { t: '꿈 계획을 반 친구들 앞에서 발표해 본다', e: { dream: 4, st: { lead: 2 } }, msg: '떨렸지만 박수를 받았어요!' }] },
  counsel: { t: { 1: '검사 대신 친구들과 "10년 뒤 서로의 모습"을 그려 준다' },
    add: { t: '상담 선생님께 관심 직업 자료를 부탁드린다', e: { dream: 2, st: { inquiry: 1 } }, msg: '직업 안내서를 한 아름 받았어요.' } },
  aiNews: { t: { 0: 'AI로 아이디어를 내 보고 내 생각으로 고친다' },
    add: { t: 'AI가 틀린 답을 찾아내는 놀이를 한다', e: { st: { detail: 2, inquiry: 2 } }, msg: 'AI도 틀릴 때가 있다는 걸 알았어요.' } },
  mockInterview: { add: { t: '친구와 면접관 역할을 바꿔 가며 연습한다', e: { st: { lead: 1, care: 1 }, friend: 3 }, msg: '면접관이 되어 보니 어떤 대답이 좋은지 보였어요.' } },
  onlineClass: { add: { t: '배운 내용을 동생에게 설명해 본다', e: { dream: 2, st: { care: 1 } }, msg: '설명하다 보니 내가 더 잘 알게 됐어요.' } },
  internShadow: { add: { t: '점심시간에 직원분께 힘든 점을 여쭤본다', e: { dream: 2, st: { care: 2 } }, msg: '좋은 점만큼 힘든 점도 솔직하게 들었어요.' } },
  dDreamOrSafe: { add: { t: '캠프 장학 프로그램을 찾아 신청서를 쓴다', e: { dream: 3, st: { detail: 2 }, life: { happy: -1 } }, msg: '신청서를 쓰며 내 꿈을 다시 정리했어요.' } },
  hsSkillCert: { add: { t: '선배에게 기출 문제를 얻어 함께 푼다', e: { st: { detail: 2 }, life: { social: 2 } }, msg: '선배가 자주 나오는 문제를 짚어 줬어요.' } },
  hsArtShow: { add: { t: '연습 영상을 찍어 보며 스스로 고친다', e: { st: { creative: 2, detail: 2 } }, msg: '영상으로 보니 고칠 점이 잘 보였어요.' } },
  teenJob: { t: { 1: '이번 주말은 공부와 운동에 쓴다' },
    add: { t: '빵집 사장님께 빵 만드는 과정을 여쭤본다', e: { st: { inquiry: 2 }, discover: 'chef' }, msg: '새벽 4시부터 반죽을 하신대요!' } },
  driverLicense: { add: { t: '친구들과 교통 법규 퀴즈를 풀어 본다', e: { st: { detail: 1, inquiry: 1 }, life: { social: 1 } }, msg: '표지판 뜻을 생각보다 많이 몰랐어요.' } },

  // ---- 학교생활 ----
  codingClub: { t: { 0: '코딩 동아리에 들어간다' },
    lock: [HAS('curious'), { t: '쉬는 시간에 프로그램 오류를 찾아 고쳐 본다', e: { st: { inquiry: 3, detail: 2 } }, msg: '빨간 오류 글자가 사라지는 순간 짜릿했어요.' }] },
  mathHard: { lock: [HAS('gritty'), { t: '틀린 문제만 모은 오답 노트를 만든다', e: { st: { detail: 3, inquiry: 2 }, life: { happy: -1 } }, msg: '같은 실수가 눈에 보이기 시작했어요.' }] },
  exam: { t: { 0: '2주 전부터 과목별 계획표를 짠다', 1: '시험 전날 밤에 몰아서 한다' },
    add: { t: '친구와 서로 문제를 내 준다', e: { st: { inquiry: 2 }, friend: 3, life: { happy: 1 } }, msg: '문제를 만들다 보니 중요한 게 보였어요.' },
    lock: [HAS('diligent'), { t: '3주 동안 매일 30분씩 복습한다', e: { st: { detail: 3, inquiry: 3 }, life: { happy: -1 } }, msg: '시험지가 낯설지 않았어요.' }] },
  phone: { t: { 0: '하루 1시간 알람을 맞춘다', 1: '보던 영상 속 만들기를 직접 따라 해 본다' },
    add: { t: '폰을 거실에 두고 책을 편다', e: { st: { inquiry: 2 }, life: { health: 1 } }, msg: '폰이 없으니 책이 술술 읽혔어요.' },
    lock: [HAS('neat'), { t: '앱마다 쓴 시간을 표로 적어 본다', e: { st: { detail: 3 }, life: { health: 2 } }, msg: '영상 앱에만 하루 2시간을 썼더라고요!' }] },
  spelling: { add: { t: '틀린 글자로 끝말잇기를 한다', e: { st: { creative: 1, detail: 2 }, life: { happy: 1 } }, msg: '놀면서 하니 금방 외워졌어요.' } },
  sleepLess: { t: { 0: '밤 11시엔 꼭 자고 쉬는 시간에 복습한다', 1: '한 시간만 더 버틴다' },
    add: { t: '어려운 과목을 머리가 맑은 아침에 한다', e: { st: { detail: 2 }, life: { health: 2 } }, msg: '아침 30분이 밤 2시간보다 나았어요.' } },
  praiseWeek: { add: { t: '선생님께도 칭찬 쪽지를 쓴다', e: { st: { care: 2 }, life: { social: 2 } }, msg: '선생님이 쪽지를 교탁에 붙여 두셨어요.' } },
  mathOlympiad: { add: { t: '지난 대회 문제를 구해 혼자 풀어 본다', e: { st: { inquiry: 2, detail: 1 } }, msg: '세 문제 중 한 문제를 풀었어요!' } },
  artContest: { add: { t: '동네를 돌아다니며 사진부터 찍는다', e: { st: { inquiry: 1, creative: 2 } }, msg: '매일 지나던 길에도 그릴 게 많았어요.' },
    lock: [HAS('imaginative'), { t: '하늘 정원이 있는 아파트를 상상해 그린다', e: { st: { creative: 4 } }, msg: '친구들이 진짜 살고 싶다고 했어요.' }] },
  readingMarathon: { lock: [STAT('inquiry', 55), { t: '읽은 책으로 우리 반 추천 책 목록을 만든다', e: { st: { inquiry: 2, lead: 2 } }, msg: '내 추천 책을 빌려 가는 친구가 생겼어요.' }] },
  rainyDay: { lock: [HAS('imaginative'), { t: '새 교실 놀이를 만들어 규칙을 설명한다', e: { st: { creative: 3, lead: 1 } }, msg: '"우리 반 놀이"라는 이름이 붙었어요.' }] },
  bugHunt: { lock: [HAS('careful'), { t: '사진을 찍고 날짜와 장소를 기록한다', e: { flag: 'bugLover', st: { detail: 3, inquiry: 2 } }, msg: '나만의 곤충 관찰 기록장이 생겼어요.' }] },
  lostItem: { lock: [HAS('neat'), { t: '가방 속 물건 목록을 만들어 붙인다', e: { st: { detail: 4 } }, msg: '이제 물건을 챙길 때 목록부터 봐요.' }] },
  groupProject: { lock: [STAT('lead', 45), { t: '"이 부분만 같이 해 줄래?" 하고 먼저 부탁한다', e: { st: { lead: 2, care: 2 }, life: { social: 1 } }, msg: '그 친구는 맡은 부분을 끝까지 해냈어요.' }] },
  sportsDay: { lock: [HAS('challenge'), { t: '반 친구들과 아침 이어달리기 연습 모임을 만든다', e: { st: { body: 2, lead: 2 }, life: { health: -1 } }, msg: '바통 넘기기가 점점 빨라졌어요.' }] },
  debate: { lock: [HAS('calm'), { t: '두 쪽 근거를 표로 정리해 반에 나눠 준다', e: { st: { detail: 3, inquiry: 1 } }, msg: '표를 보고 친구들이 생각을 바꾸기도 했어요.' }] },
  mockExam: { lock: [HAS('careful'), { t: '단원별 점수를 그래프로 그려 약한 곳을 찾는다', e: { st: { detail: 3, inquiry: 2 } }, msg: '도형 단원이 약하다는 걸 알았어요.' }] },
  burnout: { lock: [HAS('calm'), { t: '하루 10분 아무것도 안 하는 시간을 만든다', e: { life: { happy: 5, health: 3 } }, msg: '10분 쉬었을 뿐인데 마음이 가벼워졌어요.' }] },
  slump: { t: { 0: '좋아하는 노래를 틀어 놓고 푹 쉰다' },
    lock: [HAS('active'), { t: '친구를 불러 자전거를 탄다', e: { st: { body: 1 }, life: { happy: 4, health: 3 } }, msg: '땀을 흘리고 나니 기분이 확 바뀌었어요.' }] },
  injury: { lock: [HAS('calm'), { t: '쉬는 동안 경기 영상을 보며 작전을 공부한다', e: { st: { inquiry: 2 }, life: { health: 3 } }, msg: '다 나은 뒤 작전을 더 잘 이해하게 됐어요.' }] },
  holiday: { lock: [HAS('funny'), { t: '사촌 동생들에게 장기자랑 무대를 열어 준다', e: { st: { lead: 2, creative: 2 }, life: { social: 2 } }, msg: '할머니가 제일 크게 웃으셨어요.' }] },
  move: { lock: [HAS('active'), { t: '새 동네 축구 모임에 먼저 들어간다', e: { st: { body: 2 }, life: { social: 3 } }, msg: '이사 온 지 일주일 만에 친구가 생겼어요.' }] },
  bandClub: { lock: [STAT('creative', 55), { t: '우리 밴드 노래를 직접 만든다', e: { st: { creative: 4 }, life: { social: 1 } }, msg: '가사 한 줄 한 줄에 우리 이야기를 담았어요.' }] },

  // ---- 동네·돈·봉사 ----
  festival: { t: { 0: '안내 부스에서 길을 알려 준다', 1: '친구들과 먹거리 부스를 돈다' },
    add: { t: '축제 사진을 찍어 동네 게시판에 올린다', e: { st: { creative: 2, lead: 1 } }, msg: '내 사진을 보고 내년에 오겠다는 댓글이 달렸어요.' },
    lock: [HAS('brave'), { t: '무대 사회자를 해 보겠다고 손든다', e: { st: { lead: 4 }, life: { happy: 2 } }, msg: '마이크를 잡으니 목소리가 커졌어요.' }] },
  helpNeighbor: { t: { 0: '짐을 집 앞까지 들어 드린다', 1: '경비 아저씨께 도움을 부탁드린다' },
    add: { t: '친구를 불러 같이 나른다', e: { flag: 'neighborHelp', st: { care: 2, lead: 1 }, friend: 2 }, msg: '둘이 하니 금방 끝났어요.' },
    lock: [STAT('body', 55), { t: '무거운 상자를 번쩍 들어 계단 위까지 올려 드린다', e: { flag: 'neighborHelp', st: { care: 3, body: 2 } }, msg: '할머니가 "힘이 장사네!" 하셨어요.' }] },
  cleanup: { lock: [HAS('challenge'), { t: '한 달 동안 "쓰레기 줄이기 챌린지"를 연다', e: { st: { lead: 3, care: 2 } }, msg: '반 친구 절반이 챌린지에 참여했어요.' }] },
  fleaMarket: { lock: [HAS('funny'), { t: '재밌는 광고 문구를 써서 손님을 모은다', e: { st: { creative: 2, lead: 2 }, life: { money: 5 } }, msg: '"이 연필 쓰면 글씨가 예뻐짐(아마도)" 덕분에 다 팔렸어요.' }] },
  strayCat: { lock: [HAS('diligent'), { t: '어른과 함께 매일 같은 시간에 물을 챙겨 준다', e: { st: { care: 3, detail: 1 }, flag: 'catCare' }, msg: '고양이가 그 시간이면 나를 기다려요.' }] },
  inventIdea: { lock: [HAS('imaginative'), { t: '발명품을 만화로 그려 친구들에게 보여 준다', e: { st: { creative: 4 }, flag: 'inventor' }, msg: '친구들이 "나도 갖고 싶다!"고 했어요.' }] },
  secondHand: { add: { t: '안 입는 옷으로 에코백을 만든다', e: { st: { creative: 2, body: 1 } }, msg: '세상에 하나뿐인 가방이 생겼어요.' } },
  catVet: { add: { t: '다친 다리 사진을 찍어 수의사 선생님께 보여 드린다', e: { st: { detail: 2, care: 1 }, discover: 'vet', flag: 'catHealed' }, msg: '사진 덕분에 어디가 아픈지 빨리 알았어요.' } },
  catHome: { add: { t: '이웃들에게 고양이 이야기를 직접 들려준다', e: { st: { lead: 2, care: 1 }, life: { social: 2 } }, msg: '이야기를 들은 이웃 한 분이 관심을 보였어요.' } },
  grandpaPhone: { add: { t: '할아버지와 가족 영상 통화를 같이 걸어 본다', e: { flag: 'grandpaTech', st: { care: 2 }, life: { happy: 2 } }, msg: '화면 속 손주를 보고 할아버지가 웃으셨어요.' } },
  cookShow: { add: { t: '친구들에게 맛 평가를 받아 고친다', e: { st: { care: 2, detail: 1 } }, msg: '"조금 짜!"라는 말 덕분에 더 맛있어졌어요.' } },
  geniusAcademy: { add: { t: '주말 온라인 수업만 들어 본다', e: { talent: 5, life: { happy: 1 } }, msg: '내 속도에 맞춰 배울 수 있었어요.' } },
  geniusPressure: { add: { t: '좋아하는 친구들과 실컷 논다', e: { life: { happy: 4, social: 3 } }, msg: '그냥 나로 있는 시간이 필요했어요.' } },
  news: { t: { 0: '기사를 친구들에게 보여 준다' },
    add: { t: '기사를 오려 할머니께 보내 드린다', e: { st: { care: 2 }, life: { happy: 2 } }, msg: '할머니가 기사를 액자에 넣으셨대요.' } },
  inventContest: { add: { t: '발명품 사용 설명서를 만든다', e: { st: { detail: 3 } }, msg: '그림까지 넣은 설명서가 완성됐어요.' } },
  inventNews: { add: { t: '같은 불편을 겪는 사람들에게 써 보게 한다', e: { st: { care: 2, inquiry: 2 } }, msg: '써 본 사람들의 의견으로 더 좋아졌어요.' } },
  gradVideo: { add: { t: '선생님들께 응원 한마디를 받는다', e: { st: { lead: 2 }, life: { social: 2 } }, msg: '교장 선생님까지 출연해 주셨어요!' } },

  // ---- 얻고 잃는 선택 ----
  dPractice: { add: { t: '여행지에서 아침마다 30분 연습한다', e: { dream: 2, life: { happy: 2, health: -1 } }, msg: '바닷가에서 하는 연습도 꽤 괜찮았어요.' } },
  dScreen: { add: { t: '과제 절반을 먼저 하고 드라마를 본다', e: { st: { detail: 2 }, life: { happy: 1, health: -1 } }, msg: '마음 편하게 드라마를 볼 수 있었어요.' } },
  dVolunteer: { add: { t: '친구들에게 봉사활동에 같이 가자고 한다', e: { st: { care: 2, lead: 2 }, life: { social: 1, happy: -1 } }, msg: '두 명이 같이 와 줬어요.' } },
  dSleep: { add: { t: '아침 대신 저녁에 줄넘기 10분을 한다', e: { st: { body: 2 }, life: { health: 1 } }, msg: '잠도 지키고 운동도 했어요.' } },
  dGroupLead: { add: { t: '어려운 부분만 내가 하고 나머지는 나눈다', e: { st: { lead: 2, detail: 1 }, life: { health: -1 } }, msg: '빨리 끝나면서 친구들도 한몫씩 했어요.' } },
  dAcademy: { add: { t: '한 달만 다녀 보고 다시 정하자고 한다', e: { st: { inquiry: 1, lead: 1 }, life: { happy: -1 } }, msg: '해 보고 정하니 부모님도 좋아하셨어요.' } },
  dPartTime: { t: { 1: '시험 때까지 아르바이트를 쉰다' },
    add: { t: '사장님께 시험 기간만 일을 줄여 달라고 한다', e: { st: { lead: 1, inquiry: 1 }, life: { money: 8 } }, msg: '사장님이 "공부가 먼저지!" 하셨어요.' } },
  dBirthday: { lock: [HAS('warm'), { t: '오늘 선물만 전하고 시험 끝나고 따로 축하한다', e: { friend: 6, st: { inquiry: 2 } }, msg: '{friend}가 "그게 더 좋아!"라고 했어요.' }] },

  // ---- 돌아오는 선택 ----
  cbWelcomer: { add: { t: '둘이 같이 학급 규칙을 새로 만들어 본다', e: { st: { lead: 2, detail: 2 }, life: { social: 1 } }, msg: '반 친구들이 새 규칙에 손을 들어 줬어요.' } },
  cbStudyBuddy: { add: { t: '도서관에서 같이 공부 계획표를 짠다', e: { st: { detail: 2, inquiry: 1 }, friend: 4 }, msg: '계획표 덕분에 서로 챙겨 줄 수 있었어요.' } },
  cbBug: { t: { 0: '생물 탐구반에 들어간다' },
    add: { t: '여름방학 곤충 관찰만 함께한다', e: { st: { inquiry: 2 }, life: { happy: 2 } }, msg: '밤에 보는 곤충은 또 달랐어요.' } },
  cbShop: { t: { 0: '혼자 맡아 장부를 꼼꼼히 쓴다' },
    add: { t: '회계 대신 학급 물건 정리를 맡는다', e: { st: { detail: 2, care: 1 } }, msg: '사물함이 반짝반짝해졌어요.' } },
};

(function applyChoiceMore() {
  const byId = {}; EVENTS.forEach(ev => byId[ev.id] = ev);
  for (const id in CHOICE_MORE) {
    const ev = byId[id], m = CHOICE_MORE[id];
    if (!ev) { console.warn('choices.js: 없는 이벤트', id); continue; }
    for (const i in m.t || {}) if (ev.choices[i]) ev.choices[i].t = m.t[i];
    if (m.add) ev.choices.push(m.add);
    if (m.lock) { const [cond, c] = m.lock; ev.choices.push(Object.assign(c, { req: cond.req, reqText: cond.why, unlock: cond.why, hide: true })); }
  }
})();
