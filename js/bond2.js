// 친구·라이벌의 어른 인생과 재회, 인생 2막을 함께할 사람 (2026-12-17, Claude · 선생님이 정한 순서 4·5번)
// 인연 수첩(bond.js) 위에 얹는다.
//  1) 라이벌을 어른이 되어 다시 만날 때, 그 사이 그 사람에게 있었던 일(📒 수첩 소식)을 제목 위에 보여 준다.
//  2) "같이 해 볼래?"(wk_bondTogether): 38~55살, 가까운 옛 친구가 자기 일과 내 일을 합친 일을 제안한다.
//     고른 만큼 몇 해 뒤 그 일의 소식이 📮로 돌아온다(그 친구의 인생 기록에도 남는다).
//  3) 인생 2막(retire2.js) 프로젝트를 고르면 "누구와 함께할까?" — 수첩 속 사람 중 한 명(또는 혼자).
//     장면마다 그 사람이 곁에 있고, 마무리하면 엔딩에 "○○와 함께한 인생 2막".
// 상태: S.bond.together = { fi, k, idea, age }, S.rt.goal2.with = 사람 id | 'none'
'use strict';

// ---------- 1) 라이벌 재회에 그 사람의 인생 ----------
function bondLastNews(pid, since) {
  const p = S.bond && S.bond.p[pid]; if (!p) return null;
  const L = p.life.filter(x => !x.me && (since == null || x.age > since));
  return L.length ? L[L.length - 1] : null;
}
wkEventDef = (f => function () {
  const d = f.apply(this, arguments), w = S.wk;
  if (!w || typeof w.ev !== 'string' || !w.ev.startsWith('rv:') || !d || !S.rival) return d;
  try {
    bondNews(null); // 그 나이까지의 소식을 수첩에 먼저 옮긴다(피드에는 이미 나온 것)
    const prev = S.rival.picks.length ? S.rival.picks[S.rival.picks.length - 1].age : null, x = bondLastNews('rv', prev);
    if (x && !String(d.tag || '').includes('📒')) d.tag = `${d.tag ? d.tag + '<br>' : ''}📒 그 사이 ${S.rival.name}에게는: ${x.t.replace(/대요[.!]?.*$/, '대요')}`;
  } catch (e) {}
  return d;
})(wkEventDef);

