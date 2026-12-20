// 4학년 2학기 학급 회장 선거 → 6학년 1학기 전교 어린이회 선거 (2026-12-20: 11살 = 4학년에 맞게 고침)
// 원래: (2026-12-16, 선생님 "말씀 없어도 계속")
// 11살 2학기(turn 7)는 꼭 나오는 장면이 없던 학기라, 학급 회장 선거와 공약 고르기를 넣는다.
// 붙든 떨어지든 공약은 남는다: 13살 1학기(turn 10)에 그 공약이 📌로 돌아온다. 평소 이벤트도 그대로 나온다(extra).
const EL_AT = { 7: 0, 10: 1 };
const EL_PLEDGE = [
  { name: '급식 남기지 않기 도전판', icon: '🍚', st: 'detail' },
  { name: '쉬는 시간 놀이 도구 빌려주기', icon: '🏓', st: 'lead' },
  { name: '친구 고민 우체통', icon: '📮', st: 'care' },
];
function elS() { return S.elect || (S.elect = { k: null, win: false }); }
function elChoices(stage) {
  const E = elS();
  if (stage === 0) {
    const win = (S.stats.lead || 0) + (S.stats.care || 0) / 2 >= 30;
    return EL_PLEDGE.map((p, k) => ({
      t: k === 0 ? '"급식 남기지 않기 도전판을 만들겠습니다!"' : k === 1 ? '"쉬는 시간에 놀이 도구를 빌려주는 창고를 열겠습니다!"' : '"누구나 몰래 고민을 넣는 우체통을 만들겠습니다!"',
      e: { st: { [p.st]: 2, lead: 1 }, life: { social: 2 } }, k, win,
      msg: win ? `${p.icon} 개표 결과, 우리 반 회장이 됐어요! 다음 날부터 "${p.name}" 준비를 시작했어요.`
        : `${p.icon} 아쉽게 두 표 차이로 떨어졌어요. 그런데 당선된 {friend}이(가) 말했어요. "네 공약, 우리 같이 하자!"`,
    }));
  }
  const p = EL_PLEDGE[E.k || 0];
  return [
    { t: '전교 어린이회 회장 선거에 나간다', e: { st: { lead: 3 }, life: { happy: 3 } }, msg: `연설 마지막에 "${p.name}을(를) 우리 학교 전체로 넓히겠습니다!" 하자 박수가 터졌어요.` },
    { t: '다른 친구의 선거 운동을 도우며 공약을 함께 넣는다', e: { st: { care: 2, creative: 1 }, life: { social: 3 } }, msg: `친구의 포스터 한쪽에 "${p.icon} ${p.name}"이(가) 들어갔어요. 결과보다 공약이 이어진 게 기뻤어요.` },
    { t: `선거 대신 ${p.name}을(를) 다른 반에도 알려 주러 다닌다`, e: { st: { [p.st]: 2, lead: 1 } }, msg: '옆 반, 그 옆 반에도 같은 것이 생겼어요. 선생님들이 "이거 누가 시작했니?" 하고 물으셨어요.' },
  ];
}
function elEvent(stage) {
  return {
    id: 'elect_' + stage, icon: stage ? '🗳️' : '📢', w: 1, once: true, must: true, extra: true, el: stage, back: stage === 1,
    cond: () => false,
    get title() {
      if (stage === 0) return '4학년 2학기 학급 회장 선거예요! 후보 연설에서 어떤 공약을 말할까요?';
      const E = elS(), p = EL_PLEDGE[E.k || 0];
      return E.win ? `"${p.name}" 덕분에 우리 반이 달라졌다며, 친구들이 전교 어린이회 선거에 나가 보래요` : `떨어졌지만 친구와 함께 해낸 "${p.name}"이(가) 학교에 소문이 났어요. 전교 어린이회 선거가 다가와요`;
    },
    get choices() { return elChoices(stage); },
  };
}
EVENTS.push(elEvent(0), elEvent(1));
pickEvent = (f => function () {
  const stage = EL_AT[S.turn];
  if (stage != null && !S.seen['elect_' + stage] && (stage === 0 || elS().k != null)) {
    const fr = activeFriends(), fi = S.elect && S.elect.fi != null ? S.elect.fi : (fr.length ? pick(fr) : 0);
    S.cur = { kind: 'event', id: 'elect_' + stage, friend: fi };
    S.seen['elect_' + stage] = 1; S.lastEvent = 'elect_' + stage;
    S.phase = 'event'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(pickEvent);
choose = (f => function (i) {
  const ev = S.cur && S.cur.kind === 'event' ? EVENTS.find(e => e.id === S.cur.id) : null;
  if (ev && ev.el != null) {
    const E = elS(), c = ev.choices[+i], age = ageOf(S.turn);
    if (ev.el === 0) {
      E.k = c.k; E.win = !!c.win; E.fi = S.cur.friend;
      S.log.push({ age, t: `📢 학급 회장 선거 ${E.win ? '당선' : '도전'}: 공약 "${EL_PLEDGE[c.k].name}"` });
      if (E.win) S.flags.captain = true;
    } else S.log.push({ age, t: '🗳️ 4학년 때 공약이 전교로 이어졌어요' });
  }
  return f.apply(this, arguments);
})(choose);
PHASES.event = (f => function () {
  const h = f.apply(this, arguments);
  const ev = S.cur && S.cur.kind === 'event' ? EVENTS.find(e => e.id === S.cur.id) : null;
  if (!ev || ev.el !== 1 || elS().k == null) return h;
  const E = elS(), p = EL_PLEDGE[E.k];
  return h.replace('🔁 예전에 한 선택이 돌아왔어요', `📌 4학년 때 나는 ${p.icon} "${p.name}"을(를) 공약으로 ${E.win ? '회장이 됐어요' : '선거에 나갔어요'}`);
})(PHASES.event);
// 같은 무렵 반장 선거가 겹치지 않게: 11~13살엔 원래 'election' 이벤트를 빼요.
(() => { const E = EVENTS.find(x => x.id === 'election'); if (E) { const c = E.cond || (() => true); E.cond = s => (s.age < 11 || s.age > 13) && c(s); } })();
