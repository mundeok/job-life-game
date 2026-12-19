// 내가 지은 대표작 이름이 뒤 이야기에 다시 나오게 (2026-12-19, GPT 15차 평가: "이름을 지은 뒤 그 이름이 어디에 쓰였는지 한참 지나서야 알게 된다")
// 새 장면은 만들지 않고, 이미 있는 장면 제목 아래에 한 줄(🖼️)을 붙인다.
//  모교 진로 수업(tk) · 가장 높은 곳에 선 날(pk)과 돌아온 편지(pkb) · 내가 사수가 되는 날(ssb) · 라이벌 어른 재회(rv:3~5)
//  · 갈림길 중년·베테랑 돌아온 장면(f2:mb·f2:vb) · 마지막 출근 날(rtIntro) · 75살 무렵 마지막 날 돌아옴(rtLast)
// 갈림길 글 속 {wo:대신 글}은 woPick(직업)으로 첫 이름을 쓴다(forks2.js f2Txt).
// 같은 장면은 늘 같은 이름(장면 이름으로 골라서 다시 그려도 바뀌지 않음). 저장 구조는 그대로(S.works 읽기만).
'use strict';

function woList(jid) { const c = S.works && S.works[jid]; return c && c.list && c.list.length ? c.list.map(x => x.n).filter(Boolean) : []; }
// 첫 이름(대표작). key를 주면 그 장면에 맞춰 이름 하나를 고른다.
function woPick(jid, key) {
  const L = woList(jid); if (!L.length) return null;
  if (!key) return L[0];
  let h = 0; for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return L[h % L.length];
}
// 이름이 있는 직업(지금 직업 먼저, 없으면 일한 직업 중 마지막)
function woJob() {
  const w = S.wk; if (!w) return null;
  if (woList(w.job).length) return w.job;
  return (w.jobs || []).slice().reverse().find(j => woList(j).length) || null;
}
const WO_ECHO_MAX = 3;
const WO_ECHO = {
  tk: N => `맨 앞줄 아이가 손을 번쩍 들어요. "${N}, 저도 알아요!"`,
  pk: N => `축하 꽃다발 리본에 ${N}이라는 글자가 적혀 있어요.`,
  pkb: N => `편지 끝에 한 줄이 더 있어요. "${N}, 지금도 기억해요."`,
  ssb: N => `신입이 수줍게 말해요. "어릴 때 ${N} 이야기를 듣고 이 일을 꿈꿨어요."`,
  rv: N => `${(S.rival && S.rival.name) || '친구'}가 먼저 말을 꺼내요. "${N} 이야기 들었어."`,
  f2: N => `${f2Jo((typeof F2 === 'object' && S.wk && F2[S.wk.job] && F2[S.wk.job].who) || '동료', '가')} 웃으며 말해요. "${N} 이야기는 아직도 사람들이 해요."`,
};
function woEchoKey(w) {
  const ev = w && w.ev; if (typeof ev !== 'string') return null;
  if (ev === 'tk' || ev === 'pk' || ev === 'pkb' || ev === 'ssb') return ev;
  if (/^rv:[345]$/.test(ev)) return 'rv';
  if (ev === 'f2:mb' || ev === 'f2:vb') return 'f2';
  return null;
}
const woLine = t => `<br><small class="muted" style="font-size:16px">🖼️ ${t}</small>`;
wkEventDef = (f => function () {
  const d = f.apply(this, arguments), w = S.wk, k = woEchoKey(w), jid = k && woJob();
  if (!d || !jid || d.woDone || !d.title) return d;
  // 한 판에 직업 생활 장면 3곳까지만(글이 길어지지 않게). 같은 장면은 다시 그려도 그대로.
  const id = w.ev + '|' + w.t, seen = S.woEcho = S.woEcho || [];
  if (seen.indexOf(id) < 0) { if (seen.length >= WO_ECHO_MAX) return d; seen.push(id); }
  const n = woPick(jid, id); if (!n) return d;
  return Object.assign({}, d, { title: d.title + woLine(WO_ECHO[k](`「${esc(n)}」`)), woDone: 1 });
})(wkEventDef);
// 마지막 출근 날 · 75살 무렵 돌아오는 장면: 화면 글에 한 줄
function woAfterH2(h, t) { const i = h.indexOf('</h2>'); return i < 0 ? h : h.slice(0, i + 5) + `<p class="muted">🖼️ ${t}</p>` + h.slice(i + 5); }
PHASES.rtIntro = (f => function () {
  const h = f.apply(this, arguments), jid = S.rt && !S.rt.lastDay && woJob(); const n = jid && woPick(jid, 'ld');
  return n ? woAfterH2(h, `후배들이 「${esc(n)}」이라고 쓴 작은 액자를 건넸어요.`) : h;
})(PHASES.rtIntro);
if (PHASES.rtLast) PHASES.rtLast = (f => function () {
  const h = f.apply(this, arguments), jid = woJob(); const n = jid && woPick(jid, 'rl');
  return n ? woAfterH2(h, `오늘 찾아온 사람이 「${esc(n)}」 이야기를 꺼냈어요. 아직 기억하는 사람이 있어요.`) : h;
})(PHASES.rtLast);
