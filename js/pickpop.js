// 고른 이야기의 결과를 바로 팝업으로 (2026-12-18, 선생님이 축구선수로 해 본 소감:
// "이벤트 하다 보면 패스를 고른다 치면 그 결과가 내 눈에 바로 안 띔. 이것도 팝업으로 띄우는 게 좋겠다")
// 성장기 이벤트(choose)는 원래 "내 선택의 결과" 팝업(popup.js)이 떴지만, 진로 준비·직업 생활·은퇴 뒤 이야기는
// 결과 문장이 인생 피드에만 쌓이고 화면에는 "🌱 자란 힘"만 보였다. 같은 이어 하기(hold.js)로 계획 화면을 건너뛰면 더 안 보였다.
// → 이야기를 고르면 그 결과 문장을 같은 "내 선택의 결과" 팝업으로 바로 띄운다(피드에도 그대로 남음).
//   다른 파일이 이미 결과 팝업 글을 정했으면 그대로 둔다. 화면 디자인은 그대로(popup.js 팝업을 씀).
// (hold.js 다음에 불러와요)
'use strict';

function ppShow(t) {
  if (!t || UI.choiceReply) return;
  UI.choiceReply = String(t).replace(/<[^>]+>/g, '');
  if (S && UI.screen === 'game') render();
}
function ppText(icon, msg) { return msg ? `${icon ? icon + ' ' : ''}${msg}` : ''; }

wkChoose = (f => function (i) {
  let t = '';
  try {
    const d = S.wk && wkEventDef(), c = d && d.choices && d.choices[+i];
    if (c && c.msg) t = ppText(d.icon, wkFill(c.msg));
  } catch (e) { t = ''; }
  UI.choiceReply = null;
  const r = f.apply(this, arguments);
  ppShow(t);
  return r;
})(wkChoose);

yaChoose = (f => function (i) {
  let t = '';
  try {
    const y = S.ya, ev = y && YA_EVENTS.find(e => e.id === y.ev), c = ev && ev.choices[+i];
    if (c && c.msg && !c.invest) { const fr = S.friends[y.evFriend]; t = ppText(ev.icon, yaFill(c.msg).replace(/\{friend\}/g, fr ? fr.name : '친구')); }
  } catch (e) { t = ''; }
  UI.choiceReply = null;
  const r = f.apply(this, arguments);
  ppShow(t);
  return r;
})(yaChoose);

rtChoose = (f => function (i) {
  let t = '';
  try {
    const r0 = S.rt, ev = r0 && RT_EVENTS.find(e => e.id === r0.ev), c = ev && ev.choices[+i];
    if (c && c.msg) t = ppText(ev.icon, rtFill(c.msg));
  } catch (e) { t = ''; }
  UI.choiceReply = null;
  const r = f.apply(this, arguments);
  ppShow(t);
  return r;
})(rtChoose);
