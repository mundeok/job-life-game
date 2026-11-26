// 일찍 시작하는 직업 (2026-11-24 선생님 피드백: "아이돌인데 대학까지 가게 됨")
// 아이돌·배우·운동선수·프로게이머는 보통 중·고등학생 때 오디션·스카우트·선발 테스트로 시작한다.
// 15~17살에 오디션(꼭 나옴)·길거리 캐스팅(가끔) → 붙으면 연습생/유스팀, 떨어지면 까닭을 보여 주고
// 18살에 한 번 더 도전하거나 대학(실용음악과 등)으로 가는 길을 고른다. 20살에는 바로 데뷔·입단 평가에 도전할 수 있다.
// (growmore.js 다음에 불러와요)
'use strict';

const EARLY = {
  idol: { icon: '🎤', who: '기획사', test: '기획사 공개 오디션', role: '기획사 연습생', place: '연습실', alt: '실용음악과', pro: '연습생 데뷔 평가',
    scout: '학교 앞에서 기획사 직원이 명함을 건네며 오디션을 보러 오래요!', train: '노래·춤 연습', debutName: '데뷔 평가', debutDesc: '그동안 연습한 노래와 춤을 보여 주고 데뷔에 도전해요.', directName: '기획사 오디션 바로 도전', directDesc: '연습생 경험 없이 오디션부터 바로 도전해요. 조금 더 어려워요.' },
  actor: { icon: '🎬', who: '소속사', test: '청소년 배우 오디션', role: '소속사 청소년 배우', place: '연기 수업', alt: '연극영화과', pro: '배역 오디션',
    scout: '드라마 제작진이 학교 연극을 보고 오디션을 보러 오래요!', train: '연기 수업', debutName: '배역 오디션 바로 도전', debutDesc: '대학에 가지 않고 오디션으로 바로 배우 일을 시작해요.' },
  athlete: { icon: '⚽', who: '프로 구단', test: '프로 구단 유스팀 선발 테스트', role: '유스팀 선수', place: '팀 훈련', alt: '체육학과', pro: '프로 입단 테스트',
    scout: '경기를 본 프로 구단 스카우트가 유스팀 테스트를 보러 오래요!', train: '팀 훈련', debutName: '프로 입단 테스트', debutDesc: '고등학교를 마치고 프로팀 테스트에 바로 도전해요.' },
  gamer: { icon: '🎮', who: '프로팀', test: '프로팀 연습생 테스트', role: '프로팀 연습생', place: '팀 연습', alt: 'e스포츠학과', pro: '프로 입단 테스트',
    scout: '랭킹을 본 프로팀 코치가 연습생 테스트를 보러 오래요!', train: '팀 연습', debutName: '프로 입단 테스트', debutDesc: '프로팀 테스트에 바로 도전해요.' },
};
const isEarly = id => !!EARLY[id];

// 이 오디션에서 받을 수 있는 주사위 보너스 (화면에 까닭으로도 보여 줌)
function earlyParts(jid) {
  const j = job(jid), main = S.stats[j.main], sub = S.stats[j.sub];
  const exp = typeof careerDone === 'function' ? careerDone(jid).length : 0;
  const prep = S.flags.youthTeam || S.flags.amateurWin || S.flags.earlyFail;
  return [
    { ok: sub >= 60, txt: `${statIcon(j.sub)}${statName(j.sub)} ${sub}`, need: '60 이상이면 +1' },
    { ok: exp >= 2, txt: `꿈 경험 카드 ${exp}장`, need: '2장 이상이면 +1' },
    { ok: !!prep, txt: S.flags.earlyFail ? '지난 도전 경험' : '대회·팀 경험', need: '있으면 +1' },
  ].map(p => Object.assign(p, { main, j }));
}
const _diceBonusE = diceBonus;
diceBonus = function (d) {
  const r = _diceBonusE(d);
  if (d && d.early) earlyParts(d.early).forEach(p => { if (p.ok) { r.total++; r.parts.push(`${p.txt.replace(/ \d+.*$/, '')} 1`); } });
  return r;
};

