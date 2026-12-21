// 읽기 피로도 줄이기 (2026-12-21, 선생님 "GPT 40차 협업 요청": Claude 담당 콘텐츠 피로도)
// 빠른 진행이 켜져 있을 때만(끄면 예전과 같다). 이야기·선택·결과는 그대로 두고, 학기마다 되풀이되는 안내만 줄인다.
//  ① 다가오는 일 달력: 세 학기 넘게 본 일(설날 세뱃돈·새 학년 친구 사귀기·기말고사 같은 해마다 오는 일)은 빼고, 처음 오는 일만 남긴다.
//  ② 학기 미션: 채우는 방법 설명(hint)과 "반 넘게 해도 작은 보상…" 안내는 처음 세 학기만.
'use strict';
function reCal() { const F = fpS(); return F.cal || (F.cal = { n: {}, at: {} }); }
function reCalSeen(item) {
  const C = reCal();
  if (C.at[item] !== S.turn) { C.at[item] = S.turn; C.n[item] = (C.n[item] || 0) + 1; }
  return C.n[item];
}
calendarBox = (f => function () {
  if (!fpOn() || !S) return f.apply(this, arguments);
  const keep = list => list.filter(x => reCalSeen(x) <= 2);
  const now = keep(calendarOf(S.turn)), next = keep(calendarOf(S.turn + 1));
  if (!now.length && !next.length) return '';
  return `<div class="calendar"><b>📅 다가오는 일</b>
    ${now.length ? `<div><span class="when">이번 학기</span> ${now.join(' · ')}</div>` : ''}
    ${next.length ? `<div><span class="when">다음 학기</span> ${next.join(' · ')}</div>` : ''}</div>`;
})(calendarBox);
missionBox = (f => function () {
  if (!fpOn() || !S || fpFirst('missionHint', 3)) return f.apply(this, arguments);
  const list = [S.mission, ...(S.missionOpts || [])].filter(Boolean), old = list.map(m => m.hint);
  list.forEach(m => { m.hint = ''; });
  try { return f.apply(this, arguments).replace(/ <span class="muted">반 넘게 해도 작은 보상[^<]*<\/span>/, ''); }
  finally { list.forEach((m, i) => { m.hint = old[i]; }); }
})(missionBox);
