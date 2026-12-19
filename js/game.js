// 직업 인생게임 - 성장기 시제품 (8~19살, 한 학기 = 1턴, 24턴)
'use strict';

const SAVE_KEY = 'jlg_save_v3';
const BOOK_KEY = 'jlg_book_v1';
const TURNS = 24;
const HAND = 6;          // 학기마다 받는 활동 카드 수
const ACT_SCALE = 0.62;   // 기본 활동·꿈 경험 카드 효과 배율
const OPP_SCALE = 0.7;    // 기회 카드 효과 배율
const LUCK_AT = { 11: '초등학교 졸업', 17: '중학교 졸업', 23: '고등학교 졸업' }; // 이 턴이 끝나면 행운 카드

const $app = document.getElementById('app');
let S = null;          // 현재 게임 상태 (저장됨)
let B = loadBook();    // 여러 판에 걸쳐 남는 도감
let UI = {};           // 저장하지 않는 화면 상태

// ---------- 저장 ----------
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function loadSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
function loadBook() {
  let b = null;
  try { b = JSON.parse(localStorage.getItem(BOOK_KEY)); } catch (e) {}
  return Object.assign({ jobs: {}, titles: {}, quiz: 0, plays: 0 }, b || {});
}
function saveBook() { try { localStorage.setItem(BOOK_KEY, JSON.stringify(B)); } catch (e) {} }

// ---------- 도우미 ----------
const rnd = n => Math.floor(Math.random() * n);
const pick = arr => arr[rnd(arr.length)];
const shuffle = arr => arr.slice().sort(() => Math.random() - 0.5);
const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
const statName = id => (STATS.find(x => x.id === id) || LIFE.find(x => x.id === id) || {}).name || id;
const statIcon = id => (STATS.find(x => x.id === id) || LIFE.find(x => x.id === id) || {}).icon || '';
const job = id => JOBS.find(j => j.id === id) || HIDDEN_JOBS.find(j => j.id === id);
const actOf = id => ACTIVITIES.find(a => a.id === id);
const limOf = id => { const d = LIMITED.find(a => a.id === id); return d && typeof limVer === 'function' ? limVer(d) : d; }; // limVer: again.js(다시 뽑혀도 할 일이 달라지는 카드)
const cardDef = c => c.type === 'lim' ? limOf(c.id) : (typeof stageAct === 'function' ? stageAct(actOf(c.id)) : actOf(c.id));
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hasCard = c => S.cards.includes(c);
const hasCombo = (a, b) => hasCard(a) && hasCard(b);
function toast(t) {
  const el = document.getElementById('toast');
  el.textContent = t; el.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200);
}
function ageOf(turn) { return 8 + Math.floor(turn / 2); }
function semOf(turn) { return (turn % 2) + 1; }
function schoolLabel(age) {
  if (age <= 13) return `초등학교 ${age - 7}학년`;
  if (age <= 16) return `중학교 ${age - 13}학년`;
  return `고등학교 ${age - 16}학년`;
}
function semTag(age, sem) {
  if (age === 14) return '자유학기제';
  if (age === 19) return '고3 · 진로 결정';
  if (sem === 1 && (age === 13 || age === 16 || age === 18)) return '수학여행 학기';
  return sem === 1 ? '봄 학기' : '가을 학기';
}
function avatar(age) { return age <= 9 ? '🧒' : age <= 13 ? '👦' : age <= 16 ? '🧑' : '🧑‍🎓'; }
function fill(text, ctx) {
  ctx = ctx || {};
  const fi = ctx.friend != null ? ctx.friend : (S.cur && S.cur.friend != null ? S.cur.friend : 0);
  const f = S.friends[fi];
  return String(text)
    .replace(/\{name\}/g, S.name)
    .replace(/\{friend\}/g, f ? f.name : '친구')
    .replace(/\{friendDream\}/g, f ? job(f.dream).name : '')
    .replace(/\{dream\}/g, S.dream ? job(S.dream).name : '꿈')
    .replace(/\{vac\}/g, () => (typeof VAC_TURNS !== 'undefined' && VAC_TURNS[S.turn]) || '방학')
    .replace(/\{grade\}/g, () => (typeof COUNSEL_TURNS !== 'undefined' && COUNSEL_TURNS[S.turn]) || '')
    .replace(/\{counsel\}/g, () => typeof counselText === 'function' ? counselText() : '')
    .replace(/\{hope\}/g, S.parentHope ? job(S.parentHope).name : '')
    .replace(/\{talent\}/g, S.talent ? statName(S.talent) : '')
    .replace(/\{alt\}/g, () => { const a = typeof altJob === 'function' && altJob(); return a ? a.name : ''; })
    .replace(/\{pet\}/g, S.pet || '반려동물')
    .replace(/\{job\}/g, ctx.job ? job(ctx.job).name : '')
    .replace(/\{item\}/g, S.cur && S.cur.item ? `${S.cur.itemIcon} ${S.cur.item}` : '')
    .replace(/\{price\}/g, S.cur && S.cur.itemPrice ? won(S.cur.itemPrice) : '')
    .replace(/\{gift\}/g, S.cur && S.cur.gift ? won(S.cur.gift) : '')
    .replace(/\{cash\}/g, won(S.wallet.cash))
    .replace(/\{goal\}/g, S.goal ? `${S.goal.icon} ${S.goal.name}` : '');
}
// 금액을 "12만 6천 원"처럼 읽기 쉽게
function won(n) {
  n = Math.round(n || 0);
  if (n === 0) return '0원';
  const neg = n < 0; n = Math.abs(n);
  const eok = Math.floor(n / 100000000), man = Math.floor(n % 100000000 / 10000), rest = n % 10000;
  let s = eok ? `${eok.toLocaleString('ko-KR')}억` : '';
  if (man) s += `${s ? ' ' : ''}${man.toLocaleString('ko-KR')}만`;
  if (eok) return `${neg ? '-' : ''}${s} 원`.replace(/ /g, '\u00A0');
  const ch = Math.floor(rest / 1000), r = rest % 1000;
  if (ch) s += `${s ? ' ' : ''}${ch}천`;
  if (r) s += `${s ? ' ' : ''}${r}`;
  return `${neg ? '-' : ''}${s} 원`.replace(/ /g, '\u00A0'); // 금액 중간에서 줄이 바뀌지 않게(붙는 빈칸)
}
function allowanceOf(age) {
  const m = (ALLOWANCE.find(a => age <= a.maxAge) || ALLOWANCE[ALLOWANCE.length - 1]).monthly;
  const k = typeof econOf === 'function' ? econOf().mult : 1;
  return Math.round(m * k / 1000) * 1000;
}
function addCash(v) {
  if (!v) return;
  S.wallet.cash = Math.max(0, S.wallet.cash + v);
  if (S.rep) S.rep.cash = (S.rep.cash || 0) + v;
}
// 현금이 모자라면 통장에서 꺼내 낸다(2026-11-25). 남은 모자란 돈을 돌려준다.
function canPay(c) { return S.wallet.cash + S.wallet.savings >= c; }
function payFrom(c) {
  if (!c || c <= 0) return 0;
  const a = Math.min(c, S.wallet.cash); addCash(-a);
  const b = Math.min(c - a, S.wallet.savings);
  if (b > 0) { S.wallet.savings -= b; if (S.rep) S.rep.stories.push(`🏦 현금이 모자라 통장에서 ${won(b)}을 꺼냈다.`); }
  return c - a - b;
}
function netWorth() { return S.wallet.cash + S.wallet.savings + (S.wallet.house || 0) - (S.wallet.debt || 0); }
function discover(id) {
  if (!id) return false;
  const isNew = !B.jobs[id];
  B.jobs[id] = true; saveBook();
  if (isNew) note(`📘 직업 도감에 "${job(id).name}" 등록!`);
  return isNew;
}
function note(t) { if (S && S.rep) S.rep.notes.push(t); }
function newRep() { return { stories: [], msgs: [], notes: [], st: {}, life: {} }; }

// ---------- 능력치 변화 ----------
function mult(stat) {
  let m = 1;
  if (stat === 'detail' && hasCard('careful')) m += 0.15;
  if (stat === 'detail' && hasCard('neat')) m += 0.15;
  if (stat === 'lead' && hasCard('active')) m += 0.15;
  if (stat === 'inquiry' && hasCard('calm')) m += 0.15;
  if ((stat === 'inquiry' || stat === 'creative') && hasCard('curious')) m += 0.1;
  if (stat === 'care' && hasCard('warm')) m += 0.15;
  if (stat === 'creative' && hasCard('imaginative')) m += 0.15;
  if (stat === 'inquiry' && hasCombo('curious', 'neat')) m += 0.2;
  m = Math.min(m, 1.3); // 성격 카드 보너스는 모두 합쳐 +30%까지
  if (stat === S.talent) m *= (S.genius && !S.talentSleep) ? 1.6 : 1.25;
  if (S.life.happy < 30) m *= 0.8;
  return m;
}
// 높을수록 천천히 오른다: 0~39 그대로, 40~69는 70%, 70~84는 40%, 85 이상은 20%
function slow(v) { return v < 40 ? 1 : v < 70 ? 0.7 : v < 85 ? 0.4 : 0.2; }
// 삶의 지표도 높을수록 덜 오른다: 0~59 그대로, 60~74는 70%, 75~89는 40%, 90 이상은 20%
function lifeSlow(v) { return v < 60 ? 1 : v < 75 ? 0.7 : v < 90 ? 0.4 : 0.2; }
// 학기마다 지표가 조금씩 줄어든다. 높을수록 더 줄어서 늘 꽉 차 있지는 않는다.
function lifeDrop(v, base) { return base + (v >= 85 ? 3 : v >= 70 ? 2 : v >= 55 ? 1 : 0); }
function addStat(stat, v, extra = 1) {
  if (!v) return;
  const before = S.stats[stat];
  let gain = v;
  if (v > 0) {
    const x = v * mult(stat) * extra * slow(before);
    gain = Math.floor(x) + (Math.random() < x - Math.floor(x) ? 1 : 0);
  }
  S.stats[stat] = clamp(before + gain);
  const d = S.stats[stat] - before;
  if (S.rep && d) S.rep.st[stat] = (S.rep.st[stat] || 0) + d;
}
function addLife(k, v) {
  if (!v) return;
  if (k === 'money') {
    const amt = v * LIFE_MONEY_WON;
    if (amt > 0) { S.wallet.gifts += amt; addCash(amt); } else { S.wallet.spent += -amt; payFrom(-amt); }
    return;
  }
  if (k === 'happy' && v < 0 && hasCard('funny')) v = Math.ceil(v / 2);
  const before = S.life[k];
  if (v > 0) { const x = v * lifeSlow(before); v = Math.floor(x) + (Math.random() < x - Math.floor(x) ? 1 : 0); if (!v) return; }
  S.life[k] = clamp(before + v, 0, k === 'money' ? 999 : 100);
  const d = S.life[k] - before;
  if (S.rep && d) S.rep.life[k] = (S.rep.life[k] || 0) + d;
  if (k === 'social' && v > 0 && S.rep) S.rep.socialUp = true;
}
function addFriend(i, v) {
  const f = S.friends[i]; if (!f || !v) return;
  if (v > 0 && hasCard('warm')) v = Math.round(v * 1.3);
  const before = f.score;
  f.score = clamp(f.score + v);
  if (S.rep) friendStageNote(f, before);
}
function applyEff(e, ctx = {}) {
  if (!e) return;
  for (const k in e.st || {}) addStat(k, e.st[k]);
  for (const k in e.life || {}) addLife(k, e.life[k]);
  if (e.friend) addFriend(ctx.friend != null ? ctx.friend : 0, e.friend);
  if (e.dream && S.dream) { const j = job(S.dream); addStat(j.main, e.dream); addStat(j.sub, Math.ceil(e.dream / 2)); }
  else if (e.dream) addStat(topStat(), e.dream);
  if (e.talent) addStat(S.talent, e.talent);
  if (e.energy) S.energyBonus += e.energy;
  if (e.flag) { S.flags[e.flag] = true; (S.flagAt = S.flagAt || {})[e.flag] = S.turn; if (ctx.friend != null) (S.flagFriend = S.flagFriend || {})[e.flag] = ctx.friend; }
  if (e.unflag) delete S.flags[e.unflag];
  if (e.discover) discover(e.discover);
}
function topStat() { return STATS.map(x => x.id).sort((a, b) => S.stats[b] - S.stats[a])[0]; }
function mainStatOf(def) {
  const ks = Object.keys(def.st || {}); if (!ks.length) return null;
  return ks.sort((x, y) => def.st[y] - def.st[x])[0];
}
function activeFriends() { return S.friends.map((f, i) => i).filter(i => !S.friends[i].moved); }

