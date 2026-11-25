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
    { t: '어릴 때 다니던 {school}에 같이 가 본다', e: { life: { happy: 5, social: 3 }, friend: 6 }, msg: '운동장 한쪽 나무가 엄청 커져 있었다. {friend}와(과) 그 나무 아래에서 사진을 찍었다.' },
    { t: '둘이 같이 새 취미를 배운다', e: { st: { creative: 2 }, life: { happy: 3, social: 3 }, friend: 8 }, msg: '{friend}와(과) 도자기 교실에 다니기 시작했다. 둘 다 그릇이 삐뚤빼뚤했다.' },
    { t: '다른 친구들까지 불러 모은다', e: { st: { lead: 1 }, life: { social: 6 }, friend: 4 }, msg: '단체 대화방이 하루 종일 울렸다. "얘들아, 우리 아직 그대로다!"' }] },
  { id: 'rt_capsule', icon: '💌', get title() { return `짐을 정리하다가 10살 때 쓴 타임캡슐 편지를 찾았어요. "미래의 나는 ${job(S.capsule.job).name}이(가) 되어 있을 거야."`; }, cond: () => S.capsule && S.capsule.job, choices: [
    { t: '편지를 손주나 이웃 아이에게 읽어 준다', e: { life: { happy: 4, social: 2 } }, msg: '아이가 "할머니·할아버지도 열 살이었어요?" 하고 놀랐다.' },
    { t: '10살의 나에게 답장을 쓴다', e: { st: { creative: 2 }, life: { happy: 5 } }, msg: '"걱정 마. 꿈은 바뀌기도 했지만 하나하나 다 소중했어."' },
    { t: '그때 꿈과 지금까지 걸어온 길을 나란히 적어 본다', e: { st: { inquiry: 2 }, life: { happy: 3 } }, msg: '생각보다 이어진 것이 많았다. 10살의 내가 고른 것들이 지금의 나를 만들었다.' }] },
  { id: 'rt_myJob', icon: '🏢', get title() { return `옛 일터에서 "${wjob(S.wk.job).name}의 하루" 이야기를 들려 달라고 해요`; }, choices: [
    { t: '신입 때 했던 실수 이야기를 들려준다', e: { st: { care: 2 }, life: { happy: 4 } }, msg: '후배들이 "선배님도 그랬어요?" 하며 마음이 편해졌대요.', mentorBack: 1 },
    { t: '지금 일하는 후배들에게 질문을 받는다', e: { st: { lead: 2 }, life: { social: 3 } }, msg: '요즘 일하는 방법을 거꾸로 배웠다. 일은 계속 바뀌고 있었다.' },
    { t: '오래 쓰던 물건을 일터에 기증한다', e: { life: { happy: 5 } }, msg: '내 물건이 일터 한쪽 "우리의 역사" 칸에 놓였다.' }] },
  { id: 'rt_friendJob', icon: '🧑‍🏫', title: '{fjob}(으)로 일했던 {friend}와(과) 동네 아이들 진로 교실을 열기로 했어요', cond: () => rtJobFriend() != null, friendPick: rtJobFriend, choices: [
    { t: '각자 해 온 일 이야기를 들려준다', e: { st: { care: 2 }, life: { social: 3 }, friend: 5 }, msg: '아이들이 두 직업에 대해 질문을 쏟아냈다.', mentorBack: 1 },
    { t: '아이들과 직업 체험 놀이를 만든다', e: { st: { creative: 2 }, life: { happy: 4 }, friend: 5 }, msg: '역할 놀이 시간에 웃음소리가 끊이지 않았다.' },
    { t: '아이들 꿈을 한 명씩 들어 준다', e: { st: { care: 3 }, life: { happy: 3 }, friend: 5 }, msg: '"꿈이 아직 없어도 괜찮아" 하니 한 아이가 환하게 웃었다.' }] },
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

// ---------- 4) 큰 프로젝트: 직급에 따라 종류가 늘고, 했던 것은 다시 나오지 않게 ----------
const WK_PROJECT_MORE = [
  // [직급 이상, 이름] — 어느 직업에나 어울리는 일
  [0, '새로 온 동료들과 작은 팀 프로젝트'], [0, '일하는 방법 하나를 새로 바꾸기'], [0, '우리 동네와 함께하는 행사'],
  [1, '후배 교육 프로그램 만들기'], [1, '다른 팀과 함께하는 큰 행사'], [1, '어린이 직업 체험의 날 열기'],
  [2, '해외 팀과 함께하는 공동 작업'], [2, '10년 동안의 경험을 책으로 정리하기'], [2, '새 팀을 처음부터 꾸리기'],
  [3, '다음 세대를 위한 큰 계획 세우기'], [3, '전국 모임에서 우리 일 소개하기'],
];
function wkProjPick() {
  const w = S.wk, done = w.projDone || [];
  const own = (WK_PROJECT[w.job] || []).filter(n => !done.includes(n));
  const more = shuffle(WK_PROJECT_MORE.filter(([lv, n]) => w.level >= lv && !done.includes(n)).sort((a, b) => b[0] - a[0]).slice(0, 4)).map(x => x[1]);
  const out = [...own.slice(0, 1), ...more].slice(0, 2);
  return out.length ? out : (WK_PROJECT[w.job] || ['회사 새 사업']);
}

