// 고른 뒤에만 보이는 능력치 변화 + 직업마다 현실에 가까운 취업 나이·어려움·이직 고민 (2026-12-04 선생님)
// 1) 선택지 버튼에는 얻는 것·잃는 것을 미리 보여 주지 않는다(미리 보이면 정답 고르기가 돼서 고민이 사라짐).
//    고른 뒤에 "🌱 자란 힘: 💪 체력이 올랐어요!"를 보여 준다. 직업을 가진 뒤에는 그 직업다운 능력치 이름(jobstat.js).
// 2) 모두 같은 나이에 취업하지 않게: 직업마다 처음 도전할 수 있는 나이(REAL_ENTRY.a), 어려움(h), 도전 횟수 한도(m),
//    늦게까지 도전할 수 있는 나이(last)가 다르다. 변호사처럼 공부가 긴 직업은 진로 준비가 25살을 넘어 이어지고
//    (YA_MAX_T, 33살까지), 떨어지면 까닭을 보여 준 뒤 다시 도전·비슷한 직업·회사 중 고른다. 꿈은 막지 않는다.
// 3) 이직 고민: 일한 지 2~5년 무렵(40살 전)에 직업에 맞는 말로 한 번 꼭 나온다.
// (again.js 다음, 맨 마지막에 불러와요)
'use strict';

// ================= 1) 고른 뒤에만 보이는 능력치 변화 =================
effPreview = function () { return ''; };
['wkEvent', 'rtEvent'].forEach(k => {
  const f = PHASES[k]; if (!f) return;
  PHASES[k] = function () { const lc = lifeChips; lifeChips = () => ''; try { return f.apply(this, arguments).replace(/<small><\/small>/g, ''); } finally { lifeChips = lc; } };
});

let _growSnap = null;
function growSnapNow() { return { st: Object.assign({}, S.stats), life: Object.assign({}, S.life) }; }
function growLine(b) {
  const up = [], down = [];
  STATS.forEach(x => { const d = (S.stats[x.id] || 0) - (b.st[x.id] || 0); if (d > 0) up.push([x.id, d]); else if (d < 0) down.push([x.id, d]); });
  ['health', 'happy', 'social'].forEach(k => { const d = (S.life[k] || 0) - (b.life[k] || 0); if (d > 0) up.push([k, d]); else if (d < 0) down.push([k, d]); });
  if (!up.length && !down.length) return '';
  up.sort((a, c) => c[1] - a[1]); down.sort((a, c) => a[1] - c[1]);
  const nm = k => `${statIcon(k)} ${statName(k)}`;
  const jf = s => typeof josaFix === 'function' ? josaFix(s) : s;
  const parts = up.slice(0, 3).map(([k, d]) => jf(`${nm(k)}이(가) ${d >= 4 ? '많이 ' : ''}올랐어요!`));
  down.slice(0, 2).forEach(([k, d]) => parts.push(jf(`${nm(k)}이(가) ${d <= -4 ? '' : '조금 '}줄었어요`)));
  return parts.join(' · ');
}
function growTake() {
  if (!_growSnap || !S || !S.stats) { _growSnap = null; return; }
  const l = growLine(_growSnap); _growSnap = null;
  if (l) UI.growLine = l;
}
function growShow() {
  if (!UI.growLine || !S || UI.screen !== 'game') return;
  const board = document.querySelector('.board-main'); if (!board || board.querySelector('.grow-line')) return;
  let box = board.querySelector('.choice-reply');
  if (!box) { box = document.createElement('div'); box.className = 'choice-reply'; box.setAttribute('role', 'status'); const play = board.querySelector('#play'); board.insertBefore(box, play); }
  const s = document.createElement('div'); s.className = 'grow-line'; s.innerHTML = `<b>🌱 자란 힘</b> ${esc(UI.growLine)}`;
  box.appendChild(s);
}
const _renderGameG = renderGame;
renderGame = function () { _renderGameG(); growShow(); };
// 다음 버튼을 누르면 지난 결과는 지운다 (원래 "내 선택의 결과"와 같은 방식)
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled || ['journalOpen', 'journalPage', 'journalClose', 'tutOk', 'tutOff'].includes(el.dataset.a)) return;
  if (UI.growLine) { UI.growLine = null; document.querySelectorAll('.grow-line').forEach(x => x.remove()); }
}, true);
// 선택을 처리하는 함수: 고르기 직전 능력치를 기억한다. 학기·해가 끝나는 함수: 그 전에 바뀐 만큼만 계산한다.
// 함수 선언은 전역 이름이라 다시 넣을 수 있다
choose = (f => function () { _growSnap = growSnapNow(); UI.growLine = null; try { return f.apply(this, arguments); } finally { growTake(); growShow(); } })(choose);
diceDone = (f => function () { _growSnap = growSnapNow(); UI.growLine = null; try { return f.apply(this, arguments); } finally { growTake(); growShow(); } })(diceDone);
momentPick = (f => function () { _growSnap = growSnapNow(); UI.growLine = null; try { return f.apply(this, arguments); } finally { growTake(); growShow(); } })(momentPick);
yaChoose = (f => function () { _growSnap = growSnapNow(); UI.growLine = null; try { return f.apply(this, arguments); } finally { growTake(); growShow(); } })(yaChoose);
wkChoose = (f => function () { _growSnap = growSnapNow(); UI.growLine = null; try { return f.apply(this, arguments); } finally { growTake(); growShow(); } })(wkChoose);
rtChoose = (f => function () { _growSnap = growSnapNow(); UI.growLine = null; try { return f.apply(this, arguments); } finally { growTake(); growShow(); } })(rtChoose);
endTurn = (f => function () { growTake(); return f.apply(this, arguments); })(endTurn);
pickEvent = (f => function () { growTake(); return f.apply(this, arguments); })(pickEvent);
yaEndYear = (f => function () { growTake(); return f.apply(this, arguments); })(yaEndYear);
wkEndTurn = (f => function () { growTake(); return f.apply(this, arguments); })(wkEndTurn);
rtEndTurn = (f => function () { growTake(); return f.apply(this, arguments); })(rtEndTurn);
startJobExp = (f => function () { growTake(); return f.apply(this, arguments); })(startJobExp);

