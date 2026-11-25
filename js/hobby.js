// 취미와 꿈 잇기 + 부모님 바람·재능의 벽 고민 장면 (2026-11-24 선생님 아이디어)
// - 같은 쪽 활동 카드를 4번 넘게 하면 "나의 취미"가 된다. 취미와 어울리는 직업은 꿈 카드에서 ★로 보이고,
//   꿈 도전(오디션·입사 시험)에서 "취미 +1"을 받는다. 꿈과 이어진 취미가 없으면 해 볼 만한 취미를 알려 준다.
// - 부모님 바람이나 재능의 벽은 꿈을 막지 않고 "고민하는 순간"으로만 나온다. 어느 길을 골라도 행복한 엔딩이 있다.
// (jobstat.js 다음에 불러와요)
'use strict';

const HOBBIES = [
  { id: 'ball', name: '공놀이·운동', icon: '⚽', cards: ['sport', 'run', 'dk_league'], jobs: ['athlete', 'soldier', 'police', 'firefighter', 'pettrainer', 'zookeeper'] },
  { id: 'make', name: '만들기·조립', icon: '🔧', cards: ['make', 'dk_maker'], jobs: ['robot', 'architect', 'drone', 'smartfarm', 'astronaut'] },
  { id: 'plant', name: '식물 가꾸기', icon: '🌱', cards: ['garden', 'dk_farm'], jobs: ['smartfarm', 'climate', 'biologist'] },
  { id: 'sci', name: '과학 실험', icon: '🔬', cards: ['science', 'dk_lab'], jobs: ['biologist', 'doctor', 'vet', 'astronaut', 'weather', 'pharmacist', 'profiler', 'climate'] },
  { id: 'book', name: '책 읽기', icon: '📖', cards: ['read', 'dk_book', 'studyCafe'], jobs: ['novelist', 'librarian', 'lawyer', 'reporter', 'teacher', 'counselor'] },
  { id: 'code', name: '코딩', icon: '💻', cards: ['coding', 'dk_code'], jobs: ['ai', 'gamedev', 'robot', 'drone'] },
  { id: 'draw', name: '그림 그리기', icon: '🎨', cards: ['draw', 'dk_art'], jobs: ['webtoon', 'animator', 'designer', 'architect', 'makeup', 'hairdresser'] },
  { id: 'music', name: '노래·악기', icon: '🎹', cards: ['music', 'dk_orch', 'clubShow'], jobs: ['idol', 'musician', 'voice', 'actor'] },
  { id: 'cook', name: '요리', icon: '🍳', cards: ['cook'], jobs: ['chef', 'baker'] },
  { id: 'video', name: '영상 만들기', icon: '🎬', cards: ['video'], jobs: ['creator', 'announcer', 'actor', 'reporter', 'animator'] },
  { id: 'help', name: '봉사·돕기', icon: '🤲', cards: ['volunteer', 'help', 'dk_care'], jobs: ['socialworker', 'nurse', 'counselor', 'teacher', 'civil', 'doctor'] },
  { id: 'talk', name: '발표·연극', icon: '🎤', cards: ['speech', 'dk_debate', 'dk_drama'], jobs: ['announcer', 'lawyer', 'politician', 'actor', 'magician', 'voice', 'attendant'] },
  { id: 'lead', name: '학급 임원', icon: '📣', cards: ['council', 'dk_council'], jobs: ['politician', 'ceo', 'civil', 'travel', 'soldier'] },
  { id: 'write', name: '일기·글쓰기', icon: '📔', cards: ['diary', 'dk_note'], jobs: ['novelist', 'reporter', 'webtoon', 'counselor'] },
  { id: 'money', name: '용돈 관리', icon: '💰', cards: ['budget'], jobs: ['ceo', 'civil'] },
  { id: 'tidy', name: '정리정돈', icon: '🧹', cards: ['tidy'], jobs: ['librarian', 'pharmacist', 'civil', 'pilot', 'nurse'] },
  { id: 'game', name: '게임', icon: '🎮', cards: ['game'], jobs: ['gamer', 'gamedev'] },
  { id: 'pet', name: '반려동물 돌보기', icon: '🐶', cards: ['walkpet'], jobs: ['vet', 'pettrainer', 'zookeeper'] },
  { id: 'trip', name: '여행·외국어', icon: '🧭', cards: ['dk_camp', 'dk_lang'], jobs: ['travel', 'attendant', 'pilot', 'weather'] },
];
const HOBBY_AT = 4; // 이만큼 하면 "나의 취미"
function hobbyCount(h) { return h.cards.reduce((a, id) => a + ((S.counts || {})[id] || 0), 0); }
function myHobbies() { return HOBBIES.map(h => ({ h, n: hobbyCount(h) })).filter(x => x.n >= HOBBY_AT).sort((a, b) => b.n - a.n); }
function hobbyFor(jid) { return myHobbies().find(x => x.h.jobs.includes(jid)); }
function hobbiesOfJob(jid) { return HOBBIES.filter(h => h.jobs.includes(jid)); }