// ---------- 새 게임 ----------
function newGame(setup) {
  const talent = pick(STATS).id;
  const genius = Math.random() < 0.005; // 0.5%
  const place = (typeof pickPlace === 'function') ? ((setup.region && placeOf(setup.region)) || pickPlace()) : null;
  const region = place ? REGIONS.find(r => r.id === place.kind) : pick(REGIONS);
  const rare = Math.random() < 0.25;
  const fam = pick(FAMILIES.filter(f => !!f.rare === rare));
  const stats = {}; STATS.forEach(x => stats[x.id] = 8 + rnd(4));
  const life = { health: 70, happy: 65, social: 50 };
  for (const k in region.bonus) stats[k] += region.bonus[k];
  for (const k in fam.bonus) (k in stats ? stats : life)[k] += fam.bonus[k];
  if (genius) stats[talent] += 15;
  const names = shuffle(FRIEND_NAMES).filter(n => n !== setup.name).slice(0, 3);
  const friends = names.map(n => ({ name: n, dream: pick(JOBS).id, score: 40 + rnd(16) }));
  S = {
    v: 2, name: setup.name, gender: setup.gender, childDream: setup.childDream,
    cards: setup.cards.slice(), startCards: setup.cards.length, region: region.id, place, school: null, family: fam.id,
    talent, genius, talentFound: false, talentSleep: false, noTalentTurns: 0, talentActs: 0,
    stats, startStats: Object.assign({}, stats), life, friends, bf: null,
    turn: 0, energyBonus: 0, dream: null, dreamChanges: 0, dreamTurn: -1,
    counts: {}, consec: {}, streakNow: 0, maxStreak: 0, lastActs: [], recent: [],
    flags: {}, seen: {}, lastEvent: null, lastThought: -99, pet: null, capsule: null,
    luckTickets: 0, legend: false, fights: 0, fightsOk: 0,
    happySum: 0, healthSum: 0, log: [], feed: [], hand: null, kept: null, lastRep: null,
    wallet: { cash: 0, savings: 0, debt: 0, received: 0, spent: 0, donated: 0, interest: 0, gifts: 0 },
    goal: null, purchases: [], donations: 0, budgetTurn: false,
    rep: null, cur: null, phase: 'birth',
  };
  const where = place ? placeFull() : region.name;
  S.log.push({ age: 0, t: `${region.icon} ${where}에서 태어남 · ${fam.name}` });
  S.feed.push({ age: 0, sem: 0, label: '탄생', lines: [`${where}의 ${fam.name}에서 ${S.name}이(가) 태어났다.`, `${friends.map(f => f.name).join(', ')}와(과) 함께 자라게 됐다.`] });
  if (genius) S.log.push({ age: 0, t: '💎 빛나는 재능을 가지고 태어남' });
  applyBonus(setup);
  if (typeof setupRealLife === 'function') setupRealLife();
  B.plays++; saveBook();
  save();
}

// ---------- 화면 그리기 ----------
function render() {
  if (UI.screen === 'book') return renderBook(); // 시작 화면(S 없음)에서도 도감이 열리게
  if (!S || UI.screen === 'title') return renderTitle();
  if (S.phase === 'end') return renderEnd();
  if (S.phase === 'birth') return renderBirth();
  renderGame();
}

function lifeStage(state) {
  if (state.phase === 'end') return 'ending';
  if (state.phase === 'birth' || state.phase === 'child') return 'child';
  if (state.rt) return 'retired';
  if (state.wk) return 'work';
  if (state.ya) return 'prepare';
  return state.turn >= 0 ? 'school' : 'child';
}

function resumeLabel(state) {
  const stage = lifeStage(state);
  const labels = { child: '유년기', prepare: '진로 준비', work: '직업 생활', retired: '은퇴 후', ending: '한평생 돌아보기' };
  const when = stage === 'school' ? ageOf(state.turn) + '살 · ' + semOf(state.turn) + '학기' : labels[stage];
  return [state.name, when].filter(Boolean).map(esc).join(' · ');
}

function renderTitle() {
  const saved = loadSave();
  const born = '<button class="btn cover-start" data-a="start">새로 태어나기</button>';
  const chapters = [['🌱','유년기','0~7살'], ['🎒','성장기','8~19살'], ['🧭','진로 준비','20~25살'], ['💼','직업 생활','26~59살'], ['🌳','은퇴 후','60살부터']];
  $app.innerHTML = `
    <main class="life-home">
      <header class="home-bar"><span class="home-brand"><i aria-hidden="true">🌱</i> 직업의 세계</span>
        <button class="btn home-book" data-a="book">📖 도감 보기</button></header>
      <section class="life-cover" aria-labelledby="life-title"><div class="cover-copy">
        <div class="cover-kicker">직업 ${JOBS.length}개가 기다리는 마을</div>
        <h1 id="life-title">직업의 세계</h1>
        <p>이 마을에서 태어날 나는<br>어떤 어른이 될까요?</p>
        <div class="cover-actions">${saved ? '<button class="btn cover-start" data-a="continue">▶ 이어 하기</button><button class="btn cover-again" data-a="start">새로 태어나기</button>' : born}</div>
        ${saved ? `<small class="save-caption">저장한 인생 · ${resumeLabel(saved)}</small>` : ''}
      </div></section>
      <section class="life-route" aria-labelledby="route-title"><h2 id="route-title">내가 걸어갈 길</h2>
        <ol>${chapters.map(([icon, name, age]) => `<li><span aria-hidden="true">${icon}</span><div><b>${name}</b><small>${age}</small></div></li>`).join('')}</ol>
      </section>
    </main>`;
}

// 설정: 이름·성별 → 어릴 적 꿈 → 질문 5개 → 탄생
function renderSetup() {
  const st = UI.setup;
  const dots = `<div class="step-dots">${[0, 1, 2, 3, 4, 5, 6].map(i => `<i class="${st.step === 'bonus' || i <= st.step ? 'on' : ''}"></i>`).join('')}</div>`;
  let body = '';
  if (st.step === 0) {
    body = `<div class="card"><h2>나는 누구일까요?</h2>
      <div class="field"><label for="nm">이름</label><input id="nm" maxlength="8" placeholder="이름을 적어요" value="${esc(st.name || '')}"></div>
      <div class="field"><label>성별</label><div class="choice-grid">
        ${['여자', '남자'].map(g => `<button class="choice ${st.gender === g ? 'on' : ''}" data-a="gender" data-v="${g}">${g}</button>`).join('')}
      </div><small class="muted">성별은 군 복무 이벤트에만 쓰이고, 어떤 직업이든 똑같이 도전할 수 있어요.</small></div>
      <div class="row" style="justify-content:flex-end"><button class="btn" data-a="setupNext">다음</button></div></div>`;
  } else if (st.step === 1) {
    body = `<div class="card"><h2>어릴 적 꿈은 무엇인가요?</h2>
      <p class="muted">지금 떠오르는 꿈을 골라요. 엔딩에서 실제 인생과 비교해 볼 거예요.</p>
      <div class="choice-grid">
        ${JOBS.map(j => `<button class="choice ${st.childDream === j.id ? 'on' : ''}" data-a="childDream" data-v="${j.id}"><span class="ic">${j.icon}</span>${j.name}</button>`).join('')}
        <button class="choice ${st.childDream === 'none' ? 'on' : ''}" data-a="childDream" data-v="none"><span class="ic">❓</span>아직 몰라요</button>
      </div>
      <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" data-a="setupNext" ${st.childDream ? '' : 'disabled'}>다음</button></div></div>`;
  } else if (st.step === 'bonus') {
    body = bonusSetupBody(st);
  } else {
    const qi = st.step - 2, q = QUESTIONS[qi];
    body = `<div class="card"><p class="muted">"나는 이런 아이" 질문 ${qi + 1} / ${QUESTIONS.length}</p><h2>${q.q}</h2>
      <div class="answer-list">${q.a.map((a, i) => `<button class="choice" data-a="answer" data-v="${i}">${a.t}</button>`).join('')}</div></div>`;
  }
  $app.innerHTML = `<div class="screen">${dots}${body}</div>`;
  const nm = document.getElementById('nm'); if (nm) { nm.addEventListener('input', e => st.name = e.target.value.trim()); nm.addEventListener('focus', () => setTimeout(() => nm.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300)); }
}

function renderBirth() {
  const r = REGIONS.find(x => x.id === S.region), f = FAMILIES.find(x => x.id === S.family);
  $app.innerHTML = `<div class="screen center">
    <h1>👶 ${esc(S.name)}이(가) 태어났어요!</h1>
    <div class="reveal" style="text-align:left">
      <div class="card"><div class="big-ic">${r.icon}</div><h3>태어난 곳: ${typeof placeFull === 'function' ? placeFull() : r.name}</h3><p class="muted">${r.icon} ${r.name} 동네 · ${(typeof placeDesc === 'function' && placeDesc()) || r.desc}</p></div>
      <div class="card"><div class="big-ic">🏠</div><h3>${f.name}</h3><p class="muted">가족과 함께 자라며 첫 경험을 쌓아요.</p></div>
      <div class="card"><div class="big-ic">🃏</div><h3>나의 성격 카드</h3>
        <div class="chips">${S.cards.map(c => `<span class="chip">${CARDS[c].icon} ${CARDS[c].name}</span>`).join('')}</div>
        <p class="muted" style="font-size:15px;margin-top:8px">${S.cards.map(c => CARDS[c].desc).join(' · ')}</p></div>
      <div class="card"><div class="big-ic">👫</div><h3>함께 자랄 친구들</h3>
        ${S.friends.map(fr => `<div>${fr.name} <span class="muted">· 꿈: ${job(fr.dream).name}</span></div>`).join('')}</div>
    </div>
    ${S.genius ? `<div class="card" style="border:3px solid var(--legend);background:#fff6dc;margin-bottom:16px"><h2>💎 빛나는 재능!</h2><p>0.5% 확률의 특별한 재능! 쓰지 않으면 잠들어요.</p></div>` : ''}
    <p class="muted">숨은 재능이 하나 있어요. 어떤 재능인지는 살면서 발견하게 돼요.</p>
    <button class="btn orange" data-a="birthLuck">🎁 탄생 행운 카드 뽑기</button>
  </div>`;
}

function hexSvg(cur, start) {
  const cx = 150, cy = 140, R = 100;
  const pt = (i, v) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; };
  const poly = vals => STATS.map((x, i) => pt(i, clamp(vals[x.id]) / 100).join(',')).join(' ');
  const rings = [0.4, 0.7, 1].map(r => `<polygon points="${STATS.map((x, i) => pt(i, r).join(',')).join(' ')}" fill="none" stroke="#e2ddd1"/>`).join('');
  const axes = STATS.map((x, i) => { const [px, py] = pt(i, 1); return `<line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="#e2ddd1"/>`; }).join('');
  const d = (S.lastRep && S.lastRep.st) || {};
  const labels = STATS.map((x, i) => {
    const [px, py] = pt(i, 1.24);
    return `<text x="${px}" y="${py}" text-anchor="middle" font-size="13" fill="#23302b" font-weight="700">${x.icon}${x.short}</text>
            <text x="${px}" y="${py + 15}" text-anchor="middle" font-size="12" fill="#5d6b65">${cur[x.id]}${!start && d[x.id] > 0 ? ` <tspan fill="#3a8d5c" font-weight="700">+${d[x.id]}</tspan>` : ''}</text>`;
  }).join('');
  return `<svg viewBox="-6 -14 312 306" role="img" aria-label="능력치 육각형">${rings}${axes}
    ${start ? `<polygon points="${poly(start)}" fill="rgba(232,145,58,.15)" stroke="#e8913a" stroke-dasharray="4 3"/>` : ''}
    <polygon class="hex-shape" points="${poly(cur)}" fill="rgba(47,111,94,.28)" stroke="#2f6f5e" stroke-width="2"/>${labels}</svg>`;
}

function dreamProgress() {
  if (!S.dream) return 0;
  const j = job(S.dream);
  return Math.min(1, S.stats[j.main] / mainNeed(j)) * 0.6 + Math.min(1, S.stats[j.sub] / UNLOCK.sub) * 0.4;
}

function hud() {
  const age = ageOf(Math.max(0, S.turn)), sem = semOf(Math.max(0, S.turn));
  const r = REGIONS.find(x => x.id === S.region);
  const scN = S.turn >= 0 && typeof schoolNow === 'function' ? schoolNow(age) : null;
  const when = S.turn < 0 ? '탄생' : scN ? `${shortSchool(scN)} ${schoolLabel(age).replace(/^\S+ /, '')} · ${sem}학기` : `${schoolLabel(age)} · ${sem}학기`;
  const dj = S.dream ? job(S.dream) : null, p = dreamProgress();
  if (S.phase === 'child') {
    const c = CHILDHOOD[S.childStep];
    return `<header class="hud">
    <div class="avatar">${c.icon}</div>
    <div class="who"><small>${esc(S.name)} · ${r.icon} ${typeof placeShort === 'function' ? placeShort() : r.name}</small><b>${c.age}<span>살</span></b></div>
    <div class="when"><span>유년기 · ${c.label}</span><small>${S.childStep + 1} / ${CHILDHOOD.length} 장면</small></div>
    <div class="grow"></div>
    <div class="dream-mini"><small>🎯 꿈 카드는 11살에 받아요</small></div>
    <button class="btn small hud-btn" data-a="book" aria-label="도감">📖</button>
    <button class="btn small hud-btn" data-a="home" aria-label="처음으로">🏠</button>
  </header>`;
  }
  return `<header class="hud">
    <div class="avatar">${S.turn < 0 ? '👶' : avatar(age)}</div>
    <div class="who"><small>${esc(S.name)} · ${r.icon} ${typeof placeShort === 'function' ? placeShort() : r.name}</small><b>${S.turn < 0 ? '0' : age}<span>살</span></b></div>
    <div class="when"><span>${when}</span>${S.turn >= 0 ? `<em>${semTag(age, sem)}</em>` : ''}<small>${Math.max(0, S.turn + 1)} / ${TURNS} 학기</small></div>
    <div class="grow"></div>
    ${dj ? `<div class="dream-mini"><small>🎯 꿈 · ${dj.icon} ${dj.name}</small><div class="progress"><b style="width:${Math.round(p * 100)}%"></b></div></div>` : '<div class="dream-mini"><small>🎯 꿈 카드는 11살에 받아요</small></div>'}
    <button class="btn small hud-btn" data-a="book" aria-label="도감">📖</button>
    <button class="btn small hud-btn" data-a="home" aria-label="처음으로">🏠</button>
  </header>`;
}

