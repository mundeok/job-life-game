// ===== "바로 취업" 길: 꿈과 이어진 진짜 일터에서 보조로 (2026-12-20 선생님) =====
// 선생님(제빵사로 해 봄): "대학 대신 회사 루트를 탔는데 어떤 회사인지도 안 나오고, 자격증 따자마자 다른 회사로 옮겨진 듯."
// → 꿈 직업과 이어진 일터가 있으면(빵집·식당·미용실 등) 그 일터(WP)에 보조로 들어가고, 그 밖에는 이름 있는 회사로.
//   꿈 직업 시험에 붙으면 일하던 그 일터에서 그대로 정식 직원이 된다(일터 고르기 화면 없이 S.wp[직업]을 그 곳으로).
// 속은 그대로 y.job === 'office'(회사 길) — 화면 글과 기록만 바뀐다. 상태: S.ya.wr = { jid, k } 또는 { off: 번호 }.

// 직업 → 일터(WP 순서)마다 보조 자리 이름(null이면 그 일터엔 보조로 못 감)
const WR_ROLE = {
  baker: ['제빵 보조', '제빵 보조'],
  chef: ['주방 보조', '주방 보조', '조리 보조'],
  smartfarm: ['농장 직원', null, '연구 보조'],
  creator: [null, '편집 보조', '촬영 보조'],
  webtoon: [null, null, '어시스턴트(그림 보조)'],
  drone: ['배송 보조 요원', '방제 보조 요원', '쇼 보조 요원'],
  pettrainer: ['훈련 보조', '견사 관리 보조'],
  makeup: ['분장 보조', null, '분장 보조'],
  hairdresser: ['미용 스태프', null, '헤어 보조'],
  magician: ['무대 조수', null, '공연 조수'],
  store: ['판매 직원', '판매 직원', '가게 아르바이트'],
};
// 꿈과 이어진 일터가 없을 때: 이름 있는 회사 [그림, 일터, 하는 일]
const WR_OFFICE = [
  ['🚚', '물류 회사 사무실', '사무 보조'], ['🛒', '마트 본사', '고객 상담'], ['📦', '택배 회사 고객 센터', '상담원'],
  ['🖨️', '동네 인쇄소', '인쇄 보조'], ['🏭', '부품 공장', '생산 관리 보조'], ['🏢', '작은 무역 회사', '사무 보조'],
];
const wrPlaceName = p => String(p.name).replace(/\s*\(.*\)$/, '');
function wrOpts(jid) {
  if (!jid || !WR_ROLE[jid] || typeof WP === 'undefined' || !WP[jid] || !pathOk('work', jid)) return [];
  return WR_ROLE[jid].map((r, k) => ({ r, k, p: WP[jid][k] })).filter(x => x.r && x.p && !x.p.cost && !x.p.need && !x.p.later);
}
function wrSet() {
  const y = S.ya, o = wrOpts(S.dream);
  y.wr = o.length ? { jid: S.dream, k: pick(o).k } : { off: rnd(WR_OFFICE.length) };
}
// 지금 보조로 일하는 곳 { icon, place, role, rel, jid }
function wrInfo() {
  const y = S && S.ya, w = y && y.wr;
  if (!w) return null;
  if (w.jid && WP[w.jid] && WP[w.jid][w.k]) { const p = WP[w.jid][w.k]; return { icon: p.icon, place: wrPlaceName(p), role: WR_ROLE[w.jid][w.k], rel: true, jid: w.jid }; }
  const o = WR_OFFICE[w.off || 0]; return { icon: o[0], place: o[1], role: o[2], rel: false };
}
const wrNow = () => S && S.ya && S.ya.job === 'office' && !S.wk ? wrInfo() : null;
const wrBat = t => { const c = String(t).charCodeAt(String(t).length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; };
const wrRo = t => { const b = String(t).replace(/[()]/g, ''), c = b.charCodeAt(b.length - 1), f = c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : 0; return `${t}${f && f !== 8 ? '으로' : '로'}`; };

// 길 고르기 화면의 "바로 취업" 설명
(function () {
  const W = YA_PATHS.work, base = W.desc;
  Object.defineProperty(W, 'desc', { configurable: true, enumerable: true, get() {
    const o = typeof S !== 'undefined' && S && S.dream ? wrOpts(S.dream) : [];
    if (!o.length) return '물류 회사·마트 본사 같은 일터에 들어가 돈을 벌어요. 꿈은 일하면서 준비해요.';
    return `${o.map(x => wrPlaceName(x.p)).join('·')} 같은 꿈과 이어진 일터에 ${wrRo(o[0].r)} 들어가요. 일하며 ${job(S.dream).name} 시험을 준비해요.`;
  }, set(v) { /* 그대로 */ } });
  void base;
})();
// 일하는 해 카드: 어느 일터인지 보이게
(function () {
  const L = YA_CARDS.find(c => c.id === 'y_learnJob'), C = YA_CARDS.find(c => c.id === 'y_coworker');
  if (L) {
    const n0 = L.name, s0 = L.story;
    Object.defineProperty(L, 'name', { configurable: true, enumerable: true, get() { const i = wrNow(); return i ? `${i.place} 일 배우기` : n0; }, set(v) {} });
    Object.defineProperty(L, 'story', { configurable: true, enumerable: true, get() {
      const i = wrNow(); if (!i) return s0;
      if (!i.rel) return `${i.place}에서 선배에게 ${i.role} 일의 순서를 하나하나 배웠다.`;
      const t = (WK_TASKS[i.jid] || [])[0];
      return `${wrRo(i.role)} 일하며 ${job(i.jid).name} 선배들 어깨너머로 ${t ? `「${t[0]}」` : '일'}을(를) 익혔다.`;
    }, set(v) {} });
    Object.defineProperty(L, 'dream', { configurable: true, enumerable: true, get() { const i = wrNow(); return i && i.rel ? 2 : undefined; }, set(v) {} });
  }
  if (C) {
    const s0 = C.story;
    Object.defineProperty(C, 'story', { configurable: true, enumerable: true, get() { const i = wrNow(); return i ? `${i.place} 동료들과 퇴근 뒤 배드민턴 모임에 나가 친해졌다.` : s0; }, set(v) {} });
  }
})();
// 길을 정할 때·떨어진 뒤 일하기로 할 때 일터를 정한다
yaStartPath = (f => function (path) {
  const r = f.apply(this, arguments);
  if (path === 'work') {
    wrSet(); const i = wrInfo(), lg = S.log[S.log.length - 1];
    if (lg && /바로 취업/.test(lg.t)) lg.t = `${lg.t} · ${i.icon} ${i.place} ${i.role}`;
  }
  return r;
})(yaStartPath);
ACTIONS.yaFailPick = (f => function (v) {
  if (v !== 'work') return f.apply(this, arguments);
  const n = S.log.length; wrSet();
  const r = f.apply(this, arguments), i = wrInfo();
  for (let k = n; k < S.log.length; k++) if (/회사에 들어가 일하며/.test(S.log[k].t)) S.log[k].t = `${i.icon} ${i.place}에 ${wrRo(i.role)} 들어가 일하며 길을 찾음`;
  return r;
})(ACTIONS.yaFailPick);
PHASES.yaFail = (f => function () {
  const h = f.apply(this, arguments), jid = S.ya && (S.ya.examJob || S.dream), o = wrOpts(jid);
  if (!o.length) return h;
  const where = typeof MOVE_PLACE !== 'undefined' && MOVE_PLACE[jid] ? MOVE_PLACE[jid] : wrPlaceName(o[0].p);
  return h.replace(/(data-v="work">)회사에서 일하며/, `$1${where}에서 ${wrRo(o[0].r)} 일하며`).replace(/(data-v="work">)회사에 들어가 일하면서/, `$1${where}에 ${wrRo(o[0].r)} 들어가 일하면서`);
})(PHASES.yaFail);
// 위쪽 이름표: "🥖 동네 빵집 제빵 보조 2년 차"
yaLabel = (f => function () {
  const i = wrNow();
  if (i && yaYearType() === 'work') return `${i.icon} ${i.place} ${i.role} ${(S.ya.workYears || 0) + 1}년 차`;
  return f.apply(this, arguments);
})(yaLabel);
// 스무 살 첫 출근 날 같은 장면의 "회사" 말
PHASES.yaEvent = (f => function () {
  const h = f.apply(this, arguments), i = wrNow();
  if (!i) return h;
  return h.replace(/우리 회사/g, `우리 ${i.place}`).replace(/같은 회사/g, `같은 ${i.place}`).replace(/회사에/g, `${i.place}에`).replace(/다른 팀 선배/g, '다른 선배').replace(/팀장님/g, i.rel ? '선배님' : '팀장님');
})(PHASES.yaEvent);
// 첫 사수: 꿈과 이어진 일터면 그 일의 선배(제빵 보조면 빵집 제빵사 선배)
if (typeof ssMake === 'function') ssMake = (f => function (jid) {
  const i = wrNow(), a = [].slice.call(arguments);
  if (i && i.rel && jid === 'office') a[0] = i.jid;
  return f.apply(this, a);
})(ssMake);
if (typeof ssSeedDef === 'function') ssSeedDef = (f => function () {
  const d = f.apply(this, arguments), i = wrNow(), P = S.sasu;
  if (d && i && P && (P.jid === i.jid || !i.rel)) { const j = wjob(P.jid); d.title = String(d.title).replace(`${j.icon} ${j.name} 첫해`, `${i.icon} ${i.place} ${i.role} 첫해`); }
  return d;
})(ssSeedDef);
// 시험에 붙으면 일하던 곳에서 그대로 정식으로
yaRollDone = (f => function () {
  const y = S.ya, had = y.job, i = had === 'office' ? wrInfo() : null;
  const r = f.apply(this, arguments);
  if (i && i.rel && y.job === i.jid && typeof wpAll === 'function' && !wpAll()[i.jid]) {
    wpSet(i.jid, y.wr.k, '일하던 곳에서 정식 채용');
    const lv = (WK_LEVELS[i.jid] || ['신입'])[0];
    const m = `${i.icon} 일하던 「${i.place}」에서 그대로 정식 ${lv}${wrBat(lv) ? '이' : '가'} 되었어요. ${i.role} 때부터 함께한 선배들이 "이제 진짜 동료네!" 하며 박수를 쳤어요.`;
    UI.choiceReply = m; S.rep.msgs.push(m);
    y.wr.done = true;
  }
  return r;
})(yaRollDone);
// 진로 준비가 끝날 때 기록
yaFinish = (f => function () {
  const i = wrNow(), n = S.log.length;
  const r = f.apply(this, arguments);
  if (i) for (let k = n; k < S.log.length; k++) if (/회사에 다니며 꿈을 준비 중/.test(S.log[k].t)) S.log[k].t = `${i.icon} ${i.place} ${wrRo(i.role)} 일하며 꿈을 준비 중`;
  return r;
})(yaFinish);
// 이미 그 일터에서 일하고 있으면 마지막 관문은 "정식 ○○ 실기 평가"
examInfo = (f => function (kind) {
  const r = f.apply(this, arguments), i = kind === 'exam' ? wrNow() : null;
  if (r && i && i.rel && r.jid === i.jid) { const lv = (WK_LEVELS[i.jid] || ['신입'])[0]; r.title = `${i.place} 정식 ${lv} 평가`; }
  return r;
})(examInfo);
