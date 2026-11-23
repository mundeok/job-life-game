// 학기 미션과 체험 장면 (game.js 다음에 불러와요)
'use strict';

// ---------- 학기 미션 ----------
// 학기를 시작할 때 미션 2개 중 1개를 골라요. 학기가 끝날 때 이뤘으면 보상을 받아요.
const MISSION_REWARDS = {
  energy: { text: '다음 학기 에너지 +1', give: () => { S.energyBonus += 1; } },
  rest: { text: '건강 +3, 행복 +3', give: () => { addLife('health', 3); addLife('happy', 3); } },
  social: { text: '인간관계 +4', give: () => addLife('social', 4) },
  cash: { text: '용돈 5천 원', give: () => { S.wallet.gifts += 5000; addCash(5000); } },
  dream: { text: '꿈 능력치 +2', give: () => applyEff({ dream: 2 }) },
  ticket: { text: '행운 카드 추가 뽑기권', give: () => { if (S.luckTickets < 3) S.luckTickets++; else addLife('happy', 3); } },
};
function netAllowance() {
  const got = allowanceOf(ageOf(S.turn)) * 6;
  return got - Math.round(got * spendRate() / 1000) * 1000;
}
function makeMissions() {
  const c = [];
  const lowStat = STATS.map(x => x.id).sort((a, b) => S.stats[a] - S.stats[b])[0];
  const st = S.dream && Math.random() < 0.6 ? job(S.dream).main : (Math.random() < 0.5 ? lowStat : pick(STATS).id);
  if (S.stats[st] < 96) c.push({ type: 'stat', stat: st, target: S.stats[st] + 4, icon: '📈', text: `${statName(st)}을(를) ${S.stats[st] + 4}까지 올리기`, reward: 'rest' });
  if (energyNow() >= 3) c.push({ type: 'twoRest', icon: '😴', text: '쉬는 카드 2장 내기', reward: 'energy' });
  const fs = activeFriends();
  if (fs.length) { const fi = pick(fs), f = S.friends[fi]; if (f.score < 94) c.push({ type: 'friend', friend: fi, target: f.score + 6, icon: '💛', text: `${f.name}와(과) 우정 ${f.score + 6} 만들기`, reward: 'social' }); }
  c.push({ type: 'newAct', icon: '✨', text: '한 번도 안 해 본 활동 해 보기', reward: 'ticket' });
  if (S.turn >= 2) c.push({ type: 'save', target: S.wallet.cash + netAllowance() + 10000, icon: '🐷', text: `학기 말에 현금 ${won(S.wallet.cash + netAllowance() + 10000)} 넘기기`, reward: 'cash' });
  if (S.dream) c.push({ type: 'dreamTwo', icon: '🎯', text: `${statName(job(S.dream).main)} 카드 2장 내기`, reward: 'dream' });
  if (S.life.health < 62 || S.life.happy < 62) c.push({ type: 'balance', icon: '⚖️', text: '학기 말에 건강과 행복 둘 다 60 이상', reward: 'rest' });
  const last = S.lastMissionType;
  const pool = shuffle(c.filter(m => m.type !== last));
  return pool.slice(0, 2);
}
function missionDone(m) {
  if (!m) return false;
  const defs = (S.lastPicked || []).map(cardDef);
  if (m.type === 'stat') return S.stats[m.stat] >= m.target;
  if (m.type === 'twoRest') return defs.filter(d => d.rest).length >= 2;
  if (m.type === 'friend') return S.friends[m.friend].score >= m.target;
  if (m.type === 'newAct') return (S.lastPicked || []).some(c => S.counts[c.id] === 1);
  if (m.type === 'save') return S.wallet.cash >= m.target;
  if (m.type === 'dreamTwo') { const k = job(S.dream).main; return defs.filter(d => (d.st || {})[k]).length >= 2; }
  if (m.type === 'balance') return S.life.health >= 60 && S.life.happy >= 60;
  return false;
}
function checkMission() {
  const m = S.mission; if (!m) return;
  S.lastMissionType = m.type;
  if (missionDone(m)) {
    MISSION_REWARDS[m.reward].give();
    S.missionsDone = (S.missionsDone || 0) + 1;
    S.rep.msgs.push(`${m.icon} 학기 미션 성공: ${m.text}! (${MISSION_REWARDS[m.reward].text})`);
  } else {
    S.rep.msgs.push(`${m.icon} 학기 미션 "${m.text}"은(는) 아쉽게 못 이뤘다. 다음 학기에 다시 도전!`);
  }
  S.mission = null;
}
function missionBox() {
  if (S.mission) return `<div class="mission on"><b>${S.mission.icon} 이번 학기 미션</b> ${esc(S.mission.text)} <span class="muted">· 보상: ${MISSION_REWARDS[S.mission.reward].text}</span></div>`;
  const opts = S.missionOpts || [];
  if (!opts.length) return '';
  return `<div class="mission"><b>🎯 이번 학기 미션을 골라요</b>
    <div class="mission-opts">${opts.map((m, i) => `<button class="choice" data-a="missionPick" data-v="${i}">${m.icon} ${esc(m.text)}<small>보상: ${MISSION_REWARDS[m.reward].text}</small></button>`).join('')}</div></div>`;
}