function earlyDice(jid) {
  const E = EARLY[jid];
  return { stat: job(jid).main, target: 7, kind: 'contest', early: jid, log: `${E.test} 합격` };
}
EVENTS.push(
  { id: 'earlyScout', icon: '✨', w: 14, once: true,
    get title() { return (EARLY[S.dream] || EARLY.idol).scout; },
    cond: s => isEarly(s.dream) && s.age >= 14 && s.age <= 17 && !s.flags.trainee && s.stats[job(s.dream).main] >= 55,
    choices: [
      { get t() { return `부모님과 함께 ${(EARLY[S.dream] || EARLY.idol).who}에 가서 ${earlyWord()}을(를) 본다`; }, get dice() { return earlyDice(S.dream); } },
      { t: '명함을 받아 두고, 실력을 더 쌓은 뒤 가겠다고 한다', e: { dream: 3 }, msg: '"준비되면 꼭 연락해요!" 마음이 두근거렸어요.' },
      { t: '그 회사가 믿을 만한 곳인지 부모님과 먼저 알아본다', e: { st: { detail: 3 }, life: { happy: 1 } }, msg: '제대로 된 곳인지 꼼꼼히 확인했어요. 이런 확인은 꼭 필요해요.' },
    ] },
  { id: 'earlyAudition', icon: '🎙️', w: 30, once: true, must: true,
    get title() { const E = EARLY[S.dream] || EARLY.idol; return `${E.test}이(가) 열려요! ${job(S.dream).name}은(는) 보통 중·고등학생 때 ${E.role}(으)로 시작해요`; },
    cond: s => isEarly(s.dream) && s.age === 16 && !s.flags.trainee,
    choices: [
      { get t() { return `${earlyWord()}에 지원한다`; }, get dice() { return earlyDice(S.dream); } },
      { t: '1년 더 연습하고 내년에 지원한다', e: { dream: 4, flag: 'earlyWait' }, msg: '내년을 목표로 연습 계획을 세웠어요.' },
      { get t() { return `${(EARLY[S.dream] || EARLY.idol).alt} 진학을 목표로 공부와 함께 준비한다`; }, e: { st: { inquiry: 2, detail: 1 }, flag: 'earlyAlt' }, msg: '대학에서 배우며 꿈을 준비하는 길도 있어요.' },
    ] },
  { id: 'earlyRetry', icon: '🔁', w: 30, once: true, must: true,
    get title() { const E = EARLY[S.dream] || EARLY.idol; return `${E.test}에 다시 도전할 기회예요`; },
    cond: s => isEarly(s.dream) && s.age === 18 && !s.flags.trainee && (s.flags.earlyFail || s.flags.earlyWait),
    choices: [
      { get t() { return `다시 ${earlyWord()}에 지원한다`; }, get dice() { return earlyDice(S.dream); } },
      { get t() { return `${(EARLY[S.dream] || EARLY.idol).alt}에 가서 더 배운 뒤 도전한다`; }, e: { st: { inquiry: 2 }, flag: 'earlyAlt' }, msg: '대학에서 배우고 스무 살에 다시 도전하기로 했어요.' },
    ] },
  { id: 'traineeLife', icon: '🏫', w: 16, max: 2,
    get title() { const E = EARLY[S.flags.trainee] || EARLY.idol; return `${E.role} 생활: 학교 수업과 ${E.place}을(를) 함께 하느라 바빠요`; },
    cond: s => isEarly(s.flags.trainee) && s.age >= 16 && s.age <= 19,
    choices: [
      { t: '쉬는 시간에 숙제를 끝내고 저녁엔 연습한다', e: { dream: 3, life: { health: -2 }, st: { detail: 1 } }, msg: '바빴지만 둘 다 놓치지 않았어요.' },
      { t: '월말 평가를 앞두고 선배에게 피드백을 부탁한다', e: { dream: 2, st: { care: 2 }, life: { social: 2 } }, msg: '선배가 내가 몰랐던 버릇을 알려 줬어요.' },
      { t: '너무 지쳐서 하루는 푹 쉬고 친구를 만난다', e: { life: { health: 4, happy: 4 } }, msg: '쉬고 나니 다시 힘이 났어요. 쉬는 것도 연습이에요.' },
    ] },
);