// 취미 보너스: 꿈 도전 주사위
const _examInfoH = examInfo;
examInfo = function (kind) {
  const r = _examInfoH(kind);
  if (kind === 'exam' && r.jid) { const f = hobbyFor(r.jid); if (f && f.n >= 9) { r.bonus += 1; r.parts.push(`취미 ${f.h.icon}${f.h.name} 1`); } }
  return r;
};
const _diceBonusH = diceBonus;
diceBonus = function (d) {
  const r = _diceBonusH(d);
  if (d && d.early) { const f = hobbyFor(d.early); if (f) { r.total++; r.parts.push(`취미 1`); } }
  return r;
};

// 꿈 로드맵 상자에 "나의 취미"
function hobbyBox() {
  if (S.wk || S.ya) return '';
  const mine = myHobbies().slice(0, 3);
  const dj = S.dream, linked = dj && hobbyFor(dj);
  let html = `<div class="hobby-box"><b>🎈 나의 취미</b> `;
  html += mine.length ? mine.map(x => `${x.h.icon}${x.h.name}(${x.n}번)`).join(' · ') : `<span class="muted">같은 쪽 활동을 ${HOBBY_AT}번 하면 취미가 돼요</span>`;
  if (dj) {
    if (linked) html += `<br>✅ ${linked.h.icon}${linked.h.name} 취미가 꿈과 이어져 있어요 (${linked.n >= 9 ? '꿈 도전 +1' : `9번 하면 꿈 도전 +1, 지금 ${linked.n}번`})`;
    else { const sug = hobbiesOfJob(dj).slice(0, 2); if (sug.length) html += `<br>💡 꿈과 이어진 취미를 만들어 보세요: ${sug.map(h => `${h.icon}${h.name}`).join(', ')}`; }
  }
  return html + '</div>';
}
const _hopeLineH = hopeLine;
hopeLine = function () { return _hopeLineH.apply(this, arguments) + (S && S.dream && S.phase !== 'dream' ? hobbyBox() : ''); };

// 꿈 카드 고를 때: 내 취미와 어울리는 꿈
const _dreamPhaseH = PHASES.dream;
PHASES.dream = function () {
  const html = _dreamPhaseH.apply(this, arguments), mine = myHobbies().slice(0, 2);
  const line = mine.length ? `<p class="hobby-box">🎈 내 취미: ${mine.map(x => `${x.h.icon}${x.h.name}(${x.n}번)`).join(', ')} → 어울리는 꿈: ${[...new Set(mine.flatMap(x => x.h.jobs))].slice(0, 6).map(id => `${job(id).icon}${job(id).name}`).join(', ')}</p>`
    : '<p class="hobby-box">🎈 아직 취미가 없어요. 좋아하는 활동을 꾸준히 하면 취미가 되고, 어울리는 꿈을 알려 줘요.</p>';
  return html.replace('</p>', '</p>' + line);
};

