// 선수 생활이 앞 선택을 이어받게 + 큰 프로젝트 덜 묻기 (2026-12-19)
// 선생님(축구선수로 해 봄): "큰 프로젝트 너무 중복", "최종 목표가 팀의 주장인데 국가대표가 실제로 더 어렵다",
// "이전 선택이 팀에 남기였는데 여기선 다른 팀 이적했다고 나옴. 선수 활동 때 매칭이 안 됨".
// → 1) 큰 프로젝트(큰 목표·큰 도전 …)는 한 판에 3번까지, 6턴 넘게 띄워서 묻는다(wkProjDue, life.js wkStartTurn).
//    2) 운동선수 단계: 신인 → 주전 → 팀의 주장 → 국가대표(life.js·lifereal.js·deep3pro.js·peak.js).
//    3) 축구선수의 팀은 한 곳에서 안다: 일터(S.wp.athlete)가 기준이고, 프로 장면·고향 팀 연락에서 팀을 옮기면
//       일터 이름도 바뀐다(S.wp.athlete.fk = { name, age, from, kind, abroad }). 남기로 한 선택은 S.pro.stay(나이).
//       베테랑 갈림길은 남기로 한 적이 있으면 "이 팀에서 한 시즌 더 경쟁 / 후배에게 자리", 해외에서 뛰면
//       "고향 팀으로 돌아가 한 시즌 더 / 후배에게 자리", 아니면 원래대로 "다른 팀에서 한 시즌 더 / 후배에게 자리".
// (forklink.js 뒤, retire.js 앞에 불러와요)
'use strict';

// ---------- 1) 큰 프로젝트: 한 판 3번까지, 6턴 띄우기 ----------
const WK_PROJ_MAX = 3, WK_PROJ_GAP = 6;
function wkProjDue() {
  const w = S.wk; if (!w || w.t < 2) return false;
  const asked = w.projAsk != null ? w.projAsk : (w.projDone || []).length; // 예전 저장: 해낸 수로 셈
  if (asked >= WK_PROJ_MAX) return false;
  if (w.projAskT != null && w.t - w.projAskT < WK_PROJ_GAP) return false;
  if (w.projAskT == null && w.projAsk == null && (w.projDone || []).length && w.t % 3 !== 1) return false; // 예전 저장은 원래 박자에 맞춤
  w.projAsk = asked + 1; w.projAskT = w.t;
  return true;
}

// ---------- 2) 국가대표가 마지막 단계: 대표팀에 뽑혀 본 적 있으면 성장 말이 다르다 ----------
wkGrowMsg = (f => function (id, lv) {
  if (id === 'athlete' && lv === 3 && S.pro && S.pro.nat) return '국가대표 붙박이 주전이 되었어요!';
  return f.apply(this, arguments);
})(wkGrowMsg);

// ---------- 3) 축구선수의 팀 ----------
const plWp = () => (S.wp && S.wp.athlete) || null;
const PL_KIND = ['big', 'small', 'abroad', 'bigleague'];
function plKind() { const c = plWp(); if (c) return c.fk ? (c.fk.kind || 'small') : (PL_KIND[c.k] || 'small'); const P = proS(); return P.club === 'big' ? 'big' : P.club === 'abroad' ? 'abroad' : 'small'; }
function plName() { const c = plWp(); return c ? (c.fk ? c.fk.name : (wpPlace('athlete', c.k) || {}).name || '') : ''; }
function plMove(name, kind, abroad) {
  const c = plWp(), P = proS(), age = proAge();
  P.moved = age;
  if (!c) return;
  const from = plName();
  if (from === name) return;
  c.fk = { name, age, from, kind, abroad: !!abroad };
  c.ev = [1, 1]; c.moveDone = true; c.bigDone = true; c.n = 0; // 옛 일터 장면·옮기기 제안은 더 안 나옴
  S.log.push({ age, t: `🚚 「${from}」에서 「${name}」로 옮김` });
}
wpAbroad = (f => function () {
  const c = typeof wpCur === 'function' && wpCur();
  if (c && c.fk && wpJobNow() === 'athlete') return !!c.fk.abroad;
  return f.apply(this, arguments);
})(wpAbroad);
const plSoccer = () => !!(S.flags && S.flags.sportSoccer && !S.flags.sportBaseball);
function plLoyal() { const P = proS(), c = plWp(); return !!(P.stay || (c && c.stayed)); }
function plVetMode() { return plKind() === 'abroad' || plKind() === 'bigleague' || (typeof wpAbroad === 'function' && wpAbroad()) ? 'abroad' : plLoyal() ? 'stay' : 'move'; }

