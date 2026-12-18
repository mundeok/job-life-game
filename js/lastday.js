// 마지막 출근 날 (2026-12-16, 선생님 "다음 작업도 계속")
// 60살 은퇴 화면에서 그 직업만의 마지막 날 장면을 보여 주고 세 가지 중 고른다.
// 은퇴 후 다섯 번째 턴(75살 무렵)에 고른 것이 📌로 돌아온다(인생 2막 장면이 없는 턴).
// 한 줄: 직업|마지막 날 장면|물려줄 물건|마지막으로 한 번 더 할 일
const LD_SRC = `
athlete|코치로 마지막 훈련을 마친 운동장에 아이들이 줄지어 인사했어요.|오래 쓴 호루라기|아이들과 미니 경기 한 판 뛰기
gamer|팀 연습실 불을 끄기 전, 첫 대회 사진이 눈에 들어왔어요.|손때 묻은 키보드|후배들과 마지막 연습 경기 한 판
idol|마지막 무대가 끝나고 팬들이 내 이름을 오래 불렀어요.|첫 무대 때 신은 운동화|팬들 앞에서 데뷔곡 한 번 더 부르기
actor|마지막 촬영이 끝나자 촬영장에서 박수가 터졌어요.|첫 대본|신인 배우들과 대본 읽기 한 번 더
musician|마지막 연주회가 끝나고 무대 불이 천천히 꺼졌어요.|오래 쓴 악보|어린이들 앞에서 한 곡 더 연주하기
magician|마지막 공연에서 비둘기가 하늘로 날아올랐어요.|첫 마술 카드 한 벌|꼬마 관객에게 마술 하나 가르쳐 주기
voice|마지막 녹음을 마치고 마이크에 "고마웠어"라고 속삭였어요.|첫 녹음 대본|어린이 동화 한 편 녹음하기
webtoon|마지막 화를 올리자 댓글이 밤새 이어졌어요.|오래 쓴 펜과 태블릿|독자에게 보내는 그림 편지 한 장
novelist|마지막 책 원고를 보내고 창문을 열었어요.|첫 원고 공책|도서관에서 아이들에게 이야기 읽어 주기
animator|마지막 작품이 극장에 걸린 날, 객석 맨 뒤에 앉아 있었어요.|첫 그림 콘티|후배들과 짧은 장면 하나 함께 그리기
creator|마지막 영상에 "그동안 고마웠어요"라고 말했어요.|첫 촬영 카메라|구독자와 마지막 라이브 방송
designer|마지막 작업 파일을 저장하고 컴퓨터를 껐어요.|손때 묻은 스케치북|후배 작품에 마지막 조언 한마디
architect|마지막으로 설계한 건물 앞에 섰어요.|오래 쓴 제도 자|어린이들과 종이 모형 집 짓기
gamedev|마지막으로 만든 게임의 크레딧에 내 이름이 올라갔어요.|첫 게임이 담긴 USB|후배들과 작은 게임 하나 함께 만들기
chef|마지막 영업을 마치고 주방 불을 껐어요.|오래 쓴 칼|단골손님들께 마지막 요리 대접하기
baker|마지막 새벽 반죽을 마치고 빵 냄새를 깊이 들이마셨어요.|오래 쓴 밀대|동네 아이들과 빵 굽기
store|마지막으로 매장 문을 닫으며 진열대를 쓰다듬었어요.|첫 명찰|단골손님들과 마지막 인사 나누기
hairdresser|마지막 손님의 머리를 정성껏 다듬었어요.|오래 쓴 가위|후배에게 내 커트 비법 보여 주기
makeup|마지막 무대 분장을 마치고 거울을 닦았어요.|첫 메이크업 붓|신인 배우에게 무대 분장 해 주기
smartfarm|마지막 수확을 마치고 온실 문을 닫았어요.|첫 농사 일지|동네 아이들과 모종 심기
pettrainer|마지막 훈련을 마친 강아지가 꼬리를 흔들었어요.|오래 쓴 훈련 클리커|보호소 강아지와 산책 한 번 더
police|마지막 순찰을 마치고 경찰서 문을 나섰어요.|첫 근무 수첩|어린이 등굣길 안전 지킴이 한 번 더
firefighter|마지막 근무를 마치자 동료들이 소방차 사이렌을 울려 주었어요.|오래 쓴 방화 헬멧|어린이 소방 안전 교실 한 번 더
doctor|마지막 진료를 마치고 청진기를 벗었어요.|첫 청진기|오래 만난 환자들에게 인사하기
nurse|마지막 밤 근무를 마치고 해 뜨는 병원 창밖을 봤어요.|첫 간호사 배지|환자들에게 따뜻한 차 한 잔 드리기
soldier|마지막 경례를 하자 부대원들이 함께 경례했어요.|첫 계급장|신병들에게 마지막 이야기 들려주기
pilot|마지막 비행을 마치자 관제탑에서 "수고하셨습니다"라는 무전이 왔어요.|첫 비행 일지|청소년 항공 교실에서 하늘 이야기
attendant|마지막 비행에서 손님들이 박수를 쳐 주었어요.|첫 날개 배지|후배 승무원에게 인사법 보여 주기
vet|마지막 진료를 마친 고양이가 내 손을 핥았어요.|첫 청진기|길고양이 무료 진료 한 번 더
zookeeper|마지막 날 코끼리가 코로 내 어깨를 쓰다듬었어요.|오래 쓴 사육 일지|아이들에게 동물 이야기 들려주기
profiler|마지막 사건 기록을 정리하고 서류철을 닫았어요.|첫 수사 노트|후배들과 마지막 사건 회의
civil|마지막 민원을 처리하고 창구 불을 껐어요.|첫 근무 명패|주민들과 마지막 인사 나누기
drone|마지막 비행을 마친 드론이 내 손에 내려앉았어요.|첫 드론 조종기|아이들과 드론 날리기 한 번 더
ceo|마지막 회의를 마치고 직원들에게 꽃다발을 받았어요.|창업 첫날 사진|직원들과 마지막 점심 먹기
politician|마지막 일을 마치고 처음 약속을 적은 종이를 다시 펼쳤어요.|첫 선거 명함|청소년 의회에서 마지막 강연
socialworker|마지막 날 어르신들이 손편지를 써 주셨어요.|첫 상담 수첩|어르신들과 마지막 나들이
librarian|마지막으로 도서관 책장을 한 바퀴 돌았어요.|첫 도서 대출 도장|아이들에게 마지막 책 읽어 주기
ai|마지막 코드를 올리고 연구실 불을 껐어요.|첫 코드 공책|청소년들과 AI 만들기 한 번 더
travel|마지막 여행 안내를 마치고 깃발을 접었어요.|오래 쓴 안내 깃발|여행객들과 마지막 기념사진
teacher|마지막 수업을 마치자 아이들이 칠판에 "사랑해요"라고 썼어요.|오래 쓴 분필 통|아이들과 마지막 수업 한 시간
weather|마지막 날씨 방송에서 "내일은 맑겠습니다"라고 말했어요.|첫 날씨 원고|어린이들과 구름 관찰하기
announcer|마지막 뉴스를 마치며 "안녕히 계세요"라고 인사했어요.|첫 방송 원고|어린이 방송 교실 한 번 더
reporter|마지막 기사를 보내고 기자 수첩을 덮었어요.|첫 기자 수첩|청소년 기자들과 마지막 취재
pharmacist|마지막 손님에게 약을 건네며 "건강하세요"라고 말했어요.|오래 쓴 약사 가운|어르신 약 상담 한 번 더
robot|마지막으로 만든 로봇이 내게 손을 흔들었어요.|첫 로봇 부품|아이들과 작은 로봇 만들기
climate|마지막 연구 보고서를 내고 연구소 옥상에서 하늘을 봤어요.|첫 관측 기록장|아이들과 나무 심기
counselor|마지막 상담을 마치고 상담실 화분에 물을 주었어요.|첫 상담 노트|청소년 마음 상담 한 번 더
biologist|마지막 실험을 마치고 현미경 덮개를 덮었어요.|첫 실험 노트|아이들과 곤충 관찰하기
lawyer|마지막 사건을 마치고 사무실 문패를 떼었어요.|첫 변론 원고|무료 법률 상담 한 번 더
astronaut|마지막 임무 보고를 마치고 밤하늘을 올려다봤어요.|우주에서 쓴 일지|아이들과 별 보기
office|마지막 퇴근길, 동료들이 엘리베이터 앞까지 배웅해 주었어요.|오래 쓴 다이어리|후배들과 마지막 회식
`;
const LD = {};
LD_SRC.trim().split('\n').forEach(l => { const [id, scene, item, once] = l.split('|'); LD[id] = { scene, item, once: once.replace(/ 한 번 더$/, '') }; });
const LD_BASE = { scene: '마지막 일을 마치고 일터를 한 바퀴 둘러보았어요.', item: '오래 쓴 일 수첩', once: '후배들과 마지막으로 함께 일하기' };
const ldOf = id => LD[id] || LD_BASE;
const LD_AT = 5; // 은퇴 후 다섯 번째 턴(0부터): 인생 2막 장면(2·4·7) 사이

