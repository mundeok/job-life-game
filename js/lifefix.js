// 직업 생활 개연성 검수 (2026-12-20, 선생님 요청 "직업 생활 개연성 전수 검수")
// 50개 직업 + 두 번째 진로로 자동 플레이 159판의 장면 7,000여 개를 나이·연차·직급·가족·지난 선택과 맞춰 본 뒤 고친 것.
// prolink.js 뒤, retire.js 앞에 읽는다(retire.js가 wkPickEvent 맨 바깥이어야 함).
//  1) 때를 놓치면 어색한 장면 먼저: 육아로 쉬다 돌아오는 장면(전엔 20년 넘게 쉬는 판이 약 13%),
//     "내가 사수가 되는 날"(전엔 평균 56살), 일터에서만 생기는 장면(전엔 50대에 첫 장면)
//  2) 숫자가 실제와 다른 글: 연차 장면 "회사 20년"(실제 32년), 갈림길 "호텔 총괄 셰프로 26년"(실제 10년),
//     "졸업 30주년"(실제 35년), "은퇴가 10년 앞으로"(정년이 56·62·64살이거나 정년이 없는 직업)
//  3) 공무원·군인·교사·정치인에게 친구 회사 겸업·주말 부업·스카우트 제안이 오지 않게(겸직 금지)
//  4) 아이·배우자가 없는데 "아이의 그림일기", "조금만 도왔는데 주말마다 쉬었다" 같은 뒷이야기
//  5) 내 가게를 차린 적이 없는데 마지막 단계가 "내 식당 주인"·"게임 회사 대표"인 것 → 가게·회사가 있을 때만 그 이름
//     처음부터 내 가게였는데 중년 갈림길이 "가게를 열지"로 묻는 것, 가게를 두고 호텔 총괄 셰프로 갔는데 가게가 남는 것
//  6) 첫 직장 26살에 "내 동네 의원"·"섬마을 보건지소"(전공의 수련 중), "내 설계 사무소"(건축사 자격 전) → 다음 단계 뒤에 옮기는 일터로
//  7) 이름이 숫자·영어로 끝날 때 "봇78을(를)"처럼 조사가 그대로 보이던 것
'use strict';

// ---------- 1) 때가 있는 장면 먼저 ----------
function lfYrs() { const w = S.wk; return (w && w.years && w.years[w.job]) || 0; }
if (typeof ssBackDue === 'function') ssBackDue = (f => function () { return f.apply(this, arguments) && lfYrs() <= 14; })(ssBackDue);
function lfBackDue() {
  const w = S.wk; if (!w || !w.backDue) return false;
  return w.paused ? w.t >= (w.pauseTurn || 0) + 1 : w.t > (w.leaveTurn != null ? w.leaveTurn : -1);
}
wkPickEvent = (f => function () {
  const w = S.wk;
  if (w && !w.switchNow && w.ev !== 'second' && !(w.athDone2 && w.job === 'athlete')) {
    const go = ev => { w.ev = ev; w.evFriend = activeFriends().length ? pick(activeFriends()) : 0; S.phase = 'wkEvent'; save(); render(); return true; };
    if (lfBackDue() && go('wk_back')) return;
    if (!w.paused && typeof ssBackDue === 'function' && ssBackDue() && go('ssb')) return;
    if (!w.paused && w.job !== 'athlete' && w.job !== 'gamer' && typeof wpDue === 'function') {
      const d = wpDue(), c = typeof wpCur === 'function' && wpCur();
      if (c && ((d === 'wp:0' && c.n >= 3) || (d === 'wp:1' && c.n >= 5)) && go(d)) return;
    }
  }
  return f.apply(this, arguments);
})(wkPickEvent);

