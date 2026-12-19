// 선수 은퇴 나이와 에이징 커브 (2026-12-18, 선생님: "44살인데 아직 현역", "은퇴 시기는 그 직업의 평균 은퇴 시기에 맞추고, 에이징 커브도 고려")
// 원인: 34살(축구는 31~36살 장면) 은퇴 확인이 wkPickEvent 가장 안쪽에 있어서, 뒤에 붙은 여러 장면(사수·일터·시대·갈림길 등)이
// 해마다 먼저 나오면 은퇴가 계속 밀렸다. 이 파일은 맨 마지막에 읽혀서 은퇴를 가장 먼저 살핀다.
// 현실 나이(대략): 축구 30대 초중반(주전급 33~36), 야구 30대 중반(주전급 35~39), 프로게이머 20대 중후반(26~30).
// 나이가 들면 주 능력치가 조금씩 줄어든다(에이징 커브). 은퇴 나이는 판마다 단계(주전·국가대표·주장)에 따라 정해진다.
const RT_AGE = {
  soccer: { curve: 30, base: 32, max: 36 },
  baseball: { curve: 32, base: 33, max: 39 },
  gamer: { curve: 27, base: 28, max: 31 }, // 2026-12-19 선생님: 30살 무렵까지(군 복무는 은퇴 뒤, gamermil.js)
};
function rtSport(any) {
  const w = S.wk; if (!w || (w.paused && !any)) return null;
  if (w.job === 'gamer') return 'gamer';
  if (w.job === 'athlete') return S.flags && S.flags.sportBaseball ? 'baseball' : 'soccer';
  return null;
}
function rtActive() { const w = S.wk; return w && !w.athDone2 && !w.secondAsked && w.ev !== 'second' && !(w.job === 'athlete' && S.pro && S.pro.retired); }
// 은퇴할 나이: 기본 + 오른 단계만큼(최대 3) + 0~1살 운, 넘지 않는 나이까지
function rtRetireAge() {
  const w = S.wk, sp = rtSport(true), R = RT_AGE[sp]; // 아이를 돌보느라 쉬는 중(paused)에도 종목을 알아야 함(전엔 여기서 멈췄음)
  const lv = Math.min(3, Math.max(w.level || 0, w.rtTopLv || 0));
  if (w.rtLuck == null) w.rtLuck = Math.random() < 0.5 ? 0 : 1;
  const age = Math.min(R.max, R.base + lv + (sp === 'baseball' && lv >= 2 ? 1 : 0) + w.rtLuck);
  // 프로가 되자마자 은퇴하지 않게: 적어도 3년(프로게이머는 4년)은 뛴다(그래도 정한 가장 늦은 나이 +1을 넘기지 않음)
  if (!w.rtStart) w.rtStart = Math.min(S.hireAge || wkAge(), wkAge());
  return Math.max(age, Math.min(R.max + 1, w.rtStart + (sp === 'gamer' ? 4 : 3)));
}
wkPickEvent = (f => function () {
  const w = S.wk;
  // 아이를 돌보느라 쉬던 선수도 은퇴 나이가 지나면 쉬는 동안 은퇴한 것으로(돌아오면 두 번째 진로)
  if (w && w.paused && rtSport(true) && rtSport(true) !== 'soccer' && rtActive() && wkAge() >= (w.rtPauseAge || (w.rtPauseAge = rtRetireAge()))) { w.paused = false; }
  const sp = rtSport();
  if (sp && rtActive() && !w.switchNow) {
    const a = wkAge();
    w.rtTopLv = Math.max(w.rtTopLv || 0, w.level || 0);
    if (sp === 'soccer' && typeof proOn === 'function' && proOn()) {
      // 축구는 원래 장면(몸의 신호 31살~, 은퇴 경기 늦어도 36살)을 다른 장면보다 먼저
      w.athDone = true; // 원래의 34살 확인은 쓰지 않음
      // 31살부터는 선수 장면(지난해 장면이 돌아오는 📌 포함)을 먼저: 📌가 밀리면 은퇴 경기도 계속 밀렸다
      const id = a >= 31 ? proNow() : null;
      if (id) { w.ev = 'pro:' + id; w.evFriend = activeFriends().length ? pick(activeFriends()) : 0; S.phase = 'wkEvent'; save(); render(); return; }
    } else {
      w.athDone = true; // 원래의 34살·30살 확인 대신 이 나이를 쓴다
      if (a >= rtRetireAge()) {
        w.rtAt = a; w.ev = 'second'; S.phase = 'wkEvent';
        S.log.push({ age: a, t: `👋 ${a}살, 선수 생활 마무리` });
        if (typeof moment === 'function') moment('🎗️', '은퇴식 날', `${a}살, 관중석에 "고마웠어요" 현수막이 걸렸어요. 몸이 먼저 알려 준 때예요.`);
        save(); render(); return;
      }
    }
  }
  return f.apply(this, arguments);
})(wkPickEvent);
// 두 번째 진로 장면 제목에 까닭 한 줄
wkEventDef = (f => function () {
  const d = f.apply(this, arguments), w = S.wk;
  if (w && w.ev === 'second' && w.rtAt && d && d.title && !d.rtDone) {
    const sp = rtSport() || (w.job === 'gamer' ? 'gamer' : 'baseball');
    const why = sp === 'gamer' ? '손이 예전만큼 빠르지 않다는 걸 느꼈어요. 프로게이머는 보통 30살 무렵 선수 생활을 마쳐요.'
      : sp === 'baseball' ? '공이 예전보다 조금 늦게 보이기 시작했어요. 야구 선수는 보통 30대 중후반에 선수 생활을 마쳐요.'
      : '회복이 예전보다 느려졌어요. 축구 선수는 보통 30대 초중반에 선수 생활을 마쳐요.';
    return Object.assign({}, d, { tag: `🦵 ${w.rtAt}살, ${why}`, rtDone: true });
  }
  return d;
})(wkEventDef);
// 에이징 커브: 정점 나이를 넘으면 해마다 주 능력치가 조금씩 줄어든다(경험으로 버티는 만큼은 그대로)
wkEndTurn = (f => function () {
  const w = S.wk, sp = rtSport();
  if (sp && rtActive() && w.job === (sp === 'gamer' ? 'gamer' : 'athlete')) {
    const a = wkAge(), R = RT_AGE[sp];
    if (a >= R.curve) {
      const main = wjob(w.job).main || 'body', loss = Math.min(4, 1 + Math.floor((a - R.curve) / 2)) * (wkYrs() > 1 ? 2 : 1);
      S.stats[main] = Math.max(20, S.stats[main] - loss);
      addLife('health', -1);
      const nm = (STATS.find(s => s.id === main) || {}).name || main;
      if (!w.rtCurveSaid || a - w.rtCurveSaid >= 2) {
        w.rtCurveSaid = a;
        (S.rep && S.rep.msgs || []).push(sp === 'gamer' ? `🖱️ 에이징 커브(나이가 들며 실력이 조금씩 내려가는 때): 반응 속도가 예전 같지 않아요. ${nm} -${loss}`
          : `🦵 에이징 커브(나이가 들며 몸이 조금씩 내려가는 때): 회복이 느려졌어요. ${nm} -${loss}`);
      }
    }
  }
  return f.apply(this, arguments);
})(wkEndTurn);
