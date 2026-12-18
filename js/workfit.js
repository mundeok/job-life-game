// 2026-12-10 선생님(축구선수로 직업 생활 해 봄): "경기 출전·가을 결승 시리즈는 당연히 하는 거 아니야?",
// "축구 하는데 업계 공모전?", "야근해서 성장하기도"
// → 1) 직업의 기본 일(일 카드 3장)과 그 시기의 큰 일(📅)은 고르지 않아도 저절로 한다.
//      손패에는 "남는 시간과 힘을 어디에 쓸까"만 남긴다(고민이 되는 것만).
//   2) 모든 직업에 섞이는 카드(야근·정시 퇴근·대학원·새 기술·운동)는 직업에 맞는 말로 바꾼다.
//   3) 기회 카드는 그 직업에 맞을 때만(lifejobs.js의 fit).
// (gift.js 다음에 불러와요)
'use strict';

const WF_GROUP = {
  sport: ['athlete', 'gamer'],
  stage: ['idol', 'actor', 'musician', 'magician', 'voice'],
  create: ['webtoon', 'novelist', 'animator', 'creator', 'designer', 'architect', 'gamedev'],
  shift: ['police', 'firefighter', 'doctor', 'nurse', 'soldier', 'pilot', 'attendant', 'vet', 'zookeeper', 'profiler'],
  shop: ['chef', 'baker', 'store', 'hairdresser', 'makeup', 'smartfarm', 'pettrainer'],
};
function wfGroup(id) { for (const g in WF_GROUP) if (WF_GROUP[g].includes(id)) return g; return ''; }
const WF_TEXT = {
  w_over: {
    sport: ['밤늦게까지 혼자 남아 개인 훈련', '팀 훈련이 끝난 뒤에도 혼자 남아 슈팅과 체력 훈련을 했다.'],
    stage: ['모두 돌아간 연습실에 남아 한 번 더', '모두 돌아간 연습실에서 처음부터 끝까지 한 번 더 맞춰 봤다.'],
    create: ['마감 전 밤새 작품 다듬기', '마감 전날 밤을 새워 작품을 한 번 더 다듬었다.'],
    shift: ['비는 자리에 추가 근무 자원하기', '동료가 빠진 자리를 채우려고 추가 근무를 했다.'],
    shop: ['문 닫은 뒤 남아서 내일 준비', '문을 닫은 뒤에도 남아 내일 쓸 재료와 물건을 준비했다.'],
  },
  w_home: {
    sport: ['훈련 끝나고 가족·친구와 저녁', '훈련이 끝나자마자 소중한 사람들과 저녁을 먹었다.'],
    '': ['일 끝나고 가족·친구와 저녁', '일을 제때 마치고 소중한 사람들과 저녁을 먹었다.'],
  },
  w_grad: {
    sport: ['은퇴 뒤를 위한 공부(지도자·스포츠 과학)', '쉬는 날마다 스포츠 과학 수업을 들었다. 은퇴 뒤 길이 넓어졌다.'],
    stage: ['쉬는 날 전공 수업 더 듣기', '쉬는 날마다 대학원 수업을 들으며 이론을 다졌다.'],
    '': ['일 끝나고 대학원 공부', '일을 마친 뒤 대학원 수업을 들었다.'],
  },
  w_skill: {
    sport: ['새 전술·기술 익히기', '해외 경기 영상을 보며 새 전술과 기술을 익혔다.'],
    stage: ['새 장르·기술 배우기', '해 보지 않은 장르를 배우며 새 표현을 익혔다.'],
  },
  w_gym: {
    sport: ['쉬는 날 몸 회복하기(스트레칭·마사지)', '쉬는 날엔 스트레칭과 마사지로 몸을 아꼈다. 다칠 일이 줄었다.'],
  },
};

// ---------- 카드 이름을 직업에 맞게 ----------
wkCard = (f => function (id) {
  const d = f.apply(this, arguments);
  const t = d && WF_TEXT[id]; if (!t || !S.wk) return d;
  const g = wfGroup(S.wk.job), s = t[g] || (S.wk.job !== 'office' && t['']);
  return s ? Object.assign({}, d, { name: s[0], story: s[1] }) : d;
})(wkCard);