// ---------- 5) 화면이 바뀌면 맨 위로 ----------
// 학기 시작·다음 단계로 넘어갈 때 이벤트 제목과 첫 선택지가 화면 아래에 숨지 않게
let _scrollKey = '';
const _renderTop = render;
render = function () {
  const r = _renderTop.apply(this, arguments);
  try {
    const w = S && S.wk, y = S && S.ya, rt = S && S.rt;
    const key = [UI.screen, S && S.phase, S && S.turn, S && S.cur && S.cur.id, w && w.t, w && w.ev, y && y.t, rt && rt.t, rt && rt.ev].join('|');
    if (key !== _scrollKey) { _scrollKey = key; window.scrollTo(0, 0); }
  } catch (e) { /* 저장된 상태가 없을 때 */ }
  return r;
};
// 타임캡슐: 직업을 고르면 편지 칸과 "묻기" 버튼이 보이게 내려 준다
const _capJobTop = ACTIONS.capJob;
ACTIONS.capJob = function () {
  const r = _capJobTop.apply(this, arguments);
  setTimeout(() => { const el = document.getElementById('capText'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 50);
  return r;
};

// ---------- 6) 직급과 이야기가 어긋나지 않게 ----------
// 승진한 뒤에는 '신입' 장면이 나오지 않고, 책임자 장면 제목 앞에는 지금 내 직급이 붙는다.
wkBand = function () {
  const w = S.wk, y = (w.years && w.years[w.job]) || 0;
  let b = y >= 17 ? 2 : y >= 6 ? 1 : 0;
  if (w.level >= 1) b = Math.max(b, 1);
  if (w.level >= 3) b = 2;
  return b;
};
wsTier = function () {
  const w = S.wk, y = (w.years || {})[w.job] || 0;
  return w.level >= 2 || (w.level >= 1 && y >= 18) ? 2 : w.level >= 1 || y >= 7 ? 1 : 0;
};
wsNow = function () {
  const w = S.wk; if (!w || w.paused) return null;
  const st = wsState(), due = st.pending.find(p => p.job === w.job && p.due <= w.t && !st.done.includes(p.id));
  if (due) return due.id;
  const t = wsTier();
  // 신입 장면(단계 0)은 아직 승진하기 전에만
  const sc = (WS[w.job] || []).find(s => s.tier <= t && !(s.tier === 0 && w.level >= 1) && !st.done.includes(s.id));
  return sc ? sc.id : null;
};
const _wsDefRank = wsDef;
wsDef = function (id) {
  const d = _wsDefRank.apply(this, arguments);
  const sc = d && (WS[S.wk.job] || []).find(s => s.id === id);
  if (sc && sc.tier >= 1) {
    const m = d.title.match(/^([^:]{1,20}):\s*(.*)$/);
    if (m && !/주장/.test(m[1])) d.title = `${wkLevelName()}: ${m[2]}`;
  }
  return d;
};

// ---------- 7) 해 본 일에 맞는 이야기만 ----------
// 진로 준비: 아르바이트·일을 해 본 적이 있어야 "일하다가 큰 실수" 이야기가 나온다
const _yaPlanGoWork = yaPlanGo;
yaPlanGo = function () {
  const y = S.ya;
  if (y && (UI.yaPick || []).some(id => { const d = yaCard(id); return d && (d.cash > 0 || d.task); })) y.didWork = true;
  return _yaPlanGoWork.apply(this, arguments);
};
(function () {
  const ev = YA_EVENTS.find(e => e.id === 'ya_mistake');
  if (ev) { const c0 = ev.cond; ev.cond = () => (!c0 || c0()) && !!(S.ya.job || S.ya.didWork); }
})();
// 직업 생활: 아이가 독립한 뒤에는 "아이와 시간 보내기" 카드와 "아이가 자기 꿈을 이야기해요"가 나오지 않는다
const _wkChooseKid = wkChoose;
wkChoose = function () {
  const w = S.wk, wasOut = w && w.ev === 'wk_kidOut';
  const r = _wkChooseKid.apply(this, arguments);
  if (wasOut) w.kidOut = true;
  return r;
};
(function () {
  const ev = WK_EVENTS.find(e => e.id === 'wk_kidDream');
  if (ev) { const c0 = ev.cond; ev.cond = () => c0() && !S.wk.kidOut && wkAge() <= 50; }
})();

// ---------- 8) 은퇴 후 요약: 고른 활동을 빠짐없이 ----------
const _rtPlanGoCnt = rtPlanGo;
rtPlanGo = function () {
  const r = S.rt; r.cnt = r.cnt || {};
  (UI.rtPick || []).forEach(id => { r.cnt[id] = (r.cnt[id] || 0) + 1; });
  return _rtPlanGoCnt.apply(this, arguments);
};
function rtSummary(r) {
  const c = r.cnt;
  if (!c) return ''; // 예전 저장(횟수 기록 없음)은 원래 요약
  const out = RT_CARDS.filter(d => c[d.id]).map(d => d.id === 'r_second' && r.second ? `${d.icon} ${d.name}: ${r.second} ${c[d.id]}번` : d.id === 'r_home' ? `${d.icon} ${d.name}` : `${d.icon} ${d.name} ${c[d.id]}번`);
  return out.join(' · ');
}

// 마지막 장면(85~95살)에서는 오른쪽 상태판을 한평생 요약으로
const _sidePanelEnd = sidePanel;
sidePanel = function () {
  if (S.phase !== 'lifeLast') return _sidePanelEnd.apply(this, arguments);
  const w = S.wk || { jobs: [] };
  return `<aside class="side"><div class="card"><div class="hex-wrap">${hexSvg(S.stats)}</div></div>
    <div class="card"><h3>🌅 ${S.rt.lastAge}살, 나의 한평생</h3>
      <div style="font-size:15px">💼 ${w.jobs.map(id => `${wjob(id).icon} ${wjob(id).name}`).join(' → ') || '여러 일'}</div>
      <div style="font-size:15px">😊 행복 ${S.life.happy} · 👫 인간관계 ${S.life.social}</div>
      <p class="muted" style="font-size:14px">모든 기록은 "나의 한평생 돌아보기"에서 볼 수 있어요.</p></div></aside>`;
};