// 오디션 결과 화면: 붙었는지, 떨어졌다면 왜인지 보여 준다
const _diceDoneE = diceDone;
diceDone = function () {
  const d = S.cur && S.cur.dice;
  if (!d || !d.early) return _diceDoneE.apply(this, arguments);
  const jid = d.early, E = EARLY[jid], j = job(jid), win = UI.roll.win, age = ageOf(S.turn);
  const parts = earlyParts(jid), main = S.stats[j.main];
  const why = [`${statIcon(j.main)}${statName(j.main)} ${main} → 주사위 +${Math.floor(main / 25)} (${main >= 75 ? '아주 좋아요' : '75 이상이면 +3'})`]
    .concat(parts.map(p => `${p.ok ? '✅' : '⬜'} ${p.txt} (${p.need})`))
    .concat([`🎲 주사위 ${UI.roll.roll} + 보너스 ${diceBonus(d).total} = ${UI.roll.roll + diceBonus(d).total} (목표 ${d.target})`]);
  if (win) {
    addStat(j.main, 4); addLife('happy', 6);
    S.flags.trainee = jid; delete S.flags.earlyFail;
    S.log.push({ age, t: `${E.icon} ${E.test} 합격 → ${E.role}` });
    if (typeof portAdd === 'function') portAdd(`${E.icon} ${age}살 ${E.role}`);
    if (typeof moment === 'function') moment(E.icon, `${E.role}이 되었어요!`, `${age}살, ${E.test} 합격`);
    S.rep.msgs.push(`${E.icon} ${E.test}에 붙었다! 오늘부터 ${E.role}이다.`);
    return setEvent({ kind: 'early', ev: { id: 'earlyWin', icon: '🎉', title: `${E.role}이 되었어요! 이제 학교와 ${E.place}을(를) 함께 해요`, why,
      choices: [
        { t: '학교 공부와 연습 시간표를 함께 짠다', e: { dream: 2, st: { detail: 2 } }, msg: '학교도 연습도 놓치지 않기로 했어요.' },
        { t: `${E.train}에 더 많은 시간을 쓴다`, e: { dream: 4, life: { health: -3 } }, msg: '연습실 불이 꺼질 때까지 연습했어요.' },
        { t: '같이 붙은 친구들과 서로 응원하기로 한다', e: { st: { care: 2 }, life: { social: 3, happy: 2 } }, msg: '경쟁자이자 동료인 친구들이 생겼어요.' },
      ] } });
  }
  addStat(j.main, 2); addLife('happy', -3);
  S.flags.earlyFail = true;
  S.log.push({ age, t: `${E.icon} ${E.test} 도전 (아쉽게 떨어짐)` });
  S.rep.msgs.push(`${E.icon} ${E.test}에서 떨어졌다. 하지만 무엇이 부족한지 알게 됐다.`);
  const low = parts.filter(p => !p.ok).map(p => p.txt.replace(/ \d+.*$/, ''));
  const tip = main < 60 ? `${statName(j.main)}을(를) 더 키우면 붙을 가능성이 커져요.` : low.length ? `${low.join(', ')}을(를) 채우면 더 유리해요.` : '실력은 충분했어요. 이번엔 운이 따르지 않았을 뿐이에요.';
  const again = age < 18;
  return setEvent({ kind: 'early', ev: { id: 'earlyLose', icon: '📋', title: `아쉽게 떨어졌어요. 심사위원: "${tip}"`, why,
    choices: [
      again ? { t: '부족한 점을 연습해서 18살에 다시 도전한다', e: { dream: 3 }, msg: '떨어진 까닭을 공책에 적고 연습 계획을 세웠어요.' }
            : { t: '스무 살에 한 번 더 도전한다', e: { dream: 3 }, msg: '포기하지 않고 연습을 이어 가기로 했어요.' },
      { t: `${E.alt}에 진학해서 더 배운 뒤 도전한다`, e: { st: { inquiry: 2 }, flag: 'earlyAlt' }, msg: `${E.alt}에서 배우며 꿈을 이어 가기로 했어요. 이것도 많은 사람이 가는 길이에요.` },
      { t: '좋아하는 마음은 간직하고, 다른 꿈도 알아본다', e: { life: { happy: 2 }, discover: (JOBS.find(x => x.main === j.main && x.id !== jid && !isEarly(x.id)) || {}).id }, msg: '비슷한 능력을 쓰는 다른 직업도 알아봤어요.' },
    ] } });
};

// 결과 화면에 "까닭" 목록 붙이기
const _eventPhaseE = PHASES.event;
PHASES.event = function () {
  const html = _eventPhaseE.apply(this, arguments), ev = curEvent();
  if (!ev || !ev.why) return html;
  return html.replace('</h2>', `</h2><ul class="early-why">${ev.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul>`);
};

