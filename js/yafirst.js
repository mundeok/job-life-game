// 스무 살 첫해 장면 (2026-12-16, 선생님 "시키지 않아도 다음 작업 쭉")
// 진로 준비 첫해(20살)에 고른 길에 맞는 "첫날" 장면이 꼭 나온다: 대학·전문대는 동아리 박람회,
// 직업훈련은 첫 실습 짝, 바로 취업은 첫 출근 날. 고른 것은 2년 뒤(22살 무렵) 사람·기회로 📌 돌아온다.
// 전에는 20살 첫 이야기가 '모은 돈 굴리기'인 판이 많았다 → 투자 이야기는 21살부터.
function yfS() { return S.yaFirst || (S.yaFirst = { g: null, k: null, age: 20, back: false }); }
function yfGroup() {
  const y = S.ya; if (!y || !y.path || y.path === 'pro') return null;
  if (y.job || y.path === 'work') return 'work';
  if (y.path === 'training') return 'train';
  return 'school';
}
const YF_SEED = {
  school: { icon: '🎪', title: '{major} 새내기! 캠퍼스에 동아리 박람회가 열렸어요. 어디에 가입할까요?', pick: ['꿈과 이어진 학술 동아리에 들었어요', '한 번도 안 해 본 밴드 동아리에 들었어요', '동네 아이들 공부방 봉사 동아리에 들었어요'], choices: [
    { t: '{dreamName}와(과) 이어진 공부 동아리에 들어간다', e: { dream: 2, st: { inquiry: 1 } }, msg: '첫 모임에서 선배가 준 자료집이 보물 같았어요.' },
    { t: '한 번도 해 본 적 없는 밴드 동아리에 들어간다', e: { st: { creative: 2 }, life: { happy: 4 } }, msg: '드럼 스틱을 처음 쥐어 봤어요. 손은 아팠지만 웃음이 났어요.' },
    { t: '동네 아이들 공부방 봉사 동아리에 들어간다', e: { st: { care: 2 }, life: { social: 3 } }, msg: '초등학생 아이가 "선생님, 내일도 와요?" 하고 물었어요.' }] },
  train: { icon: '🛠️', title: '직업훈련 첫 실습 날이에요. 강사님이 두 명씩 짝을 지으래요', pick: ['솜씨 좋은 짝에게 배웠어요', '처음 해 보는 친구와 짝이 됐어요', '혼자 끝까지 해 보겠다고 했어요'], choices: [
    { t: '실력이 좋아 보이는 친구에게 먼저 "같이 하자"고 한다', e: { st: { detail: 2 } }, msg: '짝의 손놀림을 따라 하니 금방 요령이 생겼어요.' },
    { t: '구석에서 머뭇거리는 친구에게 다가가 짝을 한다', e: { st: { care: 2 }, life: { social: 3 } }, msg: '둘 다 서툴렀지만 서로 실수를 웃어 넘겼어요.' },
    { t: '"저 혼자 끝까지 해 볼게요." 하고 혼자 해 본다', e: { st: { body: 1, detail: 1 }, life: { happy: 2 } }, msg: '세 번 다시 했지만 끝까지 내 손으로 완성했어요.' }] },
  work: { icon: '🪪', title: '스무 살 첫 출근 날! 선배가 "궁금한 건 언제든 물어봐" 하고 웃어요', pick: ['질문 메모장을 만들었어요', '30분 일찍 출근했어요', '다른 팀 선배와 점심을 먹었어요'], choices: [
    { t: '궁금한 걸 메모장에 적어 두었다가 한꺼번에 묻는다', e: { st: { detail: 2 } }, msg: '메모장이 일주일 만에 꽉 찼어요. 선배가 "질문이 좋다"고 했어요.' },
    { t: '30분 일찍 와서 오늘 할 일을 미리 살펴본다', e: { st: { lead: 1, detail: 1 } }, msg: '아무도 없는 사무실에서 하루를 먼저 그려 봤어요.' },
    { t: '점심시간에 다른 팀 선배들과 밥을 먹는다', e: { life: { social: 4 }, st: { lead: 1 } }, msg: '회사에 이런 일도 있는 줄 처음 알았어요.' }] },
};
const YF_BACK = {
  school: [
    { title: '공부 동아리 선배가 교수님 연구실에서 함께 일할 사람을 찾는대요', choices: [
      { t: '연구실 일을 돕겠다고 손을 든다', e: { dream: 2, st: { inquiry: 2 } }, msg: '밤늦게 실험 결과가 나왔을 때 교수님이 "잘했어" 하셨어요.' },
      { t: '동아리 회장을 맡아 후배들을 이끈다', e: { st: { lead: 3 } }, msg: '새내기 스무 명이 들어왔어요. 2년 전의 내가 떠올랐어요.' }] },
    { title: '밴드 동아리 정기 공연 날, 내가 무대 한가운데 서게 됐어요', choices: [
      { t: '떨려도 끝까지 내 파트를 연주한다', e: { st: { creative: 2 }, life: { happy: 5 } }, msg: '마지막 곡에서 관객석이 함께 손뼉을 쳤어요.' },
      { t: '공연 영상을 꿈과 엮어 나만의 소개 영상으로 만든다', e: { dream: 2, st: { creative: 1 } }, msg: '면접관이 영상을 보고 웃었어요. "이런 것도 해 봤어요?"' }] },
    { title: '공부방 아이가 말했어요. "저도 커서 선생님 같은 사람이 될래요"', choices: [
      { t: '졸업할 때까지 공부방을 계속 맡는다', e: { st: { care: 3 }, life: { happy: 4 } }, msg: '아이의 받아쓰기 점수가 처음으로 100점이 됐어요.' },
      { t: '과 친구들을 더 모아 공부방을 하나 더 연다', e: { st: { lead: 2, care: 1 }, life: { social: 3 } }, msg: '옆 동네 아이들도 오기 시작했어요.' }] },
  ],
  train: [
    { title: '첫날 짝이 된 친구가 "자격증 시험 같이 보자"고 연락했어요', choices: [
      { t: '주말마다 함께 기출 문제를 푼다', e: { st: { detail: 2 }, dream: 1 }, msg: '둘 다 합격 문자를 받은 날, 떡볶이로 축하했어요.' },
      { t: '이번엔 내가 짝에게 잘하는 걸 가르쳐 준다', e: { st: { care: 2, lead: 1 } }, msg: '"너한테 배울 줄은 몰랐다!" 짝이 크게 웃었어요.' }] },
    { title: '그때 머뭇거리던 친구가 "우리 같은 회사에 지원해 볼래?" 하고 물어요', choices: [
      { t: '함께 지원서를 쓰고 서로 고쳐 준다', e: { life: { social: 4 }, st: { detail: 1 } }, msg: '면접장에서 서로 눈을 마주치니 덜 떨렸어요.' },
      { t: '각자 잘 맞는 곳에 가되 매달 만나기로 한다', e: { life: { happy: 3, social: 2 } }, msg: '다른 곳에서 일해도 이야기 나눌 친구가 있어 든든했어요.' }] },
    { title: '혼자 끝까지 만든 첫 작품을 강사님이 훈련원 전시회에 내셨어요', choices: [
      { t: '전시회 날 직접 작품을 설명한다', e: { st: { lead: 2 }, life: { happy: 4 } }, msg: '구경 온 사장님이 명함을 건넸어요.' },
      { t: '더 잘 만든 두 번째 작품을 옆에 놓는다', e: { st: { detail: 2, creative: 1 } }, msg: '두 작품을 나란히 놓으니 1년 동안 자란 게 보였어요.' }] },
  ],
  work: [
    { title: '2년 전 질문 메모장이 우리 회사 "신입 안내서"가 됐어요', choices: [
      { t: '새로 온 후배에게 안내서를 직접 설명해 준다', e: { st: { care: 2, lead: 1 } }, msg: '후배가 메모장 맨 끝에 질문 하나를 더 적었어요.' },
      { t: '안내서를 보기 좋게 다시 정리한다', e: { st: { detail: 2, creative: 1 } }, msg: '다른 팀에서도 안내서를 빌려 갔어요.' }] },
    { title: '날마다 일찍 오던 걸 본 팀장님이 새 일을 맡겨 보겠대요', choices: [
      { t: '"해 보겠습니다!" 하고 맡는다', e: { st: { lead: 2 }, life: { happy: 2 } }, msg: '처음 맡은 일이라 서툴렀지만 끝까지 해냈어요.' },
      { t: '아직 배울 게 많다며 선배와 함께 맡겠다고 한다', e: { st: { detail: 1, care: 1 }, life: { social: 2 } }, msg: '선배 옆에서 일하는 법을 하나 더 배웠어요.' }] },
    { title: '점심을 같이 먹던 다른 팀 선배가 "우리 팀 일 같이 해 볼래?" 하고 물어요', choices: [
      { t: '두 팀을 잇는 일을 맡아 본다', e: { st: { lead: 2 }, life: { social: 3 } }, msg: '두 팀이 처음으로 한 회의실에 모였어요.' },
      { t: '지금 일을 더 익힌 뒤에 하겠다고 정중히 말한다', e: { st: { detail: 2 } }, msg: '선배가 "그 마음 좋다. 언제든 와" 했어요.' }] },
  ],
};
function yfEvent(id, getDef) {
  return { id, cond: () => false, get icon() { return getDef().icon; }, get title() { return getDef().title; }, get choices() { return getDef().choices; } };
}
YA_EVENTS.push(
  yfEvent('ya_first', () => YF_SEED[yfS().g || yfGroup() || 'school']),
  yfEvent('ya_firstB', () => { const F = yfS(); const b = (YF_BACK[F.g] || YF_BACK.school)[F.k || 0]; return { icon: '📌', title: b.title, choices: b.choices }; }),
);
// 투자 이야기는 21살부터 (20살 첫 이야기로 너무 자주 나와서)
(() => { const e = YA_EVENTS.find(x => x.id === 'ya_invest'); if (e) { const c = e.cond; e.cond = () => S.ya && S.ya.t >= 1 && (!c || c()); } })();
yaPickEvent = (f => function () {
  const y = S.ya, F = yfS();
  if (y && !y.done.includes('ya_first') && y.t === 0 && yfGroup() && !isMil()) {
    F.g = yfGroup(); y.ev = 'ya_first'; y.evFriend = activeFriends().length ? pick(activeFriends()) : 0;
    S.phase = 'yaEvent'; save(); render(); return;
  }
  if (y && F.k != null && !F.back && y.t >= 2 && !isMil() && !y.done.includes('ya_firstB')) {
    y.ev = 'ya_firstB'; y.evFriend = activeFriends().length ? pick(activeFriends()) : 0;
    S.phase = 'yaEvent'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(yaPickEvent);
yaChoose = (f => function (i) {
  const y = S.ya, F = yfS();
  if (y && y.ev === 'ya_first') { F.k = +i; F.age = yaAge(); S.log.push({ age: yaAge(), t: `${YF_SEED[F.g].icon} 스무 살 첫해: ${YF_SEED[F.g].pick[+i]}` }); }
  if (y && y.ev === 'ya_firstB') { F.back = true; S.log.push({ age: yaAge(), t: '📌 스무 살 첫해의 선택이 돌아옴' }); }
  return f.apply(this, arguments);
})(yaChoose);
PHASES.yaEvent = (f => function () {
  const h = f.apply(this, arguments), y = S.ya, F = yfS();
  if (!y || y.ev !== 'ya_firstB' || F.k == null) return h;
  const tag = `<div class="back-tag">📌 ${F.age}살 첫해에 나는 ${YF_SEED[F.g].pick[F.k]}</div>`;
  return h.replace('<div class="card event-card">', '<div class="card event-card">' + tag);
})(PHASES.yaEvent);
