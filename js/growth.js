// 카드 성장, 친구 관계 단계, 다가오는 일 달력, 돌아오는 선택, 숨은 칭호·엔딩, 다음 판 해금
// (game.js, scenes.js 다음에 불러와요)
'use strict';

// ---------- 카드가 자라요 ----------
// 같은 활동을 여러 번 하면 카드 이름이 바뀌고 효과가 조금 커져요. 연달아 하면 질리는 카드(게임·놀기·쉬기)는 자라지 않아요.
const CARD_GROW = {
  sport: ['동네 축구왕', '운동장 스타'], run: ['아침 달리기꾼', '바람 같은 발'], make: ['꼬마 목수', '조립 박사'],
  garden: ['초보 농부', '텃밭 지킴이'], science: ['실험 조수', '꼬마 과학자'], read: ['도서관 단골', '책벌레'],
  coding: ['코딩 새싹', '버그 사냥꾼'], draw: ['낙서 화가', '스케치북 화가'], music: ['연습벌레', '작은 연주자'],
  cook: ['부엌 조수', '꼬마 요리사'], video: ['초보 감독', '편집 장인'], volunteer: ['봉사 새싹', '봉사 천사'],
  help: ['친절 도우미', '모두의 도우미'], speech: ['또박또박 발표자', '무대 체질'], council: ['든든한 임원', '학급의 기둥'],
  diary: ['일기 친구', '기록 장인'], budget: ['용돈 관리자', '알뜰 회계사'], tidy: ['정리 새싹', '정리의 달인'],
  study: ['문제집 도전자', '공부 습관왕'], walkpet: ['산책 친구', '최고의 보호자'],
};
const GROW_AT = [4, 9];          // 4번 하면 2단계, 9번 하면 3단계
const GROW_MULT = [1, 1.1, 1.2]; // 단계별 효과 배율
function cardLevel(id) {
  if (!CARD_GROW[id]) return 0;
  const n = S.counts[id] || 0;
  return n >= GROW_AT[1] ? 2 : n >= GROW_AT[0] ? 1 : 0;
}
function cardGrowName(id) { const lv = cardLevel(id); return lv ? CARD_GROW[id][lv - 1] : ''; }
function checkGrow(id, before) {
  const lv = cardLevel(id);
  if (lv > before) {
    const d = cardDef({ type: 'act', id });
    note(`⬆️ ${d.icon} ${d.name} 카드가 "${CARD_GROW[id][lv - 1]}"(으)로 자랐어요! 효과가 커져요.`);
    if (lv === 2) S.log.push({ age: ageOf(S.turn), t: `⬆️ ${CARD_GROW[id][1]}` });
  }
}

// ---------- 친구 관계 단계 ----------
const FRIEND_STAGES = [
  { min: 0, name: '아는 사이', icon: '🙂' },
  { min: 40, name: '친구', icon: '😊' },
  { min: 60, name: '친한 친구', icon: '🤗' },
  { min: 80, name: '단짝', icon: '💞' },
];
function friendStage(score) { let st = FRIEND_STAGES[0]; for (const x of FRIEND_STAGES) if (score >= x.min) st = x; return st; }
function friendStageNote(f, before) {
  const a = friendStage(before), b = friendStage(f.score);
  if (b.min > a.min) {
    note(`${b.icon} ${f.name}와(과) ${b.name}이(가) 됐어요!`);
    if (b.min >= 80) S.log.push({ age: ageOf(Math.max(0, S.turn)), t: `💞 ${f.name}와(과) 단짝` });
  }
}