// ---------- 이야기 ----------
const topHobby = () => myHobbies()[0];
function nearJob(jid) {
  const alt = typeof altJobs === 'function' ? altJobs(jid) : [];
  return alt[0] || (JOBS.find(x => x.main === job(jid).main && x.id !== jid) || JOBS[0]).id;
}
EVENTS.push(
  { id: 'hobbyDream', icon: '🎈', w: 25, once: true,
    get title() { const t = topHobby(); const jid = t ? t.h.jobs.find(id => id !== S.dream) : 'teacher'; return `${t ? t.h.icon + t.h.name : '취미'}을(를) ${t ? t.n : 0}번이나 했어요! 이 취미와 어울리는 ${job(jid).name} 일이 궁금해졌어요`; },
    cond: s => s.age >= 11 && s.age <= 16 && !!topHobby() && !topHobby().h.jobs.includes(s.dream),
    choices: [
      { t: '그 직업을 꿈으로 정해 볼까 생각한다', action: 'suggestDream', get sug() { const t = topHobby(); return t ? t.h.jobs.find(id => id !== S.dream) : 'teacher'; }, msg: '' },
      { t: '그 직업이 하는 일을 찾아본다', e: { st: { inquiry: 2 } }, get msg() { const t = topHobby(); const jid = t ? t.h.jobs.find(id => id !== S.dream) : 'teacher'; discover(jid); return `${job(jid).name}이(가) 하는 일을 알아봤어요. 좋아하는 것에서 꿈이 시작되기도 해요.`; } },
      { t: '좋아하는 건 취미로 즐기기로 한다', e: { life: { happy: 4 } }, msg: '좋아하는 일을 꼭 직업으로 하지 않아도 돼요. 취미는 마음을 쉬게 해 줘요.' },
    ] },
  { id: 'hobbyHint', icon: '💡', w: 25, once: true,
    get title() { const h = hobbiesOfJob(S.dream)[0] || HOBBIES[0]; return `선생님이 "${job(S.dream).name}이(가) 꿈이라면 ${h.icon}${h.name} 같은 취미를 해 보면 좋겠다"고 하셨어요`; },
    cond: s => s.age >= 12 && s.age <= 15 && s.dream && hobbiesOfJob(s.dream).length && !hobbyFor(s.dream),
    choices: [
      { t: '이번 주부터 조금씩 해 본다', e: { dream: 3, life: { happy: 1 } }, msg: '작게 시작했더니 생각보다 재미있었어요.' },
      { t: '같은 취미를 가진 동아리를 찾아본다', e: { dream: 2, life: { social: 3 } }, msg: '같은 걸 좋아하는 친구들을 만났어요.' },
      { t: '지금 하는 활동도 충분히 도움이 된다고 생각한다', e: { life: { happy: 2 } }, msg: '꿈으로 가는 길은 여러 가지예요.' },
    ] },
  // 부모님 뜻을 따른 뒤 몇 년 지나서: 마음 확인
  { id: 'parentCheck', icon: '💭', w: 30, once: true, must: true,
    get title() { return `부모님 뜻대로 ${job(S.dream).name}을(를) 준비해 왔어요. 그런데 가끔 ${job(S.prevDream || S.dream).name}이(가) 떠올라요`; },
    cond: s => s.flags.followParent && s.prevDream && s.age >= 16 && s.age <= 18 && s.turn - ((s.flagAt || {}).followParent || 0) >= 4,
    choices: [
      { t: '해 보니 이 길도 좋아졌다. 계속 간다', e: { life: { happy: 3 }, dream: 2 }, msg: '처음엔 부모님 뜻이었지만, 이제는 내 꿈이 되었어요.' },
      { t: '부모님께 솔직히 말씀드리고 처음 꿈으로 돌아간다', e: { backDream: 1, life: { happy: 4 } }, msg: '부모님이 "네 마음이 제일 중요해." 하시며 안아 주셨어요.' },
      { t: '두 꿈을 함께 살릴 수 있는 직업을 찾아본다', e: { st: { inquiry: 2 }, bothDream: 1 }, msg: '두 직업을 잇는 길도 있다는 걸 알게 됐어요.' },
    ] },
  // 재능의 벽: 꿈은 그대로 두고 고민만
  { id: 'talentWall', icon: '🧗', w: 14, once: true,
    get title() { const j = job(S.dream); return `${j.name}이(가) 되려고 열심히 했는데 ${statName(j.main)}이(가) 생각만큼 안 늘어요`; },
    cond: s => s.age >= 15 && s.age <= 17 && s.dream && s.stats[job(s.dream).main] < 50 && s.turn - (s.dreamTurn || 0) >= 4,
    choices: [
      { t: '선생님께 연습 방법을 여쭤보고 다시 도전한다', e: { dream: 4, flag: 'wallRetry' }, msg: '방법을 바꾸니 조금씩 늘기 시작했어요. 늦게 피는 꽃도 있어요.' },
      { get t() { return `비슷한 직업인 ${job(nearJob(S.dream)).name}도 알아본다`; }, action: 'suggestDream', get sug() { return nearJob(S.dream); }, msg: '' },
      { t: '여러 직업을 체험하며 새 꿈을 찾아본다', action: 'jobExp', e: { life: { happy: 2 } }, msg: '새로운 직업들을 만나 봤어요.' },
    ] },
);
// 부모님 걱정 장면: 조금 더 자주, "부모님 뜻 따르기" 선택 더하기
(function () {
  const pt = EVENTS.find(e => e.id === 'parentTalk');
  if (!pt) return;
  pt.w = 10;
  pt.choices.splice(3, 0, { t: '부모님 뜻을 따라 {hope}을(를) 준비해 본다', e: { followHope: 1 }, msg: '부모님 뜻대로 해 보기로 했다. 해 보면 이 길도 좋아질지 몰라.' });
})();
const _applyEffH = applyEff;
applyEff = function (e, ctx) {
  _applyEffH.apply(this, arguments);
  if (!e) return;
  if (e.followHope && S.parentHope) {
    S.prevDream = S.dream; setDream(S.parentHope, '부모님 뜻을 따라'); S.flags.parentOk = true;
    S.flags.followParent = true; (S.flagAt = S.flagAt || {}).followParent = S.turn;
  }
  if (e.backDream && S.prevDream) { setDream(S.prevDream, '다시 처음 꿈으로'); S.flags.parentOk = true; }
  if (e.bothDream && S.prevDream) { const b = (typeof BRIDGE_JOBS !== 'undefined' && (BRIDGE_JOBS[`${S.prevDream}+${job(S.dream).main}`] || BRIDGE_JOBS[`${S.dream}+${job(S.prevDream).main}`])) || nearJob(S.prevDream); discover(b); S.rep.msgs.push(`🔗 ${job(b).name}(이)라는 직업을 알게 됐다.`); }
};