// 프로 장면에서 팀을 옮기면 일터 이름도 바꾼다
proCommon = (f => function (o) {
  const P = proS(), p = (o && o.p) || {}, t = (o && o.t) || '';
  if (p.stay) P.stay = proAge();
  if (p.vetHome) P.vetHome = 1;
  if (p.club && !p.stay && p.club !== 'loan') {
    if (p.club === 'big') plMove(t.includes('우승 후보') ? '우승 후보 구단' : '수도권 큰 구단', 'big');
    else if (p.club === 'abroad') plMove('해외 리그 구단', 'abroad', 1);
    else if (p.club === 'home') {
      if (p.vetHome) plMove(P.homeClub || '고향 팀', 'small', 0);
      else { const c = plWp(); if (c && c.fk) { S.log.push({ age: proAge(), t: `🚚 「${c.fk.name}」에서 원래 팀으로 돌아옴` }); delete c.fk; } }
    } else if (p.club === 'small') plMove(p.vet === 'move' ? '다른 도시 구단' : t.includes('임대') || t.includes('완전히') ? '임대로 뛰었던 구단' : '바로 뛰게 해 준 작은 구단', 'small');
  }
  return f.apply(this, arguments);
})(proCommon);

// 일터 옮기기 화면에서 남거나 옮긴 것도 프로 장면이 안다
ACTIONS.wpMove = (f => function (v) {
  if (S.wk && S.wk.job === 'athlete') { const P = proS(); if (v === 'stay' || v === 'stayBig') P.stay = proAge(); else { P.moved = proAge(); P.club = +v === 0 ? 'big' : +v >= 2 ? 'abroad' : 'small'; } }
  return f.apply(this, arguments);
})(ACTIONS.wpMove);

// 재계약 장면: 이미 큰 구단·해외에서 뛰면 나오지 않고, 주장이면 말이 다르다
{ const C = PRO.find(s => s.id === 'proContract');
  if (C) {
    const cond = C.cond, title = C.title, back = C.back;
    C.cond = () => cond() && plKind() === 'small' && !(typeof wpAbroad === 'function' && wpAbroad());
    C.title = () => S.wk && S.wk.level >= 2 ? `계약이 끝나 가요. 지금 팀은 "주장인 네가 꼭 남아 줘"라며 재계약을 원하고, 수도권 큰 구단은 연봉을 두 배 준대요. 대신 그 팀엔 국가대표가 셋이나 있어요.` : title();
    C.back = k => { const b = back(k); return k === 1 && S.wk && S.wk.level >= 2 ? Object.assign({}, b, { title: '📌 남은 팀에서 한 해. 주장인 내가 이끄는 팀이 3연패 중이에요. 라커룸이 조용해요.' }) : b; };
  } }
// 국가대표 예비 명단: 이미 국가대표 단계면 나오지 않는다
{ const N = PRO.find(s => s.id === 'proNat'); if (N) { const cond = N.cond; N.cond = () => cond() && !(S.wk && S.wk.level >= 3); } }