// ---------- 다가오는 일 달력 ----------
function calendarOf(t) {
  if (t >= TURNS) return [];
  const age = ageOf(t), sem = semOf(t), out = [];
  if (sem === 1 && t > 0) out.push('🧧 설날 세뱃돈');
  if (age === 10 && sem === 1) out.push('💌 타임캡슐');
  if (age === 11 && sem === 1) out.push('🎯 꿈 카드');
  if (age === 14 && sem === 1) out.push('🏫 중학교 입학');
  if (age === 14 && sem === 2) out.push('🗺️ 자유학기제');
  if (age === 15 && sem === 1) out.push('🎒 동아리 고르기');
  if (age === 16 && sem === 2) out.push('🏫 고등학교 고르기');
  if (age === 17) out.push('📋 고교학점제 과목 고르기');
  if (age === 19 && sem === 1) out.push('🎆 마지막 축제');
  if (age >= 14 && sem === 2) out.push('📝 기말고사');
  const sc = SCENE_AT[t];
  if (sc) out.push({ shop: '🏪 체험: 문구점 심부름', budget: '📒 체험: 용돈 계획', jobSteps: '🧑‍🔧 체험: 직업 일 순서', interview: '🎙️ 체험: 면접 연습' }[sc]);
  for (const L of LIMITED) {
    if (L.p < 0.6) continue;
    let ok = false; try { ok = L.when(S, age, sem); } catch (e) {}
    if (ok) out.push(`${L.icon} ${L.name}`);
  }
  if (LUCK_AT[t]) out.push(`🎓 ${LUCK_AT[t]} · 행운 카드`);
  return [...new Set(out)];
}
function calendarBox() {
  const now = calendarOf(S.turn), next = calendarOf(S.turn + 1);
  if (!now.length && !next.length) return '';
  return `<div class="calendar"><b>📅 다가오는 일</b>
    ${now.length ? `<div><span class="when">이번 학기</span> ${now.join(' · ')}</div>` : ''}
    ${next.length ? `<div><span class="when">다음 학기</span> ${next.join(' · ')}</div>` : ''}</div>`;
}

// ---------- 숨은 칭호와 숨은 엔딩 ----------
const HIDDEN_ENDINGS = [
  { id: 'promise', icon: '💌', name: '10살의 약속', cond: () => S.capsule && S.dream === S.capsule.job && canDo(job(S.dream)),
    text: '10살 때 타임캡슐에 적은 꿈을 그대로 지켜 냈어요. 어린 내가 지금의 나를 보면 얼마나 기뻐할까요?' },
  { id: 'firstDream', icon: '🧸', name: '처음 그 꿈', cond: () => S.childDream && S.childDream === S.dream && canDo(job(S.dream)),
    text: '아주 어릴 때부터 품어 온 꿈에 도전할 준비가 됐어요. 오래 간직한 꿈은 힘이 세요.' },
  { id: 'roundabout', icon: '🧭', name: '돌고 돌아 찾은 길', cond: () => S.dreamChanges >= 3 && S.dream && canDo(job(S.dream)),
    text: '꿈이 여러 번 바뀌었지만, 그 덕분에 정말 나에게 맞는 길을 찾았어요. 헤맨 시간도 모두 내 것이에요.' },
  { id: 'friendship', icon: '💞', name: '우정 엔딩', cond: () => { const a = S.friends.filter(f => !f.moved); return a.length >= 2 && a.every(f => f.score >= 80); },
    text: '함께 자란 친구들이 모두 단짝이 됐어요. 어디에 가든 서로를 응원할 거예요.' },
  { id: 'planner', icon: '🗓️', name: '계획왕 엔딩', cond: () => (S.missionsDone || 0) >= 16,
    text: '학기마다 목표를 세우고 해냈어요. 작은 계획이 모여 큰 힘이 됐어요.' },
  { id: 'harvest', icon: '🌾', name: '뿌린 대로 거둔 삶', cond: () => (S.backSeen || 0) >= 4,
    text: '예전에 한 좋은 선택들이 하나씩 돌아와 나를 도와줬어요. 작은 친절과 노력은 사라지지 않아요.' },
];
function hiddenTitles(give) {
  const a = S.friends.filter(f => !f.moved);
  if (a.length && a.every(f => f.score >= 80)) give('allBest');
  if (S.flags.interview3) give('interviewKing');
  if ((S.backSeen || 0) >= 3) give('harvestTitle');
  if (Object.keys(CARD_GROW).filter(id => cardLevel(id) === 2).length >= 2) give('cardMaster');
  if (S.seen.catHome) give('catGuard');
  if (S.seen.inventNews) give('littleInventor');
  if (S.life.health >= 70 && S.life.happy >= 70 && S.life.social >= 70) give('balance3');
  if (S.flags.shopPerfect && S.flags.budgetSaver) give('moneySense');
}
function pickEnding() {
  const e = HIDDEN_ENDINGS.find(x => { try { return x.cond(); } catch (err) { return false; } });
  if (!e) return null;
  B.endings = B.endings || {};
  S.endingNew = !B.endings[e.id];
  B.endings[e.id] = true; saveBook();
  return e.id;
}
function endingCard() {
  if (!S.ending) return '';
  const e = HIDDEN_ENDINGS.find(x => x.id === S.ending);
  return `<div class="card ending-card"><div class="ic">${e.icon}</div><h2>🔓 숨은 엔딩: ${e.name}${S.endingNew ? ' 🆕' : ''}</h2><p>${e.text}</p></div>`;
}
function endingBook() {
  const got = B.endings || {};
  return `<h3 style="margin-top:20px">🔓 숨은 엔딩 ${HIDDEN_ENDINGS.filter(e => got[e.id]).length} / ${HIDDEN_ENDINGS.length}</h3>
    <div class="title-list">${HIDDEN_ENDINGS.map(e => got[e.id] ? `<div class="title-item got"><b>${e.icon} ${e.name}</b>${e.text}</div>` : '<div class="title-item"><b>???</b>어떤 삶을 살면 열릴까요?</div>').join('')}</div>`;
}

