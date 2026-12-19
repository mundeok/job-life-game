// 튀는 직업의 최고 단계 달성률 고르게 (2026-12-19, 선생님 "튀는 직업만 고르게", 전체 평균 34%는 그대로)
// 50개 직업 꿈 고정 자동 플레이(492판)에서 우연으로 보기 어려운 차이만 손본다(docs/PLAYTEST_2026-12-18b.md 6장).
//  - 직업 군인: 정년 56살이라 일하는 해가 짧아 0/14판 → 쌓이는 성과 ×1.25
//  - 기후 환경 전문가: 늦게 시작하고 장면 성과가 적어 0/12판 → ×1.25
//  - 창업가 80%·스마트팜 농업인 71% → ×0.93 (최고 단계 문턱 바로 아래에 몰려 있어 조금만 줄여도 크게 내려감: ×0.85면 1/9·0/8)
// 더하는 성과(양수)에만 곱한다. 화면·저장은 바뀌지 않는다.
'use strict';
const JOB_PERF_MUL = { soldier: 1.25, climate: 1.25, ceo: 0.93, smartfarm: 0.93 };
wkApply = (f => function (d, msgs) {
  const m = S && S.wk && JOB_PERF_MUL[S.wk.job];
  if (m && d && d.perf > 0) d = Object.assign({}, d, { perf: d.perf * m });
  return f.call(this, d, msgs);
})(wkApply);
