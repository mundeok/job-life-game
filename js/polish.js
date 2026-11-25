// 2026-11-25 선생님이 고르신 소감 반영(2차 다듬기)
// 1) 성장기에 해 본 1분 직업 체험은 첫 출근 날 다시 나오지 않는다(같은 장면 반복 막기)
// 2) 은퇴 후 이야기: 예전 인물(어릴 적 친구·10살의 나·옛 일터)이 돌아오는 장면 4장, 모든 장면에 3번째 선택
// (조사 고치기·1분 체험 다시 고르기·카드 묶음 3번·계획 화면 덜어 내기는 growmore.js·trywork.js·lifereal.js에서 고침)

// ---------- 1) 1분 직업 체험 반복 막기 ----------
const _wkStartTurnP = wkStartTurn;
wkStartTurn = function () {
  const w = S.wk;
  if (w && !w.paused && typeof TRY !== 'undefined' && TRY[w.job] && S.tried && S.tried[w.job] != null) {
    w.tryDone = w.tryDone || [];
    if (!w.tryDone.includes(w.job)) w.tryDone.push(w.job);
  }
  return _wkStartTurnP.apply(this, arguments);
};

// ---------- 2) 은퇴 후 이야기 ----------
function rtBestFriend() {
  const fs = (S.friends || []).map((f, i) => i).filter(i => !S.friends[i].moved);
  if (!fs.length) return null;
  return fs.sort((a, b) => (S.friends[b].score || 0) - (S.friends[a].score || 0))[0];
}
function rtJobFriend() {
  const w = S.wk; const fs = (S.friends || []).map((f, i) => i).filter(i => S.friends[i].job && S.friends[i].job !== w.job);
  return fs.length ? pick(fs) : null;
}
RT_EVENTS.push(
  { id: 'rt_oldFriend', icon: '☎️', title: '어릴 적 친구 {friend}에게서 전화가 왔어요. "우리 오랜만에 만날까?"', cond: () => rtBestFriend() != null, friendPick: rtBestFriend, choices: [
    { t: '어릴 때 다니던 {school}에 같이 가 본다', e: { life: { happy: 5, social: 3 } }, msg: '운동장 한쪽 나무가 엄청 커져 있었다. {friend}와(과) 그 나무 아래에서 사진을 찍었다.' },
    { t: '둘이 같이 새 취미를 배운다', e: { st: { creative: 2 }, life: { happy: 3, social: 3 } }, msg: '{friend}와(과) 도자기 교실에 다니기 시작했다. 둘 다 그릇이 삐뚤빼뚤했다.' },
    { t: '다른 친구들까지 불러 모은다', e: { st: { lead: 1 }, life: { social: 6 } }, msg: '단체 대화방이 하루 종일 울렸다. "얘들아, 우리 아직 그대로다!"' }] },
  { id: 'rt_capsule', icon: '💌', get title() { return `짐을 정리하다가 10살 때 쓴 타임캡슐 편지를 찾았어요. "미래의 나는 ${job(S.capsule.job).name}이(가) 되어 있을 거야."`; }, cond: () => S.capsule && S.capsule.job, choices: [
    { t: '편지를 손주나 이웃 아이에게 읽어 준다', e: { life: { happy: 4, social: 2 } }, msg: '아이가 "할머니·할아버지도 열 살이었어요?" 하고 놀랐다.' },
    { t: '10살의 나에게 답장을 쓴다', e: { st: { creative: 2 }, life: { happy: 5 } }, msg: '"걱정 마. 꿈은 바뀌기도 했지만 하나하나 다 소중했어."' },
    { t: '그때 꿈과 지금까지 걸어온 길을 나란히 적어 본다', e: { st: { inquiry: 2 }, life: { happy: 3 } }, msg: '생각보다 이어진 것이 많았다. 10살의 내가 고른 것들이 지금의 나를 만들었다.' }] },
  { id: 'rt_myJob', icon: '🏢', get title() { return `옛 일터에서 "${wjob(S.wk.job).name}의 하루" 이야기를 들려 달라고 해요`; }, choices: [
    { t: '신입 때 했던 실수 이야기를 들려준다', e: { st: { care: 2 }, life: { happy: 4 } }, msg: '후배들이 "선배님도 그랬어요?" 하며 마음이 편해졌대요.', mentorBack: 1 },
    { t: '지금 일하는 후배들에게 질문을 받는다', e: { st: { lead: 2 }, life: { social: 3 } }, msg: '요즘 일하는 방법을 거꾸로 배웠다. 일은 계속 바뀌고 있었다.' },
    { t: '오래 쓰던 물건을 일터에 기증한다', e: { life: { happy: 5 } }, msg: '내 물건이 일터 한쪽 "우리의 역사" 칸에 놓였다.' }] },
  { id: 'rt_friendJob', icon: '🧑‍🏫', title: '{fjob}(으)로 일했던 {friend}와(과) 동네 아이들 진로 교실을 열기로 했어요', cond: () => rtJobFriend() != null, friendPick: rtJobFriend, choices: [
    { t: '각자 해 온 일 이야기를 들려준다', e: { st: { care: 2 }, life: { social: 3 } }, msg: '아이들이 두 직업에 대해 질문을 쏟아냈다.', mentorBack: 1 },
    { t: '아이들과 직업 체험 놀이를 만든다', e: { st: { creative: 2 }, life: { happy: 4 } }, msg: '역할 놀이 시간에 웃음소리가 끊이지 않았다.' },
    { t: '아이들 꿈을 한 명씩 들어 준다', e: { st: { care: 3 }, life: { happy: 3 } }, msg: '"꿈이 아직 없어도 괜찮아" 하니 한 아이가 환하게 웃었다.' }] },
);
// 예전부터 있던 은퇴 후 이야기에 3번째 선택 더하기
const RT_THIRD = {
  rt_grand: { t: '손주와 함께 꿈 그림을 그린다', e: { st: { creative: 1 }, life: { happy: 4 } }, msg: '손주 그림 속 나는 망토를 두르고 하늘을 날고 있었다.' },
  rt_junior: { t: '후배와 함께 옛 일터를 한 바퀴 돌아본다', e: { life: { social: 3, happy: 2 } }, msg: '많이 바뀐 일터를 보며 둘 다 웃었다.', mentorBack: 1 },
  rt_phone: { t: '손주에게 가르쳐 달라고 부탁한다', e: { life: { social: 2, happy: 3 } }, msg: '손주가 선생님처럼 뿌듯해했다.', learn: 1 },
  rt_knee: { t: '병원에 가서 나에게 맞는 운동을 물어본다', e: { st: { detail: 1 }, life: { health: 4 } }, msg: '알려 준 스트레칭을 아침마다 했다.' },
  rt_student: { t: '함께 옛날 사진을 보며 그때 이야기를 한다', e: { life: { happy: 4, social: 2 } }, msg: '사진 속 우리는 둘 다 많이 어렸다.', student: 1 },
  rt_friends: { t: '어릴 적 사진으로 작은 전시회를 연다', e: { st: { creative: 2 }, life: { happy: 3, social: 2 } }, msg: '동네 사람들이 "옛날 우리 동네네!" 하며 구경 왔다.' },
  rt_town: { t: '새로 생긴 가게를 하나씩 들러 본다', e: { life: { social: 2, happy: 2 } }, msg: '빵집 사장님과 친구가 됐다.' },
  rt_book: { t: '손주와 함께 그림책으로 만든다', e: { st: { creative: 2 }, life: { happy: 4 } }, msg: '그림은 손주가, 글은 내가 썼다.' },
  rt_kidCareer: { t: '내가 일하던 곳에 데려가 구경시켜 준다', e: { st: { lead: 1 }, life: { social: 2, happy: 2 } }, msg: '아이가 "멋지다!" 하며 질문을 쏟아냈다.', mentorBack: 1 },
  rt_marathon: { t: '친구들을 모아 함께 걷는다', e: { life: { health: 4, social: 3 } }, msg: '이야기하며 걸으니 5km가 금방이었다.' },
  rt_robot: { t: 'AI 도우미와 새 외국어를 배운다', e: { st: { inquiry: 2 }, life: { happy: 2 } }, msg: '외국인 이웃에게 처음으로 인사를 건넸다.', learn: 1 },
  rt_childDream: { t: '그 꿈을 가진 아이들을 돕는 봉사를 한다', e: { st: { care: 2 }, life: { social: 3 } }, msg: '아이들의 꿈을 응원하니 내 꿈도 이어지는 것 같았다.', vol: 1 },
  rt_garden: { t: '채소로 동네 요리 교실을 연다', e: { st: { lead: 2 }, life: { social: 3 } }, msg: '경로당이 맛있는 냄새로 가득 찼다.' },
};
RT_EVENTS.forEach(ev => { const c = RT_THIRD[ev.id]; if (c && ev.choices.length < 3) ev.choices.push(c); });