// ---------- 2) 글 속 숫자를 실제와 맞추기 ----------
// 갈림길 "{role}로 {yrs}": 중년·베테랑에서 고른 새 역할이면 그 역할을 맡은 뒤의 햇수로
if (typeof f2Yrs === 'function') f2Yrs = (f => function () {
  const w = S.wk, J = w && S.fork && S.fork.j && S.fork.j[w.job], D = typeof F2 !== 'undefined' && w && F2[w.job];
  if (J && D) for (const st of ['v', 'm']) {
    const s = J[st]; if (!s || s.k == null || s.age == null || !D[st] || !D[st].o[s.k] || !D[st].o[s.k].role) continue;
    const y = wkAge() - s.age; return y >= 3 ? y + '년' : '몇 해';
  }
  return f.apply(this, arguments);
})(f2Yrs);
// 연차 장면(lifereal.js WK_CAREER) 제목의 "20년"·"7년 차"를 실제 햇수로(중견·베테랑 장면만, 3년 넘게 다를 때)
wkEventDef = (f => function () {
  const d = f.apply(this, arguments), w = S.wk;
  if (d && w && w.ev === 'wk_career' && w.careerKey && +w.careerKey.split(':')[1] >= 1 && typeof d.title === 'string') {
    const y = lfYrs();
    d.title = d.title.replace(/(\d+)년( 차)?/, (m, n, cha) => (Math.abs(+n - y) > 3 && y >= 3 ? `${y}년${cha || ''}` : m));
  }
  return d;
})(wkEventDef);
(function () {
  const ev = id => (typeof WK_EVENTS !== 'undefined' ? WK_EVENTS.find(e => e.id === id) : null);
  const re = ev('wk_reunion');
  if (re) Object.defineProperty(re, 'title', { configurable: true, get() { const n = S && S.wk ? wkAge() - 13 : 30; return `{school} 졸업 ${n}주년 동창회 소식이 왔어요`; } });
  const rp = ev('wk_retirePrep');
  if (rp) Object.defineProperty(rp, 'title', { configurable: true, get() {
    const w = S && S.wk, j = w && w.job, fx = typeof JR_FIXED !== 'undefined' && JR_FIXED[j];
    if (j && typeof jrFree === 'function' && jrFree(j)) return '정해진 정년은 없지만 60살이 다가와요. 앞으로 일과 삶을 어떻게 꾸릴지 무엇을 준비할까요?';
    const n = (fx || 60) - (w ? wkAge() : 50);
    return n > 0 ? `은퇴가 ${n}년 앞으로 다가왔어요. 무엇을 준비할까요?` : '은퇴가 코앞으로 다가왔어요. 무엇을 준비할까요?';
  } });
})();

// ---------- 3)·4) 인생 중반 갈림길(crossroads.js) ----------
const LF_PUBLIC = ['police', 'firefighter', 'soldier', 'civil', 'teacher', 'peteacher', 'politician', 'librarian'];
function lfPublic() {
  const w = S.wk; if (!w) return false;
  if (LF_PUBLIC.includes(w.job)) return true;
  const c = typeof wpCur === 'function' && wpCur(); // 기상청·구청 복지팀·시청 건축팀처럼 공공 일터
  return !!(c && ((w.job === 'weather' && c.k !== 1) || (w.job === 'socialworker' && c.k === 2) || (w.job === 'architect' && c.k === 2)));
}
if (typeof crDef === 'function') crDef = (f => function () {
  const C = crS();
  if (!C.k && lfPublic()) {
    const ok = (S.wk.job === 'politician' ? ['farm'] : ['abroad', 'farm']).filter(k => k !== 'abroad' || !(typeof wpAbroad === 'function' && wpAbroad()));
    C.k = pick(ok); C.friend = pick(FRIEND_NAMES);
  }
  return f.apply(this, arguments);
})(crDef);
if (typeof crBackDef === 'function') crBackDef = (f => function () {
  const d = f.apply(this, arguments), C = crS();
  if (d && C.k === 'side' && C.pick !== 'yes') {
    d.title = C.pick === 'part' ? '📰 한 달에 한 번만 부업을 도운 2년. 쉬는 날은 지키면서, 부업에서 새로운 사람들도 알게 됐어요.'
      : S.wk && S.wk.kids ? d.title : '📰 주말마다 푹 쉬며 보낸 2년. 산책길 사진첩이 두꺼워지고, 몸과 마음이 한결 가벼워졌어요.';
  }
  return d;
})(crBackDef);