// ================= 2) 직업마다 현실에 가까운 취업 나이와 어려움 =================
// a: 가장 빨리 일을 시작할 수 있는 나이(군 복무 없을 때), h: 어려움(주사위 목표 +h), m: 도전 횟수 한도(0이면 없음),
// last: 이 나이까지 도전할 수 있음(기본 33), st: 공부가 긴 직업(군 복무 2년만큼 늦어짐), p: 대학 뒤 더 공부하는 곳, f: 현실 이야기
// 나이는 게임용 대략값(실제 나이는 사람마다 많이 달라요).
const REAL_ENTRY = {
  athlete: { a: 20, h: 1, last: 26, f: '프로 신인 드래프트에서 뽑히는 선수는 지원자 10명 중 1명쯤이에요.' },
  gamer: { a: 19, h: 1, last: 24, f: '프로팀에 들어가는 사람은 아주 적어요. 대부분 20살 무렵에 들어가요.' },
  idol: { a: 20, h: 1, last: 25, f: '연습생 중에서 데뷔하는 사람은 일부예요. 몇 년씩 연습하는 경우가 많아요.' },
  actor: { a: 21, h: 1, f: '배우는 오디션에 여러 번 떨어지는 것이 보통이에요. 30살이 넘어 이름을 알리는 배우도 많아요.' },
  police: { a: 22, h: 0, f: '경찰공무원은 필기·체력·면접을 모두 통과해야 해요. 1~3년 준비해서 붙는 사람이 많아요.' },
  firefighter: { a: 22, h: 0, f: '소방공무원은 필기와 체력 시험을 함께 봐요. 여러 번 도전해 붙는 사람이 많아요.' },
  civil: { a: 22, h: 0, f: '공무원 시험은 경쟁이 세서 1~3년 준비하는 사람이 많아요.' },
  soldier: { a: 21, h: 0, f: '부사관은 고등학교를 마치면 지원할 수 있고, 장교는 대학이나 사관학교를 거쳐요.' },
  smartfarm: { a: 22, h: 0, f: '청년 농업인 지원은 교육을 마치고 농사 계획서를 잘 써야 받을 수 있어요.' },
  drone: { a: 21, h: 0, f: '드론 조종 자격을 따고 회사에 지원해요.' },
  chef: { a: 21, h: 0, f: '조리 자격증을 따고 막내 요리사부터 시작해요.' },
  baker: { a: 21, h: 0, f: '제과·제빵 자격증을 따고 빵집에서 막내부터 시작해요.' },
  hairdresser: { a: 21, h: 0, f: '미용사 자격증을 따고 보조부터 시작해 디자이너가 돼요.' },
  makeup: { a: 21, h: 0, f: '메이크업 자격증을 따고 보조 아티스트부터 시작해요.' },
  pettrainer: { a: 21, h: 0, f: '자격을 따고 훈련 센터에서 보조부터 시작해요.' },
  zookeeper: { a: 22, h: 0, f: '동물원은 사람을 자주 뽑지 않아서 자리가 날 때까지 기다리기도 해요.' },
  magician: { a: 21, h: 0, f: '작은 무대부터 공연하며 실력을 쌓아요.' },
  store: { a: 20, h: 0, f: '매장 직원으로 일을 배우고, 몇 해 뒤 매장을 맡는 매니저가 돼요.' },
  creator: { a: 21, h: 0, f: '채널이 자라는 데는 시간이 걸려요. 꾸준히 올리는 것이 가장 중요해요.' },
  webtoon: { a: 21, h: 1, f: '정식 연재는 많은 도전 만화 가운데 일부만 돼요. 여러 번 도전하는 작가가 많아요.' },
  novelist: { a: 22, h: 1, f: '신춘문예·공모전은 해마다 몇 명만 뽑아요. 늦게 등단하는 작가도 많아요.' },
  musician: { a: 22, h: 1, f: '작곡가는 곡을 많이 써서 보내고, 뽑힐 때까지 계속 도전해요.' },
  voice: { a: 23, h: 1, f: '방송국 성우 공채는 한 번에 몇 명만 뽑아요. 여러 해 도전하는 사람이 많아요.' },
  ceo: { a: 22, h: 1, f: '창업 투자 심사에서 여러 번 떨어지는 일은 흔해요. 떨어질 때마다 계획을 고쳐요.' },
  politician: { a: 23, h: 0, f: '보좌관으로 일을 배우고, 경험을 쌓아 선거에 나가요.' },
  socialworker: { a: 23, h: 0, f: '사회복지사 자격을 따고 복지관 채용에 지원해요.' },
  librarian: { a: 23, h: 0, f: '사서 자격을 따고 도서관 채용에 지원해요. 공공 도서관은 시험을 봐요.' },
  designer: { a: 23, h: 0, f: '내 작품을 모은 포트폴리오로 회사에 지원해요.' },
  animator: { a: 23, h: 0, f: '내 작품을 모은 포트폴리오로 회사에 지원해요.' },
  attendant: { a: 23, h: 1, f: '항공사 승무원 채용은 경쟁이 아주 세요. 여러 번 도전하는 사람이 많아요.' },
  office: { a: 24, h: 0, f: '여러 회사에 지원해서 한 곳에 붙는 일이 많아요.' },
  ai: { a: 24, h: 0, f: '코딩 테스트와 면접을 여러 회사에서 보며 붙는 곳을 찾아요.' },
  gamedev: { a: 24, h: 0, f: '직접 만든 게임을 모은 포트폴리오가 중요해요.' },
  travel: { a: 24, h: 0, f: '여행 회사 공채나 관광 자격증으로 들어가요.' },
  teacher: { a: 24, h: 0, st: 1, f: '교대·사범대를 마치고 임용시험을 봐요. 한 번에 붙기도 하고, 2~3번 만에 붙기도 해요.' },
  nurse: { a: 24, h: 0, st: 1, f: '간호학과 4년을 마치고 국가시험을 봐요. 붙는 사람이 많은 편이에요.' },
  weather: { a: 24, h: 0, st: 1, f: '기상직 공무원 시험을 보거나 기상 회사에 들어가요.' },
  announcer: { a: 24, h: 1, st: 1, f: '방송국 아나운서는 몇 명만 뽑아서 경쟁이 아주 세요. 여러 해 준비하는 사람이 많아요.' },
  reporter: { a: 24, h: 1, st: 1, f: '언론사 시험은 "언론 고시"라고 불릴 만큼 어려워요.' },
  architect: { a: 25, h: 0, st: 1, p: '건축학과 5학년', f: '건축학과는 5년이에요. 건축사 자격은 일하면서 몇 년 더 준비해요.' },
  profiler: { a: 25, h: 1, st: 1, f: '경찰이 된 뒤 과학수사 요원으로 뽑히거나, 대학원을 마치고 특별 채용에 지원해요.' },
  pilot: { a: 25, h: 1, st: 1, p: '비행 교육', f: '비행 교육을 받고 비행시간을 채워야 항공사에 지원할 수 있어요.' },
  doctor: { a: 26, h: 1, st: 1, p: '의과대학', f: '의과대학 6년을 마치고 국가시험을 봐요. 전문의가 되려면 그 뒤로 5년쯤 더 수련해요.' },
  vet: { a: 26, h: 0, st: 1, p: '수의과대학', f: '수의과대학 6년을 마쳐야 국가시험을 볼 수 있어요.' },
  pharmacist: { a: 26, h: 0, st: 1, p: '약학대학', f: '약학대학 6년을 마쳐야 국가시험을 볼 수 있어요.' },
  robot: { a: 26, h: 0, st: 1, p: '대학원', f: '로봇 연구원은 대학원을 마친 사람을 많이 뽑아요.' },
  climate: { a: 26, h: 0, st: 1, p: '대학원', f: '환경 연구원은 대학원을 마친 사람을 많이 뽑아요.' },
  counselor: { a: 27, h: 0, st: 1, p: '대학원과 상담 수련', f: '상담 심리사는 대학원 공부와 상담 수련 시간을 채운 뒤 자격시험을 봐요.' },
  biologist: { a: 27, h: 1, st: 1, p: '대학원', f: '연구원은 보통 대학원에서 석사·박사 공부를 마친 뒤에 돼요.' },
  lawyer: { a: 27, h: 1, m: 5, st: 1, p: '법학전문대학원(로스쿨)', f: '로스쿨 3년을 마치고 변호사시험을 봐요. 5년 안에 5번까지만 볼 수 있고, 한 번에 붙는 사람은 절반쯤이에요.' },
  astronaut: { a: 28, h: 2, st: 1, p: '대학원(박사 과정)', f: '우리나라에서 우주비행사가 된 사람은 아주 적어요. 과학자로 일하며 선발을 기다려요.' },
};
const YA_MAX_T = 13; // 진로 준비는 길어도 33살까지 (34살부터 직업 생활)
const realOf = id => REAL_ENTRY[id] || { a: 24, h: 0, f: '' };
const realLast = id => Math.min(33, realOf(id).last || 33);
function realExamT(jid, path, mil) {
  const R = realOf(jid);
  const pathMin = { uni: 3, college: 1, training: 1, work: 1, pro: 0 }[path] ?? 3;
  let t = pathMin;
  if (mil && path !== 'pro') t = path === 'uni' ? 5 : Math.max(t, 3); // 군 복무 2년(1·2번째 해) 뒤에
  let want = R.a - 21 + (mil && R.st ? 2 : 0);
  if (mil && !R.st && want >= 1 && want <= 2) want = 3;
  return Math.min(YA_MAX_T, Math.max(t, want));
}
// 길을 정하면 꿈 직업에 처음 도전하는 해를 다시 정한다
yaStartPath = (f => function (path) {
  f.apply(this, arguments);
  const y = S.ya, jid = S.dream;
  if (!jid || path === 'pro' || (path === 'work' && !S.dream)) return;
  y.examT = realExamT(jid, path, !!y.mil);
  y.jobDayT = y.examT <= 1 ? 0 : Math.min(y.examT - 1, y.mil ? 3 : 2);
})(yaStartPath);

