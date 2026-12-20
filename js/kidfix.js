// 성장기 손보기 (2026-12-20, 선생님: 운동회 학년·성장기 사건 검수·고교 진학 선택 누락 확인)
// 1) 예전 저장에 남은 "4학년 운동회"·"5학년 학급 회장" 기록을 지금 학년 계산(10살 = 3학년)에 맞게 바꾼다.
// 2) 고교 진학 선택(highSchoolPick)은 중3 2학기(turn 17)에만 나온다. 17차 수정 전 코드로 저장한 판은
//    그 학기에 다른 장면이 먼저 나와 고르지 못한 채 고등학교로 넘어갈 수 있었다(예전 코드 16판 중 11판).
//    이제 turn 17을 끝내기 직전에 아직 고르지 않았으면 그 자리에서 고교 선택을 먼저 보여 준다.
//    (이미 고1이 된 저장은 그대로 둔다: 집 가까운 일반고로 입학한 상태.) 클릭 수는 늘지 않는다(빠졌던 장면만 채움).
'use strict';

const KF_OLD_TEXT = [
  ['4학년 운동회', '3학년 운동회'], ['5학년 운동회', '4학년 운동회'],
  ['5학년 동생들', '4학년 동생들'], ['4학년 봄 운동회', '3학년 봄 운동회'],
  ['5학년 때 공약', '4학년 때 공약'], ['5학년 때 나는', '4학년 때 나는'],
];
function kfFixText(t) {
  if (typeof t !== 'string') return t;
  // 순서가 중요: 4→3을 먼저, 그다음 5→4
  for (const [a, b] of KF_OLD_TEXT) t = t.split(a).join(b);
  return t;
}
loadSave = (f => function () {
  const s = f.apply(this, arguments);
  try {
    if (s && !s.kfGrade) {
      (s.log || []).forEach(x => { if (x && /운동회|공약/.test(x.t || '')) x.t = kfFixText(x.t); });
      (s.backs || []).forEach(b => { if (!b) return; for (const k in b) if (typeof b[k] === 'string' && /운동회|공약/.test(b[k])) b[k] = kfFixText(b[k]); });
      s.kfGrade = 1;
    }
  } catch (e) {}
  return s;
})(loadSave);

// ---- 고교 진학 선택 늦게라도 꼭 ----
endTurn = (f => function () {
  if (S && S.turn === 17 && !(S.seen || {}).highSchoolPick && !(S.schoolIn || {}).h && EVENTS.some(e => e.id === 'highSchoolPick')) {
    S.seen.highSchoolPick = 1; S.lastEvent = 'highSchoolPick';
    S.cur = { kind: 'event', id: 'highSchoolPick', friend: 0 };
    S.phase = 'event'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(endTurn);
