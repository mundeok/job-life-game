// 프로게이머 군 복무는 선수 생활을 마친 뒤 (2026-12-19, 선생님: "프로게이머 수명이 너무 짧긴 하네.. 30 정도로 늘리고 군대를 은퇴 후에 보내는 걸로 하자")
// - 은퇴 나이는 retire.js RT_AGE.gamer(28~31살)에서 늘렸다.
// - 남자 캐릭터가 진로 준비 때 이미 프로게이머로 일하고 있으면, 21~22살 군 복무를 미룬다(S.flags.milLater).
//   프로 테스트에 떨어져 다른 길을 가면 원래대로 복무한다.
// - 선수 생활을 마치는 해에 두 번째 진로('second')를 고르면 같은 해에 바로 군 복무 장면 w.ev = 'gmil' → 그다음 해부터 새 일.
//   선수 생활 중에 다른 직업으로 옮겼으면 그 뒤 첫 장면으로(35살까지). 끝나면 S.flags.milDone.
const GM_PICK = [
  { t: '일반병으로 복무하며 후임들의 고민을 들어 준다', st: { care: 2, lead: 1 }, life: { social: 3 }, msg: '"형이 그 프로게이머 맞아요?" 후임들이 놀랐다. 밤 근무 때마다 진로 고민을 들어 주었다.' },
  { t: '부대 정보통신 일을 맡아 컴퓨터 실력을 쓴다', st: { inquiry: 2, detail: 1 }, life: { happy: 2 }, msg: '부대 컴퓨터 수십 대를 손봤다. 빠른 손은 키보드 수리에도 쓸모가 있었다.' },
  { t: '매일 체력 단련으로 손목·허리를 다시 튼튼하게 만든다', st: { body: 2 }, life: { health: 6 }, msg: '의자에만 앉아 있던 몸이 달라졌다. 아침 구보를 처음으로 끝까지 뛰었다.' },
];
const gmPending = () => !!(S.flags && S.flags.milLater && !S.flags.milDone);
// 진로 준비: 프로로 일하는 해에 군 복무가 오면 뒤로 미룬다
yaStartYear = (f => function () {
  const y = S.ya;
  if (y && y.mil && !y.mil.kind && y.job === 'gamer' && y.mil.years.includes(y.t)) {
    y.mil = null; S.flags.milLater = true;
    S.log.push({ age: yaAge(), t: '🪖 군 복무는 선수 생활을 마친 뒤로 미룸' });
    (S.rep && S.rep.msgs || []).push('🪖 프로게이머는 보통 선수 생활을 마친 뒤 군대에 가요. 군 복무는 은퇴한 뒤로 미뤘어요.');
  }
  return f.apply(this, arguments);
})(yaStartYear);
// 직업 생활: 은퇴하는 해에 두 번째 진로를 고르면, 같은 해에 바로 군 복무 장면(전역한 뒤 새 일을 시작)
const gmSecond = () => { const w = S.wk; return !!(w && w.ev === 'second' && w.job === 'gamer' && gmPending()); };
wkPickEvent = (f => function () {
  const w = S.wk;
  // 선수 생활 중에 다른 직업으로 옮겼으면 그 뒤 첫 장면으로
  if (w && gmPending() && w.job !== 'gamer' && wkAge() <= 35) { w.ev = 'gmil'; w.gmilChain = false; w.evFriend = 0; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && w.ev === 'gmil') {
    const chain = !!w.gmilChain, nx = chain && w.secondName ? w.secondName : '';
    return { id: 'gmil', icon: '🪖', tag: chain ? `🪖 ${wkAge()}살, 선수 생활을 마쳤어요. 프로게이머는 보통 은퇴한 뒤 군대에 가요.${nx ? ` ${nx} 일은 전역한 뒤 시작해요.` : ''}` : '🪖 프로게이머 때 미뤄 둔 군 복무를 할 때가 됐어요.',
      title: `미뤄 두었던 군 복무를 시작해요 (1년 6개월). ${chain ? '마지막 경기 유니폼은 상자에 잘 넣어 두었어요. ' : ''}입대하는 날, 옛 팬 몇 명이 "다녀오세요!" 하고 손을 흔들어요.`,
      choices: GM_PICK.map(c => ({ t: c.t, e: { st: c.st, life: c.life }, msg: c.msg })) };
  }
  const d = f.apply(this, arguments);
  if (gmSecond() && d && d.title && !d.gmDone)
    return Object.assign({}, d, { gmDone: 1, tag: (d.tag ? d.tag + ' · ' : '') + '🪖 새 일은 미뤄 둔 군 복무(1년 6개월)를 마치고 시작해요.' });
  return d;
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && w.ev === 'gmil') {
    S.flags.milDone = true; w.gmilChain = false;
    S.log.push({ age: wkAge(), t: '🪖 군 복무 (1년 6개월)' });
    if (typeof portAdd === 'function') portAdd('🪖 선수 생활 뒤 군 복무');
    return f.apply(this, arguments);
  }
  if (!gmSecond()) return f.apply(this, arguments);
  // 두 번째 진로를 고른 뒤 한 해를 끝내지 않고 군 복무 장면으로
  const end = wkEndTurn;
  wkEndTurn = function () { wkEndTurn = end; w.gmilChain = true; w.ev = 'gmil'; S.phase = 'wkEvent'; save(); render(); };
  try { return f.apply(this, arguments); } finally { if (wkEndTurn !== end) wkEndTurn = end; }
})(wkChoose);