// ---------- 다음 판 해금 ----------
const UNLOCKS = [
  { id: 'startMoney', icon: '🐷', name: '시작 용돈 3만 원', need: '한 판을 끝까지 하기', ok: () => (B.done || 0) >= 1 },
  { id: 'pickRegion', icon: '🗺️', name: '태어날 곳 고르기', need: '직업 도감 8개 채우기', ok: () => Object.keys(B.jobs).length >= 8 },
  { id: 'luck2', icon: '🎁', name: '탄생 행운 카드 2번 뽑기', need: '칭호 8개 모으기', ok: () => Object.keys(B.titles).length >= 8 },
  { id: 'extraCard', icon: '🃏', name: '성격 카드 1장 더', need: '숨은 엔딩 1개 찾기', ok: () => Object.keys(B.endings || {}).length >= 1 },
];
function unlockedList() { return UNLOCKS.filter(u => u.ok()); }
function bonusSetupBody(st) {
  const list = unlockedList();
  const locked = UNLOCKS.filter(u => !u.ok());
  return `<div class="card"><h2>🔓 이번 판 보너스를 하나 골라요</h2>
    <p class="muted">지난 판들에서 모은 도감과 칭호 덕분에 열린 보너스예요.</p>
    <div class="choice-grid">${list.map(u => `<button class="choice ${st.bonus === u.id ? 'on' : ''}" data-a="bonusPick" data-v="${u.id}"><span class="ic">${u.icon}</span>${u.name}</button>`).join('')}</div>
    ${st.bonus === 'pickRegion' ? `<h3 style="margin-top:14px">어디에서 태어날까요?</h3><div class="choice-grid">${REGIONS.map(r => `<button class="choice ${st.region === r.id ? 'on' : ''}" data-a="regionPick" data-v="${r.id}"><span class="ic">${r.icon}</span>${r.name}</button>`).join('')}</div>` : ''}
    ${locked.length ? `<p class="muted" style="font-size:15px;margin-top:14px">아직 잠긴 보너스: ${locked.map(u => `${u.icon} ${u.name}(${u.need})`).join(' · ')}</p>` : ''}
    <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" data-a="bonusGo" ${st.bonus && (st.bonus !== 'pickRegion' || st.region) ? '' : 'disabled'}>태어나기</button></div></div>`;
}
function applyBonus(setup) {
  const b = setup.bonus; if (!b) return;
  S.bonus = b;
  if (b === 'startMoney') { S.wallet.cash += 30000; S.wallet.gifts += 30000; }
  if (b === 'luck2') S.birthLuck2 = true;
  if (b === 'extraCard') { const c = pick(Object.keys(CARDS).filter(k => !S.cards.includes(k))); S.cards.push(c); S.startCards = S.cards.length; }
  S.log.push({ age: 0, t: `🔓 보너스: ${UNLOCKS.find(u => u.id === b).name}` });
}

Object.assign(ACTIONS, {
  bonusPick(v) { UI.setup.bonus = v; renderSetup(); },
  regionPick(v) { UI.setup.region = v; renderSetup(); },
  bonusGo() { newGame(UI.setup); UI.screen = 'game'; render(); },
});
