// 1학년 학예회 → 2학년 학예회 (2026-12-16, 선생님 "말씀 없어도 계속")
// 8살 2학기(turn 1)는 꼭 나오는 장면이 없던 학기라, 첫 학예회에서 맡을 역할을 고른다.
// 9살 2학기(turn 3)에 그 역할을 기억한 선생님·친구들과 함께 📌로 돌아온다. 평소 이벤트도 그대로 나온다(extra).
const FE_AT = { 1: 0, 3: 1 };
const FE_PICK = ['무대 맨 앞에서 노래하고 춤췄어요', '무대 뒤에서 소품을 만들었어요', '마이크를 잡고 우리 반을 소개했어요'];
function feS() { return S.festa || (S.festa = { k: null }); }
function feChoices(stage) {
  if (stage === 0) return [
    { t: '"저 맨 앞에서 노래할래요!" 하고 손을 든다', e: { st: { creative: 2, lead: 1 }, life: { happy: 3 } }, k: 0, msg: '가사를 하나 틀렸는데, 오히려 다 같이 웃으며 더 크게 불렀어요. 엄마가 영상을 열 번 넘게 봤대요.' },
    { t: '종이 상자로 무대 소품을 만든다', e: { st: { body: 1, creative: 2 } }, k: 1, msg: '내가 만든 커다란 해님이 무대 위에서 반짝였어요. "저거 누가 만들었어?" 소리가 들렸어요.' },
    { t: '친구와 함께 무대에 올라 우리 반을 소개한다', e: { st: { lead: 2, detail: 1 } }, k: 2, msg: '친구가 "하나, 둘!" 하고 신호를 줬어요. 마이크를 잡고 함께 "우리 반 노래를 들어 주세요!" 하고 인사했어요.' },
  ];
  const k = feS().k;
  if (k === 0) return [
    { t: '이번엔 1학년 동생들 율동을 가르쳐 준다', e: { st: { care: 2, creative: 1 }, life: { social: 2 } }, msg: '동생들이 내 동작을 똑같이 따라 했어요. 무대 아래서 박수를 제일 크게 쳤어요.' },
    { t: '친구와 둘이 새 노래를 골라 무대에 선다', e: { st: { creative: 2 }, life: { happy: 3, social: 2 } }, msg: '둘이 눈을 맞추며 부르니 하나도 안 떨렸어요.' },
  ];
  if (k === 1) return [
    { t: '반 전체 무대 배경을 맡는다', e: { st: { creative: 2, lead: 1 } }, msg: '교실 창문만 한 배경 그림이 완성됐어요. 교장 선생님이 사진을 찍어 가셨어요.' },
    { t: '버려진 상자로 소품 만드는 법을 친구들에게 알려 준다', e: { st: { care: 1, body: 1, creative: 1 }, life: { social: 2 } }, msg: '반 친구 모두 소품을 하나씩 만들었어요. 무대가 꽉 찼어요.' },
  ];
  return [
    { t: '우리 반 연극의 첫 대사를 맡는다', e: { st: { lead: 3 }, life: { happy: 2 } }, msg: '"옛날 옛날, 우리 학교에 용이 살았어요!" 내 목소리에 맞춰 친구들이 만든 용이 고개를 쏙 내밀었어요.' },
    { t: '긴장한 친구와 첫인사를 나눠서 한다', e: { st: { care: 2, lead: 1 } }, msg: '작년에 친구가 해 줬던 것처럼 이번엔 내가 "하나, 둘!" 하고 신호를 줬어요. 인사를 마치고 둘이 손바닥을 마주쳤어요.' },
  ];
}
function feEvent(stage) {
  return {
    id: 'festa_' + stage, icon: stage ? '🎭' : '🎤', w: 1, once: true, must: true, extra: true, fe: stage, back: stage === 1,
    cond: () => false,
    get title() { return stage === 0 ? '1학년 첫 학예회가 다가와요! 나는 어떤 역할을 맡을까요?' : '2학년 학예회 날이에요. 작년의 나를 기억한 선생님이 먼저 부르셨어요'; },
    get choices() { return feChoices(stage); },
  };
}
EVENTS.push(feEvent(0), feEvent(1));
pickEvent = (f => function () {
  const stage = FE_AT[S.turn];
  if (stage != null && !S.seen['festa_' + stage] && (stage === 0 || feS().k != null)) {
    const fr = activeFriends();
    S.cur = { kind: 'event', id: 'festa_' + stage, friend: S.bf != null && fr.includes(S.bf) ? S.bf : (fr.length ? pick(fr) : 0) };
    S.seen['festa_' + stage] = 1; S.lastEvent = 'festa_' + stage;
    S.phase = 'event'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(pickEvent);
choose = (f => function (i) {
  const ev = S.cur && S.cur.kind === 'event' ? EVENTS.find(e => e.id === S.cur.id) : null;
  if (ev && ev.fe != null) {
    const F = feS(), c = ev.choices[+i], age = ageOf(S.turn);
    if (ev.fe === 0) { F.k = c.k; S.log.push({ age, t: `🎤 1학년 학예회: ${FE_PICK[c.k]}` }); }
    else S.log.push({ age, t: '🎭 2학년 학예회: 작년의 역할이 이어졌어요' });
  }
  return f.apply(this, arguments);
})(choose);
PHASES.event = (f => function () {
  const h = f.apply(this, arguments);
  const ev = S.cur && S.cur.kind === 'event' ? EVENTS.find(e => e.id === S.cur.id) : null;
  if (!ev || ev.fe !== 1 || feS().k == null) return h;
  return h.replace('🔁 예전에 한 선택이 돌아왔어요', `📌 1학년 학예회 때 나는 ${FE_PICK[feS().k]}`);
})(PHASES.event);