// 베테랑 갈림길: 앞에서 남기로 했는지·해외에서 뛰는지에 따라
{ const V = PRO_VET, T = V.title, O = V.opts, B = V.back;
  V.title = () => {
    const m = plVetMode(), a = proAge(), nm = plName();
    if (m === 'stay') return `${a}살. 같은 자리의 스무 살 후배가 쑥쑥 크고 있어요. 감독님은 "후배를 키워 보고 싶은데…" 하며 고민 중이고, ${nm ? `「${nm}」` : '우리 팀'} 팬들은 "우리 팀 레전드, 한 시즌 더!"를 외쳐요.<br><small class="muted" style="font-size:16px">🔁 전에 이 팀에 남기로 했던 내 마음을 팬들도 기억해요.</small>`;
    if (m === 'abroad') return `${a}살. 같은 자리의 스무 살 후배가 쑥쑥 크고 있어요. 감독님은 고민 중이고, 고향 구단에서 "돌아와서 우리 팀 주전으로 한 시즌 더 뛰자"는 연락이 왔어요.`;
    return T();
  };
  V.opts = () => {
    const m = plVetMode(), o = O();
    o[0] = Object.assign({}, o[0], { t: '"이 팀에 남아 후배에게 자리를 내주고, 옆에서 도울래요."' });
    if (m === 'stay') o[1] = po('"이 팀에 남아 주전 자리를 걸고 한 시즌 더 경쟁할래요."', [], { st: { body: 1, lead: 1 }, life: { health: -2 }, gl: fkGL('우리 팀 팬들 앞에서 주전으로 뛰는 한 시즌 더', '후배가 빨리 주전이 될 기회, 무릎과 발목') }, { k: 2, vet: 'stay', role: 'start' }, '후배와 같은 자리를 두고 겨뤘다. 훈련이 끝나면 둘이 남아 같이 슈팅을 찼다.');
    if (m === 'abroad') o[1] = po('"고향 팀으로 돌아가 주전으로 한 시즌 더 뛸래요."', [], { st: { body: 1 }, life: { social: 2 }, gl: fkGL('고향 팬들 앞에서 뛰는 마지막 시즌', '오래 뛴 해외 팀과 동료들') }, { k: 1, vet: 'move', role: 'start', club: 'home', vetHome: 1 }, '해외 팀 동료들과 작별 인사를 하고, 고향 구단 유니폼을 받았다.');
    return o;
  };
  V.back = k => {
    const P = proS();
    if (k === 2) return { title: '우리 팀에 남아 주전 경쟁을 한 시즌. 시즌 마지막 홈 경기, 함께 겨룬 스무 살 후배와 나란히 선발 명단에 이름이 올랐어요.', opts: [
      po('"후배와 끝까지 같이 뛸래요. 마지막까지 내 몫을 할래요."', [], { perf: 3, st: { body: 1 }, gl: fkGL('후배와 함께 뛴 마지막 90분', '후배 혼자 주인공이 될 무대') }, { retireNow: 1 }, '90분을 다 뛰었다. 종료 휘슬이 울리자 후배가 먼저 달려와 안겼다.'),
      po('"후반에 후배에게 내 자리를 넘겨줄래요."', [], { st: { care: 2 }, life: { happy: 4, social: 3 }, gl: fkGL('팬들 앞에서 하는 자리 물려주기', '마지막 경기의 남은 시간') }, { retireNow: 1, sp: 1 }, '교체되어 나오며 후배 어깨를 두드렸다. 관중이 모두 일어섰다. 이번 시즌 끝으로 은퇴하기로 했다.'),
    ] };
    if (k === 1 && P.vetHome) return { title: '고향 팀으로 돌아와 주전으로 뛴 한 시즌. 어릴 적 나처럼 공을 차던 동네 아이들이 이제 관중석에서 내 이름을 불러요.', opts: [
      po('"마지막 경기까지 고향 팬들 앞에서 내 몫을 할래요."', [], { perf: 3, st: { body: 1 }, gl: fkGL('고향에서 끝까지 뛴 시즌', '쉬어 갈 시간') }, { retireNow: 1 }, '90분을 다 뛰었다. 관중석의 동네 아이들이 손팻말을 흔들었다.'),
      po('"경기 뒤 고향 아이들과 사인회를 열래요."', [], { life: { happy: 4, social: 4 }, st: { care: 1 }, gl: fkGL('고향 아이들과 나누는 인사', '경기에만 쏟을 마지막 힘') }, { retireNow: 1, sp: 1 }, '사인회 줄이 운동장 밖까지 이어졌다. 이번 시즌 끝으로 은퇴하기로 했다.'),
    ] };
    return B(k);
  };
}
// 은퇴 경기: 남아 경쟁한 시즌·고향 팀, 주장이 아니면 완장 대신 자리
{ const T = PRO_FAREWELL.title, O = PRO_FAREWELL.opts;
  PRO_FAREWELL.title = () => {
    const P = proS(), t = T(), q = '마지막 경기, 어떻게 보낼까요?';
    if (P.vet === 'stay') return `우리 팀에서 끝까지 주전 경쟁을 한 마지막 시즌. ${t.replace(q, `함께 겨룬 후배가 오늘은 내 옆에서 뛰어요. ${q}`)}`;
    if (P.vet === 'move' && P.vetHome) return t.replace('새 팀에서 주전으로 뛴 마지막 시즌.', '고향 팀에서 뛴 마지막 시즌.').replace('옛 팀 팬들도 원정석에 와 있어요.', '해외에서 함께 뛴 동료들이 영상 편지를 보냈어요.');
    return t;
  };
  PRO_FAREWELL.opts = () => {
    const P = proS(), o = O();
    if (o[1] && /주장 완장/.test(o[1].t) && !(S.wk && S.wk.level >= 2)) o[1] = po('"후반에 후배와 교체되면서 하이파이브로 내 자리를 넘겨줄래."', ['👫 후배', '🙌 하이파이브'], { st: { care: 1 }, life: { happy: 4, social: 3 } }, {}, '교체되어 나오며 후배와 손바닥을 마주쳤다. 관중이 모두 일어섰다.');
    if (P.vet === 'move' && P.vetHome && o[2]) o[2] = po('"경기 끝나고 고향 팬들 한 명 한 명과 인사할래."', [], { life: { happy: 4, social: 5 } }, {}, '어릴 적 다니던 학교 친구들, 동네 가게 사장님까지 관중석에 와 있었다.');
    return o;
  };
}

// 고향 팀 연락(wk_home)에서 옮기거나 남은 것도 기억
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && w.ev === 'wk_home' && w.job === 'athlete' && typeof homeSpotForJob === 'function') {
    const s = homeSpotForJob('athlete');
    if (s && s.club) { const P = proS(); if (+i === 0) { P.homeClub = s.club; plMove(s.club, 'small', 0); } else if (+i === 1) P.stay = proAge(); }
  }
  return f.apply(this, arguments);
})(wkChoose);
// 일터가 있는 운동선수에게 공통 "해외 팀에서 함께 뛰자" 장면은 빼요(일터의 해외 빅리그 제안·재계약 장면이 대신함)
wkPickEvent = (f => function () {
  const w = S.wk;
  if (w && w.job === 'athlete' && plWp() && typeof WK_JOB_EV !== 'undefined') {
    const i = (WK_JOB_EV.athlete || []).findIndex(x => /해외 팀에서 함께 뛰자/.test(x[1]));
    if (i >= 0 && !(w.jobEvDone || []).includes('athlete:' + i)) (w.jobEvDone = w.jobEvDone || []).push('athlete:' + i);
  }
  return f.apply(this, arguments);
})(wkPickEvent);
