// ⑦ 인생 중반의 큰 갈림길 (2026-12-17, GPT 추가 개발 요청 7번)
// 직업 생활 36~48살에 한 번 큰 제안이 온다: 친구의 창업·해외 근무·스카우트·부업·귀농 준비·가족 가게.
// 받아들이면 두 턴 뒤 📌 결과(잘될 수도, 문을 닫을 수도 있지만 늘 배운 것과 다음 길이 남음).
// 거절해도 두~세 턴 뒤 📰 그 제안의 뒷이야기가 들려온다(정답은 없다).

const CR_OVER = { athlete: '해외 리그 구단', chef: '해외 한식당', teacher: '해외 한국학교', gamedev: '해외 게임 회사', webtoon: '해외 웹툰 플랫폼' };
const CR = {
  startup: { icon: '🚀', title: f => `학교 친구 ${f}이(가) 회사를 차린대요. "네 ${'{job}'} 경험이 꼭 필요해. 같이 하자!" 2천만 원을 함께 넣고, 퇴근 뒤와 주말에 돕는 조건이에요.`,
    yes: ['2천만 원을 넣고 친구 회사에 함께한다', ['💸 2천만 원', '🎲 모험', '🤝 친구']], part: ['돈은 넣지 않고 조언만 해 주기로 한다', ['💬 조언', '🕐 조금']], no: ['지금 내 일에 집중하겠다고 정중히 거절한다', ['🏠 지금 자리']],
    cost: 20000000, ok: 0.45 },
  abroad: { icon: '✈️', title: f => `${'{over}'}에서 2년 동안 일해 볼 사람을 찾는대요. 월급은 더 많지만, 말도 음식도 낯선 곳이에요.`,
    yes: ['2년 동안 해외에서 일해 본다', ['✈️ 새 나라', '💰 더 많은 월급', '🏠 가족과 떨어짐']], part: ['짧은 연수(3개월)만 다녀온다', ['📚 연수', '🕐 짧게']], no: ['지금 사는 곳에 남는다', ['🏠 익숙함', '👪 가족 곁']], ok: 0.75 },
  scout: { icon: '📞', title: f => `다른 곳에서 나를 데려가고 싶대요. "월급을 20% 더 드릴게요. 대신 처음부터 새 사람들과 일해야 해요."`,
    yes: ['새 곳으로 옮긴다', ['💰 20% 더', '👥 새 동료', '🌱 적응']], part: ['지금 일터에 조건을 이야기해 본다', ['💬 대화', '🎲 모름']], no: ['지금 동료들과 계속 일한다', ['🤝 오래된 동료']], ok: 0.7 },
  side: { icon: '🌙', title: f => `내 일 솜씨를 보고 주말 부업을 맡아 달라는 연락이 왔어요. 돈은 더 벌지만 쉬는 날이 줄어요.`,
    yes: ['주말마다 부업을 한다', ['💰 돈', '🕐 쉬는 날 줄어듦', '💪 체력']], part: ['한 달에 한 번만 돕는다', ['💰 조금', '🕐 조금']], no: ['주말은 쉬고 가족과 보낸다', ['🛌 쉼', '👪 가족']], ok: 0.8 },
  farm: { icon: '🌾', title: f => `고향 ${'{home}'}에서 연락이 왔어요. "빈 밭이 있는데 내려와서 농사를 지어 보면 어때?" 도시 생활을 정리하고 귀농하는 사람도 늘고 있대요.`,
    yes: ['주말마다 고향에 내려가 귀농을 준비한다', ['🌾 흙', '🚌 먼 길', '🌱 새 삶']], part: ['도시 텃밭에서 먼저 연습해 본다', ['🌱 연습', '🏙️ 도시']], no: ['지금은 도시 생활을 이어 간다', ['🏙️ 익숙함']], ok: 0.7 },
  family: { icon: '🏪', title: f => `부모님이 오래 해 오신 가게를 이어받을 사람이 없대요. "네가 맡아 주면 좋겠구나." 내 일을 두고 가게를 맡을지 고민돼요.`,
    yes: ['주말과 저녁에 가게를 맡아 새롭게 꾸민다', ['🏪 가게', '👪 부모님', '🕐 바쁨']], part: ['가게 일을 배울 사람을 함께 찾아본다', ['🔍 찾기', '🤝 함께']], no: ['가게는 부모님 대에서 마무리하자고 말씀드린다', ['💬 대화', '🏠 지금 자리']], ok: 0.65 },
};
const CR_KEYS = Object.keys(CR);
function crS() { return S.cross || (S.cross = {}); }
function crFill(t) {
  const w = S.wk, j = wjob(w.job);
  return t.replace('{job}', j.name).replace('{over}', CR_OVER[w.job] || `해외 ${j.name} 일터`).replace('{home}', typeof placeShort === 'function' ? placeShort() : '고향');
}
function crDue() {
  const w = S.wk; if (!w || w.paused || w.ev === 'second' || w.switchNow) return null;
  const C = crS();
  if (C.k && !C.done && w.t >= C.back) return 'back';
  if (C.k) return null;
  const a = wkAge(); if (a < 36 || a > 48 || w.t < 5) return null;
  return a >= 46 || Math.random() < 0.3 ? 'start' : null;
}
function crDef() {
  const w = S.wk, C = crS();
  if (C.k && C.pick != null) return crBackDef();
  if (!C.k) { C.k = pick(CR_KEYS.filter(k => k !== 'abroad' || !(typeof wpAbroad === 'function' && wpAbroad()))); C.friend = pick(FRIEND_NAMES); }
  const O = CR[C.k];
  const opts = [['yes', O.yes], ['part', O.part], ['no', O.no]];
  return { icon: O.icon, tag: '🛤️ 인생 중반의 큰 갈림길 · 정답은 없어요', title: `${crFill(O.title(C.friend))} 어떻게 할까요?`,
    choices: opts.map(([k, [t, clue]]) => ({ t, k, msg: { yes: '큰 결심을 했다. 가슴이 두근거렸다.', part: '조금만 발을 담가 보기로 했다.', no: '지금 자리를 지키기로 했다. 그것도 용기였다.' }[k], e: { clue } })) };
}
// 받아들인 결과(📌) 또는 거절·조금만의 뒷이야기(📰)
function crBackDef() {
  const C = crS(), O = CR[C.k], f = C.friend, ok = C.ok, j = wjob(S.wk.job);
  const tag = `📌 ${C.age}살 때 나는: ${C.t}`;
  const T = {
    startup: { yes: [ok ? `${f}의 회사가 자리를 잡았어요! 넣은 돈이 세 배가 되었고, 회사는 직원 30명이 되었어요.` : `${f}의 회사는 2년 만에 문을 닫았어요. 넣은 돈은 거의 돌아오지 않았지만, 회사를 꾸리는 법을 몸으로 배웠어요.`],
      no: [ok ? `📰 ${f}의 회사가 크게 성공했다는 기사가 났어요. 그때 함께했다면 어땠을까요?` : `📰 ${f}의 회사가 문을 닫았다는 소식을 들었어요. ${f}이(가) "다시 해 볼 거야"라며 웃었대요.`] },
    abroad: { yes: [ok ? `2년의 해외 생활이 끝났어요. 말도 늘고, 그 나라 동료들과 평생 친구가 되었어요.` : `해외 생활은 생각보다 외롭고 힘들었어요. 1년 만에 돌아왔지만, 넓은 세상을 본 눈은 남았어요.`],
      no: [ok ? `📰 그때 해외로 간 동료가 그곳에서 크게 인정받았대요. 사진 속 동료가 행복해 보여요.` : `📰 그때 해외로 간 동료가 적응이 힘들어 일찍 돌아왔대요. "그래도 후회는 없다"고 하네요.`] },
    scout: { yes: [ok ? `새 일터에 적응했어요. 월급도 오르고, 새 동료들에게 많이 배웠어요.` : `새 일터는 생각과 많이 달랐어요. 처음 1년은 힘들었지만, 어디서든 일할 수 있다는 자신감이 생겼어요.`],
      no: [ok ? `📰 그 자리에 간 사람이 크게 자리 잡았대요. 내 자리에도 오래된 동료들의 믿음이 쌓여 있어요.` : `📰 그 일터가 크게 바뀌어 옮긴 사람들이 고생했대요. 남기로 한 결정이 마음을 편하게 해 줘요.`] },
    side: { yes: [ok ? `2년 동안 부업으로 모은 돈으로 비상금 통장이 든든해졌어요. 몸은 조금 지쳤어요.` : `부업과 본업을 함께 하다 몸살이 났어요. 부업을 줄이고 나서야 다시 힘이 났어요.`],
      no: [`📰 주말마다 쉬며 가족과 보낸 2년. 아이의 그림일기와 가족 사진첩이 두꺼워졌어요.`] },
    farm: { yes: [ok ? `고향 밭에서 첫 수확을 했어요! 동네 어르신들이 "제법인데?" 하고 웃으셨어요. 은퇴하면 이곳에서 살기로 했어요.` : `첫해 농사는 비 때문에 거의 망쳤어요. 그래도 어르신들께 배운 것이 많아 내년이 기대돼요.`],
      no: [`📰 고향 친구가 그 밭에서 스마트팜을 시작했대요. 언젠가 놀러 오라고 사진을 보내왔어요.`] },
    family: { yes: [ok ? `내 일 경험을 살려 가게를 새로 꾸몄어요. 젊은 손님이 늘고, 부모님이 가게 앞에서 사진을 찍으셨어요.` : `두 가지 일을 함께 하기가 너무 힘들었어요. 결국 가게를 배울 사람을 찾아 넘겼지만, 부모님은 "고맙다" 하셨어요.`],
      no: [`📰 부모님 가게 마지막 날, 단골손님들이 꽃을 들고 왔어요. 부모님이 "이렇게 마무리해서 좋다" 하셨어요.`] },
  }[C.k];
  const yes = C.pick === 'yes';
  const head = yes ? T.yes[0] : (C.pick === 'part' ? `${T.no[0].replace(/^📰 /, '📰 ')} 나는 그때 조금만 함께했어요.` : T.no[0]);
  return { icon: yes ? O.icon : '📰', tag: yes ? tag : `📰 ${C.age}살 때 고른 길: ${C.t}`, title: head, choices: yes ? [
    { t: ok ? '이 경험을 지금 내 일에 살린다' : '실패에서 배운 것을 공책에 정리한다', msg: ok ? `${j.name} 일에도 새 눈이 생겼다.` : '"실패 노트" 첫 장. 다음엔 무엇을 다르게 할지 적었다.', e: ok ? { perf: 2, st: { lead: 2 } } : { st: { detail: 3, inquiry: 1 }, life: { happy: 2 } } },
    { t: '같은 고민을 하는 후배에게 내 이야기를 들려준다', msg: '"잘되든 아니든, 해 본 사람의 이야기는 힘이 돼요." 후배가 고개를 끄덕였다.', e: { mentor: 1, st: { care: 2 }, life: { social: 3 } } }] : [
    { t: '그 소식에 진심으로 축하·응원 연락을 한다', msg: '"고마워, 너도 잘 지내지?" 오랜만에 긴 통화를 했다.', e: { life: { social: 4, happy: 3 } } },
    { t: '내가 고른 길에서 얻은 것을 하나씩 떠올려 본다', msg: '고르지 않은 길도, 고른 길도 다 내 인생이었다. 마음이 편해졌다.', e: { life: { happy: 5 }, st: { detail: 1 } } }] };
}
function crApplyPick(k) {
  const C = crS(), O = CR[C.k], w = S.wk;
  C.ok = Math.random() < (k === 'yes' ? O.ok : 0.5);
  if (k === 'yes') {
    if (C.k === 'startup') { const short = payFrom(O.cost); if (short > 0) S.wallet.debt = (S.wallet.debt || 0) + short; S.wallet.spent += O.cost; }
    if (C.k === 'abroad') { w.payBonus = (w.payBonus || 0) + 0.3; C.payUp = 0.3; addStat('inquiry', 3); addLife('social', -4); }
    if (C.k === 'scout') { w.payBonus = (w.payBonus || 0) + 0.2; w.perf = Math.max(0, w.perf - 2); }
    if (C.k === 'side') { addCash(8000000); S.wallet.received += 8000000; addLife('health', -5); }
    if (C.k === 'farm') { S.flags.farmPrep = true; addLife('happy', 3); addStat('inquiry', 1); }
    if (C.k === 'family') { addStat('lead', 2); addLife('health', -3); addLife('social', 3); }
  } else if (k === 'part') { addStat('detail', 1); addLife('happy', 1); if (C.k === 'side') addCash(2000000); }
}
wkPickEvent = (f => function () {
  const d = crDue();
  if (d) { S.wk.ev = 'cr'; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && w.ev === 'cr') return UI.crCache || crDef();
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk, C = crS();
  if (w && w.ev === 'cr') {
    const d = crDef(), c = d.choices[+i]; UI.crCache = d;
    if (c) {
      if (C.pick == null) {
        Object.assign(C, { pick: c.k, t: c.t, age: wkAge(), back: w.t + (c.k === 'yes' ? 2 : 3) });
        crApplyPick(c.k);
        S.log.push({ age: wkAge(), t: `${CR[C.k].icon} 인생 갈림길: ${c.t}` });
      } else {
        C.done = true;
        if (C.payUp) { w.payBonus = Math.max(0, (w.payBonus || 0) - C.payUp); C.payUp = 0; } // 해외 근무 끝
        if (C.pick === 'yes' && C.ok && C.k === 'startup') { addCash(60000000); S.wallet.received += 60000000; }
        S.log.push({ age: wkAge(), t: `${C.pick === 'yes' ? '📌' : '📰'} 갈림길 그 뒤: ${C.pick === 'yes' ? (C.ok ? '잘 풀렸다' : '어려웠지만 배웠다') : '고르지 않은 길의 소식'}` });
      }
    }
    try { return f.apply(this, arguments); } finally { UI.crCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
PHASES.wkEvent = (f => function () {
  let h = f.apply(this, arguments);
  const w = S.wk; if (!(w && w.ev === 'cr')) return h;
  wkEventDef().choices.forEach((c, i) => {
    const chips = ((c.e || {}).clue || []).map(x => `<span class="dp-clue">${x}</span>`).join('');
    const key = `data-a="wkChoose" data-v="${i}">`, a = h.indexOf(key); if (a < 0 || !chips) return;
    const b = h.indexOf('</button>', a); if (b < 0) return;
    h = h.slice(0, b) + `<span class="dp-clues small" style="display:block">${chips}</span>` + h.slice(b);
  });
  return h;
})(PHASES.wkEvent);
// 귀농을 준비했으면 은퇴 뒤 고향 카드가 먼저(이미 있는 은퇴 카드 hometown)
if (typeof legacyItems === 'function') legacyItems = (f => function () {
  const out = f.apply(this, arguments), C = S.cross;
  if (C && C.done) out.push(['🛤️', `${C.age}살의 갈림길`, `${esc(C.t)}${C.pick === 'yes' ? (C.ok ? ' → 잘 풀림' : ' → 어려웠지만 배움') : ''}`]);
  return out;
})(legacyItems);