// ---------- 얻는 것·잃는 것 미리 보기 (show: true 이벤트) ----------
function effPreview(e) {
  if (!e) return '';
  const up = [], down = [];
  for (const k in e.st || {}) (e.st[k] > 0 ? up : down).push(`${statIcon(k)}${statName(k)}`);
  for (const k in e.life || {}) {
    if (k === 'money') (e.life[k] > 0 ? up : down).push('💰돈');
    else (e.life[k] > 0 ? up : down).push(`${statIcon(k)}${statName(k)}`);
  }
  if (e.friend) (e.friend > 0 ? up : down).push('💛우정');
  if (e.dream) up.push('🎯꿈');
  return `<small class="gl">${up.length ? `<span class="up">얻는 것 ${up.join(' ')}</span>` : ''}${down.length ? `<span class="down">잃는 것 ${down.join(' ')}</span>` : ''}</small>`;
}

// ---------- 체험 장면 (학교급마다, 1분 안에 끝나요) ----------
// turn: 9살 2학기(3), 12살 2학기(9), 15살 2학기(15), 18살 2학기(21)
const SCENE_AT = { 3: 'shop', 9: 'budget', 15: 'jobSteps', 21: 'interview' };

const SHOP_ITEMS = [
  { id: 'note', name: '공책', icon: '📒', price: 1000, need: true },
  { id: 'pencil', name: '연필 2자루', icon: '✏️', price: 800, need: true },
  { id: 'eraser', name: '지우개', icon: '🧽', price: 500, need: true },
  { id: 'paper', name: '색종이', icon: '🟨', price: 1200, need: true },
  { id: 'jelly', name: '젤리', icon: '🍬', price: 1000 },
  { id: 'sticker', name: '반짝이 스티커', icon: '✨', price: 1500 },
  { id: 'case', name: '캐릭터 필통', icon: '👝', price: 4000 },
];
const SHOP_BUDGET = 5000;

const BUDGET_JARS = [
  { id: 'snack', name: '간식', icon: '🍙' },
  { id: 'school', name: '학용품·준비물', icon: '📐' },
  { id: 'save', name: '저축', icon: '🐷' },
  { id: 'share', name: '나눔·선물', icon: '🎁' },
];
const BUDGET_TOTAL = 30000, BUDGET_STEP = 5000;