// ---------- 손패: 기본 일·큰 일은 빼고, 고민이 되는 카드만 ----------
function wfAuto() {
  const w = S.wk; if (!w || w.paused) return null;
  const all = wkTasksNow(w.job, w.level), tasks = all.filter(t => !all.some(u => u !== t && u[0] !== t[0] && u[0].includes(t[0]))), fl = typeof wkFlowNow === 'function' ? wkFlowNow() : null;
  const st = {};
  tasks.forEach(t => { for (const k in t[2]) st[k] = (st[k] || 0) + t[2][k] / 3; });
  if (fl) for (const k in fl[3]) st[k] = (st[k] || 0) + fl[3][k] / 2;
  for (const k in st) st[k] = Math.max(1, Math.round(st[k]));
  return { tasks, fl, st, perf: 0.5 };
}
wkDeal = (f => function () {
  const r = f.apply(this, arguments);
  const w = S.wk;
  if (w && !w.paused && w.hand) {
    w.hand = w.hand.filter(id => !id.startsWith('task:') && !id.startsWith('flow:'));
    const more = shuffle(WK_CARDS.filter(c => !w.hand.includes(c.id) && (!c.need || (c.need === 'kids' ? w.kids && !w.kidOut : wkAge() >= 45))));
    while (w.hand.length < 5 && more.length) w.hand.push(more.shift().id);
    if (!w.hand.includes('w_over')) { const i = w.hand.findIndex(id => !id.startsWith('opp:') && id !== 'w_kids'); if (i >= 0) w.hand[i] = 'w_over'; }
    save(); render();
  }
  return r;
})(wkDeal);
function wfAutoBox() {
  const a = wfAuto(); if (!a) return '';
  return `<div class="dp-chance" style="margin:8px 0">📅 <b>늘 하는 일</b> (고르지 않아도 해요): ${a.tasks.map(t => `${t[1]} ${t[0]}`).join(' · ')}${a.fl ? ` · ${a.fl[1]} ${a.fl[0]} ${a.fl[2]}` : ''}</div>`;
}
PHASES.wkPlan = (f => function () {
  const h = f.apply(this, arguments), box = wfAutoBox();
  return box ? h.replace('<div class="choice-grid">', `${box}<div class="choice-grid">`) : h;
})(PHASES.wkPlan);
wkPlanGo = (f => function () {
  const a = wfAuto();
  if (a) {
    wkApply({ st: a.st, perf: a.perf }, S.rep.msgs);
    S.rep.stories.push(`📅 늘 하는 일: ${a.tasks.map(t => t[0]).join(', ')}.${a.fl ? ` ${a.fl[1]} ${wkFill(a.fl[4])}` : ''}`);
    if (typeof wkRecAdd === 'function') wkRecAdd(1);
  }
  return f.apply(this, arguments);
})(wkPlanGo);

// ---------- 진로 준비 때 꿈 직업에 들어간 해도 같게 ----------
const wfYaWork = () => S.ya && S.ya.job && S.ya.job !== 'office' && yaYearType() === 'work' && WK_TASKS[S.ya.job];
yaDeal = (f => function () {
  const r = f.apply(this, arguments), y = S.ya;
  if (wfYaWork() && y.hand) {
    y.hand = ['y_rookie', ...shuffle(['y_save', 'y_run', 'y_home', 'y_trip', 'y_lang'])].slice(0, 6);
    save(); render();
  }
  return r;
})(yaDeal);
PHASES.yaPlan = (f => function () {
  const h = f.apply(this, arguments);
  if (!wfYaWork()) return h;
  const t = wkTasksNow(S.ya.job, 0);
  return h.replace('<div class="choice-grid">', `<div class="dp-chance" style="margin:8px 0">📅 <b>늘 하는 일</b> (고르지 않아도 해요): ${t.map(x => `${x[1]} ${x[0]}`).join(' · ')}<br><span class="muted">남는 시간과 힘을 어디에 쓸지 골라요.</span></div><div class="choice-grid">`);
})(PHASES.yaPlan);
yaPlanGo = (f => function () {
  if (wfYaWork()) {
    const t = wkTasksNow(S.ya.job, 0), st = {};
    t.forEach(x => { for (const k in x[2]) st[k] = (st[k] || 0) + x[2][k] / 2; });
    for (const k in st) st[k] = Math.max(1, Math.round(st[k]));
    yaApply({ st, dream: 2 });
    S.rep.stories.push(`📅 늘 하는 일: ${t.map(x => x[0]).join(', ')}. ${t[0][4]}`);
  }
  return f.apply(this, arguments);
})(yaPlanGo);