function feedPanel() {
  const items = S.feed.slice(-14);
  const last = items.length - 1;
  return `<section class="feed" id="feed" aria-label="인생 이야기">${items.map((it, i) => `
    <div class="entry ${i === last && UI.freshFeed ? 'new' : ''}"><div class="yr">${it.age}살${it.label ? ` · ${it.label}` : ''}</div>
      ${it.lines.map((l, k) => `<p style="animation-delay:${i === last && UI.freshFeed ? Math.min(1, k * 0.15) : 0}s">${l}</p>`).join('')}</div>`).join('')}</section>`;
}

function walletCard() {
  const w = S.wallet, d = (S.lastRep && S.lastRep.cash) || 0;
  const g = S.goal, have = w.cash + w.savings;
  return `<div class="card wallet"><h3>💰 내 지갑</h3>
    <div class="wrow"><span>현금 ${S.flags.bank || S.ya ? '' : '(저금통)'}</span><b>${won(w.cash)}${d ? `<em class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : ''}${won(d)}</em>` : ''}</b></div>
    <div class="wrow"><span>통장</span><b>${S.flags.bank ? won(w.savings) : '아직 없음'}</b></div>
    ${S.wallet.house ? `<div class="wrow"><span>내 집</span><b>${won(S.wallet.house)}</b></div>` : ''}${S.econ && !S.wk && typeof econOf === 'function' ? `<div class="wrow"><span>용돈 사정</span><b title="${econOf().note}">${econOf().name}</b></div>` : ''}
    <div class="wrow"><span>빚</span><b>${w.debt ? won(w.debt) : '없음'}</b></div>
    <div class="wrow total"><span>모은 돈 (순자산)</span><b>${won(netWorth())}</b></div>
    ${g ? `<div class="goal"><small>🎯 저축 목표: ${g.icon} ${g.name} ${won(g.price)}</small><div class="progress"><b style="width:${Math.min(100, Math.round(have / g.price * 100))}%"></b></div></div>` : ''}
  </div>`;
}

function sidePanel() {
  const combos = COMBOS.filter(c => hasCombo(c.a, c.b));
  const ld = (S.lastRep && S.lastRep.life) || {};
  let road = '';
  if (S.wk && typeof wkSideCard === 'function') road = wkSideCard();
  else if (S.dream) {
    const j = job(S.dream), p = dreamProgress();
    road = `<div class="card dream-box"><h3>🎯 ${j.icon} ${j.name}</h3>
      <div class="muted" style="font-size:13px">필요: ${statIcon(j.main)}${statName(j.main)} ${mainNeed(j)} · ${statIcon(j.sub)}${statName(j.sub)} ${UNLOCK.sub}</div>
      <div class="road">${j.road.map((r, i) => {
        const later = i === 4, done = !later && p >= (i + 1) * 0.2;
        return `<div class="st ${done ? 'done' : ''} ${later ? 'later' : ''}"><i>${done ? '✓' : i + 1}</i>${r}</div>`;
      }).join('')}</div>${typeof careerBox === 'function' ? careerBox(j) : ''}${typeof hopeLine === 'function' ? hopeLine() : ''}</div>`;
  }
  return `<aside class="side">
    <div class="card"><div class="hex-wrap">${hexSvg(S.stats)}</div></div>
    ${walletCard()}
    <div class="card"><div class="lifebars">${LIFE.filter(l => l.id !== 'money').map(l => {
      const v = S.life[l.id], w = l.id === 'money' ? Math.min(100, v) : v, dd = ld[l.id];
      return `<div class="lifebar ${l.id !== 'money' && v < 30 ? 'low' : ''}"><span>${l.icon} ${l.name}</span><span class="bar"><b style="width:${w}%"></b></span><span>${v}${dd ? `<em class="${dd > 0 ? 'up' : 'down'}">${dd > 0 ? '+' : ''}${dd}</em>` : ''}</span></div>`;
    }).join('')}</div></div>
    ${road}
    <div class="card"><h3>성격 카드</h3><div class="chips">
      ${S.cards.map(c => `<span class="chip" title="${CARDS[c].desc}">${CARDS[c].icon} ${CARDS[c].name}</span>`).join('')}
      ${combos.map(c => `<span class="chip combo" title="${c.desc}">${c.icon} ${c.name}</span>`).join('')}
    </div>${S.talentFound ? `<div style="margin-top:8px;font-size:15px">${S.genius ? '💎' : '🌟'} 재능: ${statName(S.talent)}${S.talentSleep ? ' (잠드는 중)' : ''}</div>` : ''}
    ${S.pet ? `<div style="margin-top:4px;font-size:15px">🐶 반려동물 ${esc(S.pet)}</div>` : ''}</div>
    <div class="card"><h3>친구 (우정)</h3>${S.friends.map((f, i) => `<div class="friend"><span>${f.name}${i === S.bf ? ' 🤞' : ''}${f.moved ? ' ✉️' : ''}</span><span class="hearts"><small class="stage">${friendStage(f.score).icon} ${friendStage(f.score).name}</small> ${f.score}</span></div>`).join('')}</div>
  </aside>`;
}

// 수첩은 현재 화면을 그대로 둔 채 연다. 손패·이름 입력·주사위 상태를 다시 그리지 않는다.
function openJournal() {
  if (!S || document.getElementById('life-journal')) return;
  const journal = document.createElement('dialog');
  journal.id = 'life-journal';
  journal.className = 'life-journal';
  journal.setAttribute('aria-labelledby', 'journal-title');
  journal.innerHTML = `<header class="journal-head"><h2 id="journal-title">내 수첩</h2>
    <button class="btn ghost small" data-a="journalClose" autofocus>닫기</button></header>
    <div class="journal-switch"><button data-a="journalPage" data-v="status" aria-pressed="true">나의 상태</button>
    <button data-a="journalPage" data-v="history" aria-pressed="false">지난 이야기</button></div>
    <div class="journal-body"></div>`;
  $app.appendChild(journal);
  journal.addEventListener('close', () => journal.remove(), { once: true });
  journalPage('status');
  journal.showModal();
}