// 직업별 일의 순서 4단계 (순서대로)
const JOB_STEPS = {
  athlete: ['몸풀기 운동', '기술 훈련', '연습 경기', '영상 보며 되돌아보기'],
  police: ['순찰 계획 확인', '동네 순찰', '시민 신고 처리', '보고서 쓰기'],
  firefighter: ['장비 점검', '출동 벨이 울리면 출동', '불 끄고 사람 구하기', '돌아와서 장비 정리'],
  smartfarm: ['센서로 온도·습도 확인', '물과 영양분 조절', '작물 수확', '판매 준비'],
  doctor: ['환자 이야기 듣기', '진찰과 검사', '병 이름 알려 주기', '치료와 약 처방'],
  biologist: ['궁금한 질문 정하기', '실험 계획 세우기', '실험하고 기록하기', '결과를 논문으로 쓰기'],
  ai: ['해결할 문제 정하기', '데이터 모으기', 'AI 학습시키기', '시험해 보고 고치기'],
  gamer: ['몸과 손목 풀기', '팀 전략 회의', '연습 경기', '경기 영상 분석'],
  creator: ['영상 주제 정하기', '대본 쓰기', '촬영하기', '편집해서 올리기'],
  webtoon: ['이야기 줄거리 짜기', '콘티 그리기', '그림 그리고 색칠', '편집자와 확인 후 올리기'],
  chef: ['재료 손질', '불 앞에서 요리', '그릇에 예쁘게 담기', '주방 정리'],
  teacher: ['수업 계획 세우기', '수업하기', '학생 활동 살펴보기', '되돌아보고 다음 수업 준비'],
  nurse: ['환자 상태 인계받기', '혈압·체온 재기', '약 챙겨 드리기', '기록 남기기'],
  socialworker: ['도움이 필요한 분 만나기', '필요한 것 함께 정하기', '도울 곳 연결하기', '잘 지내시는지 다시 살피기'],
  ceo: ['사람들의 불편함 찾기', '해결할 아이디어 정하기', '시제품 만들기', '팔아 보고 고치기'],
  lawyer: ['의뢰인 이야기 듣기', '법과 자료 찾기', '변론 준비', '법정에서 변론'],
  travel: ['여행지 마을 조사', '주민과 함께 일정 짜기', '여행 안내하기', '여행자 의견 듣기'],
  politician: ['주민 의견 듣기', '해결 방법 정하기', '법이나 정책 만들기', '결과를 주민께 알리기'],
  civil: ['민원 접수', '관련 규정 확인', '문제 처리', '결과 안내'],
  librarian: ['새 책 고르기', '책 정리와 분류', '독서 프로그램 운영', '이용자 질문에 답하기'],
  drone: ['날씨와 하늘길 확인', '드론 점검', '드론 날려 배송', '배송 기록 정리'],
};

const INTERVIEW_QS = [
  { q: '자기소개를 해 주세요.', a: [
    { t: '저는 {name}입니다. 잘 부탁드립니다.', good: false, why: '너무 짧아서 어떤 사람인지 알 수 없어요.' },
    { t: '저는 꾸준히 {top} 활동을 해 온 {name}입니다. 특히 한 가지를 끝까지 해내는 힘이 있습니다.', good: true, why: '내가 해 온 일과 강점이 함께 들어 있어 좋아요.' },
    { t: '저는 뭐든지 다 잘합니다!', good: false, why: '자신감은 좋지만 근거가 없어서 믿기 어려워요.' },
  ] },
  { q: '힘들었던 일을 어떻게 이겨 냈나요?', a: [
    { t: '힘든 일은 별로 없었습니다.', good: false, why: '누구나 어려움이 있어요. 솔직하게 말하는 게 더 좋아요.' },
    { t: '친구 탓이었지만 그냥 참았습니다.', good: false, why: '남 탓보다 내가 한 노력을 말하는 게 좋아요.' },
    { t: '대회에서 떨어진 적이 있는데, 부족한 점을 적어 보고 매일 연습해서 다음에 더 잘했습니다.', good: true, why: '어려움, 내가 한 노력, 결과가 차례로 들어 있어요.' },
  ] },
  { q: '왜 이 길을 가고 싶나요?', a: [
    { t: '{dreamWhy}', good: true, why: '경험에서 나온 이유라 진심이 느껴져요.' },
    { t: '돈을 많이 벌 수 있어서입니다.', good: false, why: '솔직하지만, 이 일을 좋아하는 이유도 함께 말하면 좋아요.' },
    { t: '부모님이 하라고 하셔서요.', good: false, why: '다른 사람의 생각보다 내 생각을 말해 보세요.' },
  ] },
];

