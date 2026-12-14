// 2026-12-14 선생님: "칭호 획득하면 획득했다고 보여 주는 것도 좋을 것 같아."
// → 예전에는 칭호를 엔딩에서 한꺼번에만 보여 줬다. 이제 화면이 바뀔 때마다 칭호 조건(titleChecks)을 살펴서,
//   처음 조건을 채운 순간 화면 위쪽에 "🏅 칭호 획득!" 알림을 띄우고(4~5초 뒤 사라짐, 누르면 닫힘) 인생 피드에도 한 줄 남긴다.
//   한 번 얻은 칭호는 엔딩에서도 그대로 받는다(S.titleGot). 마지막 모습으로 정하는 칭호(TITLE_END_ONLY)는 엔딩에서만 준다.
'use strict';

const TITLE_END_ONLY = ['newPath', 'balance', 'warmHome', 'myWay', 'bridge', 'family'];

function titleScan() {
  if (!S || UI.screen !== 'game' || S.phase === 'end' || S.phase === 'birth' || S.phase === 'child') return;
  if (S.turn == null || S.turn < 0) return;
  S.titleGot = S.titleGot || [];
  const found = [];
  const give = id => { if (!found.includes(id)) found.push(id); };
  try { titleChecks(give); } catch (e) { return; }
  const fresh = found.filter(id => !S.titleGot.includes(id) && !TITLE_END_ONLY.includes(id) && TITLES.some(t => t.id === id));
  if (!fresh.length) return;
  fresh.forEach(id => {
    S.titleGot.push(id);
    const t = TITLES.find(x => x.id === id);
    const last = S.feed[S.feed.length - 1];
    const line = `🏅 칭호 「${t.name}」을(를) 얻었다! (${t.hint})`;
    if (last) last.lines.push(line);
    titlePopQ.push(t);
  });
  save();
  titlePopNext();
}

const titlePopQ = [];
function titlePopNext() {
  if (titlePopNext.on || !titlePopQ.length) return;
  const t = titlePopQ.shift(); titlePopNext.on = true;
  const isNew = !B.titles[t.id];
  const el = document.createElement('div');
  el.className = `title-pop g-${t.g}`;
  el.innerHTML = `<div class="tp-ic">🏅</div><div><div class="tp-top">칭호 획득!${isNew ? ' 🆕 처음 얻었어요' : ''}</div>
    <div class="tp-name">${t.name}</div><div class="tp-hint">${t.g} 칭호 · ${t.hint}</div></div><span class="pop-x">✕</span>`;
  document.body.appendChild(el);
  const close = () => {
    if (el.dataset.out) return; el.dataset.out = 1; clearTimeout(el.t);
    el.classList.add('leave');
    setTimeout(() => { el.remove(); titlePopNext.on = false; titlePopNext(); }, 400);
  };
  el.onclick = close;
  el.t = setTimeout(close, 4800);
}

renderGame = (f => function () { const r = f.apply(this, arguments); titleScan(); return r; })(renderGame);

// 한 번 알림으로 얻은 칭호는 엔딩에서도 받는다
titleChecks = (f => function (give) { f.apply(this, arguments); (S.titleGot || []).forEach(id => give(id)); })(titleChecks);
