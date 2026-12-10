// 2026-12-10 선생님: "특정 결과는 팝업창으로 띄워 주고 사라지게 하면 어때?"
// → "내 선택의 결과"와 "🌱 자란 힘"을 화면 가운데 팝업으로 띄우고, 글 길이에 맞춰 3~7초 뒤 스르르 사라지게 한다.
//   팝업을 누르면 바로 닫히고, 팝업 바깥의 버튼은 그대로 누를 수 있다. 같은 내용은 인생 피드에 남아 있다.
'use strict';

function popDur(t) { return Math.min(7000, 3000 + String(t).length * 45); }
function popApply() {
  if (!S || UI.screen !== 'game') return;
  const box = document.querySelector('.board-main .choice-reply'); if (!box) return;
  const key = box.textContent, now = Date.now();
  if (key !== UI.popKey) { UI.popKey = key; UI.popUntil = now + popDur(key); box.classList.add('enter'); }
  if (now >= UI.popUntil) { popClose(true); return; }
  box.classList.add('pop');
  if (!box.querySelector('.pop-x')) { const x = document.createElement('span'); x.className = 'pop-x'; x.textContent = '✕'; box.prepend(x); }
  box.onclick = () => popClose();
  clearTimeout(popApply.t); popApply.t = setTimeout(() => popClose(), UI.popUntil - now);
}
function popClose(now) {
  clearTimeout(popApply.t);
  UI.choiceReply = null; UI.growLine = null; UI.popUntil = 0;
  document.querySelectorAll('.board-main .choice-reply').forEach(b => {
    if (now) { b.remove(); return; }
    b.classList.add('leave'); setTimeout(() => b.remove(), 450);
  });
}
renderGame = (f => function () { const r = f.apply(this, arguments); popApply(); return r; })(renderGame);
growShow = (f => function () { const r = f.apply(this, arguments); popApply(); return r; })(growShow);
