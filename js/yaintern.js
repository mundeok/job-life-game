// 꿈 직업 현장 실습 한 달 (2026-12-16, 선생님 "시키지 않아도 다음 작업 쭉")
// 진로 준비(21~23살) 대학·전문대·직업훈련 중이고 아직 꿈 직업에서 일하지 않으면, 그 직업 일터에서 한 달 실습하는 장면이 꼭 한 번 나온다.
// 선배가 하는 진짜 일 3가지(WK_TASKS) 중 무엇을 옆에서 배울지 고른다 → 2년 뒤 그 선배가 다시 연락해 온다(📌).
// 선배에게 시험 준비를 물으면 다음 꿈 직업 도전에 "📌 실습 선배의 조언 +1".
function inS() { return S.yaIntern || (S.yaIntern = { jid: null, k: null, t: -9, age: 21, back: false, fix: null }); }
function inJob() {
  const y = S.ya, jid = S.dream;
  if (!y || !jid || jid === 'office' || y.job) return null;
  if (!['uni', 'college', 'training'].includes(y.path)) return null;
  if (typeof WK_TASKS === 'undefined' || !WK_TASKS[jid] || typeof job !== 'function' || !job(jid)) return null;
  return jid;
}
function inPast(line) {
  // "…찾았다." → "…찾았어요." (지난 일을 말하는 문장만 바꾸고, 아니면 그대로)
  return /[았었였했됐갔왔줬났봤쳤웠렸켰졌]다\.$/.test(line) ? line.replace(/다\.$/, '어요.') : line;
}
function inTask(k) { const I = inS(), t = WK_TASKS[I.jid] && WK_TASKS[I.jid][k]; return t || ['일', '🛠️', { detail: 1 }, 1, '하루 종일 따라다녔다.']; }
function inSeedDef() {
  const I = inS(), jid = I.jid || inJob() || S.dream, j = job(jid);
  const tasks = WK_TASKS[jid] || [];
  return {
    icon: j.icon,
    title: `${j.name} 선배들 곁에서 한 달 동안 현장 실습! 한 선배가 "세 가지 중 하나는 옆에서 제대로 보여 줄게" 하고 웃어요`,
    choices: tasks.map(([name, ic, st, , line], k) => ({
      t: `${ic} 「${name}」 하는 날, 선배 곁에 꼭 붙어 있는다`,
      e: { st: Object.fromEntries(Object.entries(st).map(([a, b]) => [a, Math.max(1, Math.round(b * 0.7))])), dream: 1 },
      msg: `${inPast(line)} 실습생인 나도 작은 일을 하나 맡았어요.`,
    })),
  };
}
function inBackDef() {
  const I = inS(), j = job(I.jid), [name, ic, st] = inTask(I.k);
  return {
    icon: '📌',
    title: `실습 때 「${name}」을(를) 가르쳐 준 ${j.name} 선배에게서 연락이 왔어요. "요즘 준비는 잘 돼?"`,
    choices: [
      { t: '시험 준비에서 막힌 곳을 선배에게 솔직하게 묻는다', e: { st: { inquiry: 1 }, life: { social: 2 } }, msg: '선배가 자기가 떨어졌던 해 이야기를 해 줬어요. 무엇을 고쳐야 할지 보였어요.' },
      { t: `주말에 다시 그 일터에 가서 「${name}」 일손을 돕는다`, e: { st: Object.fromEntries(Object.entries(st).map(([a, b]) => [a, Math.max(1, Math.round(b * 0.7))])), dream: 2 }, msg: `${ic} 다시 현장에 서니 2년 전보다 손이 빨라졌어요. 선배가 "이제 실습생 같지 않네" 했어요.` },
      { t: '실습 이야기를 후배들에게 들려주는 자리를 만든다', e: { st: { care: 1, lead: 1 }, life: { social: 3, happy: 2 } }, msg: `후배들이 「${name}」 이야기에 눈을 반짝였어요. 말하다 보니 나도 다시 설렜어요.` },
    ],
  };
}
YA_EVENTS.push(
  { id: 'ya_intern', cond: () => false, get icon() { return inSeedDef().icon; }, get title() { return inSeedDef().title; }, get choices() { return inSeedDef().choices; } },
  { id: 'ya_internB', cond: () => false, get icon() { return '📌'; }, get title() { return inBackDef().title; }, get choices() { return inBackDef().choices; } },
);
yaPickEvent = (f => function () {
  const y = S.ya, I = inS();
  if (y && !isMil() && !y.done.includes('ya_intern') && y.t >= 1 && y.t <= 3 && inJob()) {
    I.jid = inJob(); y.ev = 'ya_intern'; y.evFriend = 0;
    S.phase = 'yaEvent'; save(); render(); return;
  }
  if (y && !isMil() && I.k != null && !I.back && y.t >= I.t + 2 && !y.done.includes('ya_internB') && !y.job && S.dream === I.jid) {
    y.ev = 'ya_internB'; y.evFriend = 0;
    S.phase = 'yaEvent'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(yaPickEvent);
yaChoose = (f => function (i) {
  const y = S.ya, I = inS();
  if (y && y.ev === 'ya_intern') {
    I.k = +i; I.t = y.t; I.age = yaAge();
    S.log.push({ age: yaAge(), t: `${job(I.jid).icon} 현장 실습: 「${inTask(I.k)[0]}」을(를) 선배 곁에서 배움` });
  }
  if (y && y.ev === 'ya_internB') {
    I.back = true;
    if (+i === 0) I.fix = I.jid;
    S.log.push({ age: yaAge(), t: '📌 실습 때 선배가 다시 연락해 옴' });
  }
  return f.apply(this, arguments);
})(yaChoose);
PHASES.yaEvent = (f => function () {
  const h = f.apply(this, arguments), y = S.ya, I = inS();
  if (!y || y.ev !== 'ya_internB' || I.k == null) return h;
  const tag = `<div class="back-tag">📌 ${I.age}살 현장 실습에서 나는 「${inTask(I.k)[0]}」을(를) 배웠어요</div>`;
  return h.replace('<div class="card event-card">', '<div class="card event-card">' + tag);
})(PHASES.yaEvent);
examInfo = (f => function (kind) {
  const r = f.apply(this, arguments), I = S.yaIntern;
  if (kind === 'exam' && r && r.jid && I && I.fix && I.fix === r.jid) { r.bonus += 1; r.parts.push('📌 실습 선배의 조언 1'); }
  return r;
})(examInfo);
