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
  rt_phone: { t: '옆집 아이에게 가르쳐 달라고 한다', e: { life: { social: 2, happy: 3 } }, msg: '아이가 선생님처럼 뿌듯해했다.', learn: 1 },
  rt_knee: { t: '병원에 가서 나에게 맞는 운동을 물어본다', e: { st: { detail: 1 }, life: { health: 4 } }, msg: '알려 준 스트레칭을 아침마다 했다.' },
  rt_student: { t: '함께 옛날 사진을 보며 그때 이야기를 한다', e: { life: { happy: 4, social: 2 } }, msg: '사진 속 우리는 둘 다 많이 어렸다.', student: 1 },
  rt_friends: { t: '어릴 적 사진으로 작은 전시회를 연다', e: { st: { creative: 2 }, life: { happy: 3, social: 2 } }, msg: '동네 사람들이 "옛날 우리 동네네!" 하며 구경 왔다.' },
  rt_town: { t: '새로 생긴 가게를 하나씩 들러 본다', e: { life: { social: 2, happy: 2 } }, msg: '빵집 사장님과 친구가 됐다.' },
  rt_book: { t: '동네 아이와 그림책으로 만든다', e: { st: { creative: 2 }, life: { happy: 4 } }, msg: '그림은 아이가, 글은 내가 썼다.' },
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
    if (seen !== m.textContent) { seen = m.textContent; at = Date.now(); } // 2026-12-18: 같은 카드를 다시 그려도 시간을 새로 재지 않음(누름이 씹히던 것)
    const t = e.target.closest('[data-a]');
    if (!m.contains(e.target) || (t && Date.now() - at < 800)) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
  // 카드가 그려진 순간부터 시간을 잰다
  new MutationObserver(() => { const m = document.querySelector('.moment'); if (m && m.textContent !== seen) { seen = m.textContent; at = Date.now(); } })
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

