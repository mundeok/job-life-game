// 꿈 직업 시험에 떨어진 뒤: 직업마다 다른 다음 길 (2026-12-16, 선생님 "다음 ㄱㄱ")
// 축구·웹툰·요리(deep3.js DP_FAIL)처럼 나머지 직업도 "1년 더 준비"를 구체적인 두 가지 방법으로 고른다.
// 고른 방법은 다음 도전 날 보너스 +1로 돌아온다(📌). 회사에서 일하는 길도 그 직업 준비를 이어 가는 말로.
// 한 줄: 직업|다시 준비 1~다음 도전에 붙는 이름|다시 준비 2~이름|일하며 이어 가는 것   (athlete 줄은 야구)
const EF_SRC = `
athlete|"독립 야구단에 들어가 1년 동안 경기를 뛸래."~독립 야구단에서 뛴 한 시즌|"투구·타격 영상을 찍어 약점 하나만 고칠래."~영상으로 고친 약점|주말 사회인 야구 리그에서 계속 뛴다
gamer|"아마추어 리그에서 팀을 꾸려 1년 동안 대회에 나갈래."~아마추어 리그 성적|"내 경기 다시 보기로 실수 노트를 만들래."~실수 노트|퇴근 뒤 랭크 게임과 대회 참가를 이어 간다
idol|"다른 기획사 오디션을 보며 춤 장르를 하나 더 배울래."~새로 익힌 춤 장르|"버스킹으로 관객 앞에 서는 연습을 할래."~버스킹 무대 경험|주말마다 춤·노래 수업을 듣는다
actor|"독립 영화 오디션을 다니며 작은 역이라도 맡을래."~독립 영화 출연 경험|"연기 학원에서 대본 분석을 다시 배울래."~다시 배운 대본 분석|저녁에 연극 동호회에서 무대에 선다
musician|"심사평에서 지적받은 곡을 처음부터 다시 연습할래."~다시 다듬은 곡|"작은 공연을 열어 무대 경험을 쌓을래."~작은 공연 경험|주말마다 공연팀에서 연주한다
magician|"나만의 마술을 하나 새로 만들래."~나만의 새 마술|"마술 대회에 나가 무대 경험을 쌓을래."~마술 대회 경험|주말 행사에서 마술 공연을 한다
voice|"심사에서 들은 발성을 매일 녹음하며 고칠래."~고친 발성|"오디오 드라마에 참여해 목소리 연기를 쌓을래."~오디오 드라마 경험|퇴근 뒤 더빙 연습을 녹음한다
novelist|"떨어진 원고를 처음부터 다시 고쳐 쓸래."~고쳐 쓴 원고|"글쓰기 모임에서 원고를 서로 읽어 줄래."~글쓰기 모임의 조언|퇴근 뒤 하루 한 장씩 원고를 쓴다
animator|"짧은 애니메이션을 한 편 더 만들어 포트폴리오에 넣을래."~새 작품을 넣은 포트폴리오|"스튜디오 인턴으로 실제 작업을 배울래."~스튜디오 인턴 경험|주말에 짧은 애니메이션을 만든다
creator|"구독자 반응을 보고 영상 주제를 새로 정할래."~새로 정한 영상 주제|"촬영·편집 수업을 들으며 영상 품질을 올릴래."~나아진 영상 품질|퇴근 뒤 주말마다 영상을 올린다
designer|"포트폴리오를 처음부터 다시 정리할래."~다시 정리한 포트폴리오|"작은 가게 디자인을 맡아 실전 작업을 해 볼래."~실전 디자인 작업|주말에 디자인 의뢰를 받아 작업한다
architect|"설계 공모전에 나가 작품을 하나 더 만들래."~설계 공모전 작품|"설계 사무소 보조로 실제 도면을 배울래."~사무소에서 배운 도면|저녁에 건축 모형과 스케치를 이어 간다
gamedev|"작은 게임을 하나 더 만들어 공개할래."~새로 공개한 게임|"코딩 테스트 문제를 매일 풀래."~매일 푼 코딩 문제|퇴근 뒤 혼자 작은 게임을 만든다
baker|"빵집에서 새벽 근무를 하며 반죽을 더 익힐래."~빵집 새벽 근무 경험|"자격증 실기에서 틀린 빵을 매일 다시 구울래."~다시 연습한 실기|주말 제빵 수업에서 빵을 굽는다
store|"매장 아르바이트로 재고 관리를 더 배울래."~매장에서 배운 재고 관리|"유통 관리사 자격증을 딸래."~유통 관리사 자격증|일하는 가게에서 진열과 손님 응대를 배운다
hairdresser|"미용실 스태프로 일하며 커트를 더 익힐래."~미용실 스태프 경험|"실기 시험에서 틀린 동작을 매일 연습할래."~다시 연습한 실기|주말마다 미용 실습 수업을 듣는다
makeup|"촬영장 분장 보조로 현장을 더 배울래."~촬영장 현장 경험|"시간 재기 실기 연습을 매일 할래."~시간 안에 끝내는 실기|주말에 메이크업 실습을 이어 간다
smartfarm|"청년 스마트팜 교육을 1년 더 받을래."~스마트팜 교육 수료|"작은 땅을 빌려 직접 키워 볼래."~직접 키운 작물 기록|주말에 텃밭에서 작물을 기른다
pettrainer|"훈련 센터 보조로 여러 강아지를 만나 볼래."~훈련 센터 보조 경험|"행동 교정 자격 공부를 다시 할래."~다시 공부한 행동 교정|주말에 유기견 보호소에서 훈련 봉사를 한다
police|"체력 시험 종목을 하나씩 기록하며 1년 더 준비할래."~채운 체력 기록|"스터디 모임에서 틀린 문제만 다시 풀래."~틀린 문제 다시 풀기|퇴근 뒤 체력 훈련과 시험 공부를 이어 간다
firefighter|"체력 시험 훈련을 1년 더 할래."~채운 체력 기록|"응급 구조 자격을 먼저 딸래."~응급 구조 자격|퇴근 뒤 수영과 체력 훈련을 한다
doctor|"부족했던 과목을 처음부터 다시 공부할래."~다시 공부한 과목|"병원에서 일하는 선배에게 공부 방법을 배울래."~선배에게 배운 공부법|병원 행정 일을 하며 다시 준비한다
nurse|"모의고사에서 틀린 문제를 정리해 다시 풀래."~오답 노트|"병원 실습 때 배운 걸 다시 연습할래."~다시 익힌 실습|요양 시설에서 일하며 시험을 준비한다
soldier|"체력과 면접을 1년 더 준비할래."~채운 체력과 면접 준비|"군사 학교 캠프에 한 번 더 참가할래."~군사 캠프 경험|퇴근 뒤 달리기와 체력 단련을 한다
pilot|"비행 시간을 더 쌓을래."~더 쌓은 비행 시간|"항공 영어 시험을 다시 볼래."~다시 본 항공 영어|공항에서 일하며 비행 공부를 이어 간다
attendant|"외국어 하나를 더 배울래."~새로 배운 외국어|"면접 영상을 찍어 표정과 말투를 고칠래."~고친 면접 말투|호텔에서 손님을 맞으며 준비한다
vet|"부족한 과목을 다시 공부할래."~다시 공부한 과목|"동물 병원에서 일하며 실습을 더 할래."~동물 병원 실습|동물 보호소 봉사를 이어 간다
zookeeper|"야생 동물 구조 센터에서 1년 봉사할래."~구조 센터 봉사 경험|"동물 행동 공부를 더 할래."~더 깊어진 동물 공부|주말에 동물 보호 단체 봉사를 한다
profiler|"범죄 심리 공부를 더 깊게 할래."~깊어진 심리 공부|"경찰 시험부터 먼저 볼래."~경찰 시험 준비|퇴근 뒤 심리학 수업을 듣는다
civil|"틀린 과목만 골라 1년 더 공부할래."~채운 과목 공부|"스터디 모임에서 서로 문제를 내 줄래."~스터디 모임|퇴근 뒤 시험 공부를 이어 간다
drone|"비행 연습을 더 해서 실기를 다시 볼래."~다시 연습한 비행|"드론 촬영 아르바이트로 현장을 배울래."~드론 촬영 현장 경험|주말마다 드론 비행을 연습한다
ceo|"사업 계획서를 심사평대로 고칠래."~고친 사업 계획서|"작게 먼저 팔아 보며 손님 반응을 모을래."~먼저 모은 손님 반응|회사에 다니며 주말에 작은 사업을 해 본다
politician|"주민 모임에 나가 동네 이야기를 더 들을래."~동네에서 들은 이야기|"의원 사무실에서 1년 더 일을 배울래."~사무실에서 배운 일|주말마다 마을 봉사 모임에 나간다
socialworker|"복지관 실습을 한 번 더 할래."~복지관 실습|"자격 시험 과목을 다시 공부할래."~다시 공부한 과목|주말에 복지관 봉사를 이어 간다
librarian|"작은 도서관에서 일하며 경험을 쌓을래."~작은 도서관 경험|"시험 과목을 다시 공부할래."~다시 공부한 과목|퇴근 뒤 동네 도서관에서 책 모임을 연다
ai|"AI 대회에 나가 작품을 하나 더 만들래."~AI 대회 작품|"코딩 테스트 문제를 매일 풀래."~매일 푼 코딩 문제|퇴근 뒤 AI 공부를 이어 간다
travel|"외국어와 여행지 공부를 더 할래."~더 쌓은 여행 공부|"여행 동호회에서 일정을 직접 짜 볼래."~직접 짠 여행 일정|주말에 여행 계획 모임에 나간다
teacher|"임용 시험 과목을 다시 공부할래."~다시 공부한 과목|"방과 후 강사로 아이들을 가르쳐 볼래."~방과 후 수업 경험|기간제 선생님으로 일하며 준비한다
weather|"날씨 원고를 매일 쓰며 방송 연습을 할래."~매일 쓴 날씨 원고|"기상 공부를 더 할래."~더 깊어진 기상 공부|퇴근 뒤 날씨 방송 연습을 녹화한다
announcer|"뉴스 원고를 매일 소리 내어 읽을래."~매일 읽은 원고|"작은 방송국에서 리포터로 경험을 쌓을래."~리포터 경험|퇴근 뒤 발음 연습을 녹음한다
reporter|"동네 소식을 직접 취재해 기사를 쓸래."~직접 쓴 기사|"글쓰기와 시사 공부를 다시 할래."~다시 다진 시사 공부|퇴근 뒤 동네 신문에 글을 쓴다
pharmacist|"부족한 과목을 다시 공부할래."~다시 공부한 과목|"약국에서 일하며 약을 익힐래."~약국에서 익힌 약|약국 보조로 일하며 시험을 준비한다
robot|"로봇 대회에 나가 작품을 하나 더 만들래."~로봇 대회 작품|"연구실에서 1년 더 공부할래."~연구실 경험|퇴근 뒤 작은 로봇을 만든다
climate|"기후 연구 프로젝트에 참여할래."~기후 연구 참여|"환경 단체에서 현장을 배울래."~환경 단체 현장 경험|주말에 환경 모임에서 활동한다
counselor|"상담 실습을 더 할래."~상담 실습|"상담 공부를 처음부터 다시 정리할래."~다시 정리한 상담 공부|주말에 청소년 상담 봉사를 한다
biologist|"연구실에서 실험을 1년 더 배울래."~연구실 실험 경험|"논문을 읽고 정리하는 모임을 할래."~논문 읽기 모임|퇴근 뒤 생물 공부를 이어 간다
lawyer|"틀린 과목만 다시 공부할래."~채운 과목 공부|"스터디 모임에서 사례 문제를 서로 풀래."~사례 문제 스터디|법률 사무소에서 일하며 준비한다
astronaut|"연구원으로 일하며 우주인 선발을 기다릴래."~연구원 경험|"체력과 비행 공부를 더 할래."~더 다진 체력과 비행 공부|항공 우주 연구소 일을 하며 기다린다
`;
const EF = {};
EF_SRC.trim().split('\n').forEach(l => { const [id, a, b, keep] = l.split('|'); EF[id] = { opt: [a, b].map(x => x.split('~')), keep }; });
function efKey(jid) { return typeof edKey === 'function' ? (edKey(jid) && EF[edKey(jid)] ? edKey(jid) : null) : (EF[jid] ? jid : null); }