// ---------- 2026-12-10 선생님: "여러 선택지를 합쳐서 선택지로" → 카드 여러 장 대신 "올해 계획" 3가지 중 하나 ----------
const WF_LIFE = ['w_home', 'w_gym', 'w_hobby', 'w_kids', 'w_parents', 'w_vol', 'w_save'];
const WF_PLAN_NAME = {
  sport: ['⚽ 주전 자리를 위해 훈련에 모든 걸', '⚖️ 훈련도 하고 내 시간도', '🌿 몸과 마음을 챙기는 시즌'],
  stage: ['🎤 무대를 위해 연습에 모든 걸', '⚖️ 연습도 하고 내 시간도', '🌿 나를 채우는 시간'],
  create: ['✏️ 작품에 모든 걸 쏟는 해', '⚖️ 작업도 하고 내 시간도', '🌿 쉬면서 새 이야기를 모으는 해'],
  '': ['💼 일에 힘을 쏟는 해', '⚖️ 일과 생활을 고르게', '🌿 나와 가족을 챙기는 해'],
};
function wfPlans() {
  const w = S.wk; if (!w || !w.hand) return [];
  const n = Math.min(wkEnergy(), w.hand.length), C = id => wkCard(id);
  const isLife = id => { const d = C(id); return !(d.perf > 0 || d.skill || d.study || d.mentor || ['w_skill', 'w_grad', 'w_junior'].includes(id)); };
  const pri = id => id === 'w_over' ? 0 : id === 'w_skill' ? 1 : 2;
  const work = w.hand.filter(id => !isLife(id)).sort((x, y) => pri(x) - pri(y)), life = w.hand.filter(isLife);
  const kids = w.hand.includes('w_kids') ? ['w_kids'] : [];
  const take = (first, second) => { const out = []; [...first, ...second].forEach(id => { if (out.length < n && !out.includes(id)) out.push(id); }); return out; };
  const A = take(work, life), B = take([...work.slice(-1), ...kids, ...life], work), Cc = take([...kids, ...life], work);
  const names = WF_PLAN_NAME[wfGroup(w.job)] || WF_PLAN_NAME[''];
  const plans = [[names[0], A], [names[1], B], [names[2], Cc]];
  const seen = new Set(), out = [];
  plans.forEach(([nm, ids]) => { const key = [...ids].sort().join(','); if (ids.length && !seen.has(key)) { seen.add(key); out.push({ name: nm, ids }); } });
  return out;
}
PHASES.wkPlan = (f => function () {
  let h = f.apply(this, arguments); const w = S.wk;
  if (w && w.payNote && w.payNote.t === w.t) h = h.replace('</h2>', `</h2><div class="dp-chance" style="margin:8px 0;font-size:18px">${w.payNote.text}</div>`);
  if (UI.wkManual || !w || !w.hand) return h;
  const plans = wfPlans(); if (plans.length < 2) return h;
  const a = h.indexOf('<div class="choice-grid">'), b = h.indexOf('<div class="row" style="justify-content:flex-end');
  if (a < 0 || b < 0) return h;
  const cards = `<p style="margin:8px 0;font-weight:700">일 말고 남는 시간과 힘은 어떻게 쓸까요? 하나를 골라요.</p><div class="answer-list">${plans.map((p, i) => {
    const on = UI.wkPlanSel === i;
    const lines = p.ids.map(id => { const d = wkCard(id); return `<span style="display:block;font-size:15px">${d.icon} ${wkFill(d.name)}${d.opp ? ` <small style="color:var(--accent)">⏳ 이번뿐${d.cost ? ` · ${won(d.cost)}` : ''}</small>` : ''}</span>`; }).join('');
    return `<button class="choice ${on ? 'on' : ''}" data-a="wkPlanPick" data-v="${i}"><b>${p.name}</b>${lines}</button>`;
  }).join('')}</div><p style="text-align:right;margin:4px 0"><button class="btn ghost small" data-a="wkManual">✋ 하나씩 직접 고르기</button></p>`;
  return (h.slice(0, a) + cards + h.slice(b)).replace(/\d개 더 골라요/, '올해 계획을 하나 골라요').replace(/<p class="muted">\d년 동안 무엇에 힘을 쏟을까요\? \d개를 골라요\./, '<p class="muted">');
})(PHASES.wkPlan);
ACTIONS.wkPlanPick = v => { const p = wfPlans()[+v]; if (!p) return; UI.wkPlanSel = +v; UI.wkPick = [...p.ids]; refreshPlay(); };
ACTIONS.wkManual = () => { UI.wkManual = true; UI.wkPlanSel = null; UI.wkPick = []; refreshPlay(); };
wkDeal = (f => function () { UI.wkPlanSel = null; UI.wkManual = false; return f.apply(this, arguments); })(wkDeal);

