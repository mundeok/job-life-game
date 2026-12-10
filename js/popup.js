// 2026-12-10 선생님: "특정 결과는 팝업창으로 띄워 주고 사라지게 하면 어때?"
// → "내 선택의 결과"와 "🌱 자란 힘"을 화면 가운데 팝업으로 띄우고, 글 길이에 맞춰 3~7초 뒤 스르르 사라지게 한다.
//   팝업을 누르면 바로 닫히고, 팝업 바깥의 버튼은 그대로 누를 수 있다. 같은 내용은 인생 피드에 남아 있다.
'use strict';

function popDur(t) { return Math.min(11000, 3500 + String(t).length * 40); }
function popApply() {
  if (!S || UI.screen !== 'game') return;
  const box = document.querySelector('.board-main .choice-reply'); if (!box) return;
  const key = box.textContent, now = Date.now();
  if (key !== UI.popKey) { UI.popKey = key; UI.popUntil = now + popDur(key); box.classList.add('enter'); }
  if (now >= UI.popUntil) { popClose(true); return; }
  box.classList.add('pop');
  if (!box.querySelector('.pop-x')) { const x = document.createElement('span'); x.className = 'pop-x'; x.textContent = '✕'; box.prepend(x); }
  box.onclick = () => popClose();
  clearTimeout(popApply.t); popApply.t = setTimeout(() => popClose(), UI.popUntil - now);
}
function popClose(now) {
  clearTimeout(popApply.t);
  UI.choiceReply = null; UI.growLine = null; UI.popUntil = 0;
  document.querySelectorAll('.board-main .choice-reply').forEach(b => {
    if (now) { b.remove(); return; }
    b.classList.add('leave'); setTimeout(() => b.remove(), 450);
  });
}
renderGame = (f => function () { const r = f.apply(this, arguments); popApply(); return r; })(renderGame);
growShow = (f => function () { const r = f.apply(this, arguments); popApply(); return r; })(growShow);

// 2026-12-10 선생님(축구선수 플레이): "이미 취업한 상태인데 '5장 직업 생활'이 나오네. 의미 없는 부분 같아."
// → 진로 준비 때 이미 일하고 있으면(꿈 직업·회사 모두) 26살 무렵의 "직업 생활" 넘김 화면과 5장 카드를 건너뛰고 하던 일을 그대로 이어 간다.
yaFinish = (f => function () {
  if (!(S && S.ya && S.ya.job)) return f.apply(this, arguments);
  const fl = flash, mo = moment;
  flash = function (a) { if (a === '직업 생활') return; return fl.apply(this, arguments); };
  moment = function (icon, title) { if (/5장/.test(String(title))) return; return mo.apply(this, arguments); };
  try { return f.apply(this, arguments); } finally { flash = fl; moment = mo; }
})(yaFinish);