// ---------- 11) GPT 49개 직업 리뷰 반영 (2026-11-26) ----------
// (1) 일하는 해에는 '조별 과제' 대신 그 직업의 팀 이야기
const TEAM_WORK = {
  athlete: ['경기 전날 팀 연습에 동료 한 명이 안 나왔어요', ['동료에게 전화해 무슨 일인지 먼저 묻는다', '남은 선수끼리 그 자리를 바꿔 가며 연습한다', '코치님께 상황을 솔직히 말씀드린다']],
  gamer: ['대회 전날 팀원 한 명이 연습에 안 들어왔어요', ['팀원에게 메시지로 무슨 일인지 묻는다', '네 명이서 할 수 있는 작전을 먼저 맞춘다', '코치에게 상황을 말한다']],
  idol: ['합동 무대 연습에 멤버 한 명이 안 나왔어요', ['멤버에게 전화해 괜찮은지 묻는다', '빈자리를 두고 동선을 먼저 맞춘다', '트레이너 선생님께 말씀드린다']],
  actor: ['대본 연습 날, 상대 배우가 연락이 안 돼요', ['상대 배우에게 정중히 다시 연락한다', '내 대사부터 혼자 맞춰 둔다', '감독님께 상황을 말씀드린다']],
  musician: ['녹음 날인데 연주자 한 명이 연락이 안 돼요', ['연주자에게 다시 정중히 연락한다', '그 악기 부분은 나중에 녹음하게 순서를 바꾼다', '프로듀서 선배에게 말씀드린다']],
  robot: ['시연 전날인데 주문한 부품이 아직 안 왔어요', ['부품 회사에 정중히 다시 연락한다', '있는 부품으로 대신할 방법을 찾는다', '팀장님께 시연 순서를 바꿀 수 있는지 여쭌다']],
  ai: ['출시 전날, 함께 코딩하던 동료가 연락이 안 돼요', ['동료에게 맡은 부분을 다시 정중히 부탁한다', '남은 사람끼리 나눠 먼저 끝낸다', '팀장님께 상황을 솔직히 말씀드린다']],
  gamedev: ['시험판을 내는 날, 함께 만들던 동료가 연락이 안 돼요', ['동료에게 맡은 부분을 다시 정중히 부탁한다', '남은 사람끼리 나눠 먼저 끝낸다', '팀장님께 상황을 솔직히 말씀드린다']],
  ceo: ['함께 창업한 친구가 이틀째 연락이 안 돼요', ['친구 집 앞으로 찾아가 괜찮은지 묻는다', '오늘 할 일을 혼자 먼저 끝낸다', '창업 선배에게 조언을 구한다']],
  drone: ['배송 날인데 함께 일하는 정비 담당이 연락이 안 돼요', ['정비 담당에게 다시 정중히 연락한다', '점검표를 보며 내가 확인할 수 있는 것부터 한다', '팀장님께 배송 시간을 미룰 수 있는지 여쭌다']],
  chef: ['저녁 장사 전, 같이 일하는 요리사 한 명이 연락이 안 돼요', ['그 요리사에게 다시 연락해 본다', '남은 사람끼리 재료 손질을 나눈다', '주방장님께 메뉴를 줄일 수 있는지 여쭌다']],
};
YA_EVENTS.push({ id: 'ya_teamWork', icon: '🧑‍🤝‍🧑', cond: () => !isMil() && yaYearType() === 'work' && S.ya.job && S.ya.job !== 'office',
  get title() { const T = TEAM_WORK[S.ya.job]; return T ? T[0] : '함께 맡은 일에서 동료 한 명이 연락이 안 돼요'; },
  get choices() {
    const T = (TEAM_WORK[S.ya.job] || [0, ['그 동료에게 맡은 부분을 다시 정중히 부탁한다', '남은 사람끼리 나눠 먼저 끝낸다', '선배에게 상황을 솔직히 말씀드린다']])[1];
    return [
      { t: T[0], e: { st: { lead: 2, care: 1 } }, msg: '사정이 있었대요. 다시 일을 나눠 무사히 끝냈다.' },
      { t: T[1], e: { st: { detail: 2 }, life: { happy: -1 } }, msg: '힘들었지만 맡은 일을 해냈다.' },
      { t: T[2], e: { st: { lead: 1, detail: 1 } }, msg: '선배가 함께 방법을 찾아 줬다.' }];
  } });

// (2) 이야기 갈래: 능력치로 연 방법(🔍)과 도움 요청(🙋)은 그 선택에 맞는 다음 장면으로
const WF_H_BASE = { icon: '💡', title: '지난번에 떠올린 방법이 소문났어요. 동료가 "그건 어떻게 한 거예요?" 하고 물어요', choices: [
  { t: '방법을 짧은 안내 카드로 정리해 나눈다', e: { st: { detail: 2 }, perf: 2 }, msg: '안내 카드가 일터 벽에 붙었어요. 다음 사람도 같은 방법을 썼어요.' },
  { t: '다음 일에서 그 동료와 함께 다시 해 본다', e: { st: { lead: 2 }, perf: 2 }, msg: '둘이 함께 하니 더 빨리 끝났어요. 동료가 고맙다고 했어요.' }] };
const WF_P_BASE = { icon: '🙋', title: '선배에게 배운 방법, 이번엔 혼자 해 볼 차례예요', choices: [
  { t: '배운 순서대로 차근차근 해 본다', e: { st: { detail: 2 }, perf: 2 }, msg: '혼자서도 해냈어요! 선배가 엄지를 들어 줬어요.' },
  { t: '배운 방법에 내 생각을 하나 더한다', e: { st: { creative: 2 }, perf: 2 }, msg: '선배가 "그건 나도 몰랐던 방법이네!" 하고 놀랐어요.' }] };