// ---------- 5) 내 가게·회사가 있을 때만 "주인·대표" ----------
// 가게·회사를 차린 적이 없으면(또는 정리했으면) 마지막 단계 이름이 그 일터에서 오를 수 있는 자리로 바뀐다(숫자·성과는 그대로).
const LF_EMP = {
  chef: { 3: ['총괄 셰프', '주방 전체를 책임지는 총괄 셰프가 됐어요.'] },
  // baker: 2026-12-20 마지막 단계가 '대한민국 제과명장'(시험·심사로 오름)이라 가게 주인·직원 구분이 필요 없다(lvexam.js)
  pharmacist: { 2: ['책임 약사'], 3: ['약제부장', '약을 다루는 팀 전체를 이끌게 됐어요.'] },
  hairdresser: { 3: ['총괄 디자이너', '미용실 디자이너들을 이끄는 자리에 섰어요.'] },
  vet: { 2: ['진료 과장'], 3: ['동물 의료 센터장', '여러 수의사가 함께 일하는 동물 의료 센터를 이끌게 됐어요.'] },
  makeup: { 3: ['분장 감독'] }, architect: { 3: ['설계 총괄 건축가'] }, designer: { 3: ['디자인 총괄'] },
  travel: { 3: ['여행 회사 임원', '여행 회사의 큰 사업을 이끄는 자리에 섰어요.'] },
  webtoon: { 3: ['대표 작가', '플랫폼 첫 화면에 내 작품이 걸리는 대표 작가가 됐어요.'] },
  creator: { 3: ['구독자 300만'] }, pettrainer: { 3: ['훈련 센터장', '훈련 센터 전체를 맡는 센터장이 됐어요.'] },
  magician: { 3: ['공연 총감독'] }, drone: { 3: ['드론 사업 본부장', '드론 사업 전체를 맡는 책임자가 됐어요.'] },
  gamedev: { 3: ['게임 총괄 책임자'] },
};
function lfEmp(jid) {
  if (!LF_EMP[jid] || typeof S === 'undefined' || !S || !S.wk || !(S.wk.jobs || []).includes(jid)) return false;
  return !(typeof flBiz === 'function' && flBiz(jid));
}
(function () {
  if (typeof WK_LEVELS === 'undefined') return;
  for (const jid of Object.keys(LF_EMP)) {
    const L = WK_LEVELS[jid], G = typeof WK_GROW !== 'undefined' ? WK_GROW[jid] : null; if (!L) continue;
    const empL = L.slice(), empG = G ? G.slice() : null;
    for (const [lv, [nm]] of Object.entries(LF_EMP[jid])) { empL[lv] = nm; if (empG) empG[lv] = `${nm}이(가) 되었어요!`; }
    Object.defineProperty(WK_LEVELS, jid, { configurable: true, enumerable: true, get() { return lfEmp(jid) ? empL : L; }, set(v) { /* 처음 값 그대로 */ } });
    if (G) Object.defineProperty(WK_GROW, jid, { configurable: true, enumerable: true, get() { return lfEmp(jid) ? empG : G; }, set(v) { /* 그대로 */ } });
  }
})();
if (typeof pkDef === 'function') pkDef = (f => function (kind) {
  const d = f.apply(this, arguments), w = S.wk, e = w && LF_EMP[w.job] && LF_EMP[w.job][3];
  if (d && kind === 'pk' && e && e[1] && lfEmp(w.job) && typeof d.tag === 'string') d.tag = d.tag.replace(/ · .*$/, ' · ' + e[1]);
  return d;
})(pkDef);
// 처음부터 내 가게였던 사람의 중년 갈림길: "가게를 열지" 대신 "가게를 넓힐지", 가게를 두고 다른 곳으로 가면 가게는 정리
const LF_OWN_M = {
  chef: { t: ['내 이름을 건 작은 가게를 열지', '내 식당을 넓혀 두 번째 가게를 열지'], o: '식당을 정리하고 호텔 총괄 셰프가 된다', close: 1 },
  baker: { t: ['내 빵집을 열지', '내 빵집을 넓혀 공방 교실을 열지'], o: '빵집을 정리하고 제과제빵 학원 선생님이 된다', close: 1 },
  hairdresser: { t: ['내 미용실을 열지', '내 미용실을 넓힐지'], o: '미용실을 정리하고 미용 학교 선생님이 된다', close: 1 },
  architect: { t: ['내 설계 사무소를 열지', '내 설계 사무소를 넓힐지'], o: '사무소를 정리하고 학교를 짓는 공공 건축을 맡는다', close: 1 },
  designer: { t: ['내 이름을 건 옷 가게를 열지', '내 브랜드 매장을 하나 더 열지'] },
  pharmacist: { t: ['내 이름을 건 약국을 열지', '내 약국에 어르신 상담 방을 따로 열지'] },
  makeup: { o: '숍을 정리하고 해외 패션쇼 팀에 들어간다', close: 1 },
  gamedev: { t: ['회사가 큰 게임의 책임자를 맡아 달래요', '큰 게임 회사가 와서 큰 게임의 책임자를 맡아 달래요'], o: '인디 개발을 접고 큰 게임의 책임자가 된다', close: 1 },
};
function lfOwnWp(jid) { const b = typeof flBiz === 'function' && flBiz(jid); return !!(b && b.from === 'wp'); }
if (typeof flMDef === 'function') flMDef = (f => function (d) {
  d = f.apply(this, arguments);
  const jid = S.wk && S.wk.job, M = LF_OWN_M[jid], B = typeof FL_BIZ !== 'undefined' && FL_BIZ[jid];
  if (!d || !M || !B || !lfOwnWp(jid)) return d;
  d = Object.assign({}, d, { choices: d.choices.slice() });
  if (M.t && typeof d.title === 'string') d.title = d.title.replace(M.t[0], M.t[1]);
  const other = B.m === 0 ? 1 : 0;
  if (M.o && d.choices[other]) d.choices[other] = Object.assign({}, d.choices[other], { t: M.o });
  return d;
})(flMDef);
if (typeof flMPicked === 'function') flMPicked = (f => function (i) {
  const jid = S.wk && S.wk.job, M = LF_OWN_M[jid], B = typeof FL_BIZ !== 'undefined' && FL_BIZ[jid], own = lfOwnWp(jid);
  const r = f.apply(this, arguments);
  if (own && M && M.close && B && B.m != null && +i !== B.m) {
    const b = flBiz(jid); if (b) { b.closed = true; S.log.push({ age: wkAge(), t: `🏪 내 ${flBizName(jid)}을(를) 정리하고 새 자리로` }); }
  }
  return r;
})(flMPicked);