// ---------- 2) 옛 친구와 함께 하는 일 ----------
const BT_IDEA = [
  { k: 'class', icon: '🏫', name: '동네 아이들을 위한 하루 직업 교실', news: '함께 연 하루 직업 교실에 왔던 아이가 편지를 보냈대요. 그 일을 꿈으로 정했대요.' },
  { k: 'fest', icon: '🎪', name: '동네 축제 체험 부스', news: '함께 꾸린 축제 부스가 해마다 열리는 동네 행사가 됐대요.' },
  { k: 'make', icon: '📗', name: '두 직업 이야기를 합친 작은 책', news: '함께 만든 작은 책이 동네 도서관 추천 책이 됐대요.' },
  { k: 'help', icon: '🤲', name: '두 사람 솜씨를 모은 봉사 모임', news: '함께 시작한 봉사 모임에 새 회원이 열 명 넘게 들어왔대요.' },
];
function btWho() {
  if (!S.bond || !S.bond.made || !S.wk) return null;
  const me = S.wk.job;
  const L = activeFriends().map(i => ({ i, p: S.bond.p['f' + i] })).filter(o => o.p && o.p.job && o.p.job !== me && S.friends[o.i].score >= 30);
  return L.length ? L.sort((a, b) => S.friends[b.i].score - S.friends[a.i].score)[0].i : null;
}
function btIdea() { const i = btWho(); return BT_IDEA[(i == null ? 0 : bondHash(S.friends[i].name + S.wk.job)) % BT_IDEA.length]; }
WK_EVENTS.push({
  id: 'wk_bondTogether', icon: '🤝', w: 6,
  get title() {
    const i = btWho(), f = i != null ? S.friends[i] : null, idea = btIdea();
    return f ? `${f.name}(${bondJobName(S.bond.p['f' + i].job)})에게서 연락이 왔어요. "네 일이랑 내 일을 합쳐서 ${idea.name}, 같이 해 볼래?"` : '옛 친구가 함께 일해 보자고 해요';
  },
  get tag() { const i = btWho(); return i != null ? `📒 인연 수첩 · 8살부터 알던 친구와 어른이 되어 함께 하는 일` : ''; },
  cond: () => wkAge() >= 38 && wkAge() <= 55 && !(S.bond && S.bond.together) && btWho() != null,
  friendPick: () => btWho(),
  choices: [
    { t: '주말마다 시간을 내서 처음부터 끝까지 함께 준비한다', e: { friend: 12, perf: 1, life: { happy: 4, social: 3, health: -2 } }, msg: '{friend}와(과) 몇 달 동안 주말을 함께 보냈다. 첫날, 둘이 동시에 "생각보다 잘됐다!"고 외쳤다.', bt: 2 },
    { t: '내 일이 필요한 부분만 맡아서 돕는다', e: { friend: 7, life: { happy: 3, social: 2 } }, msg: '내가 맡은 부분에 {friend}이(가) "역시 너한테 부탁하길 잘했어"라고 했다.', bt: 1 },
    { t: '지금은 바빠서, 대신 아는 사람을 소개해 주고 응원한다', e: { friend: 3, life: { social: 2 } }, msg: '{friend}이(가) 소개해 준 사람과 잘 해냈다며 고맙다고 사진을 보냈다.', bt: 0 },
  ],
});
if (typeof PACE_LIFE !== 'undefined') PACE_LIFE.push('wk_bondTogether');
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && w.ev === 'wk_bondTogether') {
    const ev = WK_EVENTS.find(e => e.id === 'wk_bondTogether'), c = ev.choices[+i], idea = btIdea(), fi = w.evFriend, age = wkAge();
    const r = f.apply(this, arguments);
    try {
      S.bond.together = { fi, k: c.bt, idea: idea.k, age };
      const p = S.bond.p['f' + fi];
      if (p) {
        p.life.push({ age, t: `${idea.icon} 나와 함께 ${idea.name}${['을(를) 응원했어요', '을(를) 열었어요', '을(를) 처음부터 끝까지 함께 만들었어요'][c.bt]}`, k: 'together', me: 1 });
        if (c.bt > 0) p.plan.push({ age: age + 2 + rnd(3), k: 'together', t: idea.news });
        p.plan.sort((x, y) => x.age - y.age);
      }
      if (c.bt === 2) { S.log.push({ age, t: `${idea.icon} ${S.friends[fi].name}와(과) ${idea.name}` }); (S.shine = S.shine || []).push({ age, icon: idea.icon, t: `옛 친구와 함께 연 ${idea.name}` }); }
    } catch (e) {}
    return r;
  }
  return f.apply(this, arguments);
})(wkChoose);