// ---------- "큰 프로젝트"를 직업에 맞는 말로 (2026-12-10 선생님: "축구선수인데 큰 프로젝트? 다른 단어로 대체하자") ----------
const WF_PROJ_WORD = {
  sport: { n: '큰 목표', q: '이번 시즌 큰 목표를 세워 볼래요?', take: '에 도전한다', no: '이번엔 평소대로 뛴다', noMsg: '🙅 이번엔 큰 목표 대신 내 몸 상태에 맞춰 뛰기로 했다.' },
  stage: { n: '큰 무대', q: '큰 무대에 도전해 볼래요?', take: '에 도전한다', no: '이번엔 하던 무대에 집중한다', noMsg: '🙅 이번엔 큰 무대 대신 하던 무대에 집중하기로 했다.' },
  create: { n: '큰 작품', q: '큰 작품을 시작해 볼래요?', take: '을(를) 시작한다', no: '이번엔 하던 작품에 집중한다', noMsg: '🙅 이번엔 큰 작품 대신 하던 작품에 집중하기로 했다.' },
  shift: { n: '큰 임무', q: '큰 임무를 맡아 볼래요?', take: '을(를) 맡는다', no: '이번엔 맡지 않는다', noMsg: '🙅 이번엔 큰 임무 대신 늘 하던 일에 집중하기로 했다.' },
  shop: { n: '큰 도전', q: '가게에 큰 도전을 해 볼래요?', take: '에 도전한다', no: '이번엔 하던 대로 한다', noMsg: '🙅 이번엔 큰 도전 대신 하던 대로 가게를 꾸리기로 했다.' },
};
// 직업 무리에 맞는 일(어느 직업에나 쓰던 '팀 프로젝트'·'일하는 방법 바꾸기' 대신)
const WF_PROJ_MORE = {
  sport: [[0, '새 기술 하나를 시즌 안에 완성하기'], [0, '한 시즌 모든 경기 출전하기'], [1, '유소년 선수 멘토 되기'], [1, '팀 주장단 맡기'], [2, '해외 리그 단기 도전'], [2, '시즌 최우수 선수 도전'], [3, '은퇴 전 마지막 우승 도전']],
  stage: [[0, '첫 단독 무대 열기'], [0, '새 장르 무대 도전'], [1, '전국 순회 공연'], [1, '해외 무대 초청 공연'], [2, '내 이름을 건 큰 공연'], [3, '후배들과 함께하는 기념 공연']],
  create: [[0, '새 장르 작품 도전'], [0, '공모전 대상 도전'], [1, '긴 시리즈 작품 시작'], [1, '다른 작가와 함께 만드는 작품'], [2, '내 작품 전시회 열기'], [3, '평생 작업을 모은 작품집']],
};
wkProjPick = (f => function () {
  const w = S.wk, g = wfGroup(w.job), more = WF_PROJ_MORE[g];
  if (!more) return f.apply(this, arguments);
  const done = w.projDone || [];
  let own = (WK_PROJECT[w.job] || []).filter(n => !done.includes(n));
  if (w.job === 'athlete') {
    if (w.level >= 2) own = own.filter(n => n !== '국가대표 선발전');
    own = own.concat(S.flags && S.flags.sportBaseball ? ['시즌 3할 타율 도전'] : S.flags && S.flags.sportSoccer ? ['시즌 10골 도전'] : []).filter(n => !done.includes(n));
  }
  const pool = shuffle(own).slice(0, 1).concat(shuffle(more.filter(([lv, n]) => w.level >= lv && !done.includes(n) && !(n.includes('해외') && typeof wpAbroad === 'function' && wpAbroad())).map(x => x[1])));
  const out = pool.slice(0, 2);
  return out.length ? out : ['시즌 우승 도전'];
})(wkProjPick);
PHASES.wkProject = (f => function () {
  let h = f.apply(this, arguments);
  const W = WF_PROJ_WORD[wfGroup(S.wk.job)]; if (!W) return h;
  return h.replace('큰 프로젝트를 맡아 볼래요?', W.q).replace(/」을\(를\) 맡는다/g, '」' + W.take).replace('이번엔 맡지 않는다', W.no);
})(PHASES.wkProject);
ACTIONS.wkProj = (f => function (v) {
  const r = f.apply(this, arguments);
  const W = WF_PROJ_WORD[wfGroup(S.wk.job)];
  if (W && v === 'no') { const m = S.rep.msgs; const i = m.lastIndexOf('🙅 이번엔 큰 프로젝트 대신 내 속도로 일하기로 했다.'); if (i >= 0) m[i] = W.noMsg; }
  return r;
})(ACTIONS.wkProj);

