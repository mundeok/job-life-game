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
  if (y) y.yearLabel = yaLabel(); // 올해가 시작될 때의 이름(예: 막내 요리사 1년 차)으로 피드에 남긴다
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

// ---------- 9) 축하·입학 카드가 막 떴을 때 잘못 눌림 막기 ----------
// 넘김 화면 뒤에서 누르던 손가락이 새로 뜬 카드의 "여기서 쉬기"를 눌러 처음 화면으로 가 버리는 일을 막는다.
(function () {
  let seen = null, at = 0;
  window.addEventListener('click', e => {
    const m = document.querySelector('.moment');
    if (!m) { seen = null; return; }
    if (seen !== m) { seen = m; at = Date.now(); }
    const t = e.target.closest('[data-a]');
    if (!m.contains(e.target) || (t && Date.now() - at < 800)) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
  // 카드가 그려진 순간부터 시간을 잰다
  new MutationObserver(() => { const m = document.querySelector('.moment'); if (m && m !== seen) { seen = m; at = Date.now(); } })
    .observe(document.getElementById('app'), { childList: true, subtree: true });
})();

// ---------- 10) 직업 한 줄 설명 · 흥미 유형 까닭 · 도감 상세 보기 (2026-11-26 제미나이 2차 평가) ----------
// 낯선 직업은 초등학생용 한 줄 설명, 흥미 유형이 바로 떠오르지 않는 직업은 그 유형인 까닭을 덧붙인다.
const JOB_KID = {
  travel: '여행 가는 곳의 주민과 자연에 도움이 되는 여행을 계획하는 사람이에요.',
  ceo: '새 아이디어로 회사를 처음 만들고, 그 회사를 이끄는 대표예요. CEO는 회사 대표라는 뜻이에요.',
  climate: '날씨가 점점 더워지는 문제를 연구하고, 지구를 지킬 방법을 찾는 사람이에요.',
  smartfarm: '컴퓨터와 센서로 온도·물을 맞춰 농작물을 기르는 농부예요.',
  socialworker: '도움이 필요한 이웃을 찾아가 필요한 도움을 이어 주는 사람이에요.',
  drone: '드론을 날려 사진을 찍거나 물건을 배달하고, 드론을 안전하게 점검하는 사람이에요.',
  profiler: '사건 현장의 작은 흔적을 과학으로 살펴 진실을 찾는 사람이에요.',
  politician: '주민의 이야기를 듣고 더 좋은 규칙(법)과 계획을 만드는 사람이에요.',
  civil: '주민센터·시청 같은 곳에서 사람들의 생활을 돕는 나라의 일을 해요.',
  musician: '노래의 멜로디를 만들고 여러 소리를 모아 한 곡으로 완성해요.',
  counselor: '마음이 힘든 사람의 이야기를 들어 주고 함께 해결 방법을 찾아요.',
  weather: '하늘과 바람을 관측해 내일 날씨를 미리 알려 주는 사람이에요.',
  pettrainer: '반려동물이 규칙을 배우고 가족과 잘 지내도록 가르치는 사람이에요.',
  attendant: '비행기 안에서 승객의 안전을 지키고 편하게 여행하도록 도와요.',
  front: '선수가 경기에만 집중하도록 구단의 일정·계약·행사를 챙기는 사람이에요.',
};
const TYPE_LINE = { 현실형: '몸과 손, 도구를 직접 쓰는 일을 좋아해요.', 탐구형: '궁금한 것을 조사하고 분석하는 일을 좋아해요.', 예술형: '새로운 것을 상상해 만들고 표현하는 일을 좋아해요.', 사회형: '사람(과 동물)을 돕고 마음을 나누는 일을 좋아해요.', 진취형: '앞에 나서서 계획하고 사람들을 이끄는 일을 좋아해요.', 관습형: '규칙과 순서를 지켜 꼼꼼하게 해내는 일을 좋아해요.' };
const TYPE_WHY = {
  gamer: '상대 팀의 작전을 분석하고 경기 영상을 연구하는 시간이 길어서 탐구형이에요.',
  pettrainer: '동물과 보호자의 마음을 읽고 함께 소통하는 일이라 사회형이에요.',
  pharmacist: '약의 성분과 효과를 공부하고 정확히 살피는 일이라 탐구형이에요.',
  reporter: '사실인지 아닌지 끝까지 조사하는 일이라 탐구형이에요.',
  zookeeper: '동물을 직접 먹이고 우리를 청소하는 몸 쓰는 일이 많아 현실형이에요.',
  pilot: '큰 기계를 직접 조종하고 점검하는 일이라 현실형이에요.',
  chef: '새로운 맛과 모양의 요리를 만들어 내는 일이라 예술형이에요.',
  baker: '새로운 빵과 과자를 만들어 내는 일이라 예술형이에요.',
  drone: '비행 규칙과 점검표를 꼼꼼히 지켜야 하는 일이라 관습형이에요.',
  travel: '여행 계획을 세우고 일행을 이끄는 일이라 진취형이에요.',
  architect: '건물의 모양을 상상해 디자인하는 일이라 예술형이에요.',
  announcer: '많은 사람 앞에서 또렷하게 말하고 방송을 이끄는 일이라 진취형이에요.',
  astronaut: '우주에서 실험하고 관찰하는 일이 많아 탐구형이에요.',
  soldier: '몸을 단련하고 장비를 직접 다루는 일이라 현실형이에요.',
  attendant: '승객을 돌보고 돕는 일이라 사회형이에요.',
};
function jobKidLine(j) { return JOB_KID[j.id] ? `<p class="kid-line">💡 ${JOB_KID[j.id]}</p>` : ''; }
function jobTypeLine(j) { return j.type ? `<p class="muted" style="font-size:14px">🧭 흥미 유형: ${j.type} · ${TYPE_WHY[j.id] || TYPE_LINE[j.type] || ''}</p>` : ''; }
const _jobDetailP = jobDetail;
jobDetail = function (j) {
  const html = _jobDetailP.apply(this, arguments);
  if (!j) return html;
  return html.replace(/(<h3>[\s\S]*?<\/h3>)/, `$1${jobKidLine(j)}${jobTypeLine(j)}`);
};

// 숨은 직업 해금 힌트
const HIDDEN_HINT = {
  sportsdoc: '운동 꿈 + 과학 탐구 많이, 또는 의사 꿈 + 운동 많이',
  sportsdata: '운동 꿈 + 꼼꼼한 활동 많이, 또는 학과 박람회',
  aqua: '바닷가 동네에서 견학을 가 봐요',
  forest: '숲 체험 프로그램에 참가해 봐요',
  foodstylist: '요리 꿈 + 꾸미기·꼼꼼한 활동',
  translator: '다른 나라 말을 쓰는 이웃 돕기',
  gameplanner: '게임 꿈 + 창의력 활동 많이',
};
const BASE_NAME = id => (typeof BASE_STAT !== 'undefined' && BASE_STAT[id] ? BASE_STAT[id].name : statName(id));
function bookPop(id) {
  const j = job(id); if (!j) return '';
  const hidden = HIDDEN_JOBS.some(h => h.id === id);
  const ya = typeof YA_JOB !== 'undefined' && YA_JOB[id];
  const ent = typeof ENTRY !== 'undefined' && ENTRY[id];
  const stats = j.main ? `<div class="need"><span class="chip">핵심 능력 ${statIcon(j.main)} ${BASE_NAME(j.main)}</span><span class="chip">함께 필요한 능력 ${statIcon(j.sub)} ${BASE_NAME(j.sub)}</span></div>` : '';
  const route = j.road ? `<h4>🗺️ 대표 루트</h4><ol class="book-road">${j.road.map(r => `<li>${r}</li>`).join('')}</ol>${ya ? `<p class="muted" style="font-size:14px">🎓 어울리는 전공: ${ya.major}${ent ? ` · 마지막 관문: ${ent.final}` : ''}</p>` : ''}` : '';
  return `<div class="book-pop"><div class="book-pop-bg" data-a="bookJob" data-v=""></div><div class="book-pop-card" role="dialog" aria-label="${esc(j.name)}">
    <div class="mic">${j.icon}</div><h2>${j.name}</h2>${jobKidLine(j)}
    <h4>👀 하는 일</h4><p>${j.desc}</p>
    ${j.good ? `<p class="muted" style="font-size:15px">😊 보람: ${j.good}<br>😓 어려운 점: ${j.hard}</p>` : ''}
    ${jobTypeLine(j)}${stats}${route}
    ${hidden ? `<p class="muted" style="font-size:14px">🔎 숨은 직업이에요. 만나는 방법: ${HIDDEN_HINT[id] || ''}</p>` : ''}
    <div class="row" style="justify-content:center;margin-top:12px"><button class="btn" data-a="bookJob" data-v="">닫기</button></div></div></div>`;
}
const _renderBookP = renderBook;
renderBook = function () {
  _renderBookP.apply(this, arguments);
  if ((UI.bookTab || 'jobs') !== 'jobs') return;
  // 발견한 직업 카드를 누를 수 있게, 숨은 직업 ??? 에는 힌트를
  $app.querySelectorAll('.job-list').forEach((list, li) => {
    const src = li === 0 ? JOBS : HIDDEN_JOBS;
    [...list.children].forEach((el, i) => {
      const j = src[i]; if (!j) return;
      if (B.jobs[j.id]) { el.setAttribute('data-a', 'bookJob'); el.setAttribute('data-v', j.id); el.classList.add('tap'); el.setAttribute('role', 'button'); }
      else if (li === 1) el.insertAdjacentHTML('beforeend', `<div style="font-size:12px">힌트: ${HIDDEN_HINT[j.id] || '여러 경험을 해 보세요.'}</div>`);
    });
  });
  const p = $app.querySelector('.screen > p'); if (p) p.insertAdjacentHTML('beforeend', ' · 발견한 직업을 누르면 자세히 볼 수 있어요.');
  if (UI.bookSel) $app.insertAdjacentHTML('beforeend', bookPop(UI.bookSel));
};
ACTIONS.bookJob = function (v) { UI.bookSel = v || null; render(); };
const _bookCloseP = ACTIONS.bookClose, _bookTabP = ACTIONS.bookTab;
ACTIONS.bookClose = function () { UI.bookSel = null; return _bookCloseP.apply(this, arguments); };
ACTIONS.bookTab = function () { UI.bookSel = null; return _bookTabP.apply(this, arguments); };
