// 이야기 감독: 직업 생활 장면 순서 정리 (2026-12-17, Claude, 자동 플레이 측정 뒤)
// 측정: 직업 생활 장면 21.8개 중 17.7개가 "꼭 나오는 큰 장면"이라, 결혼(60판 중 1판)·아이(0판)·내 집(0판)·
//       직업별 장면·고충 같은 평소 인생 장면이 거의 나오지 않았다.
// 규칙: 지난 턴에 큰 장면이 나왔고, 가족 고민(만남·아이·집)이 남았거나 46살 전 40% 확률이면 이번 턴은 "평소 장면 턴"(WK_PICK_ORDINARY). 큰 장면은 미뤄졌다가 다음 턴에 나온다
//       (📌 돌아오는 장면은 "그 턴 이후"로 정해져 있어 미뤄도 사라지지 않는다).
//       평소 장면 턴에 가족 고민(만남 30살부터·아이·집)이 아직 없었으면 그것을 먼저 보여 준다(고르는 건 늘 플레이어).
// 상태: S.wk.pace = { big: 마지막으로 큰 장면이 나온 턴, quiet: 평소 장면 턴 수 }
// 이 파일은 맨 끝(balance.js 뒤)에 읽어야 한다: wkPickEvent의 가장 바깥에서 순서를 정한다.
'use strict';
const PACE_ORDINARY = id => !id || /^wk_/.test(id) || /^ws/.test(id); // 평소 장면 키(WK_EVENTS·직업 장면·연차·이야기 갈래)
function paceS() { const w = S.wk; return w.pace || (w.pace = { big: -9, quiet: 0 }); }
function paceQuiet() {
  const w = S.wk, P = paceS();
  if (!w || w.paused || w.switchNow || w.ev === 'second') return false;
  if ((w.job === 'athlete' && wkAge() >= 34 && !w.athDone) || (w.job === 'gamer' && wkAge() >= 30 && !w.athDone)) return false; // 선수 은퇴는 미루지 않음
  if (typeof proOn === 'function' && proOn()) return false; // 축구 프로 장면은 deep3pro.js가 따로 조절
  if (P.big !== w.t - 1) return false;
  return !!paceLifeFirst() || (wkAge() < 46 && Math.random() < PACE_QUIET_P);
}
const PACE_LIFE = ['wk_meet', 'wk_child', 'wk_house'];
const PACE_QUIET_P = 0.4; // 가족 고민이 없을 때 46살 전, 큰 장면 다음 턴을 평소 장면으로 바꿀 확률(46살부터는 마감이 있는 큰 장면이 몰려서 바꾸지 않음)
function paceLifeFirst() {
  const w = S.wk;
  for (const id of PACE_LIFE) {
    const e = WK_EVENTS.find(x => x.id === id);
    if (!e || w.done.includes(id) || (e.cond && !e.cond())) continue;
    if (id === 'wk_meet' && wkAge() < 30) continue;
    return id;
  }
  return null;
}
wkPickEvent = (f => function () {
  const w = S.wk;
  if (!w) return f.apply(this, arguments);
  const P = paceS();
  let r;
  if (paceQuiet()) {
    P.quiet++;
    const id = paceLifeFirst();
    if (id) { w.ev = id; w.evFriend = activeFriends().length ? pick(activeFriends()) : 0; S.phase = 'wkEvent'; save(); render(); return; }
    r = WK_PICK_ORDINARY.apply(this, arguments);
  } else r = f.apply(this, arguments);
  if (S.wk && S.phase === 'wkEvent' && !PACE_ORDINARY(S.wk.ev)) { P.big = S.wk.t; save(); }
  return r;
})(wkPickEvent);
