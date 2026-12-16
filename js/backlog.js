// 엔딩: 내 선택이 돌아온 순간들 (2026-12-16, 선생님 "말씀 없어도 계속")
// 게임 곳곳의 📌 장면(학예회·운동회·선거·졸업식·현장 실습·첫 월급·진로 수업·마지막 출근 날 …)을
// 화면에 뜰 때 모아 두었다가, 엔딩 인생 요약 카드 아래에 "그때 고른 것 → 다시 돌아온 날"로 한눈에 보여 준다.
// 진로 수업 주제("내 선택이 나중에 어떻게 이어질까?")를 엔딩에서 돌아볼 수 있게.
function blList() { return S.backs || (S.backs = []); }
function blCatch() {
  if (!S || UI.screen !== 'game' || S.phase === 'end') return;
  document.querySelectorAll('.back-tag').forEach(el => {
    if (el.classList.contains('rare-tag')) return;
    const tag = (el.innerText || '').trim();
    if (!tag.startsWith('📌')) return;
    const L = blList(), key = tag.slice(0, 80);
    if (L.some(b => b.k === key) || L.length >= 40) return;
    const card = el.closest('.card'), h = card && card.querySelector('h2');
    L.push({ k: key, age: rareAge(), tag: tag.replace(/^📌\s*/, ''), now: h ? h.innerText.trim() : '' });
  });
}
renderGame = (f => function () { const r = f.apply(this, arguments); try { blCatch(); } catch (e) { /* 모으기 실패는 게임을 멈추지 않음 */ } return r; })(renderGame);
function backCard() {
  const L = (S.backs || []).filter(b => b.now);
  if (L.length < 2) return '';
  const show = L.length > 10 ? [...new Set(Array.from({ length: 10 }, (_, i) => Math.round(i * (L.length - 1) / 9)))].map(i => L[i]) : L; // 어린 시절부터 노년까지 고르게 10개
  return `<div class="card life-backs"><h3>🔁 내 선택이 돌아온 순간 · ${L.length}번</h3>
    <p class="muted">어릴 때부터 고른 것들이 몇 년 뒤 사람·약속·기회가 되어 돌아왔어요.</p>
    <ol style="padding-left:20px;margin:8px 0;line-height:1.55">${show.map(b => `<li style="margin-bottom:8px"><b>${b.age}살</b> · ${esc(b.now)}<br><span class="muted">📌 ${esc(b.tag)}</span></li>`).join('')}</ol>
    ${L.length > 10 ? `<p class="muted">나머지 ${L.length - 10}번은 줄였어요.</p>` : ''}</div>`;
}
lifeSummaryCard = (f => function () { const h = f.apply(this, arguments); return h ? h + backCard() : h; })(lifeSummaryCard);
