// 면접에서 들려준 "내 이야기" + 군 복무 해 이야기 (2026-12-16, 선생님 "이어서 ㄱㄱ" — 20~25살 진로 준비 손보기)
// 1) 꿈 직업(또는 회사) 도전 주사위 바로 앞에 면접관 질문 "지금까지 가장 기억에 남는 경험은?"
//    → 내가 한 판 동안 실제로 고르고 돌아온 📌 장면들(S.backs, backlog.js)에서 3가지가 나온다(꿈과 이어진 것이 있으면 하나 넣음).
//    꿈 직업과 이어진 이야기면 도전 +1, 아니면 그 이야기에 맞는 힘이 자라고 선배의 반응이 달라진다. 직업마다 한 번.
// 2) 군 복무 해에는 그 해에 맞는 이야기(휴가·후임)가 먼저 나온다(전에는 단톡방·고향 이야기가 더 자주 나왔음).
function ysS() { return S.ya.story || (S.ya.story = {}); }
function ysRelated(b, jid) {
  if (!jid || jid === 'office') return false;
  const j = job(jid); const txt = (b.tag || '') + ' ' + (b.now || '');
  return txt.includes(j.name) || txt.includes(j.icon);
}
function ysOptions(jid) {
  const L = (S.backs || []).filter(b => b.tag && b.age < 26);
  if (!L.length) return [];
  const rel = L.filter(b => ysRelated(b, jid)), rest = L.filter(b => !rel.includes(b));
  const out = [];
  if (rel.length) out.push(rel[rel.length - 1]);
  // 나머지는 어린 시절·학생 때에서 고르게
  const spread = rest.length <= 3 ? rest : [rest[0], rest[Math.floor(rest.length / 2)], rest[rest.length - 1]];
  for (const b of spread) if (out.length < 3 && !out.includes(b)) out.push(b);
  return out;
}
function ysCard(info, jid) {
  const opts = ysOptions(jid), who = jid && jid !== 'office' ? `${job(jid).name} 선배` : '회사 선배';
  return `<div class="card event-card"><div class="back-tag">🎤 ${esc(info.title)} 직전</div><div class="ic">🗣️</div>
    <h2>마지막 면접에서 ${who}가 물어요. "지금까지 살면서 가장 기억에 남는 경험을 하나 이야기해 주세요."</h2>
    <p class="muted">내가 고른 것들이 돌아왔던 순간 가운데 하나를 꺼내 볼까요?</p>
    <div class="answer-list">${opts.map((b, i) => `<button class="choice" data-a="ysPick" data-v="${i}">📌 ${esc(b.tag)}<small>🔁 ${b.age}살에 다시 이어진 이야기</small></button>`).join('')}</div></div>`;
}
PHASES.yaRoll = (f => function () {
  const y = S.ya, R = y && y.roll;
  if (R && R.kind === 'exam' && !R.r) {
    const info = examInfo('exam'), jid = info.jid || 'office', st = ysS();
    if (st[jid] == null && ysOptions(jid).length) return ysCard(info, jid);
  }
  return f.apply(this, arguments);
})(PHASES.yaRoll);
ACTIONS.ysPick = function (v) {
  const y = S.ya, info = examInfo('exam'), jid = info.jid || 'office', b = ysOptions(jid)[+v];
  if (!b) return;
  const rel = ysRelated(b, jid), young = b.age <= 13;
  ysS()[jid] = { tag: b.tag, age: b.age, rel };
  const react = rel ? `선배가 고개를 끄덕였어요. "그때부터 이 일을 향해 걸어왔군요."`
    : young ? `선배가 웃었어요. "어릴 때 이야기를 아직 생생하게 기억하네요. 그 마음이 이 일에서 어떻게 쓰일까요?" 나는 망설이지 않고 대답했어요.`
    : `선배가 수첩에 무언가 적었어요. "이 경험이 우리 일과 이렇게 이어지는군요."`;
  addStat(rel ? 'inquiry' : young ? 'care' : 'lead', rel ? 1 : 2);
  S.log.push({ age: yaAge(), t: `🗣️ 면접에서 ${b.age}살 때 이야기를 했다` });
  if (S.rep && S.rep.msgs) S.rep.msgs.push(`🗣️ ${react}`);
  UI.choiceReply = '🗣️ ' + react;
  save(); render();
};
examInfo = (f => function (kind) {
  const r = f.apply(this, arguments), y = S.ya;
  const jid = r && (r.jid || 'office');
  if (kind === 'exam' && r && y && y.story && y.story[jid] && y.story[jid].rel) { r.bonus += 1; r.parts.push('📌 면접에서 한 내 이야기 1'); }
  return r;
})(examInfo);
// 군 복무 해에는 군 이야기를 먼저
yaPickEvent = (f => function () {
  const y = S.ya;
  if (y && isMil()) {
    const pool = YA_EVENTS.filter(e => /^ya_mil/.test(e.id) && !y.done.includes(e.id) && (!e.cond || e.cond()));
    if (pool.length) { const ev = pick(pool); y.ev = ev.id; y.evFriend = activeFriends().length ? pick(activeFriends()) : 0; S.phase = 'yaEvent'; save(); render(); return; }
  }
  return f.apply(this, arguments);
})(yaPickEvent);