PHASES.rtIntro = (f => function () {
  const w = S.wk, j = wjob(w.job), d = ldOf(w.job), r = S.rt;
  if (r.lastDay) return f.apply(this, arguments);
  const opts = [`「${d.item}」을(를) 후배에게 물려준다`, `마지막으로 한 번 더: ${d.once}`, '늘 다니던 길을 천천히 걸으며 조용히 인사한다'];
  return `<div class="card event-card"><div class="back-tag">🎊 ${j.icon} ${esc(j.name)}의 마지막 출근 날</div><div class="ic">🎊</div>
    <h2>${(S.rt && S.rt.base) || 60}살, ${esc(j.name)}(으)로 일한 시간을 마쳐요</h2><p>${esc(d.scene)}</p>
    <p class="muted">${w.years[w.job] || 2}년 동안의 일, 마지막 날을 어떻게 보낼까요?</p>
    <div class="answer-list">${opts.map((t, i) => `<button class="choice" data-a="ldPick" data-v="${i}">${esc(t)}</button>`).join('')}</div></div>`;
})(PHASES.rtIntro);
ACTIONS.ldPick = function (v) {
  const r = S.rt, w = S.wk, d = ldOf(w.job), k = +v; if (!r || r.lastDay) return;
  r.lastDay = { k, job: w.job };
  const eff = [{ life: { social: 5, happy: 3 } }, { life: { happy: 5 }, st: { [wjob(w.job).main || 'care']: 1 } }, { life: { happy: 4, health: 2 } }][k];
  applyEff(eff, {});
  const msg = [`「${d.item}」을(를) 받은 후배가 두 손으로 꼭 쥐었다. "잘 쓸게요."`, `${d.once}. 마지막인데도 처음처럼 설렜다.`, '매일 걷던 길에 꽃이 피어 있었다. 그동안 한 번도 못 봤던 꽃이었다.'][k];
  S.log.push({ age: 60, t: `🎊 마지막 출근 날: ${['물건을 후배에게 물려줌', '마지막으로 한 번 더 일함', '조용히 인사하고 떠남'][k]}` });
  (S.shine = S.shine || []).push({ age: 60, icon: '🎊', t: '마지막 출근 날' });
  UI.choiceReply = msg;
  rtStartTurn();
  S.rep.msgs.push(`🎊 ${msg}`);
  save(); render();
};
function ldDef() {
  const r = S.rt, L = r.lastDay, d = ldOf(L.job), j = wjob(L.job);
  const did = [`「${d.item}」을(를) 후배에게 물려줬어요`, `마지막으로 한 번 더 일했어요(${d.once})`, '늘 다니던 길을 걸으며 조용히 인사했어요'][L.k];
  const tag = `📌 ${(S.rt && S.rt.base) || 60}살, 마지막 출근 날 나는 ${did}`;
  if (L.k === 0) return { icon: '🎁', tag, title: `「${d.item}」을(를) 물려받은 후배가 찾아왔어요`, choices: [
    { t: '후배가 일하는 곳에 구경을 간다', e: { life: { happy: 5, social: 3 } }, msg: `후배 책상 위에 그 ${d.item}이(가) 놓여 있었다. 반짝반짝 닦여 있었다.` },
    { t: '그 물건에 얽힌 옛날이야기를 들려준다', e: { life: { social: 5 } }, msg: '이야기를 듣던 후배가 수첩을 꺼내 받아 적었다. "다음 후배에게도 꼭 전할게요."' }] };
  if (L.k === 1) return { icon: '📸', tag, title: '마지막 날 함께했던 사람이 그날 사진을 보내왔어요', choices: [
    { t: '사진을 액자에 넣어 거실에 건다', e: { life: { happy: 6 } }, msg: '아침마다 사진 속 나와 눈이 마주쳤다. 사진 속 나는 늘 웃고 있었다.' },
    { t: `그 사람을 찾아가 "${j.name}" 이야기를 밤새 나눈다`, e: { life: { happy: 3, social: 4 } }, msg: '15년이 지났는데도 그날 이야기에 둘 다 목소리가 커졌다.' }] };
  return { icon: '🚶', tag, title: '옛 일터 앞을 지나다 발걸음이 멈췄어요', choices: [
    { t: '안으로 들어가 반갑게 인사한다', e: { life: { social: 5, happy: 3 } }, msg: '나를 기억하는 사람이 아직 있었다. "선배님! 여전하시네요!"' },
    { t: '밖에서 사진 한 장만 찍고 웃으며 돌아선다', e: { life: { happy: 5 } }, msg: '건물은 조금 바뀌었지만 창문 너머 불빛은 그대로였다.' }] };
}
rtStartTurn = (f => function () {
  const r = S.rt;
  if (r && r.lastDay && !r.lastDay.back && r.t === LD_AT && !(typeof rgDue === 'function' && rgDue())) {
    r.lastDay.back = true; S.rep = newRep(); S.phase = 'rtLast'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(rtStartTurn);
PHASES.rtLast = function () {
  const d = ldDef();
  return `<div class="card event-card"><div class="back-tag">${esc(d.tag)}</div><div class="ic">${d.icon}</div><h2>${esc(d.title)}</h2>
    <div class="answer-list">${d.choices.map((c, i) => `<button class="choice" data-a="ldBack" data-v="${i}">${esc(c.t)}</button>`).join('')}</div></div>`;
};
ACTIONS.ldBack = function (v) {
  const d = ldDef(), c = d.choices[+v]; if (!c) return;
  applyEff(c.e, {});
  S.log.push({ age: rtAge(), t: '📌 마지막 출근 날의 선택이 돌아옴' });
  UI.choiceReply = c.msg;
  rtStartTurn(); S.rep.msgs.push(`${d.icon} ${c.msg}`);
  save(); render();
};
