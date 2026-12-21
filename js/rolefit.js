// 직급과 실제 업무가 어긋나는 직업 생활 사건 거르기 (2026-12-21, Claude)
// 선생님: "직급과 실제 업무가 어긋나는 기존 공통 사건을 추가 검수해 줘"(GPT 42~45차 뒤).
// GPT g-roles.js(G_ROLE_EVENTS)는 일부 사건을 높은 직급에 맞게 글만 바꾼다. 여기서는 그 밖의 사건 중
// 그 직급에서 맡지 않는 일(국회의원이 아닌 보좌관의 TV 토론, 팀장이 "팀장님과 의견이 달라요",
// 연습생에게 오는 팬레터, 예비 창업가의 직원 이야기 등)을 그 직급일 때만 뽑히지 않게 한다.
// 글·효과·ID·보기 순서는 그대로. 뽑는 후보에서만 잠깐 뺀다(w.jobEvDone·w.done을 잠깐 채웠다가 되돌림).
// 단계 번호는 WK_LEVELS 순서(0~3). [가장 낮은 단계, 가장 높은 단계].
const RF_JOB = {
  athlete: { 2: [0, 1] },                       // "우리 팀에 남아 주장을 목표로" → 주장이 되기 전
  police: { 1: [0, 2], 2: [1, 3], 3: [0, 2], 4: [0, 2] }, // 지구대 일·체력 검정은 서장 전, 신입을 가르치는 건 경장부터
  firefighter: { 2: [0, 2] },                   // 체력 시험
  smartfarm: { 2: [1, 3] },                     // 청년 농부를 가르치는 일
  doctor: { 2: [1, 3] },                        // 학회 발표에 젊은 의사와 함께
  biologist: { 4: [1, 3] },                     // "대학원생을 보낸다"
  gamer: { 1: [0, 2], 2: [0, 2], 4: [1, 2] },   // 감독(4단계)은 선수 고민이 아님, 연습생에게 "연습생 후배"는 없음
  creator: { 2: [1, 3], 4: [1, 3] },            // 팀 꾸리기·캠프 강사는 채널이 큰 뒤
  webtoon: { 1: [1, 3], 3: [2, 3] },            // 드라마 제안은 연재 작가부터, 공모전 심사는 인기 작가부터
  chef: { 1: [1, 3], 2: [1, 3], 3: [1, 3], 4: [1, 3] }, // 메뉴·값·직원·재료 기부를 정하는 건 막내가 아님
  nurse: { 1: [1, 3], 4: [0, 1] },              // 신규 교육은 책임 간호사부터, 전문 간호사 고민은 그 전
  socialworker: { 1: [1, 3] },                  // 복지관 예산 계획서
  ceo: { 0: [1, 3], 1: [1, 3], 2: [1, 3], 3: [1, 3], 4: [1, 3] }, // 예비 창업가에게는 아직 직원·회사가 없음
  lawyer: { 2: [1, 3], 4: [1, 3] },             // 후배 진로 상담·모의재판 심사
  travel: { 1: [0, 2], 4: [1, 3] },             // 손님과 함께 가는 일은 본부장 전, "직원들과 버틴다"는 팀장부터
  politician: { 0: [0, 2], 1: [1, 3], 2: [1, 2], 3: [1, 2], 4: [1, 3], h: [1, 3] }, // 보좌관은 후보가 아님, 대통령은 횡단보도·법안·낙선 장면이 아님
  civil: { 3: [0, 2], 4: [0, 2] },              // 제설 작업·투표소 안내는 국장 전
  librarian: { 2: [1, 3], 3: [1, 3] },          // 예산·개관 시간을 정하는 일
  office: { 0: [0, 1], 1: [0, 1], 3: [0, 2], 4: [2, 3] }, // 첫 큰 발표·"팀장님과 의견"은 팀장 전, 팀 예산은 팀장부터
  peteacher: { 0: [0, 1], 1: [0, 1], 2: [0, 1], h: [0, 1] }, // 교감·교장은 체육 수업을 맡지 않음
  idol: { 0: [1, 3], 1: [1, 3] },               // 연습생은 아직 무대·팬이 없음
  baker: { 0: [1, 3] },                         // 값과 재료를 정하는 일
  astronaut: { 1: [1, 3] },                     // 우주 정거장 교신
  actor: { 1: [2, 2], h: [0, 1] },              // "첫 주연 작품"은 주연 배우일 때, 오디션에 계속 떨어지는 건 주연 전
  voice: { h: [0, 2] },
};
// 공통 사건: 단계 조건을 더한다(원래 조건은 그대로).
const RF_COMMON = {
  wk_award: () => S.wk.level <= 2,                                  // "올해 가장 열심히 한 사람" 상은 맨 위 단계가 아닐 때
  wk_fRival: () => S.wk.level <= 2,                                 // 서장·대통령·대표가 같은 대회에 나가지 않음
  wk_promoTest: () => !(typeof LX !== 'undefined' && LX[S.wk.job] && LX[S.wk.job][S.wk.level + 1]), // 시험 장면(lvexam)이 따로 나오는 단계는 겹치지 않게
};
// GPT가 그 직급에 맞게 글을 바꿔 둔 사건은 거르지 않는다(g-roles.js와 같은 규칙).
const rfGpt = (() => {
  let L = [];
  try { L = G_ROLE_EVENTS.trim().split('\n').map(s => { const [id, lv, site, n] = s.split('|')[0].split(' '); return { id, lv: +lv, site, n }; }); } catch (e) {}
  return (job, n, lv) => { const k = S.wp && S.wp[job] && S.wp[job].k; return L.some(x => x.id === job && x.n === String(n) && lv >= x.lv && (x.site === '*' || (k != null && x.site.includes(String(k))))); };
})();
function rfOk(job, n, lv) {
  const r = RF_JOB[job] && RF_JOB[job][n];
  if (!r || rfGpt(job, n, lv)) return true;
  return lv >= r[0] && lv <= r[1];
}
const _rfPick = wkPickEvent;
wkPickEvent = function () {
  const w = S.wk;
  if (!w || !w.job) return _rfPick.apply(this, arguments);
  const lv = w.level || 0, job = w.job;
  const jd = w.jobEvDone = w.jobEvDone || [], dn = w.done = w.done || [];
  const addJ = (WK_JOB_EV[job] || []).map((x, i) => `${job}:${i}`).filter((k, i) => !jd.includes(k) && !rfOk(job, i, lv));
  const addE = [];
  if (WK_HARD[job] && !dn.includes('wk_hard') && !rfOk(job, 'h', lv)) addE.push('wk_hard');
  for (const id in RF_COMMON) if (!dn.includes(id) && !RF_COMMON[id]()) addE.push(id);
  if (!addJ.length && !addE.length) return _rfPick.apply(this, arguments);
  jd.push(...addJ); dn.push(...addE);
  try { return _rfPick.apply(this, arguments); }
  finally {
    const w2 = S.wk;
    if (w2) {
      if (w2.jobEvDone) w2.jobEvDone = w2.jobEvDone.filter(k => !addJ.includes(k));
      if (w2.done) { for (const id of addE) { const i = w2.done.indexOf(id); if (i >= 0) w2.done.splice(i, 1); } }
      save();
    }
  }
};