function journalPage(page) {
  const journal = document.getElementById('life-journal');
  if (!journal) return;
  const history = page === 'history';
  journal.querySelectorAll('[data-a="journalPage"]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.v === page)));
  const body = journal.querySelector('.journal-body');
  body.innerHTML = history ? feedPanel() : sidePanel();
  body.scrollTop = 0;
  if (history) {
    const feed = body.querySelector('#feed');
    if (feed) feed.scrollTop = feed.scrollHeight;
  }
}

function renderGame() {
  const fn = PHASES[S.phase];
  // 화면 방식 유지: 왼쪽 인생 피드 + 가운데 장면, 오른쪽 육각형·지갑·삶의 지표·꿈 로드맵 (GPT 수정본의 표지·배경·선택 결과 알림은 함께 씀)
  $app.innerHTML = `<div class="game2 life-game stage-${lifeStage(S)}">${hud()}
    <div class="board"><div class="board-main">${feedPanel()}
      ${UI.choiceReply ? `<div class="choice-reply" role="status"><b>내 선택의 결과</b> ${esc(UI.choiceReply)}</div>` : ''}
      <section class="play" id="play" aria-label="현재 장면">${fn ? fn() : ''}</section></div>${sidePanel()}</div>
    ${UI.flash ? `<div class="flash"><div><small>${UI.flash.sub}</small><b>${UI.flash.big}</b><span>${UI.flash.tag}</span></div></div>` : ''}</div>`;
  const feed = document.getElementById('feed'); if (feed) feed.scrollTop = feed.scrollHeight;
  UI.freshFeed = false;
}

// ---------- 단계별 화면 ----------
const PHASES = {
  child() {
    const c = CHILDHOOD[S.childStep];
    if (S.childPlay == null) {
      return `<div class="card event-card"><div class="ic">${c.icon}</div><h2>${c.age}살 · ${c.label}</h2><p>${fill(c.scene)}</p>
        <div class="choice-grid" style="text-align:center">${S.childOpts.map(i => { const pl = c.plays[i];
          return `<button class="choice" data-a="childPlay" data-v="${i}"><span class="ic">${pl.icon}</span>${pl.name}<small class="muted" style="display:block;font-size:14px">${Object.keys(pl.st).map(k => `${statIcon(k)}${statName(k)}`).join(' ')}</small></button>`; }).join('')}</div>
        <p class="muted" style="font-size:15px;margin-top:12px">고른 놀이로 능력치가 자라요. 재능과 맞으면 힌트가 나와요!</p></div>`;
    }
    const got = S.rep.stories.map(t => `<div class="msg">${t}</div>`).join('');
    if (S.childJobs) {
      return `<div class="card event-card"><div class="ic">🎈</div><h2>좋아하는 놀이와 어울리는 꿈이에요</h2>${got}
        <div class="choice-grid" style="text-align:center">${S.childJobs.map(id => `<button class="choice" data-a="childDreamPick" data-v="${id}"><span class="ic">${job(id).icon}</span>${job(id).name}</button>`).join('')}</div></div>`;
    }
    const m = c.moments;
    return `<div class="card event-card"><div class="ic">${c.icon}</div>${got}<h2>${fill(m.title)}</h2>
      <div class="answer-list">${m.choices.map((ch, i) => `<button class="choice" data-a="childMoment" data-v="${i}">${fill(ch.t)}</button>`).join('')}</div></div>`;
  },
  capsule() {
    const c = UI.capsule || (UI.capsule = { job: null, text: '' });
    return `<div class="card event-card"><div class="ic">💌</div><h2>타임캡슐: 미래의 나에게 편지 쓰기</h2>
      <p>10살의 ${esc(S.name)}이(가) 미래의 나에게 편지를 써요. 이 편지는 엔딩에서 열어 볼 거예요.</p>
      <h3>미래의 나는 어떤 일을 하고 있을까?</h3>
      <div class="choice-grid" style="text-align:center">${JOBS.map(j => `<button class="choice ${c.job === j.id ? 'on' : ''}" data-a="capJob" data-v="${j.id}"><span class="ic">${j.icon}</span>${j.name}</button>`).join('')}</div>
      <div class="field" style="margin-top:16px;text-align:left"><label for="capText">하고 싶은 말 (한 줄, 쓰지 않아도 돼요)</label><input id="capText" maxlength="40" value="${esc(c.text)}" placeholder="꿈을 포기하지 마!"></div>
      <button class="btn orange" data-a="capDone" ${c.job ? '' : 'disabled'}>타임캡슐 묻기</button></div>`;
  },
  dream() {
    const sel = UI.dreamSel;
    const reason = (S.cur && S.cur.reason ? `<p>${S.cur.reason}</p>` : `<p>11살이 된 ${esc(S.name)}에게 <b>꿈 카드</b>가 생겼어요! 되고 싶은 직업을 골라요. 꿈은 살면서 언제든 바뀔 수 있어요.</p>`) + (typeof hopeLine === 'function' && !S.dream ? hopeLine() : '');
    return `<div class="card"><h2>🎯 꿈 카드</h2>${reason}
      ${sel ? jobDetail(job(sel)) : '<p class="muted">직업을 누르면 하는 일과 필요한 능력이 여기에 보여요.</p>'}
      ${jobPicker(sel)}
      <div class="sheet-actions">
        ${S.dream && S.cur && S.cur.optional ? '<button class="btn ghost" data-a="dreamKeep">지금 꿈 유지</button>' : ''}
        <button class="btn orange" data-a="dreamSet" ${sel ? '' : 'disabled'}>이 꿈으로 정하기</button></div></div>`;
  },
  plan() {
    const en = energyNow(), chosen = UI.plan || [];
    const left = en - chosen.length;
    const j = S.dream ? job(S.dream) : null;
    const lr = S.lastRep;
    const notes = [S.planNote, ...((lr && lr.notes) || [])].filter(Boolean);
    const needM = !S.mission && (S.missionOpts || []).length;
    return `${missionBox()}
      <div class="hand-head"><h2>이번 학기 손패</h2>
        <div class="energy" aria-label="에너지 ${left}">에너지 ${[...Array(en)].map((_, i) => `<i class="${i < left ? '' : 'off'}"></i>`).join('')}</div></div>
      <p class="muted hint">카드를 눌러 내요. 고르지 않은 카드 1장은 📌로 다음 학기에 가져갈 수 있어요.</p>
      ${typeof handComboBox === 'function' ? handComboBox() : ''}
      <div class="hand">${S.hand.map(c => cardView(c, j)).join('')}</div>
      <div class="row" style="justify-content:flex-end;margin-top:14px">
      ${needM ? '<span class="muted" style="margin-right:12px">먼저 학기 미션을 골라요</span>' : ''}<button class="btn orange" data-a="planGo" ${chosen.length && !needM ? '' : 'disabled'}>학기 시작 ▶</button></div>
      ${calendarBox()}
      ${notes.length ? `<div class="notes">${notes.map(n => `<div class="msg note">${fill(n)}</div>`).join('')}</div>` : ''}`;
  },
  event() {
    const ev = curEvent();
    const isThought = S.cur.kind === 'thought';
    const spotlight = !!(ev.back || ev.must || ev.talk);
    return `${spotlight ? '' : missionChip()}<div class="card event-card ${isThought ? 'thought' : ''} ${spotlight ? 'story-focus' : ''}">${ev.back ? '<div class="back-tag">🔁 예전에 한 선택이 돌아왔어요</div>' : ''}<div class="ic">${ev.icon}</div>
      ${isThought ? `<h2>💭 ${esc(S.name)}의 생각</h2><div class="bubble">${fill(ev.title)}</div>` : ev.talk ? `<h2>💬 ${esc(fill('{friend}'))}이(가) 말을 걸어왔어요</h2><div class="bubble">"${fill(ev.title)}"</div><p class="muted">뭐라고 대답할까요?</p>` : `<h2>${fill(ev.title)}</h2>`}
      <div class="answer-list">${ev.choices.map((c, i) => {
        const ok = !c.req || c.req(S);
        if (!ok && c.hide) return '';
        return `<button class="choice ${ok ? '' : 'locked'}" data-a="choose" data-v="${i}" ${ok ? '' : 'disabled'}>${fill(c.t)}${c.dice ? `<small>🎲 주사위 판정 · ${statIcon(c.dice.stat)}${statName(c.dice.stat)}</small>` : ''}${!ok ? `<small>🔒 ${c.reqText}</small>` : ''}${ok && c.unlock ? `<small class="unlock">✨ ${c.unlock} 덕분에 생긴 선택지</small>` : ''}${ev.show && ok ? effPreview(c.e) : ''}</button>`;
      }).join('')}</div></div>${spotlight ? missionChip() : ''}`;
  },
  dice() {
    const d = S.cur.dice, r = UI.roll;
    const bonus = diceBonus(d);
    let res = '';
    if (r && r.done) {
      res = `<div class="dice-math">🎲 ${r.roll} + 보너스 ${bonus.total} = <b>${r.roll + bonus.total}</b> (목표 ${d.target} 이상)</div>
        ${r.reroll ? '<p>✨ 포기 모르는 도전자: 한 번 더 굴렸어요!</p>' : ''}
        <h2 style="color:${r.win ? 'var(--good)' : 'var(--bad)'}">${r.win ? '성공! 🎉' : '아쉽게 실패…'}</h2>
        <button class="btn orange" data-a="diceDone">계속</button>`;
    } else {
      res = `<p>보너스: ${bonus.parts.join(' + ') || '없음'} = <b>+${bonus.total}</b> · 목표 ${d.target} 이상</p>
        <button class="btn orange" data-a="roll" ${r ? 'disabled' : ''}>주사위 굴리기</button>`;
    }
    return `<div class="card event-card"><h2>${fill(S.cur.choiceText)}</h2>
      <div class="dice ${r && !r.done ? 'roll' : ''}" id="die">${r ? dieFace(r.done ? r.roll : (r.show || r.roll)) : '🎲'}</div>
      <p class="muted">노력할수록 보너스가 커지고 운의 비중이 줄어요!</p>${res}</div>`;
  },
  jobexp() {
    const ids = S.cur.jobs;
    return `<div class="card event-card"><div class="ic">🎫</div><h2>어떤 직업을 체험해 볼까요?</h2>
      <div class="job-list" style="max-width:620px;margin:0 auto">${ids.map(id => { const j = job(id);
        return `<button class="job" data-a="expPick" data-v="${id}"><div class="ic">${j.icon}</div><div class="nm">${j.name}</div><div class="muted" style="font-size:13px">${j.type}</div></button>`; }).join('')}</div></div>`;
  },
  quiz() {
    const j = job(S.cur.job), q = j.quiz, a = UI.quizAns;
    let after = '';
    if (a != null) {
      const ok = a === q.a;
      after = `<h2 style="color:${ok ? 'var(--good)' : 'var(--bad)'}">${ok ? '정답! ⭕' : '아쉬워요 ❌'}</h2><p>${q.exp}</p>
        ${S.cur.offerDream ? `<p>${j.name} 체험이 정말 재미있었어요. 꿈을 바꿔 볼까요?</p>
          <div class="row" style="justify-content:center"><button class="btn ghost" data-a="quizNext" data-v="keep">${S.dream ? '지금 꿈 유지' : '나중에 정할래요'}</button>
          <button class="btn orange" data-a="quizNext" data-v="change">${j.name}을(를) 꿈으로!</button></div>`
          : '<button class="btn orange" data-a="quizNext" data-v="keep">계속</button>'}`;
    }
    return `<div class="card event-card"><div class="ic">${j.icon}</div><h2>${j.name} 체험 중!</h2>
      <p>${j.desc}</p><p class="muted">보람: ${j.good} · 고충: ${j.hard}</p>
      <h3>📝 직업 OX 퀴즈</h3><p style="font-size:21px"><b>${q.q}</b></p>
      ${a == null ? `<div class="quiz-ox"><button class="btn" data-a="quizAns" data-v="1">⭕</button><button class="btn orange" data-a="quizAns" data-v="0">❌</button></div>` : after}</div>`;
  },
  luck() {
    const L = S.cur, got = L.result;
    return `<div class="card luck-stage"><h2>🎁 행운 카드 · ${L.label}</h2>
      <div class="odds"><span class="g-common">일반 80%</span><span class="g-rare">희귀 18%</span><span class="g-legend">전설 2%</span></div>
      ${got ? `<div class="luck-card flip ${got.grade}"><div class="inner"><span class="grade g-${got.grade}">${{ common: '일반', rare: '희귀', legend: '전설' }[got.grade]}</span><span>${got.icon}</span><b>${got.name}</b><span style="font-size:15px">${got.effText}</span></div></div>`
        : `<button class="luck-card back" data-a="luckDraw" aria-label="카드 뽑기">?</button>`}
      ${got ? (S.luckTickets > 0 ? `<p>노력으로 얻은 추가 뽑기권이 ${S.luckTickets}장 있어요!</p><div class="row" style="justify-content:center"><button class="btn ghost" data-a="luckDone">아껴 둘래요</button><button class="btn orange" data-a="luckDraw" data-v="ticket">추가 뽑기권 사용</button></div>`
        : `<button class="btn orange" data-a="luckDone">계속</button>`)
        : `<p>카드를 눌러 뒤집어요</p>`}
      <p class="muted" style="font-size:14px">확률이 2%라면 50번 중 1번쯤 나올 수 있다는 뜻이에요. (5학년 수학 "가능성")</p></div>`;
  },
};

function cardView(c, j) {
  const d = cardDef(c), on = (UI.plan || []).includes(c.k), kept = UI.keep === c.k;
  const scale = c.type === 'act' || d.career ? ACT_SCALE : d.opp ? OPP_SCALE : 1;
  const ef = [...Object.keys(d.st || {}).map(k => `${statIcon(k)}+${Math.max(1, Math.round(d.st[k] * scale))}`),
    ...Object.keys(d.life || {}).filter(k => d.life[k]).map(k => k === 'money' ? `💰+${won(d.life[k] * LIFE_MONEY_WON)}` : `${statIcon(k)}${d.life[k] > 0 ? '+' : ''}${d.life[k]}`)];
  if (d.cost) ef.unshift(`💸 ${won(typeof costOf === 'function' ? costOf(d) : d.cost)}`);
  if (d.special === 'jobTour') ef.unshift('📘 직업 체험');
  if (d.special === 'dreamBoost' || d.special === 'dreamBig') ef.unshift('🎯 꿈 능력치');
  if (d.special === 'topStat5') ef.unshift('⬆️ 가장 높은 능력치');
  if (d.budget) ef.push('💰 용돈 덜 쓰기');
  if (d.dream) ef.unshift('🎯 꿈 능력치');
  const dreamy = j && d.st && (d.st[j.main] || d.st[j.sub]);
  const tag = c.kept ? '📌 남겨 둔 카드' : c.type === 'lim' ? (d.career ? `🎯 ${d.tag}` : d.opp ? `⏳ ${d.tag}` : d.tag) : (c.dream ? '⭐ 꿈 카드' : '');
  const lvName = c.type === 'act' ? cardGrowName(c.id) : '';
  const name = d.friend ? `${S.friends[c.friend].name}와(과) ${d.with || '놀기'}` : d.name;
  const bored = d.bore && S.lastActs.includes(c.id);
  return `<div class="hcard ${on ? 'on' : ''} ${d.rare ? 'rare' : ''} ${c.type === 'lim' && !d.rare ? 'lim' : ''} ${d.opp ? 'opp' : ''} ${d.career ? 'career' : ''} ${c.dream || dreamy ? 'dreamy' : ''}">
    <button class="hc-main" aria-pressed="${on}" data-a="card" data-v="${c.k}">
      ${tag ? `<span class="hc-tag">${tag}</span>` : ''}
      <span class="hc-ic">${d.icon}</span><span class="hc-nm">${name}</span>${lvName ? `<span class="hc-lv">Lv${cardLevel(c.id) + 1} ${lvName}</span>` : ''}<span class="hc-ef">${ef.join(' ')}</span>
      ${bored ? '<span class="hc-warn">🥱 연달아 하면 질려요</span>' : ''}${d.opp && !on ? `<span class="hc-warn">${typeof oppCostOk === 'function' && !oppCostOk(d) ? '💰 돈이 모자라요' : (d.career ? (d.explore ? '새 직업을 알게 돼요' : '꿈 로드맵에 ✅로 쌓여요') : '이번 학기만 · 한 번뿐')}</span>` : ''}
    </button>
    ${!on && !d.opp ? `<button class="hc-pin ${kept ? 'on' : ''}" data-a="keep" data-v="${c.k}" aria-label="다음 학기로 남기기" aria-pressed="${kept}">📌</button>` : ''}
  </div>`;
}

function jobPicker(sel) {
  const types = ['현실형', '탐구형', '예술형', '사회형', '진취형', '관습형'];
  return `<div class="job-types">${types.map(t => `<div class="job-type"><h3>${t} · ${STATS.find(x => x.type === t).icon} ${STATS.find(x => x.type === t).name}</h3>
    <div class="job-list">${JOBS.filter(j => j.type === t).map(j => `<button class="job ${sel === j.id ? 'on' : ''}" data-a="dreamSel" data-v="${j.id}">
      ${B.jobs[j.id] ? '<span class="tag">도감</span>' : ''}${S && S.dream === j.id ? '<span class="tag">지금 꿈</span>' : ''}
      <div class="ic">${j.icon}</div><div class="nm">${j.name}</div></button>`).join('')}</div></div>`).join('')}</div>`;
}
function jobDetail(j) {
  return `<div class="card job-detail"><h3>${j.icon} ${j.name}</h3><p>${j.desc}</p>
    <div class="need"><span class="chip">주 능력치 ${statIcon(j.main)} ${statName(j.main)} ${S ? mainNeed(j) : UNLOCK.main}</span><span class="chip">보조 ${statIcon(j.sub)} ${statName(j.sub)} ${UNLOCK.sub}</span></div>
    <p class="muted">보람: ${j.good} · 고충: ${j.hard}</p>
    <div class="muted" style="font-size:15px">꿈 로드맵: ${j.road.map((r, i) => `${i + 1}. ${r}`).join(' → ')}</div></div>`;
}

// ---------- 손패 나눠 주기 ----------
function deal() {
  const age = ageOf(S.turn), sem = semOf(S.turn);
  const hand = []; let k = 0;
  const add = c => { c.k = `c${S.turn}_${k++}`; hand.push(c); };
  if (S.kept) add(Object.assign({}, S.kept, { kept: true }));
  // 한정 카드
  let extraLim = 0;
  for (const L of LIMITED) {
    if (hand.some(c => c.id === L.id)) continue;
    let ok = false; try { ok = L.when(S, age, sem); } catch (e) {}
    if (!ok) continue;
    if (L.p >= 1) { for (let n = 0; n < (L.n || 1); n++) add({ type: 'lim', id: L.id }); }
    else if (extraLim < 2 && Math.random() < L.p) { add({ type: 'lim', id: L.id }); extraLim++; }
  }
  const cc = typeof careerDeal === 'function' ? careerDeal() : [];
  cc.forEach(add);
  if (typeof oppDeal === 'function') oppDeal(Math.min(OPP_PER_TURN - cc.length, HAND - 2 - hand.length)).forEach(add);
  const usable = ACTIVITIES.filter(a => (!a.minAge || age >= a.minAge) && (!a.needPet || S.pet) && (!a.deck || (S.deckIn || []).includes(a.id)) && !(S.deckOut || []).includes(a.id));
  const actCard = a => { const c = { type: 'act', id: a.id }; if (a.friend) c.friend = pick(activeFriends()); return c; };
  // 꿈 카드 1장 보장
  if (S.dream && hand.length < HAND) {
    const j = job(S.dream);
    const free = usable.filter(a => a.st[j.main] && !hand.some(c => c.id === a.id));
    // 2026-11-26: 그 꿈과 바로 이어진 활동(요리사 → 요리 돕기)을 먼저. 없으면 주 능력치 카드
    const near = typeof HOBBIES !== 'undefined' ? usable.filter(a => !hand.some(c => c.id === a.id) && HOBBIES.some(h => h.jobs.includes(S.dream) && h.cards.includes(a.id))) : [];
    const cands = near.length && Math.random() < 0.75 ? near : free.some(a => a.st[j.main] >= 2) ? free.filter(a => a.st[j.main] >= 2) : free;
    if (cands.length) { const c = actCard(pick(cands)); c.dream = true; add(c); }
  }
  // 나머지는 무작위 기본 카드 (쉬는 카드 1장은 꼭 들어가게)
  const rest = usable.filter(a => a.rest && !hand.some(c => c.id === a.id));
  if (!hand.some(c => (cardDef(c) || {}).rest) && rest.length && hand.length < HAND) add(actCard(pick(rest)));
  const last = S.lastHand || [];
  const order = shuffle(usable).sort((x, y) => (last.includes(x.id) ? 1 : 0) - (last.includes(y.id) ? 1 : 0));
  // 덱 만들기로 넣은 카드는 2장 중 1장꼴로 앞에
  const mine = order.filter(a => a.deck && Math.random() < 0.5); mine.forEach(a => { order.splice(order.indexOf(a), 1); order.unshift(a); });
  for (const a of order) {
    if (hand.length >= HAND) break;
    if (hand.some(c => c.id === a.id)) continue;
    add(actCard(a));
  }
  S.lastHand = hand.map(c => c.id);
  return hand;
}

// ---------- 턴 진행 ----------
function energyNow() {
  let e = 3 + S.energyBonus;
  if (hasCard('diligent') && S.turn % 2 === 1) e += 1;
  if (S.life.health < 30) e -= 1;
  return Math.max(1, Math.min(5, e));
}

function startTurn() {
  S.rep = newRep();
  UI.plan = []; UI.keep = null; UI.roll = null; UI.quizAns = null; UI.dreamSel = null;
  const age = ageOf(S.turn), sem = semOf(S.turn);
  S.planNote = S.life.health < 30 ? '❤️ 몸이 피곤해서 에너지가 1 줄었어요. 쉬는 카드를 내 보세요.' : (S.energyBonus > 0 ? `🔋 에너지가 ${S.energyBonus} 늘었어요!` : '');
  S.hand = deal(); S.kept = null;
  S.lastPicked = []; prepareTermMission();
  const newSchool = sem === 1 && typeof enterSchool === 'function' ? enterSchool(age) : null;
  if (sem === 1) flash(newSchool ? `${newSchool} 입학` : schoolLabel(age), `${age}살`, semTag(age, sem));
  if (age === 10 && sem === 1 && !S.capsule) { S.phase = 'capsule'; UI.capsule = null; }
  else if (age === 11 && sem === 1 && !S.dream) { S.phase = 'dream'; S.cur = null; }
  else S.phase = 'plan';
  save(); render();
}
function flash(sub, big, tag) {
  UI.flash = { sub, big, tag };
  clearTimeout(flash.t); flash.t = setTimeout(() => { UI.flash = null; const el = document.querySelector('.flash'); if (el) el.remove(); }, 1700);
}

function runPlan() {
  const picked = S.hand.filter(c => UI.plan.includes(c.k));
  const actIds = [];
  picked.forEach(c => {
    const d = cardDef(c), isAct = c.type === 'act';
    const ctx = { friend: c.friend };
    let extra = isAct || d.career ? ACT_SCALE : d.opp ? OPP_SCALE : 1;
    if (isAct && hasCard('gritty') && S.lastActs.includes(c.id)) extra *= 1.2;
    const lvBefore = isAct ? cardLevel(c.id) : 0;
    if (isAct) extra *= GROW_MULT[lvBefore];
    for (const k in d.st || {}) addStat(k, d.st[k], extra);
    const bored = d.bore && S.lastActs.includes(c.id);
    for (const k in d.life || {}) addLife(k, bored && d.life[k] > 0 ? Math.ceil(d.life[k] / 2) : d.life[k]);
    if (bored) note(`🥱 ${d.friend ? '친구와 놀기' : d.name}을(를) 연달아 해서 조금 질렸어요. 효과가 줄었어요.`);
    if (d.friend && c.friend != null) addFriend(c.friend, bored ? 2 : 4);
    if (d.special === 'jobTour') { const jj = pick(JOBS.filter(x => !B.jobs[x.id]).concat(JOBS)); ctx.job = jj.id; discover(jj.id); addStat(jj.main, 3); }
    if (d.special === 'dreamBoost') applyEff({ dream: 4 });
    if (d.special === 'dreamBig') applyEff({ dream: 7 });
    if (d.special === 'topStat5') addStat(topStat(), 5);
    if (d.budget) S.budgetTurn = true;
    if (d.opp && typeof oppUse === 'function') oppUse(d);
    if (d.dream) applyEff({ dream: d.dream });
    S.counts[c.id] = (S.counts[c.id] || 0) + 1;
    if (isAct) checkGrow(c.id, lvBefore);
    const ms = mainStatOf(d); if (ms) S.recent.push(ms);
    if (isAct) actIds.push(c.id);
    { const all = Array.isArray(d.story) ? d.story : [d.story || d.name], ls = S.lastStory || (S.lastStory = {}), opts = all.filter(x => x !== ls[c.id]), line = pick(opts.length ? opts : all); ls[c.id] = line; S.rep.stories.push(`${d.icon} ${fill(line, ctx)}`); }
  });
  S.recent = S.recent.slice(-18);
  // 연속 활동(꾸준함)
  const consec = {};
  actIds.forEach(id => consec[id] = S.lastActs.includes(id) ? ((S.consec || {})[id] || 1) + 1 : 1);
  S.consec = consec;
  S.streakNow = Math.max(0, ...Object.values(consec));
  S.maxStreak = Math.max(S.maxStreak, S.streakNow);
  S.lastActs = actIds;
  // 남겨 둘 카드
  const keep = S.hand.find(c => c.k === UI.keep && !UI.plan.includes(c.k));
  S.kept = keep ? { type: keep.type, id: keep.id, friend: keep.friend, dream: keep.dream } : null;
  S.lastPicked = picked.map(c => ({ type: c.type, id: c.id }));
  S.hand = null;
  S.energyBonus = 0;
  // 재능
  const talentActs = picked.filter(c => (cardDef(c).st || {})[S.talent]).length;
  if (talentActs) { S.noTalentTurns = 0; if (S.talentSleep) { S.talentSleep = false; note('💎 다시 재능을 쓰기 시작해서 재능이 깨어났어요!'); } }
  else if (S.genius && S.talentFound) { S.noTalentTurns++; if (S.noTalentTurns >= 4 && !S.talentSleep) { S.talentSleep = true; note('💤 재능을 오래 쓰지 않아 재능이 잠들고 있어요.'); } }
  S.talentActs += talentActs;
  // 쉬는 시간
  if (!picked.some(c => cardDef(c).rest)) { addLife('happy', -4); note('😮‍💨 쉬는 시간이 없어서 조금 지쳤어요.'); }
  if (typeof applyCombos === 'function') applyCombos(picked);
  if (typeof startMoment === 'function' && startMoment(picked)) return;
  pickEvent();
}

function pickEvent() {
  const age = ageOf(S.turn);
  S.cur = null;
  const sc = SCENE_AT[S.turn];
  if (sc && !S.seen['scene_' + sc]) { S.seen['scene_' + sc] = 1; return startScene(sc); }
  const pool = EVENTS.filter(e => {
    const n = S.seen[e.id] || 0;
    if (e.once && n) return false;
    if (e.max && n >= e.max) return false;
    if (e.id === S.lastEvent) return false;
    try { return e.cond(Object.assign({ age }, S)); } catch (err) { return false; }
  });
  const must = pool.filter(e => e.must);
  if (!must.length) {
    if (!S.talentFound && S.talentActs >= 3 && Math.random() < 0.5) return setEvent(talentEvent());
    const th = thoughtEvent();
    if (th) return setEvent(th);
  }
  // 중3 2학기에만 가능한 진학 선택을 먼저 보장한다. 꿈 이야기는 다음 학기에도 나올 수 있다.
  const school = must.find(e => e.id === 'highSchoolPick');
  const from = school ? [school] : must.length ? must : pool;
  let sum = from.reduce((a, e) => a + e.w, 0), r = Math.random() * sum, ev = from[0];
  for (const e of from) { r -= e.w; if (r <= 0) { ev = e; break; } }
  let friend;
  if (ev.back) S.backSeen = (S.backSeen || 0) + 1;
  if (ev.flagFriend && S.flagFriend && S.flagFriend[ev.flagFriend] != null && !S.friends[S.flagFriend[ev.flagFriend]].moved) friend = S.flagFriend[ev.flagFriend];
  else if (ev.useMoved) friend = S.friends.findIndex(f => f.moved);
  else if (ev.useBf && S.bf != null && !S.friends[S.bf].moved) friend = S.bf;
  else friend = pick(activeFriends());
  if (friend == null || friend < 0) friend = 0;
  S.cur = { kind: 'event', id: ev.id, friend };
  S.seen[ev.id] = (S.seen[ev.id] || 0) + 1;
  S.lastEvent = ev.id;
  if (ev.id === 'fight') S.fights++;
  if (ev.id === 'wantItem') {
    const age2 = ageOf(S.turn);
    const it = pick(WANT_ITEMS.filter(x => age2 >= x.minAge && age2 <= x.maxAge && !S.purchases.includes(x.name)).concat([]) || WANT_ITEMS) || WANT_ITEMS[0];
    Object.assign(S.cur, { item: it.name, itemIcon: it.icon, itemPrice: it.price });
  }
  if (ev.id === 'newYear') S.cur.gift = (NEW_YEAR_MONEY.find(x => age <= x.maxAge) || NEW_YEAR_MONEY[NEW_YEAR_MONEY.length - 1]).won;
  if (ev.id === 'transfer') S.friends[friend].moved = true;
  S.phase = 'event'; save(); render();
}
function setEvent(obj) { S.cur = obj; S.phase = 'event'; save(); render(); }
function curEvent() {
  if (S.cur.kind === 'event') return EVENTS.find(e => e.id === S.cur.id);
  return S.cur.ev;
}

function talentEvent() {
  S.talentFound = true;
  const st = STATS.find(x => x.id === S.talent);
  const scene = { body: '체육 시간', inquiry: '과학 시간', creative: '미술 시간', care: '봉사 시간', lead: '발표 시간', detail: '정리 시간' }[S.talent];
  S.log.push({ age: ageOf(S.turn), t: `${S.genius ? '💎' : '🌟'} ${st.name} 재능을 발견함` });
  return { kind: 'talent', ev: { icon: S.genius ? '💎' : '🌟',
    title: S.genius ? `${scene}에 모두가 깜짝 놀랐어요. ${st.name}에 타고난 재능이 있대요!` : `${scene}에 선생님이 깜짝 놀라셨어요. ${st.name}에 소질이 있대요!`,
    choices: [
      { t: '재능을 더 키워 본다', e: { talent: 4 }, msg: '좋아하는 일을 더 열심히 해 보기로 했다.' },
      { t: '고맙다고 말하고 즐겁게 한다', e: { life: { happy: 4 } }, msg: '칭찬을 들으니 기분이 좋았다.' },
    ] } };
}

function thoughtEvent() {
  if (!S.dream || ageOf(S.turn) < 12 || S.turn - S.lastThought < 6 || S.turn === S.dreamTurn) return null;
  const j = job(S.dream);
  const cnt = {}; S.recent.forEach(k => cnt[k] = (cnt[k] || 0) + 1);
  const dom = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
  if (!dom || dom === j.main || dom === j.sub || cnt[dom] < 6 || (cnt[j.main] || 0) >= cnt[dom] / 2) return null;
  const sug = JOBS.filter(x => x.main === dom).sort((a, b) => S.stats[b.sub] - S.stats[a.sub])[0];
  const bridge = BRIDGE_JOBS[`${S.dream}+${dom}`];
  S.lastThought = S.turn;
  const choices = [
    { t: `그래도 ${j.name}이(가) 내 꿈이야!`, e: { dream: 3 }, msg: '마음을 다잡고 꿈을 향한 계획을 다시 세웠다.' },
    { t: `${sug.name}에 대해 알아본다`, e: { discover: sug.id }, action: 'suggestDream', sug: sug.id, msg: `${sug.name}에 대해 알아봤다.` },
  ];
  if (bridge) choices.push({ t: '둘 다 할 수 있는 길은 없을까?', e: { discover: bridge }, msg: `${job(bridge).name}(이)라는 직업을 발견했다! 두 가지를 함께 살릴 수 있는 길이다.` });
  return { kind: 'thought', ev: { icon: '💭',
    title: `"나는 ${j.name}이(가) 되고 싶었는데… 요즘은 ${statName(dom)} 쪽 활동이 제일 재미있어. 선생님도 내가 ${sug.name}에 잘 어울린대."`,
    choices } };
}

function choose(i) {
  const ev = curEvent(), c = ev.choices[i];
  S.cur.choiceText = c.t;
  (S.picks = S.picks || {})[ev.id + ':' + i] = 1;
  if (c.e && c.e.flag === 'fightOk') S.fightsOk++;
  if (c.dice) { S.cur.dice = c.dice; S.phase = 'dice'; UI.roll = null; save(); render(); return; }
  applyEff(c.e, S.cur);
  if (c.e && c.e.flag === 'fightOk') delete S.flags.fightWait;
  if (c.msg) {
    UI.choiceReply = fill(c.msg);
    S.rep.msgs.push(`${ev.icon} ${UI.choiceReply}`);
  }
  const act = c.action || (c.e && c.e.action);
  if (act === 'jobExp') return startJobExp();
  if (act === 'setBf') S.bf = S.cur.friend;
  if (act === 'adoptPet') { S.pet = pick(['콩이', '보리', '두부', '초코', '하루']); note(`🐶 ${S.pet}이(가) 새 가족이 됐어요! 이제 산책 카드가 나와요.`); S.log.push({ age: ageOf(S.turn), t: `🐶 반려동물 ${S.pet} 입양` }); discover('vet'); }
  if (act === 'discoverFriendDream') discover(S.friends[S.cur.friend].dream);
  if (act === 'interestTest') interestTest();
  if (act === 'discoverHope' && S.parentHope) discover(S.parentHope);
  if (act === 'discoverAlt' && typeof altJob === 'function' && altJob()) discover(altJob().id);
  if (typeof careerAction === 'function') careerAction(act, c);
  moneyAction(act);
  if (act === 'suggestDream') { S.cur = { reason: `${job(c.sug).name}에 대해 알아봤어요. 꿈을 바꿔 볼까요? 지금 꿈을 유지해도 괜찮아요.`, optional: true }; UI.dreamSel = c.sug; S.phase = 'dream'; S.afterDream = 'end'; save(); render(); return; }
  if (ev.extra) return pickEvent(); // 방학 체험·진로 상담 뒤에는 평소 이벤트가 한 번 더 나온다
  endTurn();
}

// 돈 이벤트의 선택 처리
function moneyAction(act) {
  if (!act) return;
  const w = S.wallet, c = S.cur || {};
  const buy = (name, icon, price, fromSavings) => {
    let left = price;
    const fromCash = Math.min(w.cash, left); w.cash -= fromCash; left -= fromCash;
    if (fromSavings && left > 0) { w.savings -= left; left = 0; }
    w.spent += price; S.purchases.push(name);
    if (S.rep) S.rep.cash = (S.rep.cash || 0) - price;
    addLife('happy', 5);
    S.rep.msgs.push(`${icon} ${won(price)}을 내고 ${name}을(를) 샀다.`);
    S.log.push({ age: ageOf(S.turn), t: `${icon} ${name} 구입 (${won(price)})` });
  };
  if (act === 'buyItem') buy(c.item, c.itemIcon, c.itemPrice, false);
  if (act === 'setGoal') { S.goal = { name: c.item, icon: c.itemIcon, price: c.itemPrice }; S.rep.msgs.push(`🎯 ${c.itemIcon} ${c.item}을(를) 저축 목표로 정했다. ${won(c.itemPrice)}을 모아 보자!`); }
  if (act === 'buyGoal' && S.goal) { buy(S.goal.name, S.goal.icon, S.goal.price, true); S.flags.goalGetter = true; note(`🎯 저축 목표 "${S.goal.name}"을(를) 이뤘어요!`); S.goal = null; }
  if (act === 'dropGoal') S.goal = null;
  if (act === 'bankAll') { w.savings += w.cash; S.rep.msgs.push(`🏦 저금통의 ${won(w.cash)}을 통장에 넣었다.`); w.cash = 0; }
  if (act === 'bankHalf') { const h = Math.round(w.cash / 2 / 1000) * 1000; w.savings += h; w.cash -= h; S.rep.msgs.push(`🏦 ${won(h)}을 통장에 넣었다.`); }
  if (act === 'giftBank' || act === 'giftHalf' || act === 'giftCash') {
    const g = c.gift || 0, toBank = act === 'giftBank' ? g : act === 'giftHalf' && S.flags.bank ? Math.round(g / 2 / 1000) * 1000 : 0;
    const spend = act === 'giftHalf' ? Math.round(g / 2 / 1000) * 1000 : 0;
    w.gifts += g; w.savings += toBank; w.cash += g - toBank - spend; w.spent += spend;
    if (S.rep) S.rep.cash = (S.rep.cash || 0) + g - toBank - spend;
    S.rep.msgs.push(`🧧 세뱃돈 ${won(g)}${toBank ? ` 중 ${won(toBank)}을 통장에 넣었다.` : '을 받았다.'}`);
  }
  if (act === 'donate10' || act === 'donate5') {
    const amt = act === 'donate10' ? 10000 : 5000;
    w.cash -= amt; w.donated += amt; S.donations++;
    if (S.rep) S.rep.cash = (S.rep.cash || 0) - amt;
  }
}

function interestTest() {
  const cnt = {}; STATS.forEach(x => cnt[x.id] = 0);
  for (const id in S.counts) { const d = actOf(id) || limOf(id); const ms = d && mainStatOf(d); if (ms) cnt[ms] += S.counts[id]; }
  const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 2);
  const t = top.map(k => STATS.find(x => x.id === k).type);
  S.rep.msgs.push(`🧭 흥미 검사 결과: ${t[0]}과 ${t[1]}에 흥미가 많다고 나왔다.`);
  JOBS.filter(j => top.includes(j.main)).slice(0, 3).forEach(j => discover(j.id));
}