// ---------- 20살: 연습생·유스팀이면 바로 데뷔·입단 평가 ----------
for (const id of ['idol', 'actor']) if (typeof YA_JOB !== 'undefined' && YA_JOB[id] && !YA_JOB[id].ways.includes('pro')) YA_JOB[id].ways.unshift('pro');
const _yaPathOptsE = yaPathOpts;
yaPathOpts = function () {
  const out = _yaPathOptsE.apply(this, arguments);
  if (S.dream && yaJob(S.dream).ways.includes('pro') && !out.includes('pro')) out.unshift('pro');
  if (S.flags.trainee && S.flags.trainee === S.dream && out[0] !== 'pro') { out.splice(out.indexOf('pro'), 1); out.unshift('pro'); }
  return out;
};
Object.defineProperties(YA_PATHS.pro, {
  name: { get() { const E = EARLY[S && S.dream]; return !E ? '프로 입단 테스트' : S.flags.trainee !== S.dream && E.directName ? E.directName : E.debutName; } },
  desc: { get() { const E = EARLY[S && S.dream]; if (!E) return '프로팀 테스트에 바로 도전해요.'; return S.flags.trainee === S.dream ? `${E.role}(으)로 준비해 왔어요. ${E.debutDesc}` : E.directDesc || E.debutDesc; } },
  icon: { get() { const E = EARLY[S && S.dream]; return E ? E.icon : '🏟️'; } },
});
// 진로 준비 '프로' 길의 카드 이름도 직업에 맞게
(function () {
  const tr = YA_CARDS.find(c => c.id === 'y_proTrain');
  if (tr) Object.defineProperties(tr, {
    name: { get() { return (EARLY[S && S.dream] || EARLY.athlete).train; } },
    icon: { get() { return (EARLY[S && S.dream] || EARLY.athlete).icon; } },
    story: { get() { const E = EARLY[S && S.dream] || EARLY.athlete; return `하루 6시간씩 ${E.train}을(를) 했다.`; } },
  });
})();
// 데뷔·입단 평가: 연습생·유스팀 경험은 보너스, 고등학생 때 연습생 경험 없이 바로 도전하면 조금 어렵다
const _examInfoE = examInfo;
examInfo = function (kind) {
  const r = _examInfoE(kind);
  if (kind === 'exam' && r.jid && isEarly(r.jid) && S.ya && S.ya.path === 'pro') {
    if (S.flags.trainee === r.jid) { r.bonus += 2; r.parts.push(`${EARLY[r.jid].role} 경험 2`); }
    else if (S.flags.earlyAlt || S.flags.earlyFail) { r.bonus += 1; r.parts.push('지난 도전 경험 1'); }
  }
  return r;
};
// 연습생이면 들어가는 길(1차 오디션)은 이미 거쳤으니 건너뛴다
const _yaRollStartE = yaRollStart;
yaRollStart = function (kind) {
  const y = S.ya;
  if (kind === 'exam' && S.flags.trainee) {
    const jid = y.examJob || S.dream;
    if (jid === S.flags.trainee && typeof ENTRY !== 'undefined' && ENTRY[jid]) { y.entryDone = y.entryDone || {}; if (!y.entryDone[jid]) y.entryDone[jid] = 1; }
  }
  return _yaRollStartE.apply(this, arguments);
};

// ---------- 조건이 잘 보이게 (2026-11-24 선생님: "학생이어도 직업을 빠르게 갖는 조건이 중요") ----------
function earlyWord(id) { id = id || S.dream; return id === 'athlete' ? '선발 테스트' : id === 'gamer' ? '입단 테스트' : '오디션'; }
const EARLY_AGE = { idol: '15~17살', actor: '15~17살', athlete: '14~16살', gamer: '16~18살' };
function earlyRuleText(jid) {
  const E = EARLY[jid], j = job(jid);
  return `⏰ 일찍 시작하는 직업이에요. 보통 ${EARLY_AGE[jid]}에 ${E.test}에 붙어 ${E.role}이(가) 되고, 스무 살쯤 ${E.pro}에 도전해요. ` +
    `유리한 조건: ${statIcon(j.main)}${BASE_STAT ? BASE_STAT[j.main].short : statName(j.main)} 75 이상, ${statIcon(j.sub)}${BASE_STAT ? BASE_STAT[j.sub].short : statName(j.sub)} 60 이상, 꿈 경험 카드 2장, 대회·팀 경험.`;
}
const _jobDetailE = jobDetail;
jobDetail = function (j) {
  const html = _jobDetailE.apply(this, arguments);
  return j && EARLY[j.id] ? html + `<div class="early-box">${earlyRuleText(j.id)}</div>` : html;
};
function earlyBox() {
  const jid = S.dream; if (!EARLY[jid] || S.wk) return '';
  const E = EARLY[jid], age = S.ya ? 20 : ageOf(S.turn);
  if (S.flags.trainee === jid) return `<div class="early-box">✅ ${E.icon} ${E.role}이에요! 20살에 ${E.pro}에 도전해요 (보너스 +2).</div>`;
  if (S.ya) return '';
  const j = job(jid), main = S.stats[j.main];
  const rows = [{ ok: main >= 75, txt: `${statIcon(j.main)}${statName(j.main)} ${main} / 75` }].concat(earlyParts(jid).map(p => ({ ok: p.ok, txt: p.txt + ' · ' + p.need })));
  const when = age < 16 ? `16살에 ${E.test}이(가) 열려요 (${16 - age}년 남음)` : age === 16 || age === 17 ? `지금 ${E.test} 시기예요` : `18살에 마지막으로 한 번 더 도전할 수 있어요`;
  return `<div class="early-box"><b>⏰ 일찍 시작하는 길</b><br>${when}<ul>${rows.map(r => `<li>${r.ok ? '✅' : '⬜'} ${r.txt}</li>`).join('')}</ul></div>`;
}
const _hopeLineE = hopeLine;
hopeLine = function () { return _hopeLineE.apply(this, arguments) + (S && S.dream && UI && S.phase !== 'dream' ? earlyBox() : ''); };
