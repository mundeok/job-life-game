// ① 같은 직업, 다른 일터 (2026-12-17, 선생님이 GPT에서 가져온 추가 개발 요청 1번)
// 대표 직업 5개(운동선수·요리사·교사·게임 개발자·웹툰 작가)부터: 일을 시작하면 그 직업의 일터 3~4곳 중 하나를 고른다.
// 일터마다 월급 배율·자라는 힘·건강/행복/관계·고충이 다르고, 그 일터에서만 생기는 장면 2개(📌 일터)가 나온다.
// 몇 해 뒤 한 번 "다른 일터로 옮길 기회"(옮기면 그 일터 장면이 새로 나옴). 원래 이직 고민(wk_offer)은 이 직업들에선 대신한다.
// 고르기 전에는 상황 단서(💰 돈·🕐 시간·👥 사람·🌱 배움)만 보이고, 능력치는 고른 뒤에 보인다.
// 한 줄 글: id|그림|이름|한 줄 설명|단서1~단서2~단서3|월급 배율(또는 낮음-높음)|자라는 힘(st:값,…)|삶(happy:값,…)|성과|고충
//   + 장면 2개: 제목~선택1^결과1^효과~선택2^결과2^효과  (효과: st.inquiry:2,life.happy:3,perf:2)
const WP_SRC = {
  athlete: [
    '🏟️|명문 구단 (후보로 시작)|오래된 이름난 구단. 국가대표 선배가 여럿이라 처음엔 벤치에서 시작해요.|💰 연봉이 많아요~👥 자리 다툼이 치열해요~🌱 배울 선배가 많아요|1.3|body:1,inquiry:1|happy:-1|0|벤치에서 경기를 지켜보는 날이 많았다. 그래도 훈련장에서는 국가대표 선배들의 발끝을 매일 봤다.',
    '후반 40분, 감독님이 처음으로 내 이름을 불렀어요. 관중석이 웅성거려요~연습한 대로 침착하게 짧은 패스부터 연결한다^첫 패스가 정확히 이어지자 다리가 풀렸다. 감독님이 박수를 쳤다.^st.detail:2,perf:2~딱 한 번 온 기회, 과감하게 슛까지 노린다^골대를 살짝 넘었지만, 다음 날 신문에 "겁 없는 신인"이라는 말이 실렸다.^st.body:2,life.happy:3',
    '국가대표 선배가 "새벽에 같이 뛸래?" 하고 물어요~새벽 6시 개인 훈련을 함께한다^석 달 뒤 선배와 같은 속도로 달릴 수 있게 됐다.^st.body:3,life.health:-1~선배의 경기 영상 분석 노트를 빌려 공부한다^노트 한 권에 선배의 10년이 들어 있었다. 내 노트도 만들기 시작했다.^st.inquiry:3',
  ],
  athlete2: [
    '⚽|작은 구단 (주전으로 시작)|살림은 빠듯하지만 첫해부터 경기에 많이 나갈 수 있는 구단이에요.|💰 연봉은 보통이에요~⏱️ 경기에 많이 뛰어요~🏘️ 팬과 가까워요|0.85|body:1,lead:1|social:2,happy:1|1|원정 경기는 구단 버스로 4시간씩 걸렸다. 그래도 매 경기 그라운드를 밟았다.',
    '동네 팬클럽 아이들이 내 이름을 쓴 플래카드를 만들어 왔어요~경기 끝나고 아이들과 사인회를 연다^아이들이 플래카드를 접어 집에 가져갔다. 다음 경기에 두 배로 늘어 왔다.^life.social:4,life.happy:3~"다음 경기에 골로 보답할게!" 하고 약속한다^약속한 경기에서 머리로 골을 넣었다. 아이들 쪽으로 달려갔다.^st.body:2,perf:2',
    '큰 구단 스카우트가 오늘 경기를 보러 왔대요~평소처럼 팀을 위해 뛴다^우리 팀이 이겼다. 스카우트 수첩에 "팀을 살리는 선수"라고 적혔다고 들었다.^st.care:2,st.lead:1~나를 보여 줄 개인기를 아낌없이 쓴다^화려한 드리블 영상이 퍼졌다. 동료 하나가 "나한테도 패스 좀" 하며 웃었다.^st.creative:2,life.happy:2',
  ],
  athlete3: [
    '✈️|해외 작은 팀 (2부 리그)|다른 나라 2부 리그의 작은 팀이에요. 외국인 신인은 보통 이런 팀에서 시작해요.|💰 연봉이 적어요~🗣️ 말도 음식도 낯설어요~👀 잘하면 큰 팀 눈에 띄어요|0.7|inquiry:1,body:1|social:-1,happy:-1|0|숙소 앞 작은 가게에서 장을 봐 혼자 밥을 지어 먹었다. 관중석은 반도 차지 않았지만, 경기마다 큰 구단 스카우트가 한두 명씩 와 있었다.',
    '동료들이 하는 말이 하나도 안 들려요. 작전 시간이 막막해요~매일 저녁 그 나라 말을 배우러 다닌다^반년 뒤 동료들 농담에 같이 웃었다. 작전도 귀에 들어왔다.^st.inquiry:2,life.social:3~훈련이 끝나면 남아서 동료들과 미니 게임을 한다^말은 서툴러도 패스로 통했다. 동료가 나를 "형제"라고 불렀다.^st.body:2,life.social:2',
    '구단 버스로 6시간 걸리는 원정 경기, 몸이 무거워요. 그런데 오늘 1부 리그 스카우트가 온대요~버스에서 푹 자고 평소 하던 대로 뛴다^실수 없이 90분을 뛰었다. 스카우트 수첩에 "꾸준함"이라는 말이 적혔다고 들었다.^st.detail:2,perf:2~고향 아이들 영상 편지를 보며 힘을 낸다^"형, 우리도 응원해요!" 영상을 보고 그라운드에 나섰다. 끝까지 가장 많이 뛰었다.^st.body:2,life.happy:3',
  ],
  athlete4: [
    '🌍|해외 빅리그 구단|세계적인 선수들이 모인 큰 리그의 구단이에요. 몇 해 동안 활약해야 제안이 와요.|💰 연봉이 아주 많아요~👥 세계적인 선수들과 자리 다툼~📺 전 세계가 봐요|2.0|body:1,inquiry:1|happy:-1,social:-1|1|매 경기 수만 명이 지켜봤다. 한 번 실수하면 다음 경기는 벤치였다. 그래도 세계 최고 선수들과 같은 훈련장을 썼다.',
    '첫 경기, 세계적인 공격수가 내 앞에 서 있어요. 관중 함성에 내 목소리도 안 들려요~겁먹지 말고 한국에서 하던 대로 몸싸움부터 부딪친다^첫 몸싸움에서 밀리지 않자 상대가 눈을 크게 떴다. 현지 신문에 내 사진이 실렸다.^st.body:2,perf:2~동료 주장에게 "어디로 움직일까?" 하고 손짓으로 묻는다^주장이 웃으며 자리를 가리켰다. 그 뒤로 주장은 경기마다 나를 먼저 찾았다.^st.care:2,life.social:3',
    '한국 방송국에서 "고향 아이들에게 한마디" 인터뷰를 하자고 해요~처음 해외 작은 팀에서 고생한 이야기를 솔직하게 한다^"처음부터 큰 무대는 없었어요." 이 말이 아이들 진로 수업 자료가 됐다.^st.care:2,life.happy:3~그 나라 말로 고향 팬들에게 인사하는 영상을 찍는다^현지 팬들도 그 영상을 퍼 날랐다. 두 나라 팬이 함께 생겼다.^st.inquiry:2,life.social:2',
  ],
  chef: [
    '🏨|호텔 주방|큰 주방에서 정해진 레시피를 정확하게 익혀요.|💰 월급이 조금 많아요~📏 레시피가 정해져 있어요~👨‍🍳 선배가 많아요|1.1|detail:2|happy:-1,health:-1|0|새벽 5시에 출근해 소스 하나도 정해진 맛대로 만들었다. 손이 저절로 정확해졌다.',
    '외국 손님이 한국 음식을 처음 먹어 본대요. 총주방장님이 한 접시를 맡겼어요~전통 그대로 정성껏 만든다^손님이 "이게 진짜 한국 맛이군요" 하며 레시피를 물었다.^st.detail:2,perf:2~손님 나라 재료를 살짝 섞어 새롭게 만든다^처음 보는 맛에 손님이 사진을 찍었다. 총주방장님이 메뉴 회의에 나를 불렀다.^st.creative:3',
    '300명 잔치 요리 날, 재료 하나가 늦게 온대요~비슷한 재료로 바꿔 침착하게 맞춘다^아무도 눈치채지 못했다. 총주방장님만 내 어깨를 두 번 두드렸다.^st.inquiry:2,perf:1~팀을 나눠 요리 순서를 바꾼다^늦게 온 재료를 마지막에 썼다. 모든 접시가 제시간에 나갔다.^st.lead:2,perf:1',
  ],
  chef2: [
    '🍲|동네 식당|단골손님 얼굴을 다 아는 작은 식당이에요.|💰 월급이 적은 편이에요~😊 단골손님이 있어요~🕐 늦게까지 문을 열어요|0.85|creative:1,care:1|social:2,happy:1|0|비 오는 날엔 손님이 없었다. 그런 날엔 새 반찬을 연습했다.',
    '단골 할머니가 요즘 입맛이 없으시대요~부드러운 호박죽을 따로 끓여 드린다^할머니가 그릇을 싹 비우셨다. 다음 날 할머니 친구분들이 오셨다.^st.care:3,life.happy:2~할머니가 어릴 때 드신 음식을 여쭤보고 만들어 본다^"이 맛이야" 하시며 할머니 눈이 촉촉해졌다. 그 음식이 새 메뉴가 됐다.^st.creative:3',
    '동네에 큰 프랜차이즈 식당이 생겼어요~우리 집에서만 먹을 수 있는 메뉴를 만든다^동네 시장 채소로 만든 비빔밥이 입소문이 났다.^st.creative:2,perf:2~골목 가게들과 함께 작은 음식 축제를 연다^골목에 사람이 북적였다. 옆 빵집 사장님과 친구가 됐다.^st.lead:2,life.social:3',
  ],
  chef3: [
    '🍱|학교 급식실|아이들 수백 명의 점심을 책임져요.|💰 월급은 보통이에요~🕐 저녁과 주말은 쉬어요~👧 아이들 웃음이 들려요|0.95|care:2,detail:1|health:2,happy:1|0|정해진 돈 안에서 1,000인분을 맛있게 만드는 게 가장 어려웠다.',
    '아이들이 채소를 자꾸 남겨요~채소에 재미있는 이름을 붙인 메뉴를 만든다^"공룡 브로콜리 볶음" 날, 식판이 깨끗해졌다.^st.creative:2,st.care:1~아이들과 학교 텃밭에서 키운 채소로 요리한다^자기가 키운 상추는 남기지 않았다. 담임 선생님이 사진을 보내 줬다.^st.care:3,life.happy:2',
    '음식 알레르기가 있는 친구 이름표가 새로 왔어요~그 친구만을 위한 식판을 따로 정성껏 만든다^그 친구가 "나도 오늘 친구들이랑 같은 날 같았어요" 하고 쪽지를 남겼다.^st.detail:2,st.care:1~모두가 함께 먹을 수 있는 메뉴로 바꿔 본다^아무도 다른 식판을 받지 않는 날이 생겼다. 영양 선생님과 메뉴표를 새로 짰다.^st.inquiry:2,perf:2',
  ],
  chef4: [
    '🏪|내 가게 창업|내가 정한 메뉴로 내 가게를 열어요. 처음에 돈이 들어요.|💸 처음 3,000만 원이 들어요~💰 버는 돈이 들쭉날쭉해요~🎨 메뉴를 내 마음대로|0.6-1.6|creative:2,lead:1|health:-1|1|재료값이 오른 달엔 밤마다 계산기를 두드렸다. 그래도 간판의 내 가게 이름을 보면 힘이 났다.',
    '가게 첫날, 손님이 세 명뿐이었어요~요리 사진을 예쁘게 찍어 동네 소식방에 올린다^일주일 뒤 사진을 보고 왔다는 손님이 줄을 섰다.^st.creative:2,perf:2~동네를 돌며 작은 시식 접시를 나눈다^시장 상인들이 먼저 단골이 됐다. "맛있으니까 오지" 한마디가 큰 힘이 됐다.^st.care:2,life.social:3',
    '방송국에서 우리 가게 맛집 촬영을 오고 싶대요~촬영을 한다^방송 다음 날 손님이 열 배가 됐다. 바쁜 만큼 직원을 한 명 더 뽑았다.^perf:3,st.lead:1~단골손님 자리를 지키려고 정중히 사양한다^단골 아저씨가 "역시 우리 집이야" 하며 웃었다. 가게는 천천히, 오래 갔다.^life.happy:4,life.social:2',
  ],
  teacher: [
    '🏙️|도시 큰 학교|한 반에 28명, 학년마다 반이 열 개 넘는 큰 학교예요.|💰 월급은 보통이에요~👧 아이들이 많아요~📚 배울 연수가 많아요|1.0|inquiry:1,care:1|social:1,health:-1|0|쉬는 시간마다 아이들 다툼을 들어 주느라 물 한 잔 마시기 어려웠다.',
    '반 아이 둘이 크게 다퉜어요~두 아이 이야기를 따로 천천히 듣는다^둘 다 "선생님이 내 말을 들어 줬어요" 했다. 다음 날 같이 급식을 먹었다.^st.care:3~학급 회의를 열어 반 규칙을 아이들이 정하게 한다^아이들이 만든 규칙이 교실 벽에 붙었다. 다툼이 반으로 줄었다.^st.lead:2,perf:1',
    '학교 대표로 공개 수업을 맡게 됐어요~새로운 디지털 도구로 수업을 준비한다^다른 학교 선생님들이 수업 자료를 받아 갔다.^st.inquiry:2,perf:2~아이들이 직접 문제를 만드는 수업을 준비한다^한 아이가 만든 문제가 너무 좋아 다른 반에서도 썼다.^st.creative:2,st.care:1',
  ],
  teacher2: [
    '🌾|작은 시골 학교|전교생이 40명이에요. 학교 앞에 논과 산이 있어요.|💰 수당이 조금 붙어요~🌳 자연이 가까워요~🚌 출퇴근이 멀어요|1.05|care:2,creative:1|happy:2,social:-1|0|선생님이 적어서 한 사람이 일을 여러 개 맡았다. 대신 전교생 이름을 다 외웠다.',
    '전교생이 함께하는 체험 학습을 맡았어요~마을 어르신들과 함께 모내기를 한다^아이들 발이 진흙투성이가 됐다. 가을에 수확한 쌀로 떡을 나눴다.^st.care:2,life.happy:3~학교 뒷산 생태 지도를 아이들과 만든다^아이들이 찾은 들꽃 이름 40개가 지도에 들어갔다. 군청에 지도가 걸렸다.^st.inquiry:2,st.creative:1',
    '아이들이 줄어 학교가 문을 닫을 수도 있대요~마을과 함께 우리 학교 자랑 영상을 만든다^영상을 보고 도시에서 전학 온 가족이 생겼다.^st.creative:2,perf:2~도시 학교와 온라인으로 함께 수업한다^두 학교 아이들이 서로의 동네를 소개했다. 여름에 직접 만났다.^st.lead:2,life.social:2',
  ],
  teacher3: [
    '🌏|해외 한국학교|다른 나라에서 한국 아이들을 가르쳐요.|💰 수당이 붙어요~🗣️ 두 나라 말을 써요~✈️ 가족과 멀어요|1.15|lead:1,inquiry:1|social:-1,happy:1|0|명절에도 가족을 보러 가지 못했다. 대신 반 아이들과 송편을 빚었다.',
    '한국어를 잊어 가는 아이가 있어요~매일 아침 한국 동화를 함께 읽는다^석 달 뒤 그 아이가 할머니께 한국어로 편지를 썼다.^st.care:3~그 나라 말과 한국어를 섞어 짝꿍 수업을 한다^두 말을 다 쓰는 아이들이 서로 선생님이 됐다.^st.creative:2,st.inquiry:1',
    '그 나라 학교와 문화 교류 행사를 열기로 했어요~한국 전통 놀이 부스를 연다^딱지치기 줄이 가장 길었다. 그 나라 교장 선생님도 줄을 섰다.^st.lead:2,life.happy:2~두 나라 아이들이 함께 무대 공연을 꾸민다^두 나라 노래를 이어 부르자 부모님들이 일어나 박수를 쳤다.^st.creative:2,life.social:3',
  ],
  gamedev: [
    '🏢|큰 게임 회사|수백 명이 한 게임을 만드는 큰 회사예요.|💰 월급이 많아요~👥 팀이 아주 커요~🧩 큰 게임의 작은 부분을 맡아요|1.25|detail:2|happy:-1|0|출시를 앞두면 밤늦게까지 일하는 날이 이어졌다. 내 이름은 엔딩 크레딧 아주 아래쪽에 작게 나왔다.',
    '내가 만든 모험 이야기가 회의에서 빠질 뻔했어요~시험 플레이 기록을 모아 숫자로 설득한다^"플레이어 80%가 이 이야기에서 웃었다"는 자료에 모두 고개를 끄덕였다.^st.inquiry:2,perf:2~더 짧게 줄여 가장 재미있는 부분만 남긴다^짧아진 이야기는 오히려 인기 장면이 됐다.^st.creative:2,st.detail:1',
    '출시 전날, 큰 버그가 발견됐어요~팀과 일을 나눠 밤새 고친다^새벽 4시, 마지막 버그가 잡혔다. 팀원들과 컵라면으로 건배했다.^st.detail:2,life.health:-2,perf:2~출시를 일주일 미루자고 용기 내어 말한다^일주일 뒤 깨끗한 게임이 나왔다. 평점이 높았다.^st.lead:2,life.happy:2',
  ],
  gamedev2: [
    '🚀|작은 스타트업|열 명 남짓한 팀이 여러 일을 같이 해요.|💰 월급은 보통이에요~🎨 여러 일을 맡아요~👫 친구 같은 팀이에요|0.9|creative:1,lead:1|happy:1|1|투자가 끊길까 봐 걱정하는 밤도 있었다. 그래도 모두가 내 아이디어를 들어 줬다.',
    '투자자 앞에서 우리 게임을 발표하게 됐어요~직접 플레이하는 영상을 보여 준다^투자자가 컨트롤러를 달라고 했다. 30분 동안 놓지 않았다.^st.creative:2,perf:2~시험 플레이어들의 후기를 모아 보여 준다^"내 동생이 밤새 했어요" 같은 후기에 투자자가 웃었다.^st.care:2,st.inquiry:1',
    '우리 게임이 갑자기 다른 나라에서 인기래요~여러 나라 말로 번역부터 한다^열두 나라 말로 게임이 나왔다. 외국 팬 편지가 왔다.^st.inquiry:2,perf:2~사람이 몰려도 멈추지 않게 서버부터 튼튼히 한다^다른 게임들이 멈출 때 우리 게임은 끄떡없었다.^st.detail:3',
  ],
  gamedev3: [
    '🎮|혼자 만드는 인디 개발|내가 처음부터 끝까지 만드는 나만의 게임이에요.|💰 버는 돈이 들쭉날쭉해요~🎨 모두 내 마음대로~🕐 오래 걸려요|0.4-1.5|creative:2|happy:2,health:-1|0|몇 년째 완성하지 못한 게임 파일이 있었다. 그래도 한 줄씩 매일 고쳤다.',
    '인디 게임 대회 마감이 일주일 남았어요~덜 다듬었어도 일단 내 본다^심사위원 한 명이 "이 생각은 처음 봐요"라는 평을 남겼다.^st.creative:2,life.happy:2~1년 더 다듬어 내년 대회에 낸다^1년 뒤 게임은 훨씬 단단해졌다. 결선에 올랐다.^st.detail:3',
    '플레이어 한 명이 아주 긴 편지를 보냈어요~편지 속 의견을 게임에 반영한다^업데이트 노트에 그 플레이어 이름을 적었다. 답장이 또 왔다.^st.care:2,perf:2~편지를 게임 마지막 화면에 감사 인사로 넣는다^"게임 끝에 내 이름이 있어요!" 그 플레이어가 영상을 올렸다.^life.happy:4,life.social:2',
  ],
  webtoon: [
    '📱|큰 플랫폼 정식 연재|독자가 아주 많은 곳에서 매주 연재해요.|💰 원고료가 많아요~⏰ 매주 마감이 있어요~👀 독자가 많아요|1.3|detail:2|health:-2|1|매주 마감이 돌아왔다. 손목에 파스를 붙인 채 그렸다.',
    '이야기 전개에 반대하는 댓글이 쏟아졌어요~처음 계획한 이야기를 믿고 그대로 간다^석 달 뒤 반전이 나오자 댓글이 "작가님 믿어요"로 바뀌었다.^st.creative:2,perf:2~독자 의견을 읽고 한 장면을 고친다^독자들이 "우리 말을 들어 줬다"며 좋아했다.^st.care:2,life.social:2',
    '내 웹툰을 드라마로 만들자는 연락이 왔어요~원작자로 대본 회의에 참여한다^배우가 내 캐릭터 말투를 그대로 따라 해서 놀랐다.^st.lead:2,perf:2~드라마는 맡기고 연재에 집중한다^연재 마지막 화 조회수가 가장 높았다.^st.detail:2,life.happy:2',
  ],
  webtoon2: [
    '🌱|작은 플랫폼 자유 연재|원고료는 적지만 내가 그리고 싶은 대로 그려요.|💰 원고료가 적어요~🎨 마음껏 실험해요~🐢 천천히 커요|0.7|creative:2|happy:2|0|원고료만으로는 빠듯해서 그림 외주 일을 함께 했다.',
    '완전히 새로운 그림체로 그려 보고 싶어요~과감하게 새 그림체로 한 화를 올린다^"이 그림체 계속해 주세요" 댓글이 달렸다. 내 그림이 달라졌다.^st.creative:3~독자 투표로 정한다^투표에 300명이 참여했다. 독자들과 함께 만드는 느낌이 들었다.^st.care:1,life.social:3',
    '작은 팬카페에서 오프라인 모임을 연대요~직접 가서 한 명 한 명 사인해 준다^모인 사람은 20명이었지만, 모두 내 첫 화부터 본 사람들이었다.^life.happy:4,life.social:2~팬들이 그린 그림을 모아 전시회를 연다^내 캐릭터를 그린 그림 100장이 벽을 채웠다.^st.lead:2,st.creative:1',
  ],
  webtoon3: [
    '🏢|웹툰 스튜디오 팀|글·그림·색칠을 나눠 여러 명이 함께 만들어요.|💰 월급이 꾸준해요~👥 함께 일해요~🕐 출퇴근 시간이 정해져 있어요|1.0|detail:1,care:1|social:2|1|팀 작품이라 내 이야기를 마음대로 하기는 어려웠다. 대신 동료가 있었다.',
    '팀 신작을 정하는 회의가 열렸어요~오래 품어 온 내 이야기를 꺼낸다^팀장님이 "이거 하자" 했다. 처음으로 내 이야기가 팀 작품이 됐다.^st.creative:2,perf:2~동료의 아이디어를 더 재미있게 살릴 방법을 낸다^동료가 "네 덕분에 살았다"고 했다. 그 작품이 인기를 얻었다.^st.care:2,st.lead:1',
    '새로 온 채색 담당이 실수를 해서 울상이에요~같이 남아 하나씩 고친다^다음 주 그 동료가 내 실수를 먼저 찾아 줬다.^st.care:2,life.social:2~누구나 볼 수 있는 작업 순서표를 만든다^순서표 덕분에 팀 실수가 확 줄었다.^st.detail:2,perf:1',
  ],
};
const WP_JOBS = ['athlete', 'chef', 'teacher', 'gamedev', 'webtoon'];
function wpParseE(s) {
  const e = {};
  String(s || '').split(',').filter(Boolean).forEach(p => {
    const [k, v] = p.split(':'), n = +v;
    if (k === 'perf') e.perf = n;
    else { const [g, x] = k.split('.'); (e[g] = e[g] || {})[x] = n; }
  });
  return e;
}
function wpParseKV(s) { const o = {}; String(s || '').split(',').filter(Boolean).forEach(p => { const [k, v] = p.split(':'); o[k] = +v; }); return o; }
const WP = {};
// 2026-12-19: 나머지 직업도 js/jobplace*.js에서 같은 글 형식으로 넣는다(wpRegister). 머리 줄 10번째 칸이 있으면 처음 드는 돈(만 원).
// opt.perf: 해마다 더하는 성과 배율. 2026-12-19 나머지 직업은 0(넣었더니 최고 단계가 봇 27% → 63%로 뛰어서, 일터 장면의 성과만 남김).
function wpRegister(src, opt) {
  for (const key in src) {
    const jid = key.replace(/\d+$/, ''), [head, ev1, ev2] = src[key];
    const [icon, name, desc, clues, pay, st, life, perf, hard, cost] = head.split('|');
    const [lo, hi] = pay.split('-').map(Number);
    const ev = [ev1, ev2].map(s => { const [title, ...cs] = s.split('~'); return { title, choices: cs.map(c => { const [t, msg, e] = c.split('^'); return { t, msg, e: wpParseE(e) }; }) }; });
    (WP[jid] = WP[jid] || []).push({ icon, name, desc, clues: clues.split('~'), lo, hi: hi || lo, st: wpParseKV(st), life: wpParseKV(life), perf: (+perf || 0) * (opt && opt.perf != null ? opt.perf : 1), hard, ev, cost: cost ? +cost * 10000 : name.includes('창업') ? 30000000 : 0, later: name.includes('빅리그') });
  }
}
wpRegister(WP_SRC);
const WP_ASK = {}; // 직업마다 일터를 묻는 말(jobplace*.js)
function wpAll() { return S.wp || (S.wp = {}); }
function wpCur() { const jid = wpJobNow(); return jid && wpAll()[jid] ? wpAll()[jid] : null; }
function wpJobNow() { return S.wk ? S.wk.job : S.ya && S.ya.job ? S.ya.job : null; }
function wpPlace(jid, k) { return (WP[jid] || [])[k]; }
function wpNeed() {
  const jid = wpJobNow();
  if (!jid || !WP[jid] || wpAll()[jid]) return false;
  if (S.wk && (S.wk.paused || S.rt)) return false;
  return true;
}
function wpBat(t) { const c = String(t).charCodeAt(String(t).length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; }
function wpWord(jid) { if (WP_ASK[jid]) return WP_ASK[jid]; return jid === 'athlete' ? '어느 구단에서 뛸까요?' : jid === 'teacher' ? '어느 학교에서 가르칠까요?' : jid === 'chef' ? '어느 주방에서 일할까요?' : jid === 'webtoon' ? '어디에서 연재할까요?' : jid === 'gamedev' ? '어디에서 게임을 만들까요?' : '어디에서 일할까요?'; }
function wpPickHtml(move) {
  const jid = wpJobNow(), j = wjob(jid), cur = wpCur();
  const big = move === 'big';
  const list = (WP[jid] || []).map((p, k) => ({ p, k })).filter(x => big ? x.p.later : (!move || x.k !== cur.k) && (!x.p.later || (move && wpBigOk())) && (!x.p.need || (move && S.wk && S.wk.level >= x.p.need)));
  const later = !big && (WP[jid] || []).find(p => p.later && !list.some(x => x.p === p));
  const needs = !big && !move ? (WP[jid] || []).filter(p => p.need) : []; // 2026-12-20 lifefix.js: 첫 직장으로는 못 고르는 일터
  return `<div class="card event-card"><div class="ic">${j.icon}</div>
    <h2>${big ? `몇 해 동안의 활약을 지켜본 ${WP[jid].find(p => p.later).name}에서 연락이 왔어요! 「${wpPlace(jid, cur.k).name}」에서 ${cur.n || 0}년째, 이제 세계 무대예요.` : move ? `다른 일터로 옮길 기회가 왔어요. 지금 「${wpPlace(jid, cur.k).name}」에서 ${cur.n || 0}년 넘게 일했어요.` : `같은 ${j.name}${wpBat(j.name) ? '이어도' : '여도'} 일하는 곳에 따라 하루가 달라요. ${wpWord(jid)}`}</h2>
    <p class="muted">일터마다 월급·시간·사람·배울 것이 달라요. 고른 뒤에 무엇이 자랐는지 알려 줄게요.${later ? `<br>${later.icon} ${later.name}은 처음부터 갈 수 없어요. 몇 해 동안 활약하면 제안이 와요.` : ''}${needs.length ? `<br>${needs.map(p => `${p.icon} ${p.name}`).join(', ')}은(는) 처음부터 갈 수 없어요. ${needs[0].needWhy || '경험을 쌓은 뒤에'} 옮길 기회가 와요.` : ''}</p>
    <div class="answer-list">${list.map(({ p, k }) => `<button class="choice" data-a="${move ? 'wpMove' : 'wpPick'}" data-v="${k}"><b>${p.icon} ${p.name}</b><small style="display:block">${p.desc}</small><small style="display:block;color:var(--brand)">${p.clues.join(' · ')}</small></button>`).join('')}
    ${move ? `<button class="choice" data-a="wpMove" data-v="${big ? 'stayBig' : 'stay'}"><b>🏠 지금 일터에 남는다</b><small style="display:block">익숙한 사람들과 하던 일을 더 깊게 해요.</small></button>` : ''}</div></div>`;
}
function wpSet(jid, k, how) {
  const p = wpPlace(jid, k), age = S.wk ? wkAge() : yaAge(), old = wpAll()[jid];
  const hist = old ? (old.hist || [old.k]) : [];
  wpAll()[jid] = { k, age, n: 0, ev: [0, 0], moved: !!old, hist: hist.concat([k]) };
  if (p.cost) { const short = payFrom(p.cost); S.wallet.spent += p.cost - short; if (short) S.wallet.debt += short; }
  S.log.push({ age, t: `${p.icon} ${how}: ${wjob(jid).name} · ${p.name}` });
  if (typeof portAdd === 'function') portAdd(`${p.icon} ${p.name}에서 ${wjob(jid).name}로 일함`);
  UI.choiceReply = `${p.icon} ${p.name}에서 ${wjob(jid).name}의 하루가 시작됐어요. ${p.hard}${p.cost ? ` (처음 시작하는 데 ${won(p.cost)}이 들었어요.)` : ''}`;
  if (S.wk && !S.wk.done.includes('wk_offer')) S.wk.done.push('wk_offer'); // 이 직업들은 일터 옮기기로 이직 고민을 대신한다
}
ACTIONS.wpPick = v => { const jid = wpJobNow(); if (!jid || wpAll()[jid]) return; wpSet(jid, +v, '일터를 고름'); save(); render(); };
ACTIONS.wpMove = v => {
  const jid = wpJobNow(), cur = wpCur(); if (!cur) return;
  if (v === 'stayBig') {
    cur.bigDone = true; addLife('happy', 2); addLife('social', 2);
    S.log.push({ age: wkAge(), t: `🏠 해외 빅리그 제안을 받았지만 ${wpPlace(jid, cur.k).name}에 남음` });
    UI.choiceReply = `🏠 고마운 제안이었지만 남기로 했어요. 동료와 팬들이 "제안받은 선수가 우리 팀에 있다"며 자랑했어요.`;
    S.wk.ev = null; return wkEndTurn();
  }
  if (WP[jid][+v] && WP[jid][+v].later) cur.bigDone = true;
  if (S.wk.ev !== 'wpb') cur.moveDone = true;
  if (v === 'stay') {
    cur.stayed = true; addLife('social', 3); addStat(wjob(jid).main, 2);
    S.log.push({ age: wkAge(), t: `🏠 ${wpPlace(jid, cur.k).name}에 남기로 함` });
    UI.choiceReply = `🏠 남기로 했어요. 오래 함께한 사람들이 "역시 너야" 하고 웃었어요.`;
  } else { const md = cur.moveDone; wpSet(jid, +v, WP[jid][+v].later ? '해외 빅리그로 이적' : '일터를 옮김'); Object.assign(wpAll()[jid], { moveDone: md, bigDone: cur.bigDone }); w_payNote(); }
  S.wk.ev = null; wkEndTurn();
};
function w_payNote() { /* 옮긴 첫해는 적응: 성과 조금 덜 */ if (S.wk) S.wk.perf = Math.max(0, S.wk.perf - 1); }
// 계획 화면 앞에 일터 고르기
['wkPlan', 'yaPlan'].forEach(ph => {
  if (!PHASES[ph]) return;
  PHASES[ph] = (f => function () {
    if (ph === 'yaPlan' && !(S.ya && S.ya.job)) return f.apply(this, arguments);
    if (wpNeed()) return wpPickHtml(false);
    const h = f.apply(this, arguments), c = wpCur();
    if (!c) return h;
    const p = wpPlace(wpJobNow(), c.k);
    return h.replace(/(<div class="card"[^>]*>)/, `$1<div class="msg" style="font-size:14px">${p.icon} 나의 일터: <b>${p.name}</b> · ${p.clues.join(' · ')}</div>`);
  })(PHASES[ph]);
});
// 해마다 일터에 따라 달라지는 것(월급·자라는 힘·삶)
function wpYear(st, yrs, payBase) {
  const jid = wpJobNow(), c = wpCur(); if (!c) return;
  const p = wpPlace(jid, c.k); c.n = (c.n || 0) + yrs;
  const mult = p.lo === p.hi ? p.lo : p.lo + Math.random() * (p.hi - p.lo);
  const extra = Math.round(payBase * (mult - 1) / 100000) * 100000;
  if (extra > 0) { addCash(extra); S.wallet.received += extra; }
  else if (extra < 0) { const v = -extra; const short = payFrom(v); S.wallet.spent += v - short; if (short) S.wallet.debt += short; }
  for (const s in p.st) if (Math.random() < 0.6) addStat(s, p.st[s]);
  for (const k in p.life) addLife(k, p.life[k]);
  if (p.perf && S.wk) S.wk.perf += p.perf * (yrs === 1 ? 0.6 : 1);
  const pn = p.name.replace(/\s*\(.*\)$/, ''), ira = wpBat(pn) ? '이라' : '라';
  const money = extra ? ` ${p.lo === p.hi ? (extra > 0 ? `${pn}${ira} 월급이 ${won(extra)} 더 많았다.` : `${pn}${ira} 월급이 ${won(-extra)} 적었다.`) : (extra > 0 ? `장사가 잘돼 ${won(extra)}을 더 벌었다.` : `벌이가 적어 ${won(-extra)}이 모자랐다.`)}` : '';
  if (Math.random() < 0.5 || money) st.push(`${p.icon} ${p.hard}${money}`);
}
wkEndTurn = (f => function () {
  const w = S.wk;
  if (w && !w.paused && wpCur()) {
    const base = (WK_PAY[w.job] || 3000) * 10000 * (LEVEL_PAY[w.level] || 1) * wkYrs();
    wpYear(S.rep.stories, wkYrs(), base);
  }
  return f.apply(this, arguments);
})(wkEndTurn);
yaPlanGo = (f => function () {
  const y = S.ya;
  if (y && y.job && wpCur()) wpYear(S.rep.stories, 1, (WK_PAY[y.job] || 3000) * 10000 * 0.8);
  return f.apply(this, arguments);
})(yaPlanGo);
if (typeof wkMonthPay === 'function') wkMonthPay = (f => function () {
  const m = f.apply(this, arguments), c = wpCur(); if (!m || !c) return m;
  const p = wpPlace(wpJobNow(), c.k); return Math.round(m * (p.lo + p.hi) / 2 / 10000) * 10000;
})(wkMonthPay);
// 해외 빅리그는 처음엔 못 고르고, 몇 해 활약한 뒤에만 제안이 온다(2026-12-18 선생님: 처음부터 해외 리그는 비현실적)
// 국가대표(단계 2) 이상이거나, 해외 작은 팀에서 주전(단계 1)이 되면 열린다.
function wpBigOk() {
  const w = S.wk, c = wpCur(); if (!w || !c || c.bigDone) return false;
  const big = (WP[w.job] || []).findIndex(p => p.later); if (big < 0 || c.k === big) return false;
  return w.level >= 2 || (w.level >= 1 && (WP[w.job][c.k].name || '').includes('해외'));
}
// 일터에서만 생기는 장면 2개, 그리고 일터를 옮길 기회
function wpDue() {
  const w = S.wk, c = wpCur(); if (!w || w.paused || !c || w.ev === 'second') return null;
  if (!c.ev[0] && c.n >= 2) return 'wp:0';
  if (c.ev[0] && !c.ev[1] && c.n >= 4) return 'wp:1';
  if (wpBigOk() && !c.bigDone && c.n >= 2 && wkAge() <= 31) return 'wpb';
  if (c.ev[1] && !c.moveDone && c.n >= 5 && wkAge() <= 50 && (WP[w.job] || []).length > 1) return 'wpm';
  return null;
}
wkPickEvent = (f => function () {
  const d = wpDue();
  if (d) { S.wk.ev = d; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
function wpEvDef(i) {
  const jid = S.wk.job, c = wpCur(), p = wpPlace(jid, c.k), E = p.ev[i];
  return { icon: p.icon, tag: `${p.icon} 나의 일터 「${p.name}」에서만 생기는 일`, title: E.title, choices: E.choices };
}
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && /^wp:\d$/.test(w.ev || '')) return wpEvDef(+w.ev.slice(3));
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && /^wp:\d$/.test(w.ev || '')) {
    const c = wpCur(), k = +w.ev.slice(3); c.ev[k] = 1;
    const p = wpPlace(w.job, c.k), ch = p.ev[k].choices[+i];
    (c.picks = c.picks || []).push({ age: wkAge(), t: ch.t });
    S.log.push({ age: wkAge(), t: `${p.icon} ${p.name}: ${ch.t}` });
  }
  return f.apply(this, arguments);
})(wkChoose);
PHASES.wkEvent = (f => function () {
  const w = S.wk;
  if (w && w.ev === 'wpm') return wpPickHtml(true);
  if (w && w.ev === 'wpb') return wpPickHtml('big');
  return f.apply(this, arguments);
})(PHASES.wkEvent);
// 인생 요약 카드에 일한 곳
lifeSummaryCard = (f => function () {
  const h = f.apply(this, arguments); if (!h) return h;
  const rows = Object.keys(wpAll()).map(jid => (wpAll()[jid].hist || [wpAll()[jid].k]).map(k => `${wpPlace(jid, k).icon} ${wpPlace(jid, k).name}`).join(' → ')).filter(Boolean);
  if (!rows.length) return h;
  return h.replace('<div class="ls-rows">', `<div class="ls-rows"><div class="ls-row"><span>🏢 일한 곳</span><b>${rows.join(' / ')}</b></div>`);
})(lifeSummaryCard);
// 지금 다른 나라에서 일하는 중인지(해외 작은 팀·해외 빅리그·해외 한국학교, 해외 테스트로 간 프로 구단).
// 이미 해외에 있으면 "해외 진출을 꿈꾸며"·해외 단기 이적·해외 제안 같은 카드는 나오지 않는다.
function wpAbroad() {
  const c = wpCur();
  if (c && (wpPlace(wpJobNow(), c.k).name || '').includes('해외')) return true;
  return !!(S.pro && S.pro.club === 'abroad' && wpJobNow() === 'athlete');
}