function diceBonus(d) {
  const parts = [], base = Math.floor(S.stats[d.stat] / 25);
  if (base) parts.push(`${statName(d.stat)} ${S.stats[d.stat]}점 → ${base} (25점마다 1)`);
  let total = base;
  if (d.kind === 'contest' && hasCard('challenge')) { total++; parts.push('도전적인 1'); }
  if (d.kind === 'speech' && hasCard('brave')) { total++; parts.push('용기 있는 1'); }
  if (d.kind === 'speech' && hasCombo('calm', 'brave')) { total += 2; parts.push('차분한 발표왕 2'); }
  return { total, parts };
}
// 주사위 눈을 그림(SVG)으로: 기기에 따라 ⚀ 글자가 □로 깨지는 것을 막는다
const DIE_PIPS = [[[50, 50]], [[28, 28], [72, 72]], [[28, 28], [50, 50], [72, 72]], [[28, 28], [72, 28], [28, 72], [72, 72]], [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]]];
const dieFace = n => `<svg class="die-svg" viewBox="0 0 100 100" width="1em" height="1em" role="img" aria-label="주사위 ${clamp(n, 1, 6)}"><rect x="5" y="5" width="90" height="90" rx="18" fill="#fff" stroke="#2f6f5e" stroke-width="6"/>${DIE_PIPS[clamp(n, 1, 6) - 1].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${n === 1 ? '#d9534f' : '#23302b'}"/>`).join('')}</svg>`;
function rollDice() {
  const d = S.cur.dice, b = diceBonus(d).total;
  let roll = rnd(6) + 1, reroll = false;
  if (roll + b < d.target && hasCombo('challenge', 'gritty')) { roll = rnd(6) + 1; reroll = true; }
  UI.roll = { roll, show: 1, done: false, reroll };
  let k = 0; render();
  const tm = setInterval(() => {
    k++; UI.roll.show = rnd(6) + 1;
    const el = document.getElementById('die'); if (el) el.innerHTML = dieFace(UI.roll.show);
    if (k > 8) { clearInterval(tm); UI.roll.show = roll; UI.roll.done = true; UI.roll.win = roll + b >= d.target; render(); }
  }, 90);
}
function diceDone() {
  const d = S.cur.dice, win = UI.roll.win, st = d.stat, txt = fill(S.cur.choiceText);
  if (d.kind === 'contest') {
    if (win) { addStat(st, 5); addLife('happy', 5); S.rep.msgs.push(`🏅 ${d.log || txt}: 해냈다!`); if (S.luckTickets < 3) { S.luckTickets++; note('🎟️ 노력의 보상으로 행운 카드 추가 뽑기권을 얻었어요!'); } S.log.push({ age: ageOf(S.turn), t: `🏅 ${d.log || `${txt}에서 상을 받음`}` }); }
    else { addStat(st, 2); addLife('happy', -3); S.rep.msgs.push(`😢 ${txt}: 아쉽게 떨어졌지만 많이 배웠다.`); }
  } else if (d.kind === 'speech') {
    if (win) { addStat('lead', 5); addLife('social', 3); S.rep.msgs.push('🗳️ 반장에 당선됐다!'); S.flags.classLeader = true; S.log.push({ age: ageOf(S.turn), t: '🗳️ 반장 당선' }); }
    else { addStat('lead', 2); addLife('happy', -3); S.rep.msgs.push('🗳️ 아쉽게 낙선했다. 다음에 또 도전하기로 했다.'); }
  } else {
    if (win) { addStat('inquiry', 3); S.rep.msgs.push('📝 벼락치기가 통했다. 다음엔 계획을 세워 보기로 했다.'); }
    else { addStat('inquiry', 1); addLife('happy', -4); S.rep.msgs.push('📝 벼락치기로는 부족했다.'); }
  }
  if (win && S.flags.failedBefore) S.flags.comeback = true;
  if (!win) S.flags.failedBefore = true;
  if (win && d.winFlag) { S.flags[d.winFlag] = true; note('🎯 꿈 로드맵 단계를 달성했어요!'); }
  if (d.passFlag && typeof admission === 'function') admission(d, win);
  endTurn();
}

function startJobExp() {
  const pool = shuffle(JOBS);
  const ids = [...pool.filter(j => !B.jobs[j.id]), ...pool.filter(j => B.jobs[j.id])].slice(0, 3).map(j => j.id);
  S.cur = Object.assign(S.cur, { jobs: ids });
  S.phase = 'jobexp'; save(); render();
}
function expPick(id) {
  discover(id);
  S.cur.job = id;
  S.cur.offerDream = ageOf(S.turn) >= 11 && S.dream !== id;
  addStat(job(id).main, 3);
  S.rep.msgs.push(`🎫 ${job(id).name} 체험을 했다.`);
  UI.quizAns = null; S.phase = 'quiz'; save(); render();
}
function quizNext(v) {
  if (v === 'change') setDream(S.cur.job, '직업 체험을 하고');
  endTurn();
}
function setDream(id, why) {
  if (S.dream === id) return;
  if (S.dream) { S.dreamChanges++; note(`💭 꿈이 바뀌었어요: ${job(S.dream).name} → ${job(id).name}`); }
  S.dream = id; S.dreamTurn = S.turn; discover(id);
  S.lastProgress = dreamProgress();
  S.log.push({ age: ageOf(S.turn), t: `🎯 꿈: ${job(id).name}${why ? ` (${why})` : ''}` });
  if (S.rep) S.rep.msgs.push(`🎯 ${job(id).name}이(가) 되겠다는 꿈이 생겼다.`);
}

function spendRate() { return S.budgetTurn ? Math.min(SPEND_RATE_BUDGET, S.spendRate || 1) : (S.spendRate || SPEND_RATE); }
function endTurn() {
  const age = ageOf(S.turn);
  // 용돈: 한 학기(6개월) 용돈을 받고, 정해진 비율만큼은 간식·준비물로 저절로 쓴다
  const got = allowanceOf(age) * 6;
  const used = Math.round(got * spendRate() / 1000) * 1000;
  S.wallet.received += got; S.wallet.spent += used;
  if (S.flags.autoSave) S.wallet.savings += got - used; else addCash(got - used);
  S.rep.stories.push(`💰 용돈 ${won(got)}을 받아 ${won(used)}을 썼다.${S.budgetTurn ? ' 용돈기입장 덕분에 덜 썼다.' : ''}${S.flags.autoSave ? ` 남은 ${won(got - used)}은 통장에 넣었다.` : ''}`);
  S.budgetTurn = false;
  // 통장 이자는 1년(2학기)마다
  if (S.flags.bank && semOf(S.turn) === 2 && S.wallet.savings > 0) {
    const it = Math.round(S.wallet.savings * BANK_RATE / 10) * 10;
    if (it > 0) { S.wallet.savings += it; S.wallet.interest += it; S.rep.stories.push(`🏦 통장에 이자 ${won(it)}이 붙었다.`); }
  }
  addLife('health', -lifeDrop(S.life.health, 0));
  addLife('happy', -lifeDrop(S.life.happy, 1));
  addLife('social', -(S.rep.socialUp || hasCombo('active', 'warm') ? lifeDrop(S.life.social, 0) : lifeDrop(S.life.social, 1)));
  if (S.pet) addLife('happy', 1);
  S.friends.forEach((f, i) => { if (!f.moved) addFriend(i, -1); });
  // 성격 카드 성장
  const grow = [
    ['brave', (S.counts.speech || 0) + (S.counts.council || 0) >= 4, '발표와 임원 활동을 여러 번 해서'],
    ['gritty', (S.streakNow || 0) >= 5, '같은 활동을 꾸준히 이어 와서'],
    ['diligent', (S.counts.diary || 0) + (S.counts.tidy || 0) >= 6, '일기와 정리정돈을 꾸준히 해서'],
    ['warm', (S.counts.volunteer || 0) + (S.counts.help || 0) >= 6, '다른 사람을 여러 번 도와서'],
  ];
  for (const [c, ok, why] of grow) {
    if (ok && !hasCard(c) && S.cards.length < 4) {
      S.cards.push(c); note(`🃏 ${why} 새 성격 카드 "${CARDS[c].icon} ${CARDS[c].name}"을(를) 얻었어요!`);
      S.log.push({ age, t: `🃏 성격 카드 "${CARDS[c].name}" 얻음` });
      const combo = COMBOS.find(x => (x.a === c || x.b === c) && hasCombo(x.a, x.b));
      if (combo) note(`✨ 특별 조합 "${combo.name}" 발동! ${combo.desc}`);
    }
  }
  if (S.dream) {
    const p = dreamProgress(), before = S.lastProgress || 0;
    [0.2, 0.4, 0.6, 0.8].forEach((th, i) => { if (before < th && p >= th) note(`🎯 꿈 로드맵 ${i + 1}단계 "${job(S.dream).road[i]}" 달성!`); });
    S.lastProgress = p;
  }
  checkMission();
  S.happySum += S.life.happy; S.healthSum += S.life.health;
  // 인생 피드에 이번 학기 이야기 쌓기
  const big = S.rep.notes.filter(n => /달성|새 성격 카드|조합|꿈이 바뀌|새 가족|자랐어요|단짝이|친한 친구이/.test(n)).map(n => fill(n));
  S.feed.push({ age, sem: semOf(S.turn), label: `${semOf(S.turn)}학기`, lines: [...S.rep.stories, ...S.rep.msgs, ...big] });
  S.feed = S.feed.slice(-60);
  S.lastRep = { st: S.rep.st, life: S.rep.life, cash: S.rep.cash || 0, notes: S.rep.notes.filter(n => !big.includes(fill(n))) };
  UI.freshFeed = true;
  S.cur = null;
  if (LUCK_AT[S.turn]) { S.log.push({ age, t: `🎓 ${LUCK_AT[S.turn]}` }); startLuck(LUCK_AT[S.turn]); return; }
  advance();
}
function advance() {
  S.turn++;
  if (S.turn >= TURNS) { finish(); return; }
  startTurn();
}

// ---------- 유년기 (0~7살, 4장면) ----------
function startChild(step) {
  S.childStep = step; S.childPlay = null; S.childJobs = null;
  S.childOpts = shuffle(CHILDHOOD[step].plays.map((_, i) => i)).slice(0, 3);
  S.childPlays = S.childPlays || [];
  S.rep = newRep();
  const c = CHILDHOOD[step];
  flash('유년기', `${c.age}살`, c.label);
  S.phase = 'child'; save(); render();
}
function childPlay(i) {
  if (S.childPlay != null) return;
  const c = CHILDHOOD[S.childStep], pl = c.plays[i];
  S.childPlay = i;
  for (const k in pl.st) addStat(k, pl.st[k]);
  const main = mainStatOf(pl);
  S.childPlays.push({ name: pl.name, icon: pl.icon, stat: main });
  S.rep.stories.push(`${pl.icon} ${pl.story}`);
  if (main === S.talent) { S.talentActs++; S.rep.stories.push(`🌟 가족들 말로는 ${CHILD_HINT[main]}`); }
  save(); refreshPlay();
}
function childTopStat() {
  const cnt = {}; S.childPlays.forEach(p => cnt[p.stat] = (cnt[p.stat] || 0) + 1);
  return Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || S.stats[b] - S.stats[a])[0] || topStat();
}
function childMoment(i) {
  const c = CHILDHOOD[S.childStep], m = c.moments.choices[i];
  applyEff(m.e);
  if (m.log) S.log.push({ age: parseInt(c.age, 10) + 1, t: m.log });
  if (m.newDream) {
    const st = childTopStat();
    S.childJobs = shuffle(JOBS.filter(j => j.main === st)).slice(0, 3).map(j => j.id);
    S.rep.msgs.push(fill(m.msg)); save(); refreshPlay(); return;
  }
  S.rep.msgs.push(fill(m.msg));
  if (m.noDream) S.childDream = 'none';
  childNext();
}
function childDreamPick(id) {
  S.childDream = id; discover(id);
  S.rep.msgs.push(`🎈 "${job(id).name}이(가) 될 거예요!" 하고 크게 말했다.`);
  childNext();
}
function childNext() {
  const c = CHILDHOOD[S.childStep];
  S.feed.push({ age: c.age, label: c.label, lines: [...S.rep.stories, ...S.rep.msgs, ...S.rep.notes] });
  UI.freshFeed = true;
  if (S.childStep + 1 < CHILDHOOD.length) return startChild(S.childStep + 1);
  S.log.push({ age: 7, t: `🧸 어릴 때 좋아한 놀이: ${S.childPlays.map(p => p.name).join(', ')}` });
  S.log.push({ age: 7, t: '🎓 유치원 졸업' });
  S.phase = 'plan'; S.turn = 0; startTurn();
}

// ---------- 행운 카드 ----------
function startLuck(label) {
  S.cur = { label, result: null, turn: S.turn };
  S.phase = 'luck'; save(); render();
}
function drawLuck(ticket) {
  if (S.cur.result && !ticket) return;
  if (ticket) S.luckTickets--;
  const r = Math.random();
  const grade = r < 0.02 ? 'legend' : r < 0.20 ? 'rare' : 'common';
  const card = pick(LUCK[grade]);
  const keep = S.rep; S.rep = newRep();
  let effText = '';
  if (card.special === 'energy') { S.energyBonus += 2; effText = '다음 학기 에너지 +2'; }
  else if (card.special === 'jobInvite') { const j = pick(JOBS.filter(x => !B.jobs[x.id]).concat(JOBS)); discover(j.id); addStat(j.main, 4); effText = `${j.name} 특별 체험!`; }
  else if (card.special === 'mentor') { applyEff({ dream: 10 }); effText = S.dream ? `${job(S.dream).name} 멘토가 도와줘요!` : '멘토가 생겼어요!'; }
  else if (card.special === 'awaken') { S.talentFound = true; addStat(S.talent, 12); effText = `${statName(S.talent)} 재능이 활짝!`; }
  else if (card.special === 'world') { addStat(topStat(), 10); addLife('happy', 10); effText = '최고의 경험을 했어요!'; }
  else applyEff(card);
  if (!effText) effText = [...Object.keys(card.st || {}).map(k => `${statName(k)} ${card.st[k] > 0 ? '+' : ''}${card.st[k]}`), ...Object.keys(card.life || {}).map(k => k === 'money' ? `용돈 ${won(card.life[k] * LIFE_MONEY_WON)}` : `${statName(k)} ${card.life[k] > 0 ? '+' : ''}${card.life[k]}`)].join(', ');
  if (grade === 'legend') { S.legend = true; S.log.push({ age: ageOf(Math.max(0, S.turn)), t: `🌟 전설 행운 카드 "${card.name}"` }); }
  S.rep = keep;
  S.cur.result = { grade, icon: card.icon, name: card.name, effText };
  const fe = S.feed[S.feed.length - 1]; if (fe) fe.lines.push(`🎁 ${S.cur.label} 행운 카드: ${card.name}`);
  save(); render();
}
function luckDone() {
  const isBirth = S.cur.turn === -1;
  S.cur = null;
  if (isBirth && S.birthLuck2) { S.birthLuck2 = false; S.turn = -1; startLuck('탄생 보너스'); return; }
  if (isBirth) { startChild(0); return; }
  advance();
}

// ---------- 엔딩 ----------
function canDo(j) { return S.stats[j.main] >= mainNeed(j) && S.stats[j.sub] >= UNLOCK.sub; }
function mainNeed(j) { return typeof needMain === 'function' && S ? needMain(j) : UNLOCK.main; }
function fit(j) { return S.stats[j.main] + S.stats[j.sub] * 0.6; }
function finish() {
  S.turn = TURNS - 1;
  const got = [];
  const give = id => { if (!got.includes(id)) got.push(id); };
  titleChecks(give);
  S.ending = pickEnding();
  B.done = (B.done || 0) + 1;
  S.newTitles = got.filter(id => !B.titles[id]);
  S.titles = got;
  got.forEach(id => B.titles[id] = true); saveBook();
  S.phase = 'end'; save(); render();
}
// 칭호 조건 검사(엔딩과 titlepop.js의 플레이 중 알림이 함께 씀)
function titleChecks(give) {
  const vals = STATS.map(x => S.stats[x.id]);
  if (S.dreamChanges >= 3) give('dreamChange');
  if (vals.every(v => v >= 60)) give('hexagon');
  if (vals.some(v => v >= 100)) give('expert');
  if (S.maxStreak >= 10) give('steady');
  if (S.flags.comeback) give('comeback');
  if (S.cards.length - S.startCards >= 2) give('grow');
  if (S.genius) give('genius');
  if (S.genius && S.stats[S.talent] >= 95) give('hardGenius');
  const active = S.friends.filter(f => !f.moved);
  if (S.friends.some(f => f.score >= 90)) give('loyal');
  if (active.length && active.every(f => f.score >= 70)) give('insider');
  if (S.flags.reunion) give('reunion');
  if (S.fights > 0 && S.fightsOk >= S.fights) give('peace');
  if (S.happySum / TURNS >= 70) give('smile');
  if (S.healthSum / TURNS >= 67) give('strong');
  if ((S.net19 != null ? S.net19 : netWorth()) >= 1000000) give('saver');
  if (S.flags.goalGetter) give('goalGetter');
  if (S.donations >= 3) give('giver');
  if (S.pet) give('petLover');
  if (B.quiz >= 10) give('quizKing');
  if (S.legend) give('lucky');
  if ((S.missionsDone || 0) >= 12) give('missionPro');
  hiddenTitles(give);
  if (typeof lifeTitles === 'function') lifeTitles(give);
}

function moneyEndCard() {
  const w = S.wallet;
  const rows = [
    [S.wk ? '번 돈·받은 용돈' : '받은 용돈', w.received], ['선물·상금으로 받은 돈', w.gifts], [S.wk ? '이자·투자로 바뀐 돈' : '통장 이자', w.interest],
    ['쓴 돈', w.spent], ['나눈 돈 (기부)', w.donated], ['모은 돈 (순자산)', netWorth()],
  ];
  const max = Math.max(1, ...rows.map(r => r[1]));
  return `<div class="card"><h3>💰 ${S.wk ? '나의 돈 기록' : '나의 용돈 기록'}</h3>
    <div class="money-bars">${rows.map(([n, v], i) => `<div class="mb ${i === 5 ? 'total' : ''}"><span>${n}</span><span class="bar"><b style="width:${Math.round(v / max * 100)}%"></b></span><span>${won(v)}</span></div>`).join('')}</div>
    <p class="muted" style="font-size:14px">${w.house ? `내 집: ${won(w.house)} · ` : ''}빚: ${w.debt ? won(w.debt) : '없음'}${S.purchases.length ? ` · 산 물건: ${S.purchases.join(', ')}` : ''}</p>
    <p class="muted" style="font-size:14px">돈은 삶의 지표 중 하나일 뿐이에요. 어떻게 모으고, 쓰고, 나눴는지 돌아보세요.</p></div>`;
}

function renderEnd() {
  const dj = S.dream ? job(S.dream) : null;
  const ready = dj && canDo(dj);
  const recs = JOBS.slice().sort((a, b) => (canDo(b) - canDo(a)) || (fit(b) - fit(a))).filter(j => j.id !== S.dream).slice(0, 3);
  const child = S.childDream && S.childDream !== 'none' ? job(S.childDream) : null;
  const lastAge = S.rt && S.rt.lastAge ? S.rt.lastAge : 19;
  const doneDream = S.wk && dj && S.wk.jobs.includes(dj.id);
  const friendLine = f => {
    const fj = job(f.dream);
    if (lastAge >= 60) { const aj = f.job && typeof wjob === 'function' ? wjob(f.job) : fj; return f.score >= 70 ? `${f.name}(우정 ${f.score}): ${aj.icon} ${aj.name}(으)로 일한 친구와 평생 단짝으로 지냈어요.` : f.score >= 40 ? `${f.name}(우정 ${f.score}): ${aj.icon} ${aj.name}(으)로 일했어요. 명절마다 연락하며 지냈어요.` : f.score >= 20 ? `${f.name}(우정 ${f.score}): ${aj.icon} ${aj.name}(으)로 일했어요. 동창회에서 가끔 반갑게 만났어요.` : `${f.name}(우정 ${f.score}): ${aj.icon} ${aj.name}(으)로 일했대요. 소식을 건너 들었어요.`; }
    if (f.moved) return `${f.name}: 전학 간 뒤 ${fj.name}을(를) 꿈꾸며 지내고 있대요.`;
    return f.score >= 70 ? `${f.name}(우정 ${f.score}): ${fj.name}의 꿈을 향해 함께 졸업했어요. 앞으로도 단짝이에요!` : `${f.name}(우정 ${f.score}): ${fj.name}이(가) 되려고 준비 중이에요.`;
  };
  $app.innerHTML = `<div class="screen">
    <div class="center"><h1>📔 ${esc(S.name)}의 ${lastAge >= 60 ? "한평생" : "성장기 앨범"}</h1><p class="muted">${lastAge >= 60 ? `0살부터 ${lastAge}살까지, 한평생의 이야기예요.` : '0살부터 19살까지, 고등학교를 졸업했어요!'}</p></div>
    ${endingCard()}
    ${typeof yaEndCard === 'function' ? yaEndCard() : ''}
    ${typeof lifeEndCard === 'function' ? lifeEndCard() : ''}
    <div class="end-grid">
      <div class="card"><h3>🔷 능력치 변화</h3><div class="hex-wrap">${hexSvg(S.stats, S.startStats)}</div>
        <p class="muted center" style="font-size:14px">주황 점선: 8살 · 초록: ${lastAge >= 60 ? '마지막' : '19살'}</p></div>
      <div class="card"><h3>🎯 나의 꿈</h3>
        ${dj && S.wk ? `<p><b>${dj.icon} ${dj.name}</b></p><p style="font-weight:700;color:${doneDream ? 'var(--good)' : 'inherit'}">${doneDream ? '꿈을 이뤘어요! 🎉' : '다른 길을 걸었어요. 그 길에서도 많은 걸 이뤘어요.'}</p>` : dj ? `<p><b>${dj.icon} ${dj.name}</b></p>${ready ? '<p style="color:var(--good);font-weight:700">꿈에 도전할 준비가 됐어요! 🎉</p>' :
          `<p>아직 조금 더 준비가 필요해요. ${statName(dj.main)} ${S.stats[dj.main]}/${mainNeed(dj)}, ${statName(dj.sub)} ${S.stats[dj.sub]}/${UNLOCK.sub}</p><p class="muted">더 노력하거나, 아래의 다른 길도 있어요.</p>`}` : '<p>아직 꿈을 정하지 않았어요.</p>'}
        ${dj && typeof careerEndList === 'function' ? careerEndList(dj) + hopeLine() : ''}
        <h3 style="margin-top:12px">💡 ${S.wk ? '이런 직업도 잘 어울렸을 거예요' : '너에게 잘 어울리는 직업'}</h3>
        ${recs.map(j => `<div>${j.icon} ${j.name} ${!S.wk && canDo(j) ? '<span class="chip up">도전 가능</span>' : ''}</div>`).join('')}
        ${child ? `<p class="muted" style="margin-top:10px">어릴 적 꿈: ${child.icon} ${child.name}${S.wk ? (S.wk.jobs.includes(child.id) ? ' → 어릴 적 꿈을 끝내 이뤄 냈어요!' : dj && child.id === dj.id ? ' → 어릴 적 꿈을 평생 마음에 품고 살았어요.' : '') : dj && child.id === dj.id ? ' → 지금도 같은 꿈이에요!' : ''}</p>` : ''}</div>
      <div class="card"><h3>📜 나의 연표</h3><div class="timeline">${S.log.map(l => `<div><b>${l.age}살</b><span>${l.t}</span></div>`).join('')}</div>${S.log.length > 18 ? '<p class="timeline-note">↕ 연표 안을 위아래로 밀어 모두 볼 수 있어요.</p>' : ''}</div>
      <div class="card"><h3>💌 10살의 타임캡슐</h3>${S.capsule ? `<div class="letter">미래의 나는 <b>${job(S.capsule.job).name}</b>이(가) 되어 있을 거야.<br>${S.capsule.text ? `"${esc(S.capsule.text)}"` : ''}</div>
        <p class="muted">${S.wk ? (S.wk.jobs.includes(S.capsule.job) ? '10살 때의 꿈을 끝내 이뤄 냈어요!' : '10살 때와 다른 길을 걸었어요. 그 길도 소중한 내 길이었어요.') : dj && S.capsule.job === dj.id ? '10살 때의 꿈을 지금도 이어 가고 있어요!' : '그때와 지금의 꿈을 비교해 보세요.'}</p>` : '<p class="muted">타임캡슐이 없어요.</p>'}
        <h3 style="margin-top:12px">👫 친구들은 어떻게 지낼까?</h3>${S.friends.map(f => `<div style="font-size:15px">${friendLine(f)}</div>`).join('')}</div>
      ${moneyEndCard()}
      ${typeof portfolioCard === 'function' ? portfolioCard() : ''}
      <div class="card"><h3>😊 삶의 지표</h3>${LIFE.filter(l => l.id !== 'money').map(l => `<div>${l.icon} ${l.name}: ${S.life[l.id]}</div>`).join('')}
        <h3 style="margin-top:12px">🃏 성격 카드</h3><div class="chips">${S.cards.map(c => `<span class="chip">${CARDS[c].icon} ${CARDS[c].name}</span>`).join('')}</div>
        ${S.talentFound ? `<p>${S.genius ? '💎' : '🌟'} 발견한 재능: ${statName(S.talent)}</p>` : `<p class="muted">숨은 재능(${statName(S.talent)})은 아직 발견하지 못했어요.</p>`}</div>
      <div class="card"><h3>🏅 이번 판 칭호</h3>${S.titles.length ? `<div class="title-list">${S.titles.map(id => { const t = TITLES.find(x => x.id === id); return `<div class="title-item got g-${t.g}"><b>${t.name}${S.newTitles.includes(id) ? ' 🆕' : ''}</b>${t.g} · ${t.hint}</div>`; }).join('')}</div>` : '<p class="muted">이번에는 칭호를 얻지 못했어요. 다른 방법으로 살아 보세요!</p>'}</div>
    </div>
    <details class="card"><summary><h3 style="display:inline">📖 나의 인생 이야기 (눌러서 펼치기)</h3></summary><div class="story-all">${S.feed.map(it => `<div class="entry"><div class="yr">${it.age}살${it.label ? ` · ${it.label}` : ''}</div>${it.lines.map(l => `<p>${l}</p>`).join('')}</div>`).join('')}</div></details>
    <div class="card" style="margin-top:16px"><h3>🧐 돌아보기</h3><ol><li>내 인생에서 가장 잘한 선택은 무엇인가요? 몇 살 때였나요?</li><li>일을 하며 가장 힘들었던 순간에 무엇이 도움이 됐나요?</li><li>다시 태어난다면 무엇을 다르게 해 보고 싶나요?</li><li>진짜 나의 꿈을 위해 지금 6학년인 내가 할 수 있는 일은 무엇일까요?</li></ol></div>
    ${typeof retry11Btn === 'function' ? retry11Btn() : ''}
    <div class="row" style="justify-content:center;margin-top:20px"><button class="btn ghost" data-a="book">📖 도감 보기</button><button class="btn orange" data-a="reborn">🔄 다시 태어나기</button></div>
  </div>`;
}

// ---------- 도감 ----------
function renderBook() {
  const tab = UI.bookTab || 'jobs';
  const got = Object.keys(B.titles).length;
  let body = '';
  if (tab === 'jobs') {
    const all = [...JOBS, ...HIDDEN_JOBS];
    body = `<p>발견한 직업 ${all.filter(j => B.jobs[j.id]).length} / ${all.length} · 직업 퀴즈 정답 ${B.quiz}개</p>
      <h3>직업 ${JOBS.length}개</h3><div class="job-list">${JOBS.map(j => B.jobs[j.id] ? `<div class="job" title="${esc(j.desc)}"><div class="ic">${j.icon}</div><div class="nm">${j.name}</div><div class="muted" style="font-size:12px">${j.type}</div></div>` : `<div class="job unknown"><div class="ic">❔</div><div class="nm">${j.name}</div><div style="font-size:12px">아직 체험 전</div></div>`).join('')}</div>
      <h3 style="margin-top:16px">숨은 직업</h3><div class="job-list">${HIDDEN_JOBS.map(j => B.jobs[j.id] ? `<div class="job"><div class="ic">${j.icon}</div><div class="nm">${j.name}</div><div class="muted" style="font-size:12px">${j.desc}</div></div>` : `<div class="job unknown"><div class="ic">❔</div><div class="nm">???</div></div>`).join('')}</div>`;
  } else {
    const cnt = g => `${TITLES.filter(t => t.g === g && B.titles[t.id]).length}/${TITLES.filter(t => t.g === g).length}`;
    body = `<p>모은 칭호 ${got} / ${TITLES.length} · 일반 ${cnt('일반')} · 희귀 ${cnt('희귀')} · 전설 ${cnt('전설')} · 숨은 ${cnt('숨은')}</p>
            <div class="title-list">${TITLES.map(t => B.titles[t.id] ? `<div class="title-item got g-${t.g}"><b>${t.name}</b>${t.g} · ${t.hint}</div>` : t.g === '숨은' ? '<div class="title-item"><b>???</b>숨은 칭호 · 힌트 없음</div>' : `<div class="title-item"><b>???</b>${t.g} · 힌트: ${t.hint}</div>`).join('')}</div>${endingBook()}`;
  }
  $app.innerHTML = `<div class="screen"><div class="row" style="justify-content:space-between"><h1>📖 도감</h1><button class="btn ghost small" data-a="bookClose">닫기</button></div>
    <div class="tabs"><button class="btn small ${tab === 'jobs' ? 'on' : ''}" data-a="bookTab" data-v="jobs">직업 도감</button><button class="btn small ${tab === 'titles' ? 'on' : ''}" data-a="bookTab" data-v="titles">칭호 도감</button></div>${body}</div>`;
}

// ---------- 버튼 처리 ----------
function refreshPlay() {
  const p = document.getElementById('play');
  if (p && PHASES[S.phase]) p.innerHTML = PHASES[S.phase](); else render();
}
const ACTIONS = {
  journalOpen: openJournal,
  journalPage,
  journalClose() { document.getElementById('life-journal')?.close(); },
  start() { UI.screen = 'setup'; UI.setup = { step: 0, name: '', gender: null, childDream: null, tally: {} }; renderSetup(); },
  continue() { S = loadSave(); UI.screen = 'game'; if (!S) return ACTIONS.start(); render(); },
  home() { save(); UI.screen = 'title'; render(); },
  book() { UI.prev = UI.screen; UI.screen = 'book'; render(); },
  bookClose() { UI.screen = UI.prev && UI.prev !== 'book' ? UI.prev : 'title'; if (UI.screen === 'setup') return renderSetup(); render(); },
  bookTab(v) { UI.bookTab = v; render(); },
  gender(v) { UI.setup.gender = v; renderSetup(); },
  childDream(v) { UI.setup.childDream = v; renderSetup(); },
  setupNext() {
    const st = UI.setup;
    if (st.step === 0) { const v = (document.getElementById('nm') || {}).value; st.name = (v || '').trim(); if (!st.name) return toast('이름을 적어 주세요'); if (!st.gender) return toast('성별을 골라 주세요'); }
    st.step++; renderSetup();
  },
  answer(v) {
    const st = UI.setup, q = QUESTIONS[st.step - 2];
    q.a[+v].c.forEach(c => st.tally[c] = (st.tally[c] || 0) + 1);
    if (st.step - 2 < QUESTIONS.length - 1) { st.step++; return renderSetup(); }
    const ranked = Object.keys(st.tally).sort((a, b) => (st.tally[b] - st.tally[a]) || (Math.random() - 0.5));
    st.cards = ranked.slice(0, 2);
    if (unlockedList().length) { st.step = 'bonus'; return renderSetup(); }
    newGame(st); UI.screen = 'game'; render();
  },
  birthLuck() { S.turn = -1; startLuck('탄생'); },
  childPlay(v) { childPlay(+v); },
  childMoment(v) { childMoment(+v); },
  childDreamPick(v) { childDreamPick(v); },
  luckDraw(v) { drawLuck(v === 'ticket'); },
  luckDone() { luckDone(); },
  capJob(v) { const c = UI.capsule; c.text = (document.getElementById('capText') || {}).value || c.text; c.job = v; refreshPlay(); },
  capDone() {
    const c = UI.capsule; c.text = ((document.getElementById('capText') || {}).value || '').trim();
    S.capsule = { job: c.job, text: c.text }; S.log.push({ age: 10, t: '💌 타임캡슐을 묻음' }); toast('타임캡슐을 묻었어요! 엔딩에서 열어 봐요');
    S.phase = (ageOf(S.turn) === 11 && !S.dream) ? 'dream' : 'plan'; save(); render();
  },
  dreamSel(v) { UI.dreamSel = v; refreshPlay(); },
  dreamSet() {
    setDream(UI.dreamSel, S.cur && S.cur.optional ? '새로운 꿈을 찾아서' : '');
    const back = S.afterDream; S.afterDream = null; S.cur = null; UI.dreamSel = null;
    if (back === 'end') return endTurn();
    toast('꿈이 생겼어요! ⭐ 꿈 카드가 손패에 들어와요');
    const kc = S.hand && S.hand.find(c => c.kept);
    if (kc) S.kept = kc;
    S.hand = deal(); S.kept = null;
    if (!S.mission && S.missionOpts && S.turn === 6) {
      const i = S.missionOpts.findIndex(m => m.dream && !m.carried);
      if (i >= 0) S.missionOpts[i] = dreamMission();
    }
    S.phase = 'plan'; save(); render();
  },
  dreamKeep() { S.cur = null; S.afterDream = null; UI.dreamSel = null; note('💪 지금 꿈을 계속 이어 가기로 했어요.'); endTurn(); },
  card(v) {
    const p = UI.plan || (UI.plan = []), i = p.indexOf(v);
    if (i >= 0) p.splice(i, 1);
    else if ((() => { const hc = S.hand.find(x => x.k === v), d = hc && cardDef(hc); return d && d.opp && typeof oppCostOk === 'function' && !oppCostOk(d); })()) toast('현금과 통장을 합쳐도 돈이 모자라서 이 카드는 낼 수 없어요');
    else if (p.length < energyNow()) { p.push(v); if (UI.keep === v) UI.keep = null; }
    else toast('에너지가 부족해요. 고른 카드를 하나 빼 보세요');
    refreshPlay();
  },
  keep(v) { UI.keep = UI.keep === v ? null : v; if (UI.keep) toast('📌 이 카드를 다음 학기로 가져가요'); refreshPlay(); },
  planGo() {
    if (S.phase !== 'plan' || !(UI.plan || []).length || (!S.mission && (S.missionOpts || []).length)) return;
    S.missionOpts = null;
    runPlan();
  },
  choose(v) { choose(+v); },
  roll() { rollDice(); },
  diceDone() { diceDone(); },
  expPick(v) { expPick(v); },
  quizAns(v) {
    UI.quizAns = v === '1';
    const ok = UI.quizAns === job(S.cur.job).quiz.a;
    if (ok) { B.quiz++; saveBook(); addStat(job(S.cur.job).main, 2); S.rep.msgs.push('⭕ 직업 퀴즈를 맞혔다!'); }
    refreshPlay();
  },
  quizNext(v) { quizNext(v); },
  reborn() { clearSave(); S = null; ACTIONS.start(); },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const fn = ACTIONS[el.dataset.a];
  if (fn) {
    if (!['journalOpen','journalPage','journalClose','tutOk','tutOff'].includes(el.dataset.a) && UI.choiceReply) {
      UI.choiceReply = null;
      $app.querySelector('.choice-reply')?.remove();
    }
    fn(el.dataset.v);
  }
});

UI.screen = 'title';
// 직업 추가 파일을 모두 읽은 뒤 목록과 저장된 인생을 표시한다.
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render, { once: true });
else render();