// ---------- 3) 인생 2막을 함께할 사람 ----------
const BW_TALK = {
  friend: ['"어릴 때 골목에서 놀던 것처럼 같이 하니까 시간 가는 줄 모르겠다!"', '"힘들면 말해. 이번엔 내가 더 할게."', '"우리 여덟 살 때 이런 날이 올 줄 알았을까?"'],
  desk: ['"1학년 때 지우개 나눠 쓰던 짝꿍이랑 또 짝이 됐네!"', '"힘들면 말해. 이번엔 내가 반 나눠 줄게."', '"우리 첫날 옆자리에 앉은 게 이렇게 길게 이어질 줄이야."'],
  rival: ['"이번엔 겨루지 말고 끝까지 같이 가 보자."', '"솔직히 말하면, 네가 있어서 여기까지 왔어."', '"처음 대회에서 만난 날부터 우린 같은 길이었네."'],
  sasu: ['"내가 처음 일 가르칠 때처럼, 이번엔 네가 날 이끌어 줘."', '"수첩에 적는 버릇은 여전하구나."', '"좋은 후배를 둔 덕에 늙어서도 신나네."'],
  junior: ['"선배님, 이번엔 제가 도울 차례예요."', '"선배님한테 배운 대로 했더니 금방 끝났어요!"', '"선배님이 처음 저를 맡아 주셔서 다행이었어요."'],
};
function bwPeople() {
  if (!S.bond) return [];
  return bondView().filter(v => !v.moved && v.close >= 25).sort((a, b) => b.close - a.close).slice(0, 3);
}
function bwOf() { const G = S.rt && S.rt.goal2; return G && G.with && G.with !== 'none' && S.bond ? S.bond.p[G.with] : null; }
ACTIONS.rgPick = (f => function (k) {
  const had = S.rt && S.rt.goal2, back = S.phase;
  f.apply(this, arguments);
  const G = S.rt && S.rt.goal2;
  if (had || !G || G.with !== undefined) return;
  if (!bwPeople().length) { G.with = 'none'; save(); return; }
  S.rt.bwBack = S.phase === 'rtGoal' ? back : S.phase; S.phase = 'rtBondWith'; save(); render();
})(ACTIONS.rgPick);
PHASES.rtBondWith = function () {
  const G = S.rt.goal2, g = RG[G.k], L = bwPeople();
  return `<div class="card event-card"><div class="back-tag">🌳 인생 2막 · ${g.icon} ${esc(rgFill(g.name))}</div><div class="ic">📒</div>
    <h2>이 일을 누구와 함께할까요? 인연 수첩을 펼쳤어요.</h2>
    <div class="answer-list">${L.map(v => `<button class="choice" data-a="bondWith" data-v="${v.pid}">${v.icon} ${esc(v.name)} <small>${v.role} · ${v.stageIcon} ${v.stage}${v.job ? ` · ${esc(v.job)}` : ''}</small></button>`).join('')}
    <button class="choice" data-a="bondWith" data-v="none">🌿 혼자서 내 속도로 해 볼래요</button></div></div>`;
};
ACTIONS.bondWith = function (v) {
  const r = S.rt, G = r && r.goal2; if (!G || G.with !== undefined) return;
  G.with = v === 'none' || !S.bond.p[v] ? 'none' : v;
  const p = bwOf();
  if (p) {
    p.life.push({ age: rtAge(), t: `🌳 나와 함께 인생 2막 「${rgFill(RG[G.k].name)}」을(를) 시작했어요`, k: 'with', me: 1 });
    S.rep.msgs.push(`📒 ${p.name}에게 전화했다. "${rgFill(RG[G.k].name)}? 좋아, 나도 할래!"`);
    UI.choiceReply = `${p.name}와(과) 함께 시작해요! 장면마다 곁에 있어요.`;
    S.log.push({ age: rtAge(), t: `🤝 ${p.name}와(과) 함께 인생 2막` });
  } else UI.choiceReply = '혼자서, 내 속도로 천천히 시작해요.';
  S.phase = r.bwBack || 'rtPlan'; r.bwBack = null;
  if (!PHASES[S.phase]) S.phase = 'rtPlan';
  save(); render();
};
PHASES.rtGoal = (f => function () {
  const h = f.apply(this, arguments), p = bwOf(), G = S.rt.goal2;
  if (!p || !G || G.end) return h;
  const k = BOND_KIND[p.kind], line = `<div class="back-tag bond-with">🤝 함께하는 사람: ${k.icon} ${esc(p.name)} — ${esc(BW_TALK[p.kind][Math.min(G.step, 2)])}</div>`;
  const i = h.indexOf('<div class="ic">');
  return i < 0 ? h : h.slice(0, i) + line + h.slice(i);
})(PHASES.rtGoal);
ACTIONS.rgStep = (f => function (v) {
  const p = bwOf(), G = S.rt && S.rt.goal2, step = G ? G.step : 0;
  f.apply(this, arguments);
  if (!p || !G) return;
  try {
    if (p.fi != null) addFriend(p.fi, 5); else p.close = Math.min(100, p.close + 5);
    const done = G.end;
    p.life.push({ age: rtAge(), t: done ? `🌳 함께한 인생 2막이 「${done}」(으)로 마무리됐어요` : `🌳 인생 2막 ${step + 1}번째 장면을 함께했어요`, k: 'with', me: 1 });
    S.rep.msgs.push(`🤝 ${p.name}: ${BW_TALK[p.kind][Math.min(step, 2)]}`);
    if (done) G.withEnd = p.name;
    save();
  } catch (e) {}
})(ACTIONS.rgStep);
endingCard = (f => function () {
  const h = f.apply(this, arguments), p = bwOf();
  if (!p) return h;
  return h.replace('<h3>🌳 나의 인생 2막</h3>', `<h3>🌳 나의 인생 2막 · 🤝 ${esc(p.name)}와(과) 함께</h3>`);
})(endingCard);