// 대학 뒤에 더 공부하는 해: "법학전문대학원(로스쿨) 2년 차"처럼
yaLabel = (f => function () {
  const y = S.ya, ty = yaYearType(), jid = y.examJob || S.dream, R = realOf(jid);
  if (R.p && (ty === 'uni' || ty === 'college' || ty === 'training')) {
    const base = ty === 'uni' ? 4 : ty === 'college' ? 2 : 1, studied = (y.studyYears || 0) + 1;
    if (studied > base) return `${R.p} ${studied - base}년 차`;
  }
  if (ty === 'prep' && y.tries) return `${y.tries + 1}번째 도전 준비`;
  return f.apply(this, arguments);
})(yaLabel);
// 대학 재수: 1년 늦게 대학에 들어가니 꿈 직업 도전도 1년 늦게 (전에는 25살로 당겨졌음)
const _yaAdmitR = ACTIONS.yaAdmit;
ACTIONS.yaAdmit = function (v) {
  _yaAdmitR(v);
  const y = S.ya;
  if (v === 'retry' && S.dream) { y.examT = Math.min(YA_MAX_T, realExamT(S.dream, 'uni', !!y.mil) + 1); y.jobDayT = Math.min(y.examT - 1, y.mil ? 3 : 2); }
};
// "바로 취업" 길: 회사에 다니면서도 정한 해에는 꿈 직업 시험을 본다 (전에는 회사원이 되면 진로 준비 동안 시험이 없었음)
yaNextYear = (f => function () {
  const y = S.ya;
  if (y.path === 'work' && y.job === 'office' && S.dream && S.dream !== 'office' && y.t === y.examT && y.workTryT !== y.t && S.phase !== 'yaRoll') {
    y.workTryT = y.t; return yaRollStart('exam');
  }
  return f.apply(this, arguments);
})(yaNextYear);
// 25살이 넘어도 아직 도전 중이면 진로 준비가 이어진다(33살까지)
yaNextYear = (f => function () {
  const y = S.ya;
  if (y.retryAdmit && y.prep && y.t === 0) y.prep = false; // 재수한 1년이 지나면 대학 생활
  if (y.t + 1 >= YA_YEARS && !y.job && !y.later && y.examT > y.t && y.examT <= YA_MAX_T) {
    y.t++;
    if (y.prep && y.t > y.examT) y.prep = false;
    flash('진로 준비', `${yaAge()}살`, yaLabel());
    yaStartYear(); return;
  }
  return f.apply(this, arguments);
})(yaNextYear);
hud = (f => function () {
  const h = f.apply(this, arguments);
  if (!S || !S.ya || S.wk || S.phase === 'end' || S.ya.t < YA_YEARS) return h;
  return h.replace(new RegExp(`${S.ya.t + 1} / ${YA_YEARS} ?년`), `${S.ya.t + 1}년째 · 33살까지`).replace(`진로 준비 기간 ${S.ya.t + 1} / ${YA_YEARS}년`, `진로 준비 ${S.ya.t + 1}년째`);
})(hud);