function startScene(id) {
  S.scene = { id, step: 0, sel: [], seq: [], jars: { snack: 10000, school: 5000, save: 10000, share: 5000 }, ans: [], res: null };
  if (id === 'jobSteps') { const jid = S.dream || pick(JOBS).id; S.scene.job = jid; S.scene.order = shuffle([0, 1, 2, 3]); }
  if (id === 'interview') S.scene.order = INTERVIEW_QS.map(q => shuffle([0, 1, 2]));
  S.phase = 'scene'; save(); render();
}
function sceneFill(t) {
  const top = STATS.map(x => x.id).sort((a, b) => S.stats[b] - S.stats[a])[0];
  const topAct = { body: '운동', inquiry: '탐구', creative: '만들기와 그리기', care: '봉사', lead: '발표와 임원', detail: '기록과 정리' }[top];
  const dj = S.dream ? job(S.dream) : null;
  return fill(t).replace(/\{top\}/g, topAct).replace(/\{dreamWhy\}/g, dj ? `${dj.name} 체험을 해 보고, 사람들에게 도움이 되는 일이라는 걸 느꼈기 때문입니다.` : '여러 활동을 해 보면서 이 일이 제일 즐겁고 잘 맞는다는 걸 알았기 때문입니다.');
}
function sceneFinish(lines, eff, log) {
  applyEff(eff || {});
  lines.forEach(l => S.rep.msgs.push(l));
  if (log) S.log.push({ age: ageOf(S.turn), t: log });
  S.scene = null; endTurn();
}

const SCENE_UI = {
  shop() {
    const sc = S.scene, total = sc.sel.reduce((a, id) => a + SHOP_ITEMS.find(x => x.id === id).price, 0), left = SHOP_BUDGET - total;
    return `<div class="card event-card"><div class="ic">🏪</div><h2>체험: 문구점 심부름</h2>
      <p>부모님이 ${won(SHOP_BUDGET)}을 주시며 "내일 준비물 <b>공책, 연필, 지우개, 색종이</b> 사 오렴" 하셨어요. 남는 돈으로 사고 싶은 걸 사도 될까요?</p>
      <div class="choice-grid">${SHOP_ITEMS.map(x => `<button class="choice ${sc.sel.includes(x.id) ? 'on' : ''}" data-a="sc" data-v="${x.id}"><span class="ic">${x.icon}</span>${x.name}<small>${won(x.price)}</small></button>`).join('')}</div>
      <div class="pay ${left < 0 ? 'over' : ''}">고른 물건 ${won(total)} · 남는 돈 <b>${left < 0 ? '돈이 모자라요!' : won(left)}</b></div>
      <button class="btn orange" data-a="scDone" ${left < 0 || !sc.sel.length ? 'disabled' : ''}>계산하기</button></div>`;
  },
  budget() {
    const sc = S.scene, sum = Object.values(sc.jars).reduce((a, b) => a + b, 0), rest = BUDGET_TOTAL - sum;
    return `<div class="card event-card"><div class="ic">📒</div><h2>체험: 한 달 용돈 계획 세우기</h2>
      <p>이번 달 용돈은 ${won(BUDGET_TOTAL)}이에요. 네 칸에 나눠 담아 보세요. 이 계획이 앞으로 용돈 쓰는 습관이 돼요.</p>
      <div class="jars">${BUDGET_JARS.map(j => `<div class="jar"><span class="ic">${j.icon}</span><b>${j.name}</b><span class="amt">${won(sc.jars[j.id])}</span>
        <div class="row"><button class="btn small ghost" data-a="sc" data-v="${j.id}:-1" ${sc.jars[j.id] <= 0 ? 'disabled' : ''}>−</button><button class="btn small ghost" data-a="sc" data-v="${j.id}:1" ${rest <= 0 ? 'disabled' : ''}>+</button></div></div>`).join('')}</div>
      <div class="pay">${rest === 0 ? '✅ 모두 나눠 담았어요' : `아직 ${won(rest)}이 남았어요`}</div>
      <button class="btn orange" data-a="scDone" ${rest !== 0 ? 'disabled' : ''}>이렇게 계획한다</button></div>`;
  },
  jobSteps() {
    const sc = S.scene, j = job(sc.job), steps = JOB_STEPS[sc.job] || JOB_STEPS.teacher;
    return `<div class="card event-card"><div class="ic">${j.icon}</div><h2>체험: ${j.name}의 하루</h2>
      <p>${j.name}은(는) 하루에 이런 일을 해요. <b>일하는 순서대로</b> 눌러 보세요.</p>
      <div class="answer-list">${sc.order.map(i => { const n = sc.seq.indexOf(i);
        return `<button class="choice ${n >= 0 ? 'on' : ''}" data-a="sc" data-v="${i}" ${n >= 0 ? 'disabled' : ''}>${n >= 0 ? `<b>${n + 1}.</b> ` : ''}${steps[i]}</button>`; }).join('')}</div>
      <div class="row" style="justify-content:center"><button class="btn ghost" data-a="sc" data-v="reset" ${sc.seq.length ? '' : 'disabled'}>다시 고르기</button>
      <button class="btn orange" data-a="scDone" ${sc.seq.length === 4 ? '' : 'disabled'}>확인</button></div></div>`;
  },
  interview() {
    const sc = S.scene, q = INTERVIEW_QS[sc.step], picked = sc.ans[sc.step];
    return `<div class="card event-card"><div class="ic">🎙️</div><h2>체험: 면접 연습 ${sc.step + 1} / ${INTERVIEW_QS.length}</h2>
      <div class="bubble">면접관: "${q.q}"</div>
      <p class="muted">어떤 대답이 나를 가장 잘 보여 줄까요?</p>
      <div class="answer-list">${sc.order[sc.step].map(i => { const a = q.a[i];
        const cls = picked == null ? '' : (a.good ? 'right' : (picked === i ? 'wrong' : ''));
        return `<button class="choice ${cls}" data-a="sc" data-v="${i}" ${picked != null ? 'disabled' : ''}>${esc(sceneFill(a.t))}${picked != null && (a.good || picked === i) ? `<small>${a.good ? '👍' : '🤔'} ${a.why}</small>` : ''}</button>`; }).join('')}</div>
      ${picked != null ? `<button class="btn orange" data-a="scDone">${sc.step + 1 < INTERVIEW_QS.length ? '다음 질문' : '면접 끝'}</button>` : ''}</div>`;
  },
};