Object.assign(WF, {
  xdoctor0h: { icon: '🧸', title: '다음 진료 날, 아이가 인형 배에 반창고를 붙여 왔어요. "인형도 이제 안 아파요?"', choices: [
    { t: '인형부터 청진기로 진찰해 준다', e: { st: { care: 2 }, perf: 2 }, msg: '"인형도 나도 이제 괜찮아요!" 아이가 처음으로 크게 웃었어요.' },
    { t: '진료실에 아이들이 쓸 인형 바구니를 둔다', e: { st: { creative: 2 }, perf: 2 }, msg: '말이 적은 아이들이 인형으로 아픈 곳을 보여 주기 시작했어요.' }] },
  xdoctor0p: { icon: '👋', title: '선배 말대로 이름을 먼저 불렀더니, 다음 진료 날 아이가 먼저 "안녕하세요!" 해요', choices: [
    { t: '아이에게 오늘 기분부터 묻는다', e: { st: { care: 2 }, perf: 2 }, msg: '아이가 "오늘은 배 하나도 안 아파요"라고 또박또박 말했어요.' },
    { t: '배운 대화법을 수첩에 적어 둔다', e: { st: { detail: 2 }, perf: 2 }, msg: '다음 아이 환자에게도 같은 방법을 썼어요.' }] },
});
Object.keys(WS).forEach(jid => (WS[jid] || []).forEach(sc => {
  if (!/^x/.test(sc.id)) return; // story.js에서 손으로 쓴 직업은 이미 선택마다 맞춰 둠
  sc.choices.forEach(c => {
    const k = c.hint ? 'h' : c.help ? 'p' : null; if (!k) return;
    c.next = sc.id + k;
    if (!WF[c.next]) WF[c.next] = k === 'h' ? WF_H_BASE : WF_P_BASE;
  });
}));

// (3) 첫 직급에는 신입다운 일, 승급하면 원래 일을 "보상"처럼 맡는다 (life.js wkTasksNow)
const ROOKIE_TASKS = {
  athlete: { 2: ['2군 경기 출전', '🥅', { body: 2 }, 1, '2군 경기에서 감독님께 눈도장을 찍었다.'] },
  gamer: { 0: ['연습 경기', '🖥️', { inquiry: 2, detail: 1 }, 3, '다른 팀과 연습 경기를 하며 작전을 맞췄다.'], 2: ['경기 영상 분석', '📼', { inquiry: 2 }, 1, '지난 경기 영상을 보며 내 실수를 적었다.'] },
  webtoon: { 2: ['첫 독자 댓글 읽기', '💬', { care: 2 }, 1, '첫 독자 댓글을 캡처해 책상에 붙였다.'] },
  chef: { 2: ['밀려든 주문 순서 익히기', '🧾', { detail: 2 }, 1, '한꺼번에 들어온 주문 세 개를 순서대로 맞춰 냈다.'] },
  doctor: { 1: ['수술 보조', '🩺', { detail: 2, body: 1 }, 3, '선배 의사 곁에서 수술 기구를 건넸다.'] },
  vet: { 1: ['수술 보조', '🩺', { detail: 2, body: 1 }, 3, '원장님 곁에서 수술을 도왔다.'] },
  ceo: { 0: ['첫 손님 맞이', '🛍️', { lead: 2, care: 1 }, 3, '첫 손님이 물건을 사 가자 손이 떨렸다.'], 2: ['시제품 고치기', '🧪', { creative: 2 }, 1, '시제품을 열 번 고쳐 만들었다.'] },
  lawyer: { 0: ['선배 변론 준비 돕기', '📂', { inquiry: 2, lead: 1 }, 3, '선배 변호사의 변론 자료를 함께 만들었다.'] },
  idol: { 1: ['첫 합동 무대 맞추기', '🎤', { creative: 2, body: 1 }, 3, '연습생들과 처음으로 한 무대를 맞췄다.'], 2: ['월말 평가 무대', '📋', { detail: 2 }, 1, '한 달 연습을 평가 무대에서 보여 줬다.'] },
  attendant: { 1: ['국내선 비행', '🛬', { care: 2, detail: 1 }, 3, '한 시간 비행 동안 승객 안내를 익혔다.'] },
  pilot: { 1: ['기장님과 점검 순서 맞추기', '🧑‍✈️', { detail: 2, care: 1 }, 3, '기장님과 점검 순서를 묻고 답하며 익혔다.'] },
  announcer: { 0: ['라디오 짧은 소식 전하기', '📻', { lead: 2, detail: 1 }, 3, '라디오에서 1분짜리 날씨 소식을 전했다.'] },
  hairdresser: { 0: ['샴푸·드라이', '💇', { care: 1, body: 1 }, 3, '손님 머리를 감기고 드라이를 했다.'] },
  makeup: { 0: ['선배 분장 돕기', '🎬', { creative: 1, detail: 2 }, 3, '선배 옆에서 분장 도구를 건네며 순서를 익혔다.'] },
  architect: { 2: ['도면 고치기', '📏', { detail: 2 }, 1, '선배가 표시한 도면을 꼼꼼히 고쳤다.'] },
};
function rookieReward(jid, st) {
  const r = ROOKIE_TASKS[jid]; if (!r) return;
  const names = Object.keys(r).map(i => (WK_TASKS[jid] || [])[i]).filter(Boolean).map(t => `「${t[0]}」`);
  if (names.length) { const m = `🎁 이제 ${names.join('·')} 일도 맡게 됐어요!`; st.push(m); S.log.push({ age: wkAgeAt(S.wk.t + 1), t: m }); }
}

