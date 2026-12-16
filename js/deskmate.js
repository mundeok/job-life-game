// 1학년 첫 짝꿍 (2026-12-16, 선생님 "말씀 없어도 계속")
// 게임의 첫 학기(8살 1학기, turn 0)는 무작위 이야기로 시작해서 첫인상이 약했다 → 꼭 "첫 짝꿍" 장면으로 시작.
// 고른 것은 그 친구와의 우정과 flag로 남고, 초등 졸업식 롤링 페이퍼(gradday.js)에서 그 짝꿍이 그날을 기억해 적어 준다.
const DK_FLAG = ['deskEraser', 'deskExplore', 'deskDraw'];
const DK_PICK = ['지우개를 반으로 잘라 나눠 줬어요', '쉬는 시간에 함께 학교 탐험을 했어요', '서로 이름표에 그림을 그려 줬어요'];
GD_MEM.unshift(
  ['deskEraser', '1학년 첫날 반으로 잘라 준 지우개, 나 아직도 필통에 넣고 다녀!'],
  ['deskExplore', '1학년 첫날 같이 학교 탐험한 거 기억나? 도서관을 제일 먼저 찾은 건 너였어!'],
  ['deskDraw', '1학년 때 네가 이름표에 그려 준 그림, 아직 내 방 벽에 붙어 있어!'],
);
function dkS() { return S.desk || (S.desk = { k: null, fi: null }); }
EVENTS.push({
  id: 'desk_0', icon: '🎒', w: 1, once: true, must: true, extra: true, dk: true, cond: () => false,
  title: '1학년 첫날! 짝꿍 {friend}이(가) 옆자리에 앉았어요. 서로 쭈뼛쭈뼛… 내가 먼저 해 볼까요?',
  choices: [
    { t: '지우개를 깜빡한 {friend}에게 내 지우개를 반으로 잘라 준다', e: { st: { care: 2 }, friend: 8, flag: 'deskEraser' }, msg: '{friend}이(가) 반쪽 지우개를 두 손으로 받았어요. "고마워! 내일은 내가 연필 빌려줄게!"' },
    { t: '쉬는 시간에 {friend}와(과) 학교 탐험을 떠난다', e: { st: { inquiry: 1, body: 1 }, friend: 8, flag: 'deskExplore' }, msg: '도서관, 보건실, 급식실을 찾아 학교 지도를 함께 그렸어요. 종이 치기 직전에 교실로 뛰어 들어왔어요.' },
    { t: '{friend}의 이름표에 그림을 그려 주고, 내 것도 부탁한다', e: { st: { creative: 2 }, friend: 8, flag: 'deskDraw' }, msg: '{friend}은(는) 내 이름 옆에 커다란 별을 그려 줬어요. 둘이 이름표를 바꿔 보며 깔깔 웃었어요.' },
  ],
});
pickEvent = (f => function () {
  if (S.turn === 0 && !S.seen.desk_0) {
    const fr = activeFriends(), fi = fr.length ? fr[0] : 0;
    dkS().fi = fi;
    S.cur = { kind: 'event', id: 'desk_0', friend: fi };
    S.seen.desk_0 = 1; S.lastEvent = 'desk_0';
    S.phase = 'event'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(pickEvent);
choose = (f => function (i) {
  const ev = S.cur && S.cur.kind === 'event' ? EVENTS.find(e => e.id === S.cur.id) : null;
  if (ev && ev.dk) { dkS().k = +i; S.log.push({ age: 8, t: `🎒 1학년 첫 짝꿍 ${S.friends[S.cur.friend] ? S.friends[S.cur.friend].name : ''}: ${DK_PICK[+i]}` }); }
  return f.apply(this, arguments);
})(choose);
// 초등 졸업식 롤링 페이퍼: 첫 짝꿍이 맨 위에 쓴다
gdFriends = (f => function () {
  const fr = f.apply(this, arguments), D = S.desk;
  if (D && D.k != null && D.fi != null && S.turn <= 11 && fr.includes(D.fi) && S.flags[DK_FLAG[D.k]]) { fr.splice(fr.indexOf(D.fi), 1); fr.unshift(D.fi); }
  return fr;
})(gdFriends);