// ---------- '공모전'을 직업에 맞는 대회로 (2026-12-14 선생님: "요리사 하고 있는데 공모전 출품은 아니지 않나") ----------
// [이름, 이야기, 포트폴리오 한 줄]. 없는 직업은 원래대로 공모전(웹툰·작곡·디자인처럼 정말 공모전을 하는 직업).
const AWARD_WORD = {
  chef: ['요리 경연 대회 출전', '새 메뉴를 들고 요리 대회에 나갔다. 심사위원이 국물을 두 번 떠먹었다.', '🍳 요리 대회 출전'],
  baker: ['제과제빵 경연 대회 출전', '대회장에서 세 시간 동안 케이크를 쌓았다. 손이 떨렸지만 끝까지 해냈다.', '🥐 제과제빵 대회 출전'],
  smartfarm: ['농산물 품평회 출품', '내 온실에서 키운 딸기를 품평회에 냈다. 당도 측정기 숫자가 올라갔다.', '🍓 농산물 품평회 출품'],
  hairdresser: ['헤어 디자인 대회 출전', '모델 머리를 두 시간 안에 완성하는 대회에 나갔다.', '💇 헤어 대회 출전'],
  makeup: ['메이크업 경연 대회 출전', '주제에 맞춰 모델 얼굴에 이야기를 그려 넣었다.', '💄 메이크업 대회 출전'],
  architect: ['건축 설계 공모전 출품', '동네 도서관 설계안을 밤새 다듬어 냈다.', '📐 설계 공모전 출품'],
  gamedev: ['인디 게임 대회 출품', '짧은 게임을 완성해 대회에 냈다. 처음 해 본 사람들이 웃었다.', '🕹️ 게임 대회 출품'],
  ai: ['AI 경진대회 출전', '동네 문제를 푸는 AI를 만들어 대회에 나갔다.', '🤖 AI 경진대회 출전'],
  robot: ['로봇 경진대회 출전', '팀과 만든 로봇이 대회장 경기장을 끝까지 달렸다.', '🦾 로봇 대회 출전'],
};
(function () {
  const jobNow = () => S && (S.wk && !S.wk.paused ? S.wk.job : S.ya && S.ya.job && S.ya.job !== 'office' ? S.ya.job : S.dream);
  const aw = () => AWARD_WORD[jobNow()];
  const o = WK_OPP.find(x => x.id === 'o_award');
  if (o) {
    const n0 = o.name, s0 = o.story;
    Object.defineProperty(o, 'name', { configurable: true, enumerable: true, get: () => (aw() || [n0])[0] });
    Object.defineProperty(o, 'story', { configurable: true, enumerable: true, get: () => (aw() || [0, s0])[1] });
  }
  const y = YA_CARDS.find(x => x.id === 'y_contest');
  if (y) {
    const n0 = y.name, s0 = y.story, p0 = y.port;
    Object.defineProperty(y, 'name', { configurable: true, enumerable: true, get: () => (aw() || [n0])[0] });
    Object.defineProperty(y, 'story', { configurable: true, enumerable: true, get: () => (aw() || [0, s0])[1] });
    Object.defineProperty(y, 'port', { configurable: true, enumerable: true, get: () => (aw() || [0, 0, p0])[2] });
  }
})();