// ---------- 6) 첫 직장으로는 고를 수 없는 일터(다음 단계 뒤에 옮기기로만) ----------
(function () {
  if (typeof WP === 'undefined') return;
  const need = (jid, k, why) => { const p = WP[jid] && WP[jid][k]; if (p) { p.need = 1; p.needWhy = why; } };
  need('doctor', 1, '전문의가 된 뒤에'); need('doctor', 2, '전문의가 된 뒤에');
  need('architect', 1, '건축가로 경험을 쌓은 뒤에');
})();

// ---------- 7) 숫자·영어로 끝나는 이름 뒤 조사 ----------
const LF_DIGIT = { 0: '영', 1: '일', 2: '이', 3: '삼', 4: '사', 5: '오', 6: '육', 7: '칠', 8: '팔', 9: '구' };
function lfSound(ch) { return LF_DIGIT[ch] || (/[lr]/i.test(ch) ? '일' : /[mn]/i.test(ch) ? '엠' : '가'); }
if (typeof josaFix === 'function') josaFix = (f => function (str) {
  const s = String(str).replace(/([0-9A-Za-z])((?:<\/[a-z]+>|[」』"'”’])*)(이\(가\)|\(이\)가|을\(를\)|은\(는\)|와\(과\)|과\(와\)|\(으\)로|\(이\)에요)/g,
    (m, ch, par, j) => ch + par + f.call(this, lfSound(ch) + j).slice(1));
  return f.call(this, s);
})(josaFix);
