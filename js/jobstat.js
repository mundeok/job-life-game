// 직업을 가진 뒤 능력치 이름 바꾸기 (2026-11-24 선생님 아이디어: "축구선수가 되면 그 분야 능력치로")
// 속 숫자는 그대로이고 보이는 이름만 바뀐다. 순서: 체력·손재주 | 탐구력 | 창의력 | 배려심 | 리더십 | 꼼꼼함
// 은퇴 뒤와 엔딩 화면에서는 원래 이름으로 돌아온다.
// (early.js 다음에 불러와요)
'use strict';

const JOB_STAT = {
  athlete: '경기 체력|경기 분석|개인기|팀워크|주장 리더십|자기 관리',
  police: '체력·순발력|수사력|상황 판단|시민 보호|현장 지휘|증거 기록',
  firefighter: '구조 체력|화재 분석|위기 대처|구조 마음|현장 지휘|장비 점검',
  smartfarm: '농사 체력|작물 연구|재배 아이디어|작물 돌보기|농장 운영|데이터 기록',
  doctor: '수술 손기술|진단력|치료 아이디어|환자 공감|의료팀 이끌기|처방 정확도',
  biologist: '실험 손기술|연구력|가설 세우기|협동 연구|연구팀 이끌기|실험 기록',
  ai: '체력·집중력|알고리즘|서비스 기획|사용자 배려|팀 이끌기|버그 찾기',
  gamer: '손 반응 속도|게임 분석|전략 아이디어|팀 호흡|오더(지휘)|실수 줄이기',
  creator: '촬영 체력|트렌드 분석|기획력|구독자 소통|채널 운영|편집 꼼꼼함',
  webtoon: '그리는 손·체력|자료 조사|이야기 상상력|독자 공감|연재 운영|선·색 다듬기',
  chef: '칼·불 솜씨|맛 연구|요리 아이디어|손님 배려|주방 지휘|위생·계량',
  teacher: '수업 체력|수업 연구|수업 아이디어|학생 공감|학급 이끌기|수업 준비',
  nurse: '간호 손기술|환자 관찰|대처 아이디어|환자 돌봄|간호팀 이끌기|투약 정확도',
  socialworker: '현장 체력|상황 파악|도움 아이디어|공감 능력|모임 이끌기|기록·서류',
  ceo: '사업 체력|시장 조사|사업 아이디어|직원 배려|경영 리더십|돈 관리',
  lawyer: '재판 체력|법 조사|변론 전략|의뢰인 공감|설득력|서류 검토',
  travel: '여행 체력|여행지 조사|코스 아이디어|여행자 배려|일행 이끌기|일정 관리',
  politician: '현장 발걸음|정책 연구|정책 아이디어|주민 공감|설득·연설|약속 지키기',
  civil: '현장 체력|정책 조사|해결 아이디어|민원 친절|부서 이끌기|행정 정확도',
  librarian: '책 정리 체력|자료 찾기|독서 프로그램|이용자 배려|모임 이끌기|분류·정리',
  drone: '조종 감각|경로 분석|배송 아이디어|안전 배려|팀 운영|기체 점검',
  idol: '춤·무대 체력|무대 분석|표현력|팬 소통|팀 리더십|안무 정확도',
  vet: '진료 손기술|진단력|치료 아이디어|동물 교감|병원 운영|처방 정확도',
  attendant: '비행 체력|안전 지식|서비스 기획|승객 배려|객실 지휘|안전 점검',
  gamedev: '체력·손재주|게임 설계|게임 아이디어|플레이어 배려|개발팀 이끌기|버그 찾기',
  baker: '반죽 손기술|맛 연구|빵 아이디어|손님 배려|가게 운영|계량 정확도',
  profiler: '현장 체력|단서 분석|추리력|피해자 공감|수사팀 이끌기|증거 정리',
  voice: '목 체력|대본 분석|목소리 연기|감정 공감|녹음 이끌기|발음 정확도',
  pettrainer: '훈련 체력|행동 관찰|훈련 아이디어|동물 교감|보호자 설득|훈련 기록',
  makeup: '붓 손기술|피부 연구|메이크업 감각|손님 배려|팀 운영|섬세한 손길',
  astronaut: '우주 체력|우주 과학|문제 해결|팀 호흡|임무 지휘|장비 점검',
  pilot: '조종 감각|날씨 분석|비상 대처|승객 배려|조종실 지휘|비행 점검',
  designer: '바느질 손기술|유행 조사|디자인 감각|고객 배려|브랜드 이끌기|재단 정확도',
  actor: '촬영 체력|인물 분석|연기 표현력|연기 호흡|현장 분위기|대사 외우기',
  musician: '연주 손기술|음악 분석|작곡 감각|가수와 호흡|녹음 이끌기|소리 다듬기',
  architect: '현장 체력|구조 계산|설계 아이디어|사용자 배려|공사 이끌기|도면 정확도',
  robot: '조립 손기술|로봇 연구|발명 아이디어|사용자 배려|연구팀 이끌기|부품 점검',
  announcer: '방송 체력|뉴스 이해력|진행 센스|출연자 배려|생방송 진행|발음 정확도',
  reporter: '취재 발걸음|취재력|기사 아이디어|취재원 공감|취재팀 이끌기|사실 확인',
  pharmacist: '조제 손기술|약 지식|복약 아이디어|환자 배려|약국 운영|조제 정확도',
  counselor: '상담 체력|마음 이해|상담 아이디어|공감 능력|모임 상담|상담 기록',
  zookeeper: '사육 체력|동물 관찰|환경 꾸미기|동물 교감|관람객 안내|건강 기록',
  soldier: '전투 체력|작전 분석|작전 아이디어|전우애|부대 지휘|장비 점검',
  hairdresser: '가위 손기술|유행 조사|스타일 감각|손님 배려|미용실 운영|섬세한 손길',
  animator: '그리는 손·체력|움직임 연구|장면 상상력|팀 호흡|작품 이끌기|장면 다듬기',
  weather: '관측 체력|날씨 분석|예보 아이디어|시민 배려|예보팀 이끌기|자료 정확도',
  climate: '현장 체력|환경 연구|해결 아이디어|지구 배려|캠페인 이끌기|자료 정리',
  magician: '손놀림|속임수 연구|마술 아이디어|관객 소통|무대 장악|연습 꼼꼼함',
  novelist: '체력·집중력|자료 조사|이야기 상상력|인물 공감|출판 이끌기|문장 다듬기',
  store: '현장 체력|판매 분석|진열 아이디어|손님 응대|매장 이끌기|재고 꼼꼼함',
  office: '업무 체력|문제 분석|기획력|동료 배려|팀 이끌기|업무 정확도',
  coach: '훈련 체력|경기 분석|작전 아이디어|선수 돌봄|팀 지휘|훈련 계획',
  commentator: '중계 체력|경기 분석|말솜씨|시청자 배려|중계 진행|기록 정확도',
  gymceo: '운동 체력|운동법 연구|프로그램 기획|회원 배려|센터 운영|돈 관리',
  peteacher: '시범 체력|수업 연구|수업 아이디어|학생 공감|학급 이끌기|안전 점검',
  front: '현장 발걸음|선수 분석|홍보 아이디어|선수 배려|구단 운영|계약 정확도',
  caster: '방송 체력|게임 분석|방송 기획|시청자 소통|채널 운영|편집 꼼꼼함',
  escoach: '연습 체력|전략 분석|작전 아이디어|선수 돌봄|팀 지휘|기록 분석',
};
const JS_ORDER = ['body', 'inquiry', 'creative', 'care', 'lead', 'detail'];
const BASE_STAT = {}; STATS.forEach(x => { BASE_STAT[x.id] = { name: x.name, short: x.short }; });