// ---------- 3) 입학 화면: 어느 학교에 들어갔는지 크게 보여 주기 ----------
// 초(8살)·중(14살)·고(17살) 첫 학기에 장(章) 카드를 학교 입학 카드로 바꾼다(여기서 쉬기 버튼은 그대로).
const SCHOOL_AHEAD = {
  e: '받아쓰기, 생존 수영, 현장 체험학습, 학예회가 기다려요.',
  m: '자유학기, 동아리, 첫 시험(지필 고사), 수행평가가 기다려요.',
  h: '고교학점제 과목 고르기, 모의고사, 진로 활동, 마지막 축제가 기다려요.',
};
function schoolGate(key, age) {
  const n = S.school && S.school[key]; if (!n) return null;
  const where = typeof placeFull === 'function' ? placeFull() : '';
  const kind = key !== 'h' ? '' : specialKind() ? HS_NAME[specialKind()] : S.flags.hsSkill ? '특성화고·마이스터고' : '일반고';
  const fr = (S.friends || []).filter(f => !f.moved).map(f => f.name);
  const withF = fr.length ? (key === 'e' ? `👫 같이 입학한 친구: ${fr.join(', ')}` : `👫 ${fr.slice(0, 2).join(', ')}와(과) 계속 친구로 지내요`) : '';
  const label = { e: '초등학생', m: '중학생', h: '고등학생' }[key];
  return `<div class="school-gate"><div class="sg-sign">🏫 <b>${n}</b></div>
    <div class="sg-row">📍 ${where}${kind ? ` · ${kind}` : ''}</div>
    ${withF ? `<div class="sg-row">${withF}</div>` : ''}
    <div class="sg-row">🗓️ ${SCHOOL_AHEAD[key]}</div></div>
    <p>${age}살, 오늘부터 ${n}의 ${label}이에요!</p>`;
}
const _startTurnGate = startTurn;
startTurn = function () {
  _startTurnGate.apply(this, arguments);
  const age = ageOf(S.turn), sem = semOf(S.turn), key = sem === 1 ? { 8: 'e', 14: 'm', 17: 'h' }[age] : null;
  if (!key || !S.school || !S.school[key]) return;
  const html = schoolGate(key, age); if (!html) return;
  const ms = S.moments || (S.moments = []);
  const ch = ms.find(m => m.chapter && !m.gate && /장 · (초|중|고)/.test(m.title));
  const title = `${['', '1장', '2장', '3장'][{ e: 1, m: 2, h: 3 }[key]]} · 입학식`;
  if (ch) { ch.icon = '🎒'; ch.title = title; ch.sub = html; ch.gate = true; }
  else ms.unshift({ icon: '🎒', title, sub: html, chapter: false, gate: true });
  save(); render();
};
