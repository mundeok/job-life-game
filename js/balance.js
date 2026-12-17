// ===== 밸런스 손보기 (2026-12-17, GPT 추가 개발 요청 ⑧ 밸런스 검증 뒤) =====
// 꿈에 집중한 판이 97% 꿈을 이뤄서, 📌 "내가 쌓아 온 준비" 보너스(실패 노트 뒤 방법·실습 선배·졸업 작품·면접 이야기 등)는
// 한 번의 도전에 모두 합쳐 +2까지만 더한다. 숫자는 화면 "왜 떨어졌을까?"·주사위 화면에 그대로 보인다.
const BAL_PIN_MAX = 2;
examInfo = (f => function (kind) {
  const r = f.apply(this, arguments);
  if (kind !== 'exam' || !r || !Array.isArray(r.parts)) return r;
  let pin = 0;
  r.parts.forEach(p => { const m = /^📌.*?(-?\d+)\s*$/.exec(String(p)); if (m) pin += +m[1]; });
  if (pin > BAL_PIN_MAX) { r.bonus -= pin - BAL_PIN_MAX; r.parts.push(`📌 쌓아 온 준비는 합쳐서 +${BAL_PIN_MAX}까지 -${pin - BAL_PIN_MAX}`); }
  return r;
})(examInfo);