PHASES.yaFail = (f => function () {
  let h = f.apply(this, arguments);
  const y = S.ya, jid = y.examJob || S.dream, k = efKey(jid);
  if (!k || !y.failStep) return h;
  const E = EF[k];
  // 다시 준비: 구체적인 두 가지 방법
  h = h.replace(/<button class="choice" data-a="yaFailPick" data-v="retry">([^<]*)<small>([\s\S]*?)<\/small><\/button>/, (m, t, s) =>
    E.opt.map(([say, name], i) => `<button class="choice" data-a="yaFailPick" data-v="ef:${i}">${esc(say)}<small>${s} · 📌 다음 도전에 "${esc(name)}" +1</small></button>`).join(''));
  // 회사에서 일하며: 그 직업 준비를 이어 가는 말
  h = h.replace(/(<button class="choice" data-a="yaFailPick" data-v="work">)[^<]*<small>[\s\S]*?<\/small>/, `$1회사에서 일하며 ${esc(job(jid).name)} 꿈 준비를 이어 간다<small>🌙 ${esc(E.keep)} · 기회는 나중에도 찾아와요</small>`);
  return h;
})(PHASES.yaFail);
const _yaFailPickE = ACTIONS.yaFailPick;
ACTIONS.yaFailPick = function (v) {
  const y = S.ya, jid = y.examJob || S.dream, k = efKey(jid);
  if (k && String(v).startsWith('ef:')) {
    const [say, name] = EF[k].opt[+v.slice(3)];
    y.efFix = { jid, name };
    S.log.push({ age: yaAge(), t: `📌 ${say.replace(/"/g, '')}` });
    if (typeof portAdd === 'function') portAdd(`📌 ${name}`);
    return _yaFailPickE('retry');
  }
  if (k && v === 'work') { S.flags.keepPrep = jid; S.flags.keepPrepAge = yaAge(); S.log.push({ age: yaAge(), t: `🌙 ${EF[k].keep}` }); return _yaFailPickE(v); }
  return _yaFailPickE(v);
};
examInfo = (f => function (kind) {
  const r = f.apply(this, arguments), y = S.ya;
  if (kind === 'exam' && r && r.jid && y && y.efFix && y.efFix.jid === r.jid) { r.bonus += 1; r.parts.push(`📌 ${y.efFix.name} 1`); }
  return r;
})(examInfo);

