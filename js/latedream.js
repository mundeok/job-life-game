// ③ 뒤늦게 이루는 어린 시절의 꿈 (2026-12-17, GPT 추가 개발 요청 3번)
// 40~54살 직업 생활 중, 어릴 적 꿈·10살 타임캡슐·학생 때 접은 꿈이 다시 떠오른다.
// 취미·부업·다시 배우기·정식 도전 중 하나로 시작 → 두 턴 뒤 📌 → 엔딩(칭호·도감). 은퇴 뒤 제2의 직업 장면.
// 대표 직업 5개(운동선수·요리사·교사·게임 개발자·웹툰 작가)는 따로 쓴 글, 나머지는 공통 글.

// 지나간 꿈 기록(새 판부터)
setDream = (f => function (id) {
  if (S.dream && S.dream !== id) { S.dreamHist = S.dreamHist || []; if (!S.dreamHist.includes(S.dream)) S.dreamHist.push(S.dream); }
  return f.apply(this, arguments);
})(setDream);

function ltSport() { return S.flags && S.flags.sportBaseball ? '야구' : '축구'; }
// 직업마다: 4가지 시작 [문장, 단서, 결과], 모임 이름, 과정 이름, 성공 제목, 아쉬운 제목, 엔딩 3개(취미·부업·배움), 은퇴 뒤 하루
const LT5 = {
  athlete: () => { const sp = ltSport(); return {
    hobby: [`동네 ${sp} 동호회에 들어가 주말마다 뛴다`, ['🕐 주말', '👫 동네 사람'], `40년 만에 다시 공 앞에 섰다. 다리는 무거웠지만 웃음이 멈추지 않았다.`],
    side: [`주말에 어린이 ${sp} 교실 보조 코치로 일한다`, ['💰 조금', '👧 아이들'], `아이들이 "코치님!" 하고 불렀다. 처음 듣는 말이라 쑥스러웠다.`],
    school: [`생활체육 지도자 자격증 과정에 등록한다`, ['💸 수강료', '🌙 밤 공부'], `퇴근 뒤 운동 과학 책을 폈다. 오랜만의 공부가 어렵지만 재미있었다.`],
    debut: [`마스터즈 대회(40살 넘은 선수들의 대회) 대표 선발전에 도전한다`, ['🎯 진짜 도전', '💪 체력'], `새벽마다 운동장을 돌았다. 몸이 조금씩 옛 감각을 떠올렸다.`],
    club: `${sp} 동호회`, course: '생활체육 지도자 과정',
    ok: `마스터즈 대회 대표로 그라운드에 서다`, no: `끝까지 뛴 마스터즈 도전자`,
    ends: [`주말 그라운드의 주장`, `주말 어린이 ${sp} 코치`, `늦깎이 생활체육 지도자`],
    retire: `동네 공원에서 어린이 ${sp} 교실을 열었다. 아이들이 내 기본기 시범을 따라 했다.` }; },
  chef: () => ({
    hobby: ['주말마다 요리 모임에서 새 요리를 배워 가족에게 차려 준다', ['🕐 주말', '👪 가족'], '처음 만든 갈비찜은 조금 짰다. 그래도 가족이 접시를 깨끗이 비웠다.'],
    side: ['주말 장터에 작은 반찬 가게 자리를 얻는다', ['💰 조금', '🧺 장터 손님'], '첫날 반찬 열두 통이 다 팔렸다. 단골 할머니가 생겼다.'],
    school: ['한식 조리 기능사 자격증 학원에 다닌다', ['💸 수강료', '🌙 밤 공부'], '칼질 연습을 하다 손이 저렸다. 그래도 채 썬 무가 점점 가늘어졌다.'],
    debut: ['요리 경연 대회 시니어 부문(나이 든 참가자 부문)에 나간다', ['🎯 진짜 도전', '🍳 내 요리'], '어릴 적 할머니가 해 주던 요리를 내 방식으로 다시 만들었다.'],
    club: '요리 모임', course: '조리 기능사 과정',
    ok: '요리 경연 대회 시니어 부문에서 상을 받다', no: '끝까지 불 앞에 선 경연 대회 도전자',
    ends: ['주말 부엌의 요리사', '주말 장터 반찬 가게 사장님', '늦깎이 조리 기능사'],
    retire: '동네 작은 식당 주방에서 하루 네 시간 일했다. 손님이 "이 맛 어디서 배우셨어요?" 하고 물었다.' }),
  teacher: () => ({
    hobby: ['동네 도서관에서 아이들 숙제 도우미 봉사를 한다', ['🕐 주말', '👧 아이들'], '분수 문제를 같이 풀던 아이가 "아! 이제 알겠어요!" 하고 소리쳤다.'],
    side: ['주말 방과 후 교실 강사로 내 일 이야기를 가르친다', ['💰 조금', '🏫 학교'], '내 일을 아이들 눈높이로 바꾸는 데 밤을 새웠다. 첫 수업 박수 소리가 컸다.'],
    school: ['교육 대학원(어른이 다시 공부하는 학교) 야간 과정에 들어간다', ['💸 등록금', '🌙 밤 공부'], '스무 살 동기들 사이에서 맨 앞자리에 앉았다. 질문은 내가 제일 많았다.'],
    debut: ['평생 학습관(어른들이 배우는 곳) 정식 강사 모집에 지원한다', ['🎯 진짜 도전', '📋 강의 계획서'], '30분짜리 시범 강의를 거울 앞에서 스무 번 연습했다.'],
    club: '숙제 도우미 모임', course: '교육 대학원',
    ok: '평생 학습관 강사로 교단에 서다', no: '다시 강의를 준비하는 늦깎이 선생님',
    ends: ['도서관의 숙제 선생님', '방과 후 교실 선생님', '늦깎이 교육 대학원 졸업생'],
    retire: '평생 학습관에서 일주일에 두 번 수업을 했다. 학생은 대부분 나보다 나이가 많았다.' }),
  gamedev: () => ({
    hobby: ['퇴근 뒤 무료 게임 엔진으로 작은 게임을 만든다', ['🌙 밤', '💻 혼자'], '네모 캐릭터가 처음으로 점프했다. 혼자 박수를 쳤다.'],
    side: ['작은 모바일 게임을 만들어 앱 마켓에 올린다', ['💰 조금', '📱 사용자'], '내려받은 사람은 서른 명. 그중 한 명이 별 다섯 개를 줬다.'],
    school: ['직장인 게임 개발 야간 학교에 다닌다', ['💸 수강료', '🌙 밤 공부'], '코딩 숙제가 밀려 주말이 사라졌다. 그래도 버그를 잡을 때마다 신났다.'],
    debut: ['인디 게임 대회(혼자나 작은 팀이 낸 게임 대회)에 내 게임을 낸다', ['🎯 진짜 도전', '🎮 내 게임'], '어릴 적 동네 골목 놀이를 게임으로 만들었다. 이름은 「골목 대장」.'],
    club: '게임 만들기 모임', course: '게임 개발 야간 학교',
    ok: '인디 게임 대회 신인상을 받다', no: '다음 게임을 만드는 늦깎이 개발자',
    ends: ['밤마다 게임을 만드는 사람', '앱 마켓의 1인 게임 개발자', '늦깎이 게임 개발 학교 졸업생'],
    retire: '손주 또래 아이들과 함께 작은 게임을 만드는 교실을 열었다.' }),
  webtoon: () => ({
    hobby: ['매일 밤 네 컷짜리 그림일기 만화를 그린다', ['🌙 밤', '✏️ 혼자'], '첫 장은 삐뚤빼뚤했다. 100일째엔 가족이 다음 화를 기다렸다.'],
    side: ['동네 가게와 단체의 홍보 만화를 그리는 일을 맡는다', ['💰 조금', '🏪 동네 가게'], '빵집 홍보 만화를 붙인 날, 빵이 평소보다 일찍 다 팔렸다.'],
    school: ['웹툰 아카데미 주말반에 등록한다', ['💸 수강료', '🕐 주말'], '태블릿 펜이 낯설었다. 그래도 선 하나하나가 점점 매끄러워졌다.'],
    debut: ['웹툰 플랫폼 공모전에 내 원고를 낸다', ['🎯 진짜 도전', '📖 내 이야기'], '내 일터 이야기를 웃기게 그렸다. 제목은 「오늘도 출근」.'],
    club: '그림일기 만화 모임', course: '웹툰 아카데미',
    ok: '늦깎이 웹툰 작가로 데뷔하다', no: '다시 원고를 고치는 늦깎이 작가',
    ends: ['한 컷 그림일기 작가', '우리 동네 홍보 만화가', '늦깎이 웹툰 아카데미 졸업생'],
    retire: '내 웹툰을 본 어르신들이 그림을 배우고 싶다고 찾아왔다. 주 1회 만화 교실을 열었다.' }),
};
// 되기까지 오래 걸리는 직업은 '곁에서 일하는 자리'로 현실적으로
const LT_HARD = ['doctor', 'lawyer', 'astronaut', 'pilot', 'politician', 'judge', 'pharmacist', 'vet', 'soldier', 'police', 'profiler', 'scientist', 'csi'];
function ltHard(jid) { const r = typeof REAL_ENTRY !== 'undefined' && REAL_ENTRY[jid]; return LT_HARD.includes(jid) || !!(r && (r.h >= 2 || r.st || r.p)); }
function ltText(jid) {
  if (LT5[jid]) return LT5[jid]();
  const j = job(jid), nm = j.name, hard = ltHard(jid);
  return {
    hobby: [hard ? `${nm} 이야기를 함께 공부하는 어른 동호회에 들어간다` : `${nm} 일을 즐겁게 배워 보는 주말 동호회에 들어간다`, ['🕐 주말', '👫 새 친구'], `${j.icon} 처음엔 서툴렀다. 그래도 모임 날이 일주일 중 가장 기다려졌다.`],
    side: [hard ? `${nm}이(가) 일하는 곳을 알려 주는 주말 해설사 일을 맡는다` : `주말에 ${nm} 일을 돕는 작은 일거리를 맡는다`, ['💰 조금', '🛠️ 현장'], `${j.icon} 현장에서 진짜 ${nm}들이 일하는 모습을 가까이서 봤다.`],
    school: [hard ? `${nm}과(와) 가까운 일을 배우는 어른 교육 과정에 등록한다` : `어른을 위한 ${nm} 교육 과정에 등록한다`, ['💸 수강료', '🌙 밤 공부'], `${j.icon} 오랜만의 공부가 어렵지만, 어릴 때 궁금했던 것이 하나씩 풀렸다.`],
    debut: hard ? [`${nm}과(와) 함께 일하는 자리에 지원한다`, ['🎯 진짜 도전', '🤝 곁에서'], `${j.icon} ${nm}이(가) 되긴 늦었지만, 그 곁에서 일하는 길이 있다는 걸 알았다.`]
      : [`${nm}에 정식으로 도전해 본다`, ['🎯 진짜 도전', '⏳ 오랜 준비'], `${j.icon} 매일 한 시간씩 꿈을 위해 비워 두었다.`],
    club: `${nm} 동호회`, course: `어른 ${nm} 과정`,
    ok: hard ? `${nm} 곁에서 일하게 된 늦깎이 신입` : `${nm}(으)로 늦게 내디딘 첫발`, no: `끝까지 도전한 늦깎이 ${nm} 지망생`,
    ends: hard ? [`${nm} 이야기를 나누는 동호회 대표`, `주말 ${nm} 해설사`, `늦깎이 ${nm} 교육 과정 졸업생`] : [`취미로 이룬 ${nm}의 꿈`, `주말의 ${nm}`, `늦깎이 ${nm} 과정 졸업생`],
    retire: hard ? `은퇴 뒤 ${nm}의 일을 아이들과 어른들에게 알려 주는 일을 했다. 어릴 적 꿈이 내 하루가 되었다.` : `은퇴 뒤 ${nm} 일을 하루 몇 시간씩 이어 갔다. 어릴 적 꿈이 내 하루가 되었다.`,
  };
}
const LT_PATH = ['hobby', 'side', 'school', 'debut'];
const LT_EFF = {
  hobby: { life: { happy: 5, health: 2, social: 2 } },
  side: { cash: 3000000, life: { happy: 3 } },
  school: { cash: -3000000, st: { inquiry: 2 }, life: { happy: 3 } },
  debut: { life: { happy: 2 } },
};
function ltS() { return S.late || (S.late = {}); }
function ltSrc() {
  const w = S.wk, L = ltS(), out = [];
  const ok = id => id && id !== 'none' && JOBS.find(j => j.id === id) && !w.jobs.includes(id) && w.job !== id && !out.find(o => o.jid === id);
  if (S.capsule && ok(S.capsule.job)) out.push({ jid: S.capsule.job, src: 'capsule' });
  if (ok(S.childDream)) out.push({ jid: S.childDream, src: 'child' });
  [S.prevDream].concat(S.dreamHist || []).forEach(id => { if (ok(id)) out.push({ jid: id, src: 'prev' }); });
  // 지금 꿈: 역전 엔딩·퇴근 뒤 준비 이야기가 이미 다룬 꿈은 빼기
  if (ok(S.dream) && !(S.cb && (S.cb.done || S.cb.end != null)) && !(S.flags && S.flags.kpDone)) out.push({ jid: S.dream, src: 'dream' });
  return L.skip ? [] : out;
}
function ltDue() {
  const w = S.wk, L = ltS();
  if (!w || w.paused || w.ev === 'second' || w.switchNow || L.end) return null;
  if (L.pend && w.t >= L.pend.t) return 'back';
  if (L.jid) return null;
  const a = wkAge(); if (a < 40 || a > 54 || w.t < 4) return null;
  if (!ltSrc().length) return null;
  // 판마다 한 번만 정함: 약 40%의 인생에만 찾아온다(밸런스 검증 2026-12-17)
  if (L.roll == null) L.roll = Math.random() < 0.4;
  if (!L.roll) return null;
  return a >= 50 || Math.random() < 0.3 ? 'start' : null;
}
function ltTag(src, j) {
  return { capsule: `📌 10살 때 나는 타임캡슐에 「${j.name}」의 꿈을 적었어요`, child: `📌 일곱 살 때 내 꿈은 ${j.icon} ${j.name}였어요`,
    prev: `📌 학생 때 나는 ${j.icon} ${j.name}을(를) 꿈꿨어요`, dream: `📌 오랫동안 내 꿈은 ${j.icon} ${j.name}였어요` }[src];
}
function ltIntro(src, j) {
  return { capsule: `창고를 정리하다 10살 때 묻은 타임캡슐 편지가 나왔어요. "미래의 나는 ${j.name}이(가) 되어 있을 거야."`,
    child: `동창회에서 어릴 적 친구가 웃으며 말했어요. "너 유치원 때 꿈이 ${j.name}였잖아!"`,
    prev: `책장을 정리하다 학생 때 ${j.name}을(를) 준비하던 공책을 찾았어요. 귀퉁이에 "꼭 된다!"라고 적혀 있어요.`,
    dream: `텔레비전에서 늦은 나이에 ${j.name}에 도전한 사람 이야기를 봤어요. 오래 품어 온 꿈이 떠올랐어요.` }[src];
}
function ltDef() {
  const w = S.wk, L = ltS(), a = wkAge();
  if (L.pend) return ltBackDef();
  const s = L.cur || (L.cur = ltSrc()[0]), j = job(s.jid), T = ltText(s.jid);
  return { icon: '🌅', tag: ltTag(s.src, j), title: `${ltIntro(s.src, j)} 지금 나는 ${a}살. 이 꿈, 어떻게 해 볼까요?`,
    choices: LT_PATH.map(p => ({ t: T[p][0], msg: T[p][2], e: Object.assign({ clue: T[p][1] }, LT_EFF[p]), k: p }))
      .concat([{ t: '고마운 추억으로 마음속에 간직한다', msg: '편지를 다시 접어 서랍 맨 위 칸에 넣었다. 가끔 꺼내 보면 힘이 났다.', e: { clue: ['💭 추억'], life: { happy: 3 } }, k: 'keep' }]) };
}
function ltBackDef() {
  const L = ltS(), j = job(L.jid), T = ltText(L.jid), p = L.path, yrs = wkAge() - L.age;
  const tag = `📌 ${L.age}살 때 나는: ${T[p][0]}`;
  if (p === 'hobby') return { icon: '🌅', tag, title: `${T.club}에서 ${yrs}년. 새로 온 회원이 "어떻게 시작하셨어요?" 하고 물어요`, choices: [
    { t: `${T.club} 대표를 맡아 더 크게 키운다`, msg: `회원이 두 배로 늘었다. 우리 ${T.club} 이야기가 동네 소식지에 실렸다.`, e: { st: { lead: 2 }, life: { social: 4, happy: 3 } } },
    { t: '늦게 시작하는 사람을 위한 "처음 오는 날"을 만든다', msg: '"늦게 시작해도 괜찮아요"라는 내 말에 새 회원 셋이 용기를 냈다.', e: { st: { care: 2 }, life: { social: 3, happy: 4 } } }] };
  if (p === 'side') return { icon: '🌅', tag, title: `주말 일 ${yrs}년째. 찾는 사람이 늘어 일을 더 늘려 볼지 고민돼요`, choices: [
    { t: '은퇴 뒤 제2의 직업으로 삼기로 하고 차근차근 늘린다', msg: `평일 저녁에도 조금씩 일했다. 은퇴하면 ${j.name} 일을 내 두 번째 직업으로 하기로 했다.`, e: { cash: 2000000, life: { happy: 3 } }, second: 1 },
    { t: '지금처럼 주말에만, 즐겁게 이어 간다', msg: '일보다 즐거움이 먼저였다. 주말이 늘 기다려졌다.', e: { life: { happy: 5, health: 2 } } }] };
  if (p === 'school') return { icon: '🎓', tag, title: `${T.course}을(를) 마치는 날이에요. 수료증에 내 이름이 적혀 있어요`, choices: [
    { t: '배운 것을 살려 은퇴 뒤 제2의 직업을 준비한다', msg: `수료증을 액자에 넣었다. 은퇴하면 ${j.name} 일을 시작할 계획표를 냉장고에 붙였다.`, e: { st: { detail: 2 }, life: { happy: 4 } }, second: 1 },
    { t: '함께 공부한 늦깎이 동기들과 모임을 만든다', msg: '스무 살 동기도, 예순 살 동기도 있었다. 다 같이 꿈 이야기를 했다.', e: { life: { social: 5, happy: 3 } } }] };
  if (L.ok) return { icon: '📣', tag, title: `결과가 나왔어요. ${T.ok}! 어릴 적 꿈이 드디어 이루어졌어요`, choices: [
    { t: '은퇴 뒤에도 이 일을 제2의 직업으로 이어 간다', msg: `가족이 꽃다발을 들고 왔다. "${j.name} 됐네!" 그 말이 40년 동안 기다린 말 같았다.`, e: { life: { happy: 6 } }, second: 1 },
    { t: '같은 꿈을 가진 아이들에게 내 이야기를 들려준다', msg: '"꿈은 늦게 이뤄도 돼요." 모교 강당이 박수로 가득 찼다.', e: { st: { care: 2 }, life: { happy: 4, social: 3 } } }] };
  return { icon: '📣', tag, title: '결과 발표 날, 이번엔 내 이름이 없었어요. 그래도 준비한 시간은 그대로 남았어요', choices: [
    { t: '내년에 다시 도전한다', msg: '떨어진 까닭을 공책에 적었다. 내년 준비 계획이 벌써 세 쪽이다.', e: { st: { detail: 2 }, life: { happy: 2 } } },
    { t: '준비한 과정을 살려 취미로 즐겁게 이어 간다', msg: '대회는 끝났지만 꿈은 끝나지 않았다. 주말마다 그 일을 즐겼다.', e: { life: { happy: 5, health: 2 } } }] };
}
function ltEndTitle() {
  const L = ltS(), T = ltText(L.jid);
  return L.path === 'debut' ? (L.ok ? T.ok : T.no) : T.ends[LT_PATH.indexOf(L.path)];
}
wkPickEvent = (f => function () {
  const d = ltDue();
  if (d) { if (d === 'start') ltS().cur = null; S.wk.ev = 'lt'; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && w.ev === 'lt') { if (UI.ltCache) return UI.ltCache; return ltDef(); }
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk, L = ltS();
  if (w && w.ev === 'lt') {
    const d = ltDef(), c = d.choices[+i]; UI.ltCache = d;
    if (c) {
      if (!L.pend) {
        const s = L.cur || ltSrc()[0]; L.cur = null;
        if (c.k === 'keep') { L.skip = 1; L.kept = s.jid; S.log.push({ age: wkAge(), t: `🌅 ${job(s.jid).name}의 꿈을 추억으로 간직함` }); }
        else {
          Object.assign(L, { jid: s.jid, src: s.src, path: c.k, age: wkAge(), pend: { t: w.t + 2 } });
          if (c.k === 'debut') L.ok = Math.random() < ((S.stats[job(s.jid).main] || 0) >= 40 ? 0.8 : 0.6);
          S.log.push({ age: wkAge(), t: `🌅 어릴 적 꿈 ${job(s.jid).name}, 다시 시작: ${c.t}` });
        }
      } else {
        L.pend = null; L.end = ltEndTitle(); L.second = !!c.second; L.endAge = wkAge();
        const j = job(L.jid);
        S.log.push({ age: wkAge(), t: `🌅 뒤늦게 이룬 꿈: ${L.end}` });
        (S.shine = S.shine || []).push({ age: wkAge(), icon: '🌅', t: L.end, rare: 1 });
        if (typeof portAdd === 'function') portAdd(`🌅 ${L.end}`);
        if (typeof moment === 'function') moment('🌅', `뒤늦게 이룬 꿈: ${L.end}`, `${j.icon} ${j.name}의 꿈을 ${L.age}살에 다시 꺼냈어요. 꿈을 이루는 데 늦은 나이는 없어요.`);
        B.lates = B.lates || {}; B.lates[`${L.jid}:${L.path}`] = 1; saveBook();
      }
    }
    try { return f.apply(this, arguments); } finally { UI.ltCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
// 고르기 전엔 단서만
PHASES.wkEvent = (f => function () {
  let h = f.apply(this, arguments);
  const w = S.wk; if (!(w && w.ev === 'lt')) return h;
  wkEventDef().choices.forEach((c, i) => {
    const chips = (c.e.clue || []).map(x => `<span class="dp-clue">${x}</span>`).join('');
    const key = `data-a="wkChoose" data-v="${i}">`, a = h.indexOf(key); if (a < 0 || !chips) return;
    const b = h.indexOf('</button>', a); if (b < 0) return;
    h = h.slice(0, b) + `<span class="dp-clues small" style="display:block">${chips}</span>` + h.slice(b);
  });
  return h;
})(PHASES.wkEvent);

// 은퇴 뒤: 제2의 직업으로 이어 간 하루 (은퇴 후 네 번째 턴, 인생 2막 장면 사이)
const LT_RT_AT = 3;
rtStartTurn = (f => function () {
  const r = S.rt, L = S.late;
  if (r && L && L.second && !L.rtDone && r.t === LT_RT_AT && !(typeof rgDue === 'function' && rgDue())) {
    L.rtDone = true; S.rep = newRep(); S.phase = 'rtLate'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(rtStartTurn);
function ltRtDef() {
  const L = S.late, j = job(L.jid), T = ltText(L.jid);
  return { icon: j.icon, tag: `📌 ${L.endAge}살에 이룬 꿈: 「${L.end}」`, title: `은퇴 뒤, 제2의 직업 ${j.name}(으)로 일하는 하루예요. ${T.retire}`, choices: [
    { t: '이 일을 처음 시작하는 사람에게 내 방법을 알려 준다', e: { st: { care: 2 }, life: { happy: 4, social: 3 } }, msg: '"늦게 시작한 사람이 제일 잘 가르쳐요." 새로 온 사람이 내 공책을 베껴 갔다.' },
    { t: '하루하루를 사진과 글로 남겨 「늦게 핀 꿈 일기」를 만든다', e: { st: { creative: 2 }, life: { happy: 5 } }, msg: '일기는 손주에게 물려줄 책이 되었다.' }] };
}
PHASES.rtLate = function () {
  const d = ltRtDef();
  return `<div class="card event-card"><div class="back-tag">${esc(d.tag)}</div><div class="ic">${d.icon}</div><h2>${esc(d.title)}</h2>
    <div class="answer-list">${d.choices.map((c, i) => `<button class="choice" data-a="ltRt" data-v="${i}">${esc(c.t)}</button>`).join('')}</div></div>`;
};
ACTIONS.ltRt = function (v) {
  const d = ltRtDef(), c = d.choices[+v]; if (!c) return;
  applyEff(c.e, {});
  S.log.push({ age: rtAge(), t: `${d.icon} 제2의 직업 ${job(S.late.jid).name}(으)로 일한 하루` });
  UI.choiceReply = c.msg;
  rtStartTurn(); S.rep.msgs.push(`${d.icon} ${c.msg}`);
  save(); render();
};
// 은퇴 이야기 중 같은 타임캡슐·어릴 적 꿈 장면은 겹치지 않게
RT_EVENTS.forEach(e => {
  if (e.id === 'rt_capsule' || e.id === 'rt_childDream') {
    const c0 = e.cond, src = e.id === 'rt_capsule' ? 'capsule' : 'child';
    e.cond = () => !(S.late && S.late.end && S.late.src === src) && (!c0 || c0());
  }
});

// 칭호
TITLES.push({ id: 'lateDream', name: '다시 꺼낸 어릴 적 꿈', g: '희귀', hint: '40살이 넘어 어릴 적 꿈을 다시 시작해 끝까지 이어 감' });
TITLES.push({ id: 'lateDebut', name: '늦은 나이는 없다', g: '전설', hint: '40살이 넘어 어릴 적 꿈에 정식으로 도전해 해냄' });
titleChecks = (f => function (give) {
  f.apply(this, arguments);
  if (S.late && S.late.end) give('lateDream');
  if (S.late && S.late.end && S.late.path === 'debut' && S.late.ok) give('lateDebut');
})(titleChecks);

// 엔딩 카드·요약 카드·도감
function ltEndCard() {
  const L = S.late; if (!L || !L.end) return '';
  const j = job(L.jid), from = { capsule: '10살 타임캡슐에 적은', child: '일곱 살 때의', prev: '학생 때 접어 두었던', dream: '오래 품어 온' }[L.src];
  return `<div class="card tale-end lt-end"><h3>🌅 뒤늦게 이룬 꿈</h3><div class="te-title">${esc(L.end)}</div>
    <p>${from} ${j.icon} ${esc(j.name)}의 꿈을 ${L.age}살에 다시 꺼냈어요. ${L.second ? `은퇴한 뒤에는 그 일을 제2의 직업으로 이어 갔어요.` : '바쁜 하루 속에서도 꿈의 자리를 비워 두었어요.'} 꿈을 이루는 데 늦은 나이는 없어요.</p></div>`;
}
endingCard = (f => function () { return f.apply(this, arguments) + ltEndCard(); })(endingCard);
if (typeof lifeSummaryCard === 'function') lifeSummaryCard = (f => function () {
  const h = f.apply(this, arguments); if (!h || !S.late || !S.late.end) return h;
  return h.replace('<div class="ls-rows">', `<div class="ls-rows"><div class="ls-row"><span>🌅 뒤늦게 이룬 꿈</span><b>${esc(S.late.end)} (${S.late.age}살에 시작)</b></div>`);
})(lifeSummaryCard);
endingBook = (f => function () {
  const got = B.lates || {}, n = Object.keys(got).length, ids = JOBS.map(j => j.id);
  const rows = ids.filter(id => LT_PATH.some(p => got[`${id}:${p}`])).map(id => {
    const j = job(id), T = ltText(id);
    return `<div class="title-item got"><b>${j.icon} ${esc(j.name)}</b>${LT_PATH.map((p, i) => got[`${id}:${p}`] ? `🌅 ${esc(i < 3 ? T.ends[i] : T.ok)}` : '❔ ???').join('<br>')}</div>`;
  }).join('');
  return f.apply(this, arguments) + `<h3 style="margin-top:20px">🌅 뒤늦게 이룬 꿈 ${n} / ${ids.length * 4}</h3>
    <p class="muted" style="font-size:14px">40살이 넘어 어릴 적 꿈을 다시 꺼내면 취미·부업·다시 배우기·정식 도전 중 하나로 이어 갈 수 있어요.</p>
    ${rows ? `<div class="title-list">${rows}</div>` : '<p class="muted">아직 모은 뒤늦은 꿈이 없어요.</p>'}`;
})(endingBook);