// (4) 직업 군인 첫 직급: 대학(군사학과·학군단)이면 장교, 아니면 부사관 한 줄로
function soldierLv() { if (typeof WK_LEVELS !== 'undefined' && WK_LEVELS.soldier && S) WK_LEVELS.soldier = S.ya && S.ya.path === 'uni' ? ['소위', '중위', '대위', '영관 장교'] : ['하사', '중사', '상사', '원사']; }
const _renderSol = render;
render = function () { try { soldierLv(); } catch (e) {} return _renderSol.apply(this, arguments); };

// (5) 비슷한 직업 추천: 능력치 종류만 같은 직업보다 하는 일이 가까운 직업 먼저
const ALT_NEAR = {
  athlete: ['firefighter', 'police', 'soldier'], police: ['firefighter', 'soldier', 'profiler'], firefighter: ['police', 'soldier', 'nurse'],
  smartfarm: ['biologist', 'climate', 'zookeeper'], doctor: ['nurse', 'pharmacist', 'vet'], biologist: ['climate', 'vet', 'pharmacist'],
  ai: ['robot', 'gamedev', 'drone'], gamer: ['gamedev', 'creator', 'animator'], creator: ['announcer', 'reporter', 'animator'],
  webtoon: ['animator', 'novelist', 'designer'], chef: ['baker', 'smartfarm', 'travel'], teacher: ['librarian', 'counselor', 'socialworker'],
  nurse: ['pharmacist', 'socialworker', 'counselor'], socialworker: ['counselor', 'teacher', 'civil'], ceo: ['travel', 'creator', 'smartfarm'],
  lawyer: ['civil', 'politician', 'reporter'], travel: ['attendant', 'ceo', 'announcer'], politician: ['civil', 'lawyer', 'socialworker'],
  civil: ['librarian', 'socialworker', 'police'], librarian: ['teacher', 'novelist', 'civil'], drone: ['pilot', 'robot', 'smartfarm'],
  idol: ['actor', 'musician', 'voice'], vet: ['pettrainer', 'zookeeper', 'biologist'], attendant: ['travel', 'pilot', 'announcer'],
  gamedev: ['ai', 'animator', 'robot'], baker: ['chef', 'ceo', 'designer'], profiler: ['police', 'biologist', 'reporter'],
  voice: ['actor', 'announcer', 'idol'], pettrainer: ['zookeeper', 'vet', 'socialworker'], makeup: ['hairdresser', 'designer', 'actor'],
  astronaut: ['pilot', 'robot', 'weather'], pilot: ['attendant', 'drone', 'astronaut'], designer: ['makeup', 'architect', 'webtoon'],
  actor: ['voice', 'idol', 'announcer'], musician: ['idol', 'voice', 'creator'], architect: ['designer', 'civil', 'robot'],
  robot: ['ai', 'drone', 'gamedev'], announcer: ['reporter', 'voice', 'creator'], reporter: ['announcer', 'novelist', 'creator'],
  pharmacist: ['nurse', 'biologist', 'doctor'], counselor: ['socialworker', 'teacher', 'nurse'], zookeeper: ['vet', 'pettrainer', 'smartfarm'],
  soldier: ['police', 'firefighter', 'pilot'], hairdresser: ['makeup', 'designer', 'ceo'], animator: ['webtoon', 'gamedev', 'designer'],
  weather: ['climate', 'announcer', 'astronaut'], climate: ['weather', 'biologist', 'smartfarm'], magician: ['actor', 'creator', 'musician'],
  novelist: ['webtoon', 'librarian', 'reporter'],
};
const _altJobsP = altJobs;
altJobs = function (jid) {
  const near = (ALT_NEAR[jid] || []).filter(id => job(id) && !(typeof tooLate === 'function' && S && S.wk && tooLate(id)));
  if (near.length >= 2) return near.sort((a, b) => fit(job(b)) - fit(job(a))).slice(0, 2);
  return _altJobsP.apply(this, arguments);
};

