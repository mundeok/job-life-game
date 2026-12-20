// 졸업 작품(졸업 과제) 만들기 (2026-12-17, 선생님 "이어서 ㄱㄱ" — 진로 준비 가운데 해 손보기)
// 대학·전문대·직업훈련에서 꿈 직업 시험 한 해 전(y.examT - 1, 군 복무 해 아님)에 졸업 작품 주제를 꼭 고른다.
// 꿈 직업의 진짜 일 하나·친구와 팀으로·고향 이야기 중 하나 → 다음 해(시험 보는 해) 전시 날에 📌로 돌아온다.
// 꿈 직업 일을 주제로 했고 포트폴리오로 다듬으면 그해 시험에 "📌 졸업 작품 +1".
function ygS() { return S.yaGrad || (S.yaGrad = { k: null, t: -9, age: 23, jid: null, back: false, fix: null }); }
function ygWord() { const p = S.ya && S.ya.path; return p === 'uni' ? '졸업 작품' : p === 'college' ? '졸업 과제' : '수료 작품'; }
function ygJob() {
  const y = S.ya, jid = S.dream;
  if (!y || !jid || jid === 'office' || y.job) return null;
  if (!['uni', 'college', 'training'].includes(y.path)) return null;
  if (typeof WK_TASKS === 'undefined' || !WK_TASKS[jid] || !job(jid)) return null;
  return jid;
}
function ygTask() { const G = ygS(), t = WK_TASKS[G.jid] && WK_TASKS[G.jid][0]; return t || ['일', '🛠️', { detail: 1 }]; }
function ygSoft(st) { return Object.fromEntries(Object.entries(st).map(([a, b]) => [a, Math.max(1, Math.round(b * 0.7))])); }
function ygSeedDef() {
  const G = ygS(), jid = G.jid || ygJob() || S.dream, j = job(jid), w = ygWord();
  const [tn, ti, ts] = WK_TASKS[jid][0];
  return {
    icon: '🎓',
    title: `${w} 주제를 정하는 날이에요. ${S.ya && S.ya.path === 'training' ? '훈련 선생님' : '교수님'}이 "1년 동안 붙잡고 있을 주제니까, 진짜 하고 싶은 걸로 정해요" 하세요`,
    choices: [
      { t: `${ti} ${j.name}의 진짜 일 「${tn}」을(를) 주제로 해 본다`, e: { st: ygSoft(ts), dream: 2 }, msg: `${j.icon} 현장 사람들에게 메일을 보내 물어보며 ${w}을(를) 시작했어요. 모르는 게 많아서 오히려 신났어요.` },
      { t: '{friend}와(과) 팀을 꾸려 서로 잘하는 걸 합친다', e: { st: { lead: 1, care: 1 }, life: { social: 4 }, friend: 6 }, msg: '{friend}와(과) 역할을 나누었어요. 내가 못 하는 걸 친구가 해 주니 생각보다 큰 걸 만들 수 있겠어요.' },
      { t: '고향 {place} 사람들의 이야기를 담는다', e: { st: { care: 1, creative: 1 }, life: { happy: 3 }, dream: 1 }, msg: '주말마다 {place}에 내려가 동네 어른들을 만났어요. 내가 자란 곳을 처음 제대로 본 느낌이에요.' },
    ],
  };
}
function ygBackDef() {
  const G = ygS(), j = job(G.jid), w = ygWord(), [tn, ti, ts] = ygTask();
  const B = [
    {
      title: `${w} 전시 날, ${j.name} 선배 한 분이 내 작품 앞에서 오래 서 있었어요. "「${tn}」을(를) 이렇게 본 사람은 처음이에요."`,
      choices: [
        { t: '선배의 말을 듣고 작품을 다시 다듬어 시험 때 낼 포트폴리오로 만든다', e: { st: ygSoft(ts), dream: 2 }, fix: 1, msg: `${ti} 고칠 곳을 하나씩 고쳤어요. 이제 이 작품은 내가 ${j.name}을(를) 얼마나 하고 싶은지 보여 주는 증거예요.` },
        { t: '"현장에서는 무엇이 더 필요해요?" 하고 아쉬운 점을 묻는다', e: { st: { inquiry: 2 }, life: { social: 2 } }, msg: '선배가 현장에서만 아는 이야기를 세 가지 들려줬어요. 작품보다 그 이야기가 더 값졌어요.' },
      ],
    },
    {
      title: `${w} 전시 날, {friend}와(과) 만든 작품 앞에 사람들이 줄을 섰어요. 상까지 받았어요!`,
      choices: [
        { t: '"네 덕분이야" 하고 상장을 {friend}에게 먼저 건넨다', e: { st: { care: 1 }, life: { social: 4, happy: 3 }, friend: 6 }, msg: '{friend}이(가) 웃으며 "우리 둘 다 잘했지" 했어요. 졸업해도 계속 연락하기로 약속했어요.' },
        { t: '둘이 함께한 방법을 정리해 후배들에게 남긴다', e: { st: { lead: 2, detail: 1 } }, msg: '역할 나누기 표와 실수한 일들을 꼼꼼히 적었어요. 후배들이 "이거 진짜 도움 돼요" 했어요.' },
      ],
    },
    {
      title: `${w} 전시 날, 고향 {place}에서 동네 어른들이 버스를 타고 보러 오셨어요. "우리 이야기가 여기 있네!"`,
      choices: [
        { t: '작품을 고향 마을 회관에도 걸어 두자고 제안한다', e: { st: { care: 2 }, life: { happy: 4, social: 2 } }, msg: '한 달 뒤 마을 회관에 작품이 걸렸어요. 할머니 한 분이 날마다 와서 본다고 들었어요.' },
        { t: '어른들 이야기를 내 꿈 일과 잇는 방법을 메모한다', e: { st: { creative: 1, inquiry: 1 }, dream: 2 }, msg: `${j.icon} 고향 이야기와 ${j.name}의 일이 이어지는 곳을 세 군데나 찾았어요. 언젠가 꼭 해 보고 싶어요.` },
      ],
    },
  ];
  const d = B[G.k] || B[0];
  return { icon: '🎓', title: d.title, choices: d.choices };
}
YA_EVENTS.push(
  { id: 'ya_grad', cond: () => false, get icon() { return '🎓'; }, get title() { return ygSeedDef().title; }, get choices() { return ygSeedDef().choices; } },
  { id: 'ya_gradB', cond: () => false, get icon() { return '🎓'; }, get title() { return ygBackDef().title; }, get choices() { return ygBackDef().choices; } },
);
yaPickEvent = (f => function () {
  const y = S.ya, G = ygS();
  if (y && !isMil() && !y.done.includes('ya_grad') && y.t >= 1 && y.examT != null && y.t === y.examT - 1 && ygJob()) {
    G.jid = ygJob(); y.ev = 'ya_grad';
    y.evFriend = activeFriends().length ? pick(activeFriends()) : 0;
    S.phase = 'yaEvent'; save(); render(); return;
  }
  if (y && !isMil() && G.k != null && !G.back && y.t > G.t && !y.done.includes('ya_gradB')) {
    y.ev = 'ya_gradB';
    y.evFriend = G.fr != null && S.friends[G.fr] ? G.fr : (activeFriends().length ? pick(activeFriends()) : 0);
    S.phase = 'yaEvent'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(yaPickEvent);
yaChoose = (f => function (i) {
  const y = S.ya, G = ygS();
  if (y && y.ev === 'ya_grad') {
    G.k = +i; G.t = y.t; G.age = yaAge(); G.fr = y.evFriend;
    S.log.push({ age: yaAge(), t: `🎓 ${ygWord()} 주제: ${['「' + ygTask()[0] + '」', '친구와 팀으로', '고향 이야기'][G.k]}` });
  }
  if (y && y.ev === 'ya_gradB') {
    G.back = true;
    const c = ygBackDef().choices[+i];
    if (c && c.fix && S.dream === G.jid) G.fix = G.jid;
    S.log.push({ age: yaAge(), t: `📌 ${ygWord()} 전시 날` });
  }
  return f.apply(this, arguments);
})(yaChoose);
PHASES.yaEvent = (f => function () {
  const h = f.apply(this, arguments), y = S.ya, G = ygS();
  if (!y || y.ev !== 'ya_gradB' || G.k == null) return h;
  const what = ['꿈 직업의 일 「' + ygTask()[0] + '」을(를)', '친구와 함께 만들기를', '고향 이야기를'][G.k];
  const tag = `<div class="back-tag">📌 ${G.age}살 때 나는 ${what} ${ygWord()} 주제로 골랐어요</div>`;
  return h.replace('<div class="card event-card">', '<div class="card event-card">' + tag);
})(PHASES.yaEvent);
examInfo = (f => function (kind) {
  const r = f.apply(this, arguments), G = S.yaGrad;
  if (kind === 'exam' && r && r.jid && G && G.fix && G.fix === r.jid) { r.bonus += 1; r.parts.push('📌 졸업 작품 포트폴리오 1'); }
  return r;
})(examInfo);
