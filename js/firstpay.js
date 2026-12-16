// 첫 월급 날 (2026-12-16, 선생님 "시키지 않아도 다음 작업 쭉")
// 직업 생활 첫 턴에 꼭 한 번: 실제로 손에 들어오는 첫 월급(세금·보험을 뺀 돈)을 어떻게 쓸지 고른다.
// 약 10년 뒤(일한 지 7턴째 무렵) 고른 것이 📌로 돌아온다. 실과 "용돈·돈 관리"와 이어진다.
function fpS() { return S.firstPay || (S.firstPay = { done: false, k: null, t: 0, amt: 0, back: false }); }
function fpMine() { const m = typeof wkMonthPay === 'function' ? wkMonthPay() : 0; return m ? paySlip(m).mine : 0; }
function fpDue() {
  const w = S.wk, F = fpS(); if (!w || w.paused || w.ev === 'second') return null;
  // 진로 준비 때 이미 '첫 월급' 이야기(ya_firstPay)를 했으면 다시 나오지 않게
  if (!F.done && wkAge() <= 40 && fpMine() > 0 && !S.flags.yaFirstPay) return 'fp';
  if (F.done && !F.back && F.k != null && w.t >= F.t + 7 && wkAge() <= 50) return 'fpb';
  return null;
}
const FP_PART = [0.3, 0.5, 0.2, 0.1];
function fpDef(kind) {
  const w = S.wk, F = fpS(), j = wjob(w.job);
  if (kind === 'fp') {
    const mine = F.amt || fpMine(), part = FP_PART.map(p => Math.round(mine * p / 10000) * 10000);
    return { icon: '💌', title: `첫 월급 날! 통장에 ${won(mine)}이 들어왔어요`, tag: `${j.icon} ${j.name} 첫 달 · 월급에서 세금과 보험을 빼고 받은 돈`,
      choices: [
        { t: `부모님께 내복과 용돈을 드린다 (${won(part[0])})`, e: { life: { happy: 4, social: 5 } }, msg: '부모님이 내복을 한참 만지작거리셨다. "우리 애가 벌써 월급을 받는구나."', k: 0 },
        { t: `절반을 적금 통장에 넣는다 (${won(part[1])})`, e: { st: { detail: 2 }, life: { happy: 2 } }, msg: '적금 통장 첫 줄에 내가 번 돈이 찍혔다. 숫자가 작아도 뿌듯했다.', k: 1 },
        { t: `오래 갖고 싶던 것을 나에게 선물한다 (${won(part[2])})`, e: { life: { happy: 6 } }, msg: '포장을 뜯는 손이 떨렸다. 내가 번 돈으로 산 첫 물건이었다.', k: 2 },
        { t: `일부를 어린이 단체에 기부한다 (${won(part[3])})`, e: { st: { care: 2 }, life: { happy: 3 } }, msg: '기부 영수증을 지갑 안쪽에 넣었다. 작은 돈이지만 시작이 중요했다.', k: 3 },
      ] };
  }
  const yrs = Math.max(5, wkAge() - F.age), tag = `📌 ${F.age}살 첫 월급 날 나는 ${['부모님께 선물을 드렸어요', '절반을 적금에 넣었어요', '나에게 선물을 했어요', '일부를 기부했어요'][F.k]}`;
  if (F.k === 0) return { icon: '🧦', tag, title: `${yrs}년 전 첫 월급으로 드린 내복을 부모님이 아직 갖고 계셨어요`, choices: [
    { t: '이번엔 부모님과 함께 여행을 간다', e: { life: { happy: 6, social: 4 } }, cash: -3000000, msg: '여행지에서 부모님이 내 첫 월급 날 이야기를 또 하셨다. 열 번째 듣는 이야기였지만 좋았다.' },
    { t: '부모님 댁에 들러 저녁을 지어 드린다', e: { life: { happy: 5, social: 3 } }, msg: '서툰 솜씨였지만 부모님은 그릇을 싹 비우셨다.' }] };
  if (F.k === 1) { const grown = Math.round(F.amt * 1.4 / 10000) * 10000;
    return { icon: '🏦', tag, title: `첫 월급으로 시작한 적금이 ${yrs}년 동안 이어져 왔어요`, choices: [
      { t: `계속 모아 내 집 마련에 보탠다 (이자 덕분에 첫 돈이 ${won(grown)}으로)`, e: { st: { detail: 2 } }, save: grown, msg: '처음 넣은 돈이 이자를 만나 조금씩 불어났다. 꾸준함의 힘이었다.' },
      { t: '그동안 모은 돈 일부로 가족과 특별한 하루를 보낸다', e: { life: { happy: 7, social: 3 } }, cash: -2000000, msg: '모아 둔 돈이 있어서 마음 편히 웃을 수 있었다.' }] }; }
  if (F.k === 2) return { icon: '🎁', tag, title: '첫 월급으로 산 물건이 아직 내 곁에 있어요', choices: [
    { t: '고쳐 가며 계속 쓴다', e: { life: { happy: 4 }, st: { detail: 1 } }, msg: '흠집 하나하나에 그동안의 시간이 묻어 있었다.' },
    { t: '첫 월급을 받은 후배에게 이야기와 함께 물려준다', e: { life: { social: 5 } }, msg: '후배가 웃으며 말했다. "저도 첫 월급으로 뭘 살지 정했어요!"' }] };
  return { icon: '💌', tag, title: '기부한 단체에서 편지가 왔어요. 그때 도운 아이가 자라 대학생이 됐대요', choices: [
    { t: '그 아이에게 응원 편지를 쓴다', e: { st: { care: 2 }, life: { happy: 5 } }, msg: '답장이 왔다. "저도 첫 월급을 받으면 똑같이 할게요."' },
    { t: '기부를 매달 조금씩 늘린다', e: { life: { happy: 4 } }, cash: -1000000, donate: 1000000, msg: '작은 돈이 모여 또 다른 아이의 꿈이 되었다.' }] };
}
function fpSpend(x) { if (!x) return; const left = typeof payFrom === 'function' ? payFrom(x) : (addCash(-x), 0); S.wallet.spent += x - (left || 0); }
wkPickEvent = (f => function () {
  const k = fpDue();
  if (k) { if (k === 'fp') fpS().amt = fpMine(); S.wk.ev = k; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && (w.ev === 'fp' || w.ev === 'fpb')) return UI.fpCache || fpDef(w.ev);
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && (w.ev === 'fp' || w.ev === 'fpb')) {
    const F = fpS(), def = fpDef(w.ev), c = def.choices[+i]; UI.fpCache = def;
    if (w.ev === 'fp') {
      const x = Math.round(F.amt * FP_PART[+i] / 10000) * 10000;
      F.done = true; F.k = +i; F.t = w.t; F.age = wkAge();
      if (+i === 1) { const mv = Math.min(x, S.wallet.cash); S.wallet.cash -= mv; S.wallet.savings += mv; }
      else { fpSpend(x); if (+i === 3) S.wallet.donated = (S.wallet.donated || 0) + x; }
      S.log.push({ age: wkAge(), t: `💌 첫 월급 ${won(F.amt)}: ${['부모님께 선물', '절반은 적금', '나에게 선물', '일부 기부'][+i]}` });
      (S.shine = S.shine || []).push({ age: wkAge(), icon: '💌', t: '첫 월급 날' });
    } else {
      F.back = true;
      if (c.save) { const mv = Math.min(c.save, S.wallet.cash); S.wallet.cash -= mv; S.wallet.savings += mv; }
      if (c.donate) S.wallet.donated = (S.wallet.donated || 0) + c.donate;
      S.log.push({ age: wkAge(), t: '📌 첫 월급 날의 선택이 돌아옴' });
    }
    try { return f.apply(this, arguments); } finally { UI.fpCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