// 주사위 목표: 직업마다 어려움이 다르다. 세 번째 도전부터 쌓인 도전 경험 +1 더
examInfo = (f => function (kind) {
  const r = f.apply(this, arguments);
  if (kind === 'admit' || kind === 'asian' || kind === 'mil' || !r.jid) return r;
  const jid = r.jid, old = ['doctor', 'lawyer', 'athlete', 'gamer'].includes(jid) ? 9 : jid === 'office' ? 7 : 8;
  r.target += (jid === 'office' ? 7 : 8) + realOf(jid).h - old;
  const y = S.ya, more = Math.min(1, Math.max(0, (y.tries || 0) - 1));
  if (more) { r.bonus += more; r.parts.push(`쌓인 도전 경험 ${more}`); }
  return r;
})(examInfo);
// 마지막 주사위를 기억해 떨어진 까닭에 쓴다
yaRoll = (f => function () {
  const R = S.ya.roll, had = R && R.r;
  f.apply(this, arguments);
  if (R && R.r && !had) { const info = examInfo(R.kind); S.ya.lastRoll = { kind: R.kind, r: R.r, bonus: info.bonus, target: info.target, jid: info.jid, title: info.title }; }
})(yaRoll);
function realWhy(L) {
  const jid = L.jid, j = wjob(jid), out = [], main = S.stats[j.main];
  out.push(`🎲 주사위 ${L.r} + 보너스 ${L.bonus} = ${L.r + L.bonus} (목표 ${L.target}) · ${L.target - L.bonus - L.r <= 1 ? '딱 1점 모자랐어요' : `${L.target - L.bonus - L.r}점 모자랐어요`}`);
  out.push(`${statIcon(j.main)} ${statName(j.main)} ${main}점 → +${Math.floor(main / 25)}${main < 75 ? ` (${Math.ceil((Math.floor(main / 25) + 1) * 25)}점이면 +${Math.floor(main / 25) + 1})` : ' (아주 좋아요)'}`);
  if (jid !== 'office') {
    if (!canDo(j)) out.push(`📋 아직 준비가 덜 됐어요 (${statName(j.main)} ${typeof mainNeed === 'function' ? mainNeed(j) : 70}점·${statName(j.sub)} 50점이면 +1)`);
    const exp = typeof careerDone === 'function' ? careerDone(jid).length : 0;
    if (exp < 3) out.push(`🎯 꿈 경험 ${exp}개 (3개면 +1)`);
    if (S.ya && !pathOk(S.ya.path, jid)) out.push('🧭 이 직업으로 가는 길과 다른 길을 걸어왔어요 (-2)');
  }
  if (L.r <= 2) out.push('🍀 이번엔 운도 따르지 않았어요');
  const R = realOf(jid);
  if (R.h >= 1) out.push(`📰 ${R.f || '되기 어려운 직업이에요.'}`);
  else if (R.f) out.push(`📰 ${R.f}`);
  return out;
}
function realRetryOk() {
  const y = S.ya, jid = y.examJob || S.dream || 'office', R = realOf(jid);
  if (R.m && (y.tries || 0) >= R.m) return 'max';
  if (yaAge() + 1 > realLast(jid) || y.t + 1 > YA_MAX_T) return 'old';
  return 'ok';
}
PHASES.yaFail = (f => function () {
  const y = S.ya, jid = y.examJob || S.dream || 'office', R = realOf(jid);
  let html = f.apply(this, arguments);
  if (!y.failStep) {
    if (y.lastRoll && y.lastRoll.jid === jid) html = html.replace('</p>', `</p><div class="msg" style="text-align:left"><b>🔍 왜 떨어졌을까?</b><ul class="early-why">${realWhy(y.lastRoll).map(w => `<li>${esc(w)}</li>`).join('')}</ul></div>`);
    return html;
  }
  const ok = realRetryOk(), nextAge = yaAge() + 1;
  const retryBtn = `<button class="choice" data-a="yaFailPick" data-v="retry">1년 더 준비해서 ${nextAge}살에 다시 도전한다<small>${y.tries + 1}번째 도전 · 주사위 보너스가 조금씩 늘어요${R.m ? ` · ${R.m}번 중 ${y.tries}번 썼어요` : ''}</small></button>`;
  const laterBtn = `<button class="choice" data-a="yaFailPick" data-v="later">일을 하면서 나중에 다시 도전할 기회를 찾는다<small>꿈은 사라지지 않아요</small></button>`;
  html = html.replace(/<button class="choice" data-a="yaFailPick" data-v="(retry|later)">[\s\S]*?<\/button>/, ok === 'ok' ? retryBtn : ok === 'max' ? `<p class="muted">📌 ${wjob(jid).name} 시험은 ${R.m}번까지만 볼 수 있어요. 그동안 쌓은 공부는 비슷한 일에서 큰 힘이 돼요.</p>` : laterBtn);
  return html;
})(PHASES.yaFail);
// "26살에 다시 도전"을 골라도 지금 나이에 맞게
const _yaFailPickR = ACTIONS.yaFailPick;
ACTIONS.yaFailPick = function (v) {
  const y = S.ya;
  if (v === 'retry' && realRetryOk() !== 'ok') return;
  if (v === 'later') { y.later = true; S.log.push({ age: yaAge(), t: '🗓️ 일하면서 다시 도전하기로 계획' }); return yaNextYear(); }
  return _yaFailPickR(v);
};

