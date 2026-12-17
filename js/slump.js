// ④ 직업별 전성기와 슬럼프 (2026-12-17, GPT 추가 개발 요청 4번)
// 다음 단계에 오른 뒤 오래(4턴 넘게) 멈춰 있으면 32~52살에 한 번 슬럼프가 온다.
// 슬럼프 동안은 성과가 절반만 쌓인다. 쉬기·다시 배우기·함께하기·새 방법·자리 옮기기 중 고르면
// 두 턴 뒤 📌 "두 번째 전성기"로 반드시 회복한다(나쁜 끝은 없음).

function slSport() { return S.flags && S.flags.sportBaseball ? '야구' : '축구'; }
// 대표 직업 5개: 슬럼프 장면, 다섯 가지 방법 문장, 두 번째 전성기 장면
const SL5 = {
  athlete: () => { const sp = slSport(), ball = sp === '야구' ? '방망이에 공이 잘 맞지 않아요' : '공이 발에 잘 붙지 않아요';
    return { scene: `요즘 경기에서 ${ball}. 몇 경기째 기록이 없고, 감독님이 교체 명단에 내 이름을 적었어요.`,
      acts: ['한 달 동안 공을 내려놓고 몸과 마음을 푹 쉰다', '예전 경기 영상을 보며 자세를 처음부터 다시 배운다', '젊은 후배와 짝을 지어 서로의 약점을 봐 준다', '새 자리(포지션)에서 뛰어 보는 훈련을 한다', '나를 더 필요로 하는 팀으로 옮길 방법을 알아본다'],
      peak: sp === '야구' ? '9회 말, 대타로 나간 내 방망이에서 끝내기 안타가 나왔어요!' : '후반 40분, 교체로 들어간 내가 결승골을 넣었어요!' }; },
  chef: () => ({ scene: '새 메뉴를 내도 손님 반응이 예전 같지 않아요. 단골손님이 "요즘 맛이 조금 달라진 것 같아요" 하고 말했어요.',
    acts: ['가게를 일주일 닫고 맛있는 집들을 손님으로 다니며 쉰다', '요리 학교 단기 과정에서 새 조리법을 배운다', '근처 농부·제빵사와 함께 새 메뉴를 만든다', '어릴 적 집밥을 내 방식으로 바꾼 메뉴를 시험한다', '새로운 주방에서 일할 자리를 알아본다'],
    peak: '새 메뉴가 입소문이 나서 가게 앞에 줄이 생겼어요. 단골손님이 "이 맛이에요!" 하고 웃었어요.' }),
  teacher: () => ({ scene: '같은 수업을 몇 년째 하다 보니 아이들 눈이 덜 반짝이는 것 같아요. 수업 준비가 예전처럼 설레지 않아요.',
    acts: ['방학 동안 휴대폰을 끄고 여행하며 푹 쉰다', '교사 연수에서 새 수업 방법을 배운다', '옆 반 선생님과 두 반이 함께하는 수업을 만든다', '아이들이 직접 문제를 내는 수업을 시험해 본다', '다른 학교로 옮겨 새 아이들을 만날 방법을 알아본다'],
    peak: '새 수업 날, 쉬는 시간 종이 울렸는데도 아이들이 "한 번만 더 해요!" 하고 외쳤어요.' }),
  gamedev: () => ({ scene: '몇 년 동안 만든 게임 사용자가 줄고 있어요. 새 아이디어 회의에서 내 의견이 자꾸 떨어져요.',
    acts: ['휴가를 내고 게임 대신 산책과 독서로 쉰다', '새 게임 엔진과 기술을 처음부터 다시 배운다', '디자이너·사운드 담당과 작은 실험 팀을 꾸린다', '사용자 의견 1,000개를 직접 읽고 거꾸로 생각해 본다', '다른 회사나 작은 팀으로 옮길 방법을 알아본다'],
    peak: '새 업데이트가 나간 날, 사용자가 다시 늘기 시작했어요. 게시판에 "이 게임 다시 살아났다!"라는 글이 올라왔어요.' }),
  webtoon: () => ({ scene: '연재 순위가 몇 달째 내려가고 있어요. 다음 화 콘티(그림 계획)가 하얀 종이로만 남아 있어요.',
    acts: ['휴재 공지를 올리고 한 달 동안 펜을 내려놓고 쉰다', '웹툰 아카데미에서 새 그림체와 연출을 배운다', '글 작가와 함께 새 작품을 만든다', '독자 댓글에서 본 이야기로 짧은 외전을 그려 본다', '다른 플랫폼으로 옮길 방법을 알아본다'],
    peak: '새 연재 첫 화에 댓글이 천 개 넘게 달렸어요. "작가님 돌아오셨다!"' }),
};
const SL_KEY = ['rest', 'learn', 'team', 'new', 'move'];
const SL_CLUE = [['🛌 쉼', '🕐 시간'], ['📚 배움', '💸 수강료'], ['🤝 사람', '👥 함께'], ['💡 새 생각', '🎲 모험'], ['🚚 새 자리', '🏢 새 사람']];
const SL_EFF = [
  { life: { health: 8, happy: 5 } },
  { cash: -2000000, st: { inquiry: 2 } },
  { st: { care: 1 }, life: { social: 5 } },
  { st: { creative: 3 } },
  { life: { happy: 3 } },
];
const SL_MSG = ['푹 쉬고 나니 다시 하고 싶은 마음이 조금씩 돌아왔다.', '오랜만의 공부가 낯설었지만, 머릿속에 새 길이 하나 생겼다.', '혼자 끙끙대던 문제가 함께 이야기하니 풀리기 시작했다.', '처음엔 어색했다. 그래도 해 보니 예전과 다른 느낌이 왔다.', '옮길 곳을 찾아보니 나를 반기는 곳이 생각보다 많았다.'];
function slText(jid) {
  if (SL5[jid]) return SL5[jid]();
  const j = wjob(jid), task = (typeof WK_TASKS !== 'undefined' && WK_TASKS[jid] && WK_TASKS[jid][0] && WK_TASKS[jid][0][0]) || '일';
  return { scene: `${j.name} 일을 한 지 오래됐어요. 요즘 ${task}이(가) 예전처럼 잘 풀리지 않고, 같은 자리에 오래 멈춰 있는 느낌이에요.`,
    acts: ['휴가를 내고 일 생각 없이 푹 쉰다', `${j.name} 일을 새로 배우는 교육 과정에 다닌다`, '다른 분야 사람과 함께 새 일을 해 본다', `${task}을(를) 늘 하던 방법과 거꾸로 해 본다`, '같은 일을 하는 다른 곳으로 옮길 방법을 알아본다'],
    peak: `오랜만에 ${task}에서 큰 칭찬을 받았어요. 동료들이 "요즘 정말 다시 날아다니네!" 하고 말했어요.` };
}
function slS() { const w = S.wk; return w.slump || (w.slump = {}); }
function slDue() {
  const w = S.wk; if (!w || w.paused || w.ev === 'second' || w.switchNow) return null;
  const L = slS();
  if (L.k != null && !L.done && w.t >= L.back) return 'back';
  if (L.k != null || S.flags.slumpDone) return null;
  if (w.lastUpT == null) w.lastUpT = w.t;
  const a = wkAge(), still = w.t - w.lastUpT;
  if (a < 32 || a > 52 || w.t < 5 || w.level >= 3 || still < 4) return null;
  // 판마다 한 번만 정함: 약 절반의 인생에만 슬럼프가 찾아온다(밸런스 검증 2026-12-17)
  if (L.roll == null) L.roll = Math.random() < 0.5;
  if (!L.roll) return null;
  return still >= 6 || Math.random() < 0.35 ? 'start' : null;
}
// 다음 단계에 오른 턴 기억(멈춘 시간 세기)
wkEndTurn = (f => function () {
  const w = S.wk, lv = w && w.level, j = w && w.job;
  const r = f.apply(this, arguments);
  if (S.wk && (S.wk.level !== lv || S.wk.job !== j)) S.wk.lastUpT = S.wk.t;
  return r;
})(wkEndTurn);
// 슬럼프 동안 성과는 절반
wkApply = (f => function (d) {
  const w = S.wk, L = w && w.slump;
  if (L && L.k != null && !L.done && d && d.perf > 0) d = Object.assign({}, d, { perf: d.perf * 0.5 });
  return f.apply(this, [d].concat([].slice.call(arguments, 1)));
})(wkApply);
function slDef() {
  const w = S.wk, L = slS(), T = slText(w.job), j = wjob(w.job);
  if (L.k != null) {
    const i = SL_KEY.indexOf(L.k);
    return { icon: '🌈', tag: `📌 ${L.age}살, 슬럼프 때 나는: ${T.acts[i]}`, title: `두 번째 전성기가 왔어요! ${T.peak}`, choices: [
      { t: '슬럼프를 이겨 낸 방법을 공책에 정리해 둔다', msg: '공책 첫 장에 적었다. "멈춘 것 같은 날에도 나는 자라고 있었다."', e: { perf: 3, st: { detail: 2 }, life: { happy: 5 } } },
      { t: '슬럼프에 빠진 후배에게 내 이야기를 들려준다', msg: '후배가 말했다. "선배도 그런 때가 있었어요? 힘이 나요."', e: { perf: 2, mentor: 1, st: { care: 2 }, life: { happy: 4, social: 3 } } }] };
  }
  return { icon: '🌧️', tag: (() => { const lv = typeof wkLevelName === 'function' ? wkLevelName() : ''; return `${j.icon} ${j.name}${lv && lv !== j.name ? ' · ' + lv : ''} · 같은 단계에서 오래 머무는 중`; })(), title: `슬럼프(일이 한동안 잘 안 풀리는 때)가 찾아왔어요. ${T.scene} 어떻게 이겨 내 볼까요?`,
    choices: T.acts.map((t, i) => ({ t, msg: SL_MSG[i], e: Object.assign({ clue: SL_CLUE[i] }, SL_EFF[i]), k: SL_KEY[i] })) };
}
wkPickEvent = (f => function () {
  const w = S.wk;
  if (w && w.slMove) { w.slMove = false; if (typeof WP !== 'undefined' && (WP[w.job] || []).length > 1 && typeof wpCur === 'function' && wpCur()) { w.ev = 'wpm'; S.phase = 'wkEvent'; save(); render(); return; } }
  const d = slDue();
  if (d) { w.ev = 'sl'; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && w.ev === 'sl') return UI.slCache || slDef();
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && w.ev === 'sl') {
    const L = slS(), d = slDef(), c = d.choices[+i]; UI.slCache = d;
    if (c) {
      if (L.k == null) {
        Object.assign(L, { k: c.k, age: wkAge(), back: w.t + 2, lv: w.level });
        S.flags.slumpDone = true;
        S.log.push({ age: wkAge(), t: `🌧️ 슬럼프: ${c.t}` });
        if (c.k === 'move') w.slMove = true;
      } else {
        L.done = true; L.peakAge = wkAge(); w.lastUpT = w.t;
        S.log.push({ age: wkAge(), t: '🌈 슬럼프를 이겨 내고 두 번째 전성기' });
        (S.shine = S.shine || []).push({ age: wkAge(), icon: '🌈', t: `${wjob(w.job).name} 두 번째 전성기` });
        if (typeof portAdd === 'function') portAdd(`🌈 슬럼프를 이겨 낸 두 번째 전성기 (${wkAge()}살)`);
        if (typeof moment === 'function') moment('🌈', '두 번째 전성기!', `${L.age}살에 찾아온 슬럼프를 이겨 냈어요. 멈춘 것 같은 날에도 나는 자라고 있었어요.`);
        S.peak2 = { age: wkAge(), from: L.age, k: L.k, job: w.job };
      }
    }
    try { return f.apply(this, arguments); } finally { UI.slCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
PHASES.wkEvent = (f => function () {
  let h = f.apply(this, arguments);
  const w = S.wk; if (!(w && w.ev === 'sl')) return h;
  wkEventDef().choices.forEach((c, i) => {
    const chips = (c.e.clue || []).map(x => `<span class="dp-clue">${x}</span>`).join('');
    const key = `data-a="wkChoose" data-v="${i}">`, a = h.indexOf(key); if (a < 0 || !chips) return;
    const b = h.indexOf('</button>', a); if (b < 0) return;
    h = h.slice(0, b) + `<span class="dp-clues small" style="display:block">${chips}</span>` + h.slice(b);
  });
  return h;
})(PHASES.wkEvent);
// 계획 화면 위 안내
PHASES.wkPlan = (f => function () {
  const h = f.apply(this, arguments), w = S.wk, L = w && w.slump;
  if (!L || L.k == null || L.done) return h;
  return `<div class="card" style="background:#eef3fb;border-left:5px solid #7a93c4;padding:10px 14px;margin-bottom:10px"><b>🌧️ 슬럼프를 지나는 중</b><br><small>요즘은 성과가 절반만 쌓여요. 내가 고른 방법(${esc(slText(w.job).acts[SL_KEY.indexOf(L.k)])})이 곧 힘이 될 거예요.</small></div>` + h;
})(PHASES.wkPlan);

// 칭호·요약 카드
TITLES.push({ id: 'secondPeak', name: '두 번째 전성기', g: '희귀', hint: '일하다 찾아온 슬럼프를 이겨 냄' });
titleChecks = (f => function (give) { f.apply(this, arguments); if (S.peak2) give('secondPeak'); })(titleChecks);
if (typeof lifeSummaryCard === 'function') lifeSummaryCard = (f => function () {
  const h = f.apply(this, arguments); if (!h || !S.peak2) return h;
  return h.replace('<div class="ls-rows">', `<div class="ls-rows"><div class="ls-row"><span>🌈 두 번째 전성기</span><b>${S.peak2.from}살 슬럼프 → ${S.peak2.age}살에 다시 날아오름</b></div>`);
})(lifeSummaryCard);