// (6) 26살에 아직 일을 고르기 전(다시 도전 화면)에도 오른쪽 카드가 깨지지 않게
const _wkSideCardP = wkSideCard;
wkSideCard = function () {
  if (!S.wk || !S.wk.job) return `<div class="card"><h3>🌱 26살, 다시 도전</h3><p class="muted" style="font-size:15px">꿈: ${S.dream ? `${job(S.dream).icon} ${job(S.dream).name}` : '아직 찾는 중'}</p></div>`;
  return _wkSideCardP.apply(this, arguments);
};

// (7) 운동선수: 축구·야구 중 고른 종목의 말만 쓰기
function sportOf() {
  if (!S || !S.flags) return null;
  if (S.flags.sportBaseball) return '야구'; if (S.flags.sportSoccer) return '축구';
  return null;
}
function sportCtx() { return S && (S.dream === 'athlete' || (S.ya && S.ya.job === 'athlete') || (S.wk && S.wk.jobs && S.wk.jobs.includes('athlete'))); }
EVENTS.push({ id: 'sportPick', icon: '🏟️', w: 30, once: true, must: true, title: '운동선수의 꿈, 어떤 종목으로 키워 갈까요?',
  cond: s => s.dream === 'athlete' && s.age >= 11 && s.age <= 18 && !s.flags.sportSoccer && !s.flags.sportBaseball,
  choices: [
    { t: '⚽ 축구: 동네 축구 클럽에 들어간다', e: { st: { body: 2 }, flag: 'sportSoccer' }, msg: '축구화를 처음 신은 날, 운동장을 다섯 바퀴나 뛰었다.' },
    { t: '⚾ 야구: 리틀 야구단에 들어간다', e: { st: { body: 1, detail: 1 }, flag: 'sportBaseball' }, msg: '처음 받은 글러브에 이름을 썼다. 캐치볼 소리가 좋았다.' }] });