// 합격한 나이를 기억한다(이직 고민에 씀)
yaRollDone = (f => function () {
  const y = S.ya, had = y.job, a0 = yaAge();
  const r = f.apply(this, arguments);
  if (y.job && y.job !== had && y.job !== 'office') S.hireAge = a0 + 1; // 시험 본 다음 해부터 일한다
  return r;
})(yaRollDone);
// 진로 준비가 25살을 넘겨 끝나면 직업 생활도 그 나이부터
startWork = (f => function () {
  const y = S.ya || {}, endAge = 20 + (y.t || 0) + 1; // 진로 준비 마지막 해 다음 나이
  if (y.job && !S.hireAge) S.hireAge = Math.max(21, endAge - (y.workYears || 0));
  if (endAge <= 26) return f.apply(this, arguments);
  const mo = moment;
  moment = function (icon, title, sub, ch) { return mo(icon, title, String(sub || '').replace('26살', `${endAge}살`), ch); };
  try { f.apply(this, arguments); } finally { moment = mo; }
  const w = S.wk; if (!w) return;
  w.t = Math.min(9, endAge - 26); w.since = wkAge();
  save(); render();
})(startWork);
yaFinish = (f => function () {
  const y = S.ya, endAge = 20 + y.t; // y.t는 이미 다음 해로 넘어가 있다
  if (endAge <= 26) return f.apply(this, arguments);
  y.t -= 1;
  y.result = y.job ? (y.job === 'office' ? 'office' : 'job') : 'still';
  S.log.push({ age: endAge - 1, t: y.job && y.job !== 'office' ? `💼 첫 직업: ${job(y.job).name}` : y.job ? '💼 회사에 다니며 꿈을 준비 중' : '🌱 꿈을 향해 계속 준비 중' });
  flash('직업 생활', `${endAge}살`, '일을 시작해요');
  startWork();
})(yaFinish);
// 26살 뒤 다시 도전도 직업마다 어려움이 다르다
const realWkTarget = id => 7 + realOf(id).h;
PHASES.wkStart = (f => function () { return f.apply(this, arguments).replace('26살, 다시 한번 일을 찾아요', `${wkAge()}살, 다시 한번 일을 찾아요`); })(PHASES.wkStart);
PHASES.wkRoll = function () {
  const w = S.wk, R = w.roll, j = job(R.job), b = Math.floor(S.stats[j.main] / 25) + 1 + (canDo(j) ? 1 : 0), T = R.sw ? R.target : realWkTarget(R.job);
  const ttl = typeof entryTitle === 'function' ? entryTitle(R.job) : j.road[4];
  const fail = R.sw ? `이번엔 아쉬워요. ${wjob(w.job).name} 일을 하며 다음 기회를 찾아요` : '이번에도 아쉬워요. 회사에 다니며 다음 기회를 노려요';
  return `<div class="card event-card">${R.sw ? `<div class="back-tag">🔀 ${esc(wjob(w.job).name)} → ${j.icon} ${esc(j.name)} 도전</div>` : ''}<div class="ic">${j.icon}</div><h2>${ttl}</h2>${realOf(R.job).f ? `<p class="muted">📰 ${esc(realOf(R.job).f)}</p>` : ''}<div class="dice">${R.r ? dieFace(R.r) : '🎲'}</div>
    ${R.r ? `<div class="dice-math">🎲 ${R.r} + 보너스 ${b} = <b>${R.r + b}</b> (목표 ${T} 이상)</div><h2>${R.r + b >= T ? '🎉 합격!' : fail}</h2><button class="btn orange" data-a="wkRollDone">계속</button>`
      : `<p class="muted">보너스 ${b} (${statName(j.main)} ${S.stats[j.main]}점 → ${Math.floor(S.stats[j.main] / 25)}, 다시 도전 1${canDo(j) ? ', 준비 완료 1' : ''})</p><button class="btn orange" data-a="wkRoll">🎲 주사위 굴리기</button>`}</div>`;
};
ACTIONS.wkRollDone = function () {
  const w = S.wk, R = w.roll, j = job(R.job), b = Math.floor(S.stats[j.main] / 25) + 1 + (canDo(j) ? 1 : 0), T = R.sw ? R.target : realWkTarget(R.job), win = R.r + b >= T;
  w.roll = null;
  if (R.sw) { // 일하다가 되기 힘든 직업으로 옮기려고 도전
    if (win) return _wkSwitchToR(R.job);
    S.rep.msgs.push(`📄 ${typeof entryTitle === 'function' ? entryTitle(R.job) : j.road[4]}에 아쉽게 떨어졌다. ${wjob(w.job).name} 일을 하며 다음 기회를 보기로 했다.`);
    S.log.push({ age: wkAge(), t: `📄 ${j.name} 도전 · 다음 기회를 기다림` });
    return wkEndTurn();
  }
  if (win) { wkSetJob(R.job, true); S.hireAge = S.hireAge || wkAge(); S.log.push({ age: wkAge(), t: `🏅 ${j.road[4]} 합격 · ${j.name}` }); S.flags.comeback = true; if (typeof portAdd === 'function') portAdd(`🏅 ${j.road[4]} 합격`); }
  else { wkSetJob('office', true); S.log.push({ age: wkAge(), t: '💼 회사에 들어가 일을 시작함' }); }
  wkStartTurn();
};
// 일하다가 다른 직업으로: 시험이 어려운 직업(변호사·의사 등)은 바로 바뀌지 않고 도전 주사위를 굴린다
const _wkSwitchToR = wkSwitchTo;
wkSwitchTo = function (id) {
  const R = realOf(id);
  if (id !== 'stay' && (R.h >= 1 || R.st)) {
    const w = S.wk; w.switchNow = false;
    w.roll = { job: id, r: null, sw: true, target: 7 + R.h + (R.st ? 1 : 0) };
    S.phase = 'wkRoll'; save(); render(); return;
  }
  return _wkSwitchToR(id);
};

