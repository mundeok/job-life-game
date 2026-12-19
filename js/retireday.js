// 은퇴가 갑자기 오지 않게: 미리 알리는 문구 + 은퇴 날 현수막 (2026-12-18, 선생님이 축구선수로 해 본 소감:
// "은퇴도 자연스럽게 은퇴하기보단 33에 갑자기 은퇴한 어느 날 은퇴 현수막이 나오고, 자연스럽게 은퇴를 암시하는 문구가 나오게")
// 1) 은퇴 두 해 전부터 직업 생활 화면 맨 위에 은퇴를 암시하는 한 줄(🦵 몸의 신호 → 📰 마지막 시즌일지도)이 나오고 인생 피드에도 남는다.
//    야구·프로게이머는 retire.js가 정한 은퇴 나이(rtRetireAge)로, 축구는 "이번 시즌 끝으로"를 고른 해·베테랑 갈림길의 돌아온 장면·35살.
// 2) 은퇴하는 날 장면(축구 은퇴 경기, 야구·프로게이머 두 번째 진로 장면) 맨 위에 관중석 현수막
//    "고마웠어요, ○○ 선수!"와 등번호·함께한 해 수가 크게 걸린다. 축하 카드도 "은퇴식 날"로.
// 상태: S.wk.jersey(등번호, 처음 쓸 때 한 번 정함), S.wk.rdHint(한 줄을 피드에 남긴 나이)
// (pickpop.js 다음에 불러와요)
'use strict';

const RD_NUM = { soccer: [7, 9, 10, 11, 14, 17, 19, 22, 23], baseball: [1, 7, 8, 10, 11, 17, 27, 33, 51], gamer: [1, 3, 7, 9, 11] };
function rdSport() { const w = S.wk; if (!w) return null; if (w.job === 'gamer') return 'gamer'; if (w.job === 'athlete') return S.flags && S.flags.sportBaseball ? 'baseball' : 'soccer'; return null; }
function rdJersey() { const w = S.wk, sp = rdSport() || 'soccer'; return w.jersey || (w.jersey = pick(RD_NUM[sp])); }
function rdYears() { const w = S.wk; return Math.max(1, (w.years[w.job] || 0) + Math.max((S.pro && S.pro.yaYears) || 0, (S.ya && S.ya.workYears) || 0)); }
function rdBanner() {
  const sp = rdSport(), who = sp === 'gamer' ? '프로게이머' : '선수';
  const where = sp === 'gamer' ? '무대' : '그라운드';
  return `<div class="rd-banner" style="margin:2px 0 14px;padding:14px 10px 12px;border-radius:10px;background:linear-gradient(90deg,#1f4e79,#2f6f5e);color:#fff;text-align:center;border:3px dashed #ffd54a;box-shadow:0 4px 0 rgba(0,0,0,.15)">
    <div style="font-size:24px;font-weight:800;line-height:1.35">🎗️ 고마웠어요, ${esc(S.name)} ${who}!</div>
    <div style="font-size:16px;font-weight:600;opacity:.92;margin-top:4px">${rdYears()}년 동안 ${where}를 달려 준 등번호 ${rdJersey()}번 · 관중석의 현수막</div></div>`;
}
// 은퇴까지 몇 턴 남았나(1: 이번이 마지막 시즌, 2: 몸이 신호를 보냄, 0/null: 아님)
function rdLeft() {
  const w = S.wk, sp = rdSport();
  if (!sp || !w || w.paused || w.athDone2 || w.secondAsked || w.ev === 'second' || w.switchNow) return null;
  if (sp === 'soccer') {
    const P = S.pro; if (!P || P.retired || typeof proOn !== 'function' || !proOn()) return null;
    if (P.retire === 9 || (P.pend && P.pend.id === 'proVet') || wkAge() >= 35) return 1;
    if (wkAge() >= 33 || P.bodyAt) return 2;
    return null;
  }
  if (typeof rtRetireAge !== 'function') return null;
  const R = rtRetireAge();
  if (wkAgeAt(w.t + 1) >= R) return 1;
  if (wkAgeAt(w.t + 2) >= R) return 2;
  return null;
}
function rdHintText(n) {
  const sp = rdSport();
  if (n === 2) return sp === 'gamer' ? '🖱️ 요즘 연습 경기에서 후배들 손이 나보다 빨라요. 해설가들이 "베테랑"이라고 부르기 시작했어요.'
    : sp === 'baseball' ? '🦵 요즘 빠른 공이 조금 늦게 보이고, 경기 다음 날 어깨가 오래 무거워요. 기자들이 "베테랑"이라고 부르기 시작했어요.'
    : '🦵 요즘 경기 다음 날 회복이 예전보다 느려요. 거울 속 내 다리가 조금 낯설어요.';
  return sp === 'gamer' ? '📰 기사 제목: "이번 시즌이 마지막일까?" 팬들이 경기장에 손팻말을 들고 오기 시작했어요.'
    : `📰 기사 제목: "${wkAge()}살 베테랑 ${S.name} 선수, 이번 시즌이 마지막일까?" 라커룸에서 후배들이 내 눈치를 봐요.`;
}
renderGame = (f => function () {
  const r = f.apply(this, arguments);
  try {
    const w = S && S.wk, play = document.querySelector('#play'); if (!w || !play) return r;
    const retireScene = S.phase === 'wkEvent' && (w.ev === 'pro:farewell' || (w.ev === 'second' && w.rtAt && wkAge() === w.rtAt));
    if (retireScene && !play.querySelector('.rd-banner')) {
      const card = play.querySelector('.event-card') || play.firstElementChild;
      if (card) card.insertAdjacentHTML('afterbegin', rdBanner());
    }
    if (!retireScene && (S.phase === 'wkPlan' || S.phase === 'wkEvent') && !play.querySelector('.rd-hint')) {
      const n = rdLeft();
      if (n) {
        play.insertAdjacentHTML('afterbegin', `<div class="rd-hint" style="margin:0 0 10px;padding:8px 12px;border-radius:8px;background:#fff7e0;border-left:5px solid #e0a100;font-size:16px;line-height:1.5">${rdHintText(n)}</div>`);
        if (w.rdHint !== wkAge() + ':' + n) { w.rdHint = wkAge() + ':' + n; S.log.push({ age: wkAge(), t: rdHintText(n) }); }
      }
    }
  } catch (e) { /* 화면만 더하는 것이라 오류가 나도 게임은 그대로 */ }
  return r;
})(renderGame);
// 야구·프로게이머 두 번째 진로 장면: 은퇴하는 날로 시작
wkEventDef = (f => function () {
  const d = f.apply(this, arguments), w = S.wk;
  if (w && w.ev === 'second' && w.rtAt && d && d.title && !d.rdDone) {
    const sp = rdSport();
    const day = sp === 'gamer' ? '마지막 경기가 끝나자 객석에 현수막이 걸렸어요. 팬들이 내 닉네임을 오래 외쳤어요.'
      : '마지막 경기가 끝나자 관중석에 현수막이 걸렸어요. 동료들이 내 등번호가 적힌 유니폼을 들고 그라운드로 나왔어요.';
    return Object.assign({}, d, { rdDone: true, title: `${day} 이제 정말 선수 생활을 마무리할 때예요. 두 번째 진로는?` });
  }
  return d;
})(wkEventDef);