function sceneAct(v) {
  const sc = S.scene;
  if (sc.id === 'shop') { const i = sc.sel.indexOf(v); if (i >= 0) sc.sel.splice(i, 1); else sc.sel.push(v); }
  if (sc.id === 'budget') { const [k, d] = v.split(':'); sc.jars[k] = Math.max(0, sc.jars[k] + (+d) * BUDGET_STEP); }
  if (sc.id === 'jobSteps') { if (v === 'reset') sc.seq = []; else if (sc.seq.length < 4) sc.seq.push(+v); }
  if (sc.id === 'interview') { if (sc.ans[sc.step] == null) sc.ans[sc.step] = +v; }
  save(); refreshPlay();
}
function sceneDone() {
  const sc = S.scene;
  if (sc.id === 'shop') {
    const items = sc.sel.map(id => SHOP_ITEMS.find(x => x.id === id));
    const total = items.reduce((a, x) => a + x.price, 0), left = SHOP_BUDGET - total;
    const missing = SHOP_ITEMS.filter(x => x.need && !sc.sel.includes(x.id));
    const extra = items.filter(x => !x.need);
    const lines = [`🏪 문구점 심부름: ${items.map(x => x.name).join(', ')}을(를) 사고 ${won(left)}이 남았다.`];
    const eff = { st: {}, life: {} };
    if (!missing.length) { eff.flag = 'shopPerfect'; eff.st.detail = 3; lines.push('📝 준비물을 하나도 빠뜨리지 않았다!'); }
    else { eff.st.detail = 1; lines.push(`😅 ${missing.map(x => x.name).join(', ')}을(를) 빠뜨려서 다시 다녀왔다. 다음엔 목록을 적어 가기로 했다.`); }
    if (extra.length) { eff.life.happy = 2; lines.push(`${extra[0].icon} 남는 돈으로 ${extra.map(x => x.name).join(', ')}을(를) 샀다.`); }
    else { eff.st.care = 1; lines.push('🪙 남은 돈은 부모님께 그대로 돌려드렸다. 믿음직하다는 칭찬을 들었다.'); }
    return sceneFinish(lines, eff, '🏪 첫 혼자 장보기');
  }
  if (sc.id === 'budget') {
    const j = sc.jars, eff = { st: { detail: 2 }, life: {} }, lines = [`📒 한 달 용돈 계획: 간식 ${won(j.snack)}, 학용품 ${won(j.school)}, 저축 ${won(j.save)}, 나눔 ${won(j.share)}`];
    const shareRate = j.save / BUDGET_TOTAL;
    if (j.save >= 10000 && j.school >= 5000 && j.snack > 0) eff.flag = 'budgetSaver';
    S.spendRate = clamp(Math.round((0.75 - shareRate * 0.6) * 100) / 100, 0.5, 0.75);
    lines.push(j.save >= 10000 ? `🐷 계획대로 모으기로 했다. 이제 학기마다 용돈의 ${Math.round((1 - S.spendRate) * 100)}%가 남는다.` : '🐷 저축이 적어서 모이는 돈도 적을 것 같다. 그래도 계획을 세운 건 처음이다.');
    if (j.school < 5000) { eff.life.happy = -2; lines.push('📐 학용품 칸이 모자라서 준비물을 살 때 곤란했다.'); }
    if (j.snack === 0) { eff.life.happy = (eff.life.happy || 0) - 2; lines.push('🍙 간식이 하나도 없어서 조금 서운했다. 아끼는 것도 적당히!'); }
    if (j.share >= 5000) { eff.st.care = 2; lines.push('🎁 나눔 칸으로 친구 생일 선물을 샀다.'); }
    return sceneFinish(lines, eff, '📒 처음 세운 용돈 계획');
  }
  if (sc.id === 'jobSteps') {
    const ok = sc.seq.filter((v, i) => v === i).length, j = job(sc.job), steps = JOB_STEPS[sc.job] || JOB_STEPS.teacher;
    const lines = [`${j.icon} ${j.name}의 하루 순서 맞추기: 4개 중 ${ok}개를 맞혔다.`, `📋 실제 순서: ${steps.join(' → ')}`];
    discover(sc.job);
    const eff = { st: { [j.main]: 1 + ok } };
    if (ok === 4) { eff.st.detail = 2; lines.push('🎉 일하는 분이 "벌써 일을 다 아는구나!" 하고 칭찬하셨다.'); }
    return sceneFinish(lines, eff, `${j.icon} ${j.name} 일 순서 체험`);
  }
  if (sc.id === 'interview') {
    if (sc.step + 1 < INTERVIEW_QS.length) { sc.step++; save(); return refreshPlay(); }
    const good = sc.ans.filter((a, i) => INTERVIEW_QS[i].a[a].good).length;
    const lines = [`🎙️ 면접 연습: 3개 질문 중 ${good}개에 좋은 대답을 골랐다.`,
      good === 3 ? '👍 경험과 이유를 함께 말하면 진심이 전해진다는 걸 알았다.' : '📝 내 경험을 넣어 대답하는 연습을 더 해 보기로 했다.'];
    if (good >= 2) S.flags.interviewReady = true;
    if (good === 3) S.flags.interview3 = true;
    return sceneFinish(lines, { st: { lead: 1 + good, detail: 1 } }, '🎙️ 첫 면접 연습');
  }
}

Object.assign(PHASES, { scene() { return SCENE_UI[S.scene.id](); } });
Object.assign(ACTIONS, {
  missionPick(v) { S.mission = S.missionOpts[+v]; S.missionOpts = null; save(); refreshPlay(); },
  sc(v) { sceneAct(v); },
  scDone() { sceneDone(); },
});