// ================= 3) 이직 고민: 일한 지 2~5년 무렵 =================
const MOVE_KIND = {
  sport: ['athlete', 'gamer'], stage: ['idol', 'actor', 'magician'], med: ['doctor', 'nurse', 'vet', 'pharmacist'],
  pub: ['police', 'firefighter', 'civil', 'soldier', 'teacher', 'librarian', 'weather', 'profiler'],
  shop: ['chef', 'baker', 'hairdresser', 'makeup', 'pettrainer', 'zookeeper', 'counselor', 'socialworker'], write: ['creator', 'webtoon', 'novelist', 'musician', 'voice'],
  own: ['ceo', 'smartfarm'],
};
// 직업마다 일하는 곳 이름
const MOVE_PLACE = {
  athlete: '팀', gamer: '팀', idol: '기획사', actor: '기획사', magician: '공연단', doctor: '병원', nurse: '병원', vet: '동물병원', pharmacist: '약국',
  police: '경찰서', firefighter: '소방서', civil: '부서', soldier: '부대', teacher: '학교', librarian: '도서관', weather: '예보 센터', profiler: '과학수사 팀',
  chef: '식당', baker: '빵집', hairdresser: '미용실', makeup: '스튜디오', pettrainer: '훈련 센터', zookeeper: '동물원', counselor: '상담 센터', socialworker: '복지관',
  creator: '플랫폼', webtoon: '플랫폼', novelist: '출판사', musician: '음악 회사', voice: '녹음 회사', lawyer: '법률 사무소', announcer: '방송국', reporter: '언론사',
  attendant: '항공사', pilot: '항공사', biologist: '연구소', robot: '연구소', climate: '연구소', astronaut: '연구소', architect: '건축 사무소', travel: '여행 회사',
  politician: '의원 사무실', designer: '패션 회사', animator: '스튜디오', gamedev: '게임 회사', ai: '회사', drone: '회사', office: '회사', ceo: '회사', smartfarm: '농장',
};
// [제목, 옮기는 선택, 남는 선택, 옮긴 뒤 이야기] {p}는 일하는 곳
const MOVE_TXT = {
  sport: ['다른 {p}에서 이적 제안이 왔어요. 연봉도 오르고 경기에 더 자주 나갈 수 있대요', '이적한다 (연봉이 오르고 새 {p}에 적응해요)', '지금 {p}에 남는다 (동료들과 호흡이 좋아져요)', '새 유니폼을 입고 첫 경기에 나갔다.'],
  stage: ['다른 {p}에서 더 좋은 조건으로 함께하자고 해요', '{p}을(를) 옮긴다 (조건이 좋아지고 새로 적응해요)', '지금 {p}에 남는다 (믿어 준 사람들과 함께해요)', '새 {p}에서 첫 무대를 준비했다.'],
  med: ['더 큰 {p}에서 함께 일하자고 연락이 왔어요', '큰 {p}(으)로 옮긴다 (월급이 오르고 새로 적응해요)', '지금 {p}에 남는다 (나를 찾아오는 사람들이 있어요)', '새 {p}의 일하는 순서를 익히느라 첫 달은 정신이 없었다.'],
  pub: ['다른 {p}(으)로 옮겨 볼 기회가 생겼어요. 일이 새로워지고 수당이 조금 붙어요', '새 {p}(으)로 옮긴다 (새 일을 배우고 새로 적응해요)', '지금 {p}에 남는다 (익숙한 일을 더 잘해요)', '새 {p}에서 처음부터 다시 배웠다.'],
  shop: ['다른 {p}에서 더 좋은 조건으로 오라고 해요', '옮긴다 (월급이 오르고 새로 적응해요)', '지금 {p}에 남는다 (나를 아는 사람들이 기다려요)', '새 {p}의 도구와 일하는 순서를 익혔다.'],
  write: ['다른 {p}에서 더 좋은 조건으로 계약하자고 해요', '옮긴다 (계약 조건이 좋아지고 새로 적응해요)', '지금 함께하는 {p}에 남는다 (팬과 동료가 익숙해요)', '새 {p}에서 첫 작품을 내놓았다.'],
  own: ['큰 회사가 투자할 테니 함께 키우자고 해요', '손을 잡는다 (투자를 받아 더 크게 키워요)', '내 힘으로 천천히 키운다 (힘들어도 내가 만든 길이에요)', '투자를 받아 일할 사람을 더 뽑았다.'],
  co: ['다른 {p}에서 더 많은 월급을 줄 테니 함께 일하자고 해요', '옮긴다 (월급이 오르고 새로 적응해요)', '지금 {p}에 남는다 (다음 단계에 도움)', '새 {p}에서 처음부터 다시 적응했다.'],
};
const moveKind = id => Object.keys(MOVE_KIND).find(k => MOVE_KIND[k].includes(id)) || 'co';
(function () {
  const ev = WK_EVENTS.find(e => e.id === 'wk_offer'); if (!ev) return;
  const T = () => { const id = S.wk && S.wk.job, p = MOVE_PLACE[id] || '곳'; return MOVE_TXT[moveKind(id)].map(x => x.replace(/\{p\}/g, p)); };
  Object.defineProperty(ev, 'title', { get: () => T()[0], configurable: true });
  Object.defineProperty(ev.choices[0], 't', { get: () => T()[1], configurable: true });
  Object.defineProperty(ev.choices[0], 'msg', { get: () => T()[3], configurable: true });
  Object.defineProperty(ev.choices[1], 't', { get: () => T()[2], configurable: true });
  ev.choices[2].t = '이참에 아예 다른 직업에 도전한다';
  const c0 = ev.cond;
  ev.cond = () => c0() && wkAge() - (S.hireAge || S.wk.since || 26) >= 2;
})();
function moveDue() {
  const w = S.wk;
  if (!w || w.done.includes('wk_offer') || w.paused || w.switchNow || w.job === 'politician') return false;
  const since = wkAge() - (S.hireAge || w.since || 26);
  return since >= 2 && since <= 6 && wkAge() <= 40;
}
wkPickEvent = (f => function () {
  const w = S.wk;
  const athNow = !w.athDone && ((w.job === 'athlete' && wkAge() >= 34) || (w.job === 'gamer' && wkAge() >= 30));
  if (!athNow && moveDue() && (wkAge() - (S.hireAge || w.since || 26) >= 4 || Math.random() < 0.5)) {
    w.ev = 'wk_offer'; w.evFriend = activeFriends().length ? pick(activeFriends()) : 0;
    S.phase = 'wkEvent'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(wkPickEvent);
// 전직하면 그 직업에서 다시 2~5년 뒤 이직 고민이 나올 수 있게
wkSetJob = (f => function (id, first) {
  const w = S.wk, changed = w && w.job && w.job !== id && !first;
  const r = f.apply(this, arguments);
  if (changed) { S.hireAge = wkAge(); w.done = w.done.filter(x => x !== 'wk_offer'); w.offerAgain = (w.offerAgain || 0) + 1; if (w.offerAgain > 1) w.done.push('wk_offer'); }
  return r;
})(wkSetJob);

// ================= 4) 학기 손패도 고르기 전엔 능력치를 숨긴다 (2026-12-05 선생님) =================
// 카드에는 그림·이름·돈(💸)만 보이고, 어떤 힘이 오를지는 학기가 끝난 뒤 "🌱 지난 학기에 키운 힘"으로 보여 준다.
cardView = (f => function (c, j) {
  let h = f.apply(this, arguments);
  const d = cardDef(c), keep = [];
  if (d.cost) keep.push(`💸 ${won(typeof costOf === 'function' ? costOf(d) : d.cost)}`);
  if (d.budget) keep.push('💰 용돈 덜 쓰기');
  if (d.special === 'jobTour') keep.push('📘 직업 체험');
  h = h.replace(/<span class="hc-ef">[\s\S]*?<\/span>/, keep.length ? `<span class="hc-ef">${keep.join(' ')}</span>` : '');
  if (!c.dream) h = h.replace(' dreamy"', '"').replace(/ dreamy(?=["\s])/, '');
  return h;
})(cardView);
function termGrowBox() {
  const lr = S.lastRep;
  if (!lr || !lr.st || S.ya || S.wk || S.rt) return '';
  const st = Object.keys(lr.st).filter(k => lr.st[k] > 0).sort((a, b) => lr.st[b] - lr.st[a]);
  const lf = Object.keys(lr.life || {}).filter(k => k !== 'money' && lr.life[k]);
  if (!st.length && !lf.length) return '';
  const chip = (k, v) => `<span class="tg-chip">${statIcon(k)} ${statName(k)} ${v > 0 ? '+' : ''}${v}</span>`;
  const top = st[0] ? (typeof josaFix === 'function' ? josaFix(`${statName(st[0])}이(가)`) : statName(st[0])) : '';
  return `<div class="term-grow"><b>🌱 지난 학기에 키운 힘</b>
    <div class="tg-row">${st.map(k => chip(k, lr.st[k])).join('')}${lf.map(k => chip(k, lr.life[k])).join('')}</div>
    ${top ? `<small class="muted">${top} 가장 많이 자랐어요. 이번 학기엔 어떤 힘을 키워 볼까요?</small>` : ''}</div>`;
}
PHASES.plan = (f => function () {
  const h = f.apply(this, arguments);
  const box = termGrowBox();
  return box ? h.replace('<div class="hand-head">', box + '<div class="hand-head">') : h;
})(PHASES.plan);

// ================= 5) 20살 뒤 카드도 고르기 전엔 능력치를 숨긴다 (2026-12-10 선생님 "그러자") =================
// 진로 준비·집중 경험·직업 생활·은퇴 카드에는 돈(💰 버는 돈, 💸 드는 돈, 🏦 적금·저축)만 보인다.
// 고른 뒤에는 다음 화면 위에 "🌱 자란 힘"으로 무엇이 자랐는지 보여 준다.
const moneyChips = d => {
  const out = [];
  if (d.cash) out.push(`💰${d.cash > 0 ? '+' : ''}${won(d.cash)}`);
  if (d.cost) out.push(`💸${won(d.cost)}`);
  if (d.save) out.push(`🏦 적금 ${won(d.save)}`);
  if (d.invest) out.push('🏦저축');
  return out.join(' ');
};
yaEffChips = moneyChips;
lifeChips = moneyChips;
PHASES.wkProject = (f => function () {
  return f.apply(this, arguments).replace(/성공하면 📈성과 \+\d+ · 😊\+5 · 💰 보너스/g, '성공하면 인정받고 💰 보너스');
})(PHASES.wkProject);
PHASES.yaPlan = (f => function () { return f.apply(this, arguments).replace(/<small style="display:block" class="muted"><\/small>/g, ''); })(PHASES.yaPlan);
PHASES.yaFocus = (f => function () { return f.apply(this, arguments).replace(/<small><\/small>/g, ''); })(PHASES.yaFocus);
PHASES.wkPlan = (f => function () { return f.apply(this, arguments).replace(/<small style="display:block" class="muted"><\/small>/g, ''); })(PHASES.wkPlan);
PHASES.rtPlan = (f => function () { return f.apply(this, arguments).replace(/<small style="display:block" class="muted"><\/small>/g, ''); })(PHASES.rtPlan);
// 한 해(또는 2·3년)를 보내거나 집중 경험을 고르면, 그동안 자란 힘을 다음 화면에서 보여 준다
const growAround = f => function () { _growSnap = growSnapNow(); UI.growLine = null; try { return f.apply(this, arguments); } finally { growTake(); growShow(); } };
yaPlanGo = growAround(yaPlanGo);
wkPlanGo = growAround(wkPlanGo);
rtPlanGo = growAround(rtPlanGo);
ACTIONS.yaFocus = growAround(ACTIONS.yaFocus);
// 새 학교 카드 묶음 정리 화면의 새 카드도 오를 힘을 숨긴다
PHASES.deck = (f => function () { return f.apply(this, arguments).replace(/<small>[^<]*<\/small>(?=<\/button>)/g, ''); })(PHASES.deck);

// ================= 6) 지금 사는 곳과 다니는 학교를 맨 위에 늘 보이게 (2026-12-10 선생님) =================
function whereLine() {
  if (!S || S.phase === 'end' || S.phase === 'birth') return '';
  const place = typeof placeFull === 'function' ? placeFull() : '';
  const at = [];
  if (S.rt) at.push('🌿 은퇴 후 생활');
  else if (S.wk) at.push(`💼 ${typeof wkTitle === 'function' ? wkTitle() : ''}`);
  else if (S.ya) { const y = S.ya; at.push(`${y.path ? (YA_PATHS[yaYearType()] || YA_PATHS[y.path] || {}).icon || '🧭' : '🧭'} ${yaLabel()}${y.major && /대학|전문대/.test(yaLabel()) ? ` · ${y.major}` : ''}`); }
  else if (S.phase === 'child' || S.turn < 0) at.push('🏠 집과 어린이집·유치원');
  else { const age = ageOf(S.turn), sc = typeof schoolNow === 'function' ? schoolNow(age) : null; at.push(`🏫 ${sc || schoolLabel(age).split(' ')[0]} ${schoolLabel(age).split(' ')[1]}`); }
  const home = S.ya || S.wk || S.rt ? '고향' : '사는 곳';
  return `<div class="hud-where"><span>📍 ${home} <b>${esc(place)}</b></span><span>${esc(at.join(''))}</span></div>`;
}
hud = (f => function () {
  const h = f.apply(this, arguments), w = whereLine();
  return w ? h.replace(/<\/header>\s*$/, `${w}</header>`) : h;
})(hud);
