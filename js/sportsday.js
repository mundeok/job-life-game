// 3학년 운동회 → 4학년 운동회 (2026-12-16, 선생님 "시키지 않아도 다음 작업 쭉")
// 2026-12-20: 10살 = 3학년, 11살 = 4학년(게임 학년 계산 ageOf-7)에 맞게 제목·후배 학년·기록·회상을 고침(GPT 33차 알림).
// 재미 평가에서 처음 지루해지는 때가 10살 1학기였다. 10살 1학기(turn 4)에 꼭 운동회 장면을 넣고,
// 고른 역할이 1년 뒤 11살 1학기(turn 6) 운동회에서 📌로 돌아온다. 평소 이벤트도 그대로 나온다(extra).
const SD_AT = { 4: 0, 6: 1 };
function sdS() { return S.sports || (S.sports = { k: null, ok: false }); }
function sdChoices(stage) {
  const st = S.stats || {}, sd = sdS();
  if (stage === 0) {
    const fast = (st.body || 0) >= 30;
    return [
      { t: '"제가 이어달리기 선수 할게요!" 하고 손을 든다', e: { st: { body: 3 }, life: { happy: 2 } }, k: 0,
        msg: fast ? '마지막 바퀴에서 한 명을 제쳤다! 반 친구들이 이름을 부르며 펄쩍 뛰었어요.' : '바통을 놓칠 뻔했지만 끝까지 달렸어요. 친구들이 "괜찮아, 멋있었어!" 하고 박수를 쳐 줬어요.', ok: fast },
      { t: '우리 반 응원가를 만들고 율동을 짠다', e: { st: { creative: 3 }, life: { social: 2 } }, k: 1,
        msg: '쉬는 시간마다 맞춘 율동으로 응원했더니 옆 반까지 따라 했어요.', ok: true },
      { t: '누가 어떤 종목에 나갈지 친구들 이야기를 듣고 정리한다', e: { st: { lead: 2, care: 1 } }, k: 2,
        msg: '달리기를 싫어하던 친구도 줄다리기에서 활짝 웃었어요. 모두 한 번씩은 주인공이 됐어요.', ok: true },
    ];
  }
  const k = sd.k;
  if (k === 0) return sd.ok ? [
    { t: '올해도 이어달리기 마지막 주자에 도전한다', e: { st: { body: 3 }, life: { happy: 3 } }, msg: '작년보다 한 발 더 빨랐어요. 3학년 동생들이 "4학년 선배 최고!" 하고 소리쳤어요.' },
    { t: '3학년 동생들 바통 넘기기 연습을 도와준다', e: { st: { care: 2, lead: 1 }, life: { social: 2 } }, msg: '"손바닥을 이렇게 펴." 동생들 반이 바통을 한 번도 안 놓쳤어요.' },
  ] : [
    { t: '1년 동안 아침마다 달린 실력을 보여 준다', e: { st: { body: 4 }, life: { happy: 4 } }, msg: '이번엔 바통을 꽉 쥐고 끝까지 달렸어요. 작년의 나를 이긴 날이었어요.' },
    { t: '이어달리기 대신 장애물 달리기에 나가 본다', e: { st: { body: 2, detail: 1 }, life: { happy: 3 } }, msg: '그물 밑을 기어 나오다 친구들과 눈이 마주쳐 다 같이 웃었어요.' },
  ];
  if (k === 1) return [
    { t: '방송부 선배들에게 우리 응원가를 틀어 달라고 부탁한다', e: { st: { creative: 2, lead: 1 }, life: { social: 2 } }, msg: '운동장 스피커에서 우리 응원가가 나오자 전교생이 율동을 따라 했어요!' },
    { t: '올해는 응원가 가사를 내가 새로 써 본다', e: { st: { creative: 2, care: 1 }, life: { social: 3 } }, msg: '내가 쓴 가사를 반이 달라도 모두 따라 불렀어요. 청팀 백팀 모두 같은 노래를 불렀어요.' },
  ];
  return [
    { t: '선생님 추천으로 우리 반 운동회 도우미를 맡는다', e: { st: { lead: 3 } }, msg: '우리 반 종목 순서표와 줄 서는 자리를 내가 정리했어요. 운동회가 끝나자 선생님이 "올해는 하나도 안 꼬였네!" 하셨어요.' },
    { t: '몸이 불편한 친구도 함께할 수 있는 종목을 제안한다', e: { st: { care: 3 }, life: { social: 2 } }, msg: '공 굴리기 이어 가기가 새 종목이 됐어요. 그 친구가 결승선을 지나며 두 팔을 번쩍 들었어요.' },
  ];
}
const SD_PICK = ['이어달리기 선수로 손을 들었어요', '우리 반 응원가를 만들었어요', '친구들 종목을 나누어 정했어요'];
function sdEvent(stage) {
  return {
    id: 'sports_' + stage, icon: stage ? '🏃' : '🏁', w: 1, once: true, must: true, extra: true, sd: stage, back: stage === 1,
    cond: () => false,
    get title() { return stage === 0 ? '5월, 3학년 봄 운동회 날이에요! 우리 반을 위해 무엇을 할까요?' : '4학년 봄 운동회 날이 돌아왔어요. 작년의 나를 기억하는 친구들이 기다려요'; },
    get choices() { return sdChoices(stage); },
  };
}
EVENTS.push(sdEvent(0), sdEvent(1));
pickEvent = (f => function () {
  const stage = SD_AT[S.turn];
  if (stage != null && !S.seen['sports_' + stage] && (stage === 0 || sdS().k != null)) {
    S.cur = { kind: 'event', id: 'sports_' + stage, friend: S.bf != null && S.friends[S.bf] && !S.friends[S.bf].moved ? S.bf : 0 };
    S.seen['sports_' + stage] = 1; S.lastEvent = 'sports_' + stage;
    S.phase = 'event'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(pickEvent);
choose = (f => function (i) {
  const ev = S.cur && S.cur.kind === 'event' ? EVENTS.find(e => e.id === S.cur.id) : null;
  if (ev && ev.sd != null) {
    const sd = sdS(), c = ev.choices[+i], age = ageOf(S.turn);
    if (ev.sd === 0) { sd.k = c.k; sd.ok = !!c.ok; S.log.push({ age, t: `🏁 3학년 운동회: ${SD_PICK[c.k]}` }); }
    else S.log.push({ age, t: '🏃 4학년 운동회: 작년의 선택이 이어졌어요' });
  }
  return f.apply(this, arguments);
})(choose);
PHASES.event = (f => function () {
  const h = f.apply(this, arguments);
  const ev = S.cur && S.cur.kind === 'event' ? EVENTS.find(e => e.id === S.cur.id) : null;
  if (!ev || ev.sd !== 1 || sdS().k == null) return h;
  return h.replace('🔁 예전에 한 선택이 돌아왔어요', `📌 3학년 운동회 때 나는 ${SD_PICK[sdS().k]}`);
})(PHASES.event);
// 같은 해에 운동회가 두 번 나오지 않게: 10~11살엔 한정 카드 '운동회'를 빼요.
(() => { const L = LIMITED.find(x => x.id === 'sportsDay'); if (L) { const w = L.when; L.when = (s, a, m) => a !== 10 && a !== 11 && w(s, a, m); } })();
(() => { const E = EVENTS.find(x => x.id === 'sportsDay'); if (E) { const c = E.cond; E.cond = s => s.age !== 10 && s.age !== 11 && c(s); } })();