// ===== 퇴근 뒤 이어 온 준비가 몇 년 뒤 돌아온다 =====
// 떨어진 뒤 "회사에서 일하며 꿈 준비를 이어 간다"를 골랐으면, 일한 지 3턴 뒤(28~45살) 꼭 한 번 그 준비가 돌아온다.
function kpDue() {
  const w = S.wk, f = S.flags || {}, jid = f.keepPrep;
  if (!w || !jid || f.kpDone || jid !== S.dream || w.ev === 'second') return false;
  if ((w.jobs || []).includes(jid) || w.job === jid || (typeof tooLate === 'function' && tooLate(jid))) return false;
  const a = wkAge(); return a >= 28 && a <= 45 && w.t >= 2 && a - (f.keepPrepAge || 25) >= 3;
}
function kpDef() {
  const jid = S.flags.keepPrep, j = job(jid), k = efKey(jid), keep = k ? EF[k].keep : '꿈 준비를 이어 간다', yrs = Math.max(1, wkAge() - (S.flags.keepPrepAge || 25));
  return {
    icon: '🌙', title: `${yrs}년 동안 퇴근 뒤에 이어 온 ${j.name} 준비`,
    tag: `📌 ${S.flags.keepPrepAge || 25}살 때 나는: 시험에 떨어진 뒤 "${keep}"`,
    choices: [
      { t: `"지금이 그때야." ${j.name}에 다시 도전한다 (직업을 바꿔요)`, e: { dreamGo: 1 }, msg: '' },
      { t: `회사 일과 ${j.name} 준비를 함께 이어 간다`, e: { st: { [j.main]: 3 }, life: { happy: 2 } }, msg: `주말마다 쌓은 준비가 공책 세 권이 됐다. 기회는 또 올 거라 믿었다.` },
      { t: `준비는 소중한 추억으로 두고 지금 일에 마음을 쏟는다`, e: { st: { detail: 2 }, life: { happy: 3 } }, msg: `오래 품은 꿈 덕분에 지금 일도 더 꼼꼼히 하게 됐다. 후회는 없었다.` },
    ],
  };
}
wkPickEvent = (f => function () {
  if (kpDue()) { const w = S.wk; w.ev = 'kp'; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && w.ev === 'kp') return UI.kpCache || kpDef();
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && w.ev === 'kp') {
    UI.kpCache = kpDef(); S.flags.kpDone = true;
    S.log.push({ age: wkAge(), t: `📌 퇴근 뒤 이어 온 ${job(S.flags.keepPrep).name} 준비가 돌아옴` });
    if (+i === 2) S.flags.keepPrep = null;
    try { return f.apply(this, arguments); } finally { UI.kpCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