// 2026-12-10 선생님: "내가 선택한 결과도 보여 주는 게 중요한데, 코멘트 같은 것도 상세하게 달리면 좋겠다."
// → 결과 팝업 아래에 "💬 한마디": 그 시기에 곁에 있는 사람(담임 선생님·선배·감독님·편집자님 …)이
//   무엇이 가장 자랐는지와 그 힘의 뜻, 꿈·직업과 어떻게 이어지는지, 잃은 것(건강·행복·관계·돈)과 다음에 해 볼 것을 풀어서 말해 준다.
const TALK_MEAN = { body: '몸을 쓰고 손으로 해내는 힘', inquiry: '궁금한 것을 끝까지 알아보는 힘', creative: '새로운 것을 떠올리는 힘', care: '다른 사람 마음을 살피는 힘', lead: '앞에 나서서 사람들을 이끄는 힘', detail: '실수 없이 끝까지 챙기는 힘' };
const TALK_WHO = { sport: '🧢 감독님', stage: '🎧 프로듀서님', create: '✏️ 편집자님', shift: '🧑‍💼 선배', shop: '🙋 단골손님' };
function talkWho() {
  if (S.rt || S.phase === 'rtEvent' || S.phase === 'rtPlan') return '👵 오랜 친구';
  if (S.wk && !S.wk.paused) return TALK_WHO[typeof wfGroup === 'function' ? wfGroup(S.wk.job) : ''] || '🧑‍💼 팀장님';
  if (S.ya) return '🧑‍🎓 학교 선배';
  return '🧑‍🏫 담임 선생님';
}
growSnapNow = (f => function () { const b = f.apply(this, arguments); if (S && S.wallet) b.money = (S.wallet.cash || 0) + (S.wallet.savings || 0); return b; })(growSnapNow);
function growTalk(b) {
  const jf = s => typeof josaFix === 'function' ? josaFix(s) : s;
  const up = [], down = [];
  STATS.forEach(x => { const d = (S.stats[x.id] || 0) - (b.st[x.id] || 0); if (d > 0) up.push([x.id, d]); else if (d < 0) down.push([x.id, d]); });
  const lifeD = {}; ['health', 'happy', 'social'].forEach(k => lifeD[k] = (S.life[k] || 0) - (b.life[k] || 0));
  up.sort((a, c) => c[1] - a[1]);
  const out = [];
  const work = S.wk && !S.wk.paused ? wjob(S.wk.job) : S.ya && S.ya.job && S.ya.job !== 'office' ? job(S.ya.job) : null;
  const goal = work || (S.dream ? job(S.dream) : null);
  const pk = a => a[Math.floor(Math.random() * a.length)];
  const jid = S.wk && !S.wk.paused ? S.wk.job : S.ya && S.ya.job && S.ya.job !== 'office' ? S.ya.job : null;
  const DO = jid && typeof JOB_STAT_DO !== 'undefined' && JOB_STAT_DO[jid];
  if (up.length) {
    const [k, d] = up[0], nm = statName(k);
    out.push(jf(pk([`이번엔 ${nm}이(가) ${d >= 4 ? '쑥 ' : ''}자랐어.`, `${nm}이(가) ${d >= 4 ? '눈에 띄게 ' : ''}늘었네!`, `잘 봤어. ${nm}이(가) ${d >= 4 ? '크게 ' : ''}자랐어.`])));
    if (work && DO && DO[k]) out.push(jf(`${work.name}에게 ${nm}은(는) 이럴 때 쓰는 힘이야. "${DO[k]}"`));
    else out.push(jf(`${nm}은(는) ${TALK_MEAN[k]}이야.`));
    if (up[1]) out.push(jf(`${statName(up[1][0])}도 함께 늘었어.`));
    if (goal && (k === goal.main || k === goal.sub)) {
      out.push(work ? jf(pk(['딱 지금 일에 필요한 힘이야. 이런 해가 쌓이면 다음 단계가 보여.', '바로 일에 쓰이는 힘이라 동료들도 달라진 걸 알아챌 거야.']))
        : jf(`${goal.name}에게 꼭 필요한 힘이라 꿈에 한 걸음 더 다가갔어.`));
    } else if (goal && !work) out.push(jf(`${goal.name}의 핵심 힘은 ${statName(goal.main)}이지만, 이 힘도 언젠가 꼭 쓰일 거야.`));
  } else if (lifeD.happy > 0 || lifeD.social > 0 || lifeD.health > 0) {
    out.push(lifeD.health < 0 ? '숫자로 보이는 힘은 그대로지만, 표정이 한결 밝아졌어.' : pk(['능력치보다 마음과 몸이 자란 선택이었어. 이런 시간이 있어야 오래 달릴 수 있어.', '오늘은 실력보다 나를 챙긴 날이야. 쉬어 가는 것도 실력이야.', '숫자로 보이는 힘은 그대로지만, 표정이 한결 밝아졌어.']));
  }
  if (lifeD.health <= -3) out.push('대신 몸이 꽤 지쳤어. 다음엔 쉬는 시간도 꼭 챙기자.');
  else if (lifeD.happy <= -2) out.push('마음이 조금 무거워졌지? 좋아하는 일로 기분을 바꿔 보자.');
  else if (lifeD.social <= -2) out.push('사람들과 보낸 시간이 줄었어. 오랜만에 먼저 연락해 보는 건 어때?');
  if (lifeD.social >= 3 && up.length) out.push('사람들과도 더 가까워졌어. 함께한 사람은 나중에 꼭 다시 만나게 돼.');
  if (b.money != null && S.wallet) {
    const m = (S.wallet.cash || 0) + (S.wallet.savings || 0) - b.money;
    if (m <= -100000) out.push(`이번에 ${won(-m)}을 썼어. 그만한 값어치가 있었는지 한번 생각해 봐.`);
    else if (m >= 100000) out.push(`${won(m)}이 생겼어! 어디에 쓸지, 얼마나 모을지 정해 두면 좋아.`);
  }
  if (!out.length) out.push('눈에 띄게 달라진 건 없지만, 이 선택은 내 이야기 속에 기억으로 남았어.');
  return { who: talkWho(), text: out.slice(0, 4).join(' ') };
}
growLine = (f => function (b) { try { UI.growTalk = growTalk(b); } catch (e) { UI.growTalk = null; } return f.apply(this, arguments); })(growLine);
growTake = (f => function () {
  // 변화가 하나도 없어도 한마디는 남긴다
  if (_growSnap && S && S.stats) { try { UI.growTalk = growTalk(_growSnap); } catch (e) { UI.growTalk = null; } }
  return f.apply(this, arguments);
})(growTake);
popApply = (f => function () {
  const box = document.querySelector('.board-main .choice-reply');
  if (box && UI.growTalk && !box.querySelector('.grow-talk')) {
    const t = document.createElement('div'); t.className = 'grow-talk';
    t.innerHTML = `<b>💬 ${esc(UI.growTalk.who)}의 한마디</b> ${esc(UI.growTalk.text)}`;
    box.appendChild(t);
  }
  return f.apply(this, arguments);
})(popApply);
popClose = (f => function () { UI.growTalk = null; return f.apply(this, arguments); })(popClose);