// 꿈을 늦게 정해 종목을 고르지 못했으면 프로 길에 들어설 때 정해 둔다
function sportEnsure() { if (sportCtx() && !sportOf() && S.ya) S.flags[Math.random() < 0.6 ? 'sportSoccer' : 'sportBaseball'] = true; }
const SPORT_TXT = {
  축구: [['슛(타격)', '슛'], ['골문(담장)', '골문'], ['골·안타', '골'], ['유소년 축구·야구 교실', '유소년 축구 교실'], ['방과후 축구·야구부', '방과후 축구부'], ['축구·야구 하기', '축구 하기']],
  야구: [['결승전 마지막 공격! 수비가 나에게 다가와요', '결승전 9회 말 마지막 공격! 내 타석이에요'],
    ['내가 직접 슛(타격)으로 끝낸다', '내가 직접 큰 타격으로 끝낸다'], ['공이 골문(담장) 쪽으로 쭉 뻗었어요', '공이 담장 쪽으로 쭉 뻗었어요'],
    ['비어 있는 동료에게 공을 넘긴다', '번트를 대서 주자를 다음 베이스로 보낸다'], ['동료가 깔끔하게 마무리했어요', '다음 타자가 안타로 깔끔하게 마무리했어요'],
    ['상대 수비가 늘 왼쪽으로 쏠리는 걸 떠올리고 반대로 움직인다', '상대 수비가 늘 왼쪽으로 쏠리는 걸 떠올리고 오른쪽으로 밀어 친다'],
    ['수비가 엇갈린 틈으로 쉽게 득점했어요!', '텅 빈 오른쪽으로 공이 굴러가 점수가 났어요!'],
    ['상대가 나만 졸졸 따라다녀요. "저 선수만 막아!"', '상대 투수가 나에게만 어려운 공을 던져요. "저 타자만 막아!"'],
    ['일부러 수비를 끌고 다니며 동료 자리를 만든다', '볼넷으로 걸어 나가 다음 타자에게 기회를 만든다'],
    ['내가 수비 둘을 데리고 다니는 사이 동료가 득점했어요.', '내가 1루에 나가자 다음 타자가 큰 안타를 쳤어요.'],
    ['더 빠른 첫발을 연습해 따돌린다', '어려운 공을 골라내는 연습을 한다'], ['훈련한 첫발로 한 번에 수비를 제쳤어요.', '끝까지 공을 보고 깨끗한 안타를 쳤어요.'],
    ['우리 팀이 1점 지고 있고 내게 공이 왔어요. 앞에 수비가 둘이에요.', '우리 팀이 1점 지고 있고 1루에 주자가 있어요. 내 타석이에요.'],
    ['비어 있는 동료에게 패스한다', '번트로 주자를 2루에 보낸다'], ['혼자 둘을 뚫는다', '무조건 홈런을 노려 크게 휘두른다'], ['공을 멈추고 기다린다', '아무 공이나 지켜보며 기다린다'],
    ['빈 동료를 찾는 눈이 팀을 살려요.', '팀을 위한 한 번의 번트가 점수를 만들어요.'],
    ['슛(타격)', '타격'], ['골문(담장)', '담장'], ['골·안타', '안타'], ['그 선수가 골을 넣고', '그 선수가 홈런을 치고'],
    ['유소년 축구·야구 교실', '유소년 야구 교실'], ['방과후 축구·야구부', '방과후 야구부'], ['축구·야구 하기', '야구 하기']],
};
function sportFix(v) {
  const sp = sportCtx() && sportOf(); if (!sp) return v;
  let out = v; for (const [a, b] of SPORT_TXT[sp]) if (out.indexOf(a) >= 0) out = out.split(a).join(b);
  return out;
}
(function () {
  const d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  if (!d || !d.set) return;
  Object.defineProperty(Element.prototype, 'innerHTML', { configurable: true, get: d.get,
    set(v) { let x = v; try { if (typeof v === 'string' && typeof S !== 'undefined' && S) { sportEnsure(); x = sportFix(v); } } catch (e) {} d.set.call(this, x); } });
})();