// 지금 능력치 이름을 바꿀 직업: 직업 생활 중(은퇴 전), 진로 준비 중 꿈 직업에 들어간 뒤
function statJob() {
  if (typeof S === 'undefined' || !S || S.phase === 'end' || S.rt) return null;
  const jid = S.wk && S.wk.job ? S.wk.job : S.ya && S.ya.job && S.ya.result ? S.ya.job : null;
  return jid && JOB_STAT[jid] ? jid : null;
}
function jobStatName(jid, sid) { const t = JOB_STAT[jid]; return t ? t.split('|')[JS_ORDER.indexOf(sid)] : null; }
STATS.forEach(x => {
  Object.defineProperty(x, 'name', { configurable: true, get() { const j = statJob(); return j ? jobStatName(j, x.id) : BASE_STAT[x.id].name; } });
  Object.defineProperty(x, 'short', { configurable: true, get() { const j = statJob(); return j ? jobStatName(j, x.id) : BASE_STAT[x.id].short; } });
});

// 처음 바뀔 때 한 번 알려 주기
function statRenameNote() {
  const j = statJob(); if (!j || (S.statNamed || '') === j) return;
  S.statNamed = j;
  const pairs = JS_ORDER.slice(0, 3).map(id => `${BASE_STAT[id].short} → ${jobStatName(j, id)}`).join(', ');
  if (typeof toast === "function") toast(`💡 ${wjob(j).name}답게 능력치 이름이 바뀌었어요! (${pairs} …) 숫자는 그대로예요.`);
}
if (typeof wkDeal === 'function') { const _wkDealJS = wkDeal; wkDeal = function () { statRenameNote(); return _wkDealJS.apply(this, arguments); }; }

// 육각형 아래에 원래 이름 안내
const _hexSvgJS = hexSvg;
hexSvg = function (cur, start) {
  let svg = _hexSvgJS.apply(this, arguments); const j = statJob();
  if (!j) return svg;
  svg = svg.replace(/font-size="13"([^>]*)>([^<]*)<\/text>/g, (m, a, t) => `font-size="${t.length > 9 ? 10.5 : t.length > 7 ? 11.5 : 13}"${a}>${t}</text>`);
  return svg + `<div class="stat-job-note">${wjob(j).icon} ${esc(wjob(j).name)}의 능력치로 보여요 · 원래 이름: ${JS_ORDER.map(id => BASE_STAT[id].short).join('·')}</div>`;
};
