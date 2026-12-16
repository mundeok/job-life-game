// 졸업식 날 (2026-12-16, 선생님 "시키지 않아도 다음 작업 쭉")
// 초등(13살 2학기)·중학교(16살 2학기)·고등학교(19살 2학기) 졸업 학기에 꼭 한 번: 친구들과 담임 선생님이
// 내 지난 선택을 기억해 쓴 롤링 페이퍼를 보고, 졸업 앨범에 남길 한마디를 고른다. 평소 이벤트도 그대로 나온다(extra).
// 초등 졸업 때 고른 한마디는 직업 생활 30~42살에 "졸업 앨범을 다시 펼친 날"로 돌아온다(📌).
const GD_AT = { 11: 'e', 17: 'm', 23: 'h' };
const GD_NAME = { e: '초등학교', m: '중학교', h: '고등학교' };
function gdS() { return S.grad || (S.grad = { used: [], pick: {}, back: false }); }
// 친구가 기억하는 나의 선택 (한 번 쓴 기억은 다음 졸업식엔 안 씀)
const GD_MEM = [
  ['hwTeach', '숙제 같이 풀어 줘서 고마웠어. 그때 그 문제, 나 아직도 풀 수 있어!'],
  ['studyBuddy', '같이 공부한 덕분에 시험 날 하나도 안 떨렸어.'],
  ['captain', '주장 하느라 고생 많았지? 네 덕분에 우리 팀이 끝까지 뛰었어.'],
  ['teamPlayer', '같이 뛴 그 경기, 나는 절대 못 잊어.'],
  ['catCare', '같이 돌본 길고양이, 이제 우리 동네 대장이 됐더라!'],
  ['broadcaster', '아침마다 방송부 네 목소리 들으면서 하루를 시작했어.'],
  ['inventor', '네 발명 공책 진짜 신기했어. 나중에 꼭 특허 내!'],
  ['letter', '네가 써 준 편지, 아직 필통 안에 있어.'],
  ['welcomer', '내가 처음 왔을 때 먼저 말 걸어 줘서 정말 고마웠어.'],
  ['neighborHelp', '동네 어르신들이 너 칭찬 엄청 하시더라.'],
  ['bugLover', '곤충 박사! 네 덕분에 이제 거미가 하나도 안 무서워.'],
  ['bilingual', '영어로 길 알려 주던 너, 진짜 멋있었어.'],
  ['grandpaTech', '할아버지께 휴대폰 알려 드린 이야기 듣고 나도 따라 했어.'],
];
const GD_TEACH = {
  body: '운동장에서 누구보다 힘차게 뛰던 아이', inquiry: '늘 "왜요?" 하고 손을 들던 아이', creative: '엉뚱하고 멋진 생각이 많던 아이',
  care: '친구가 속상해하면 제일 먼저 달려가던 아이', lead: '모둠이 흔들릴 때 앞장서던 아이', detail: '준비물을 한 번도 빠뜨리지 않던 아이',
};
function gdFriends() {
  const fr = (S.friends || []).map((f, i) => i).filter(i => !S.friends[i].moved);
  if (S.bf != null && fr.includes(S.bf)) { fr.splice(fr.indexOf(S.bf), 1); fr.unshift(S.bf); }
  return fr;
}
function gdTopAct() {
  let best = null, n = 0;
  for (const id in (S.counts || {})) { const a = actOf(id); if (a && S.counts[id] > n) { n = S.counts[id]; best = a; } }
  return best;
}
function gdNotes(key) {
  const G = gdS(), fr = gdFriends(), out = [], dn = S.dream ? job(S.dream).name : '';
  if (fr[0] != null) {
    const m = GD_MEM.find(([fl]) => S.flags[fl] && !G.used.includes(fl));
    let line;
    if (m) { G.used.push(m[0]); line = m[1]; }
    else {
      const a = gdTopAct(), alt = { e: '너랑 있으면 쉬는 시간이 제일 짧았어.', m: '중학교 3년 동안 네 옆자리가 제일 편했어.', h: '야간 자율 학습 끝나고 같이 먹던 컵라면 맛, 절대 못 잊을 거야.' }[key];
      if (a && !G.used.includes('act:' + a.id)) { G.used.push('act:' + a.id); line = `「${a.name}」 하면 바로 네가 떠올라! ${a.icon}`; } else line = alt;
    }
    out.push({ who: S.friends[fr[0]].name, t: line, fi: fr[0] });
  }
  if (fr[1] != null) {
    const f = S.friends[fr[1]], fd = f.dream ? job(f.dream).name : '';
    const next = { e: '중학교', m: '고등학교', h: '어른' }[key];
    const line = dn ? (fd && f.dream !== S.dream ? `나는 ${fd}, 너는 ${dn}! ${{ e: '10년 뒤에 꼭 서로 자랑하자.', m: '고등학교 가서도 우리 꿈 이야기 계속하자.', h: '어른이 돼서 만나면 꼭 명함 바꾸자!' }[key]}` : `${next}${key === 'h' ? '이 되어서도' : ' 가서도'} ${dn} 꿈 응원할게. 내가 첫 손님 할게!`)
      : '너는 뭘 해도 잘할 거야. 하고 싶은 거 찾으면 나한테 제일 먼저 알려 줘!';
    out.push({ who: f.name, t: line, fi: fr[1] });
  }
  // 선생님 말: 처음엔 가장 높은 힘, 다음 졸업식부턴 지난 졸업 뒤 가장 많이 자란 힘
  const ids = STATS.map(s => s.id).filter(id => S.stats[id] != null), prev = G.snap;
  const top = ids.sort((a, b) => prev ? (S.stats[b] - (prev[b] || 0)) - (S.stats[a] - (prev[a] || 0)) : S.stats[b] - S.stats[a])[0];
  G.snap = Object.assign({}, S.stats);
  out.push({ who: '담임 선생님', t: `${esc(S.name)}, 선생님은 너를 「${GD_TEACH[top] || '늘 웃던 아이'}」로 기억할게.` });
  return out;
}
function gdChoices(key) {
  const dn = S.dream ? job(S.dream).name : '';
  const C = {
    e: ['"중학교 가서도 우리 꼭 연락하자!"', dn ? `"${dn}, 꼭 될게. 10년 뒤에 확인해!"` : '"10년 뒤의 나야, 지금 뭐 하고 있니?"', '선생님께 감사 편지를 써서 몰래 책상에 둔다'],
    m: ['"고등학교가 달라도 방학마다 만나자!"', dn ? `"${dn}을(를) 향해 고등학교에서 한 걸음 더!"` : '"고등학교에서는 좋아하는 걸 꼭 찾을 거야!"', '후배들에게 동아리 공책을 물려준다'],
    h: ['"어디서 뭘 하든 1년에 한 번은 꼭 모이자!"', dn ? `"스무 살의 나에게: ${dn}, 포기하지 마!"` : '"스무 살의 나에게: 천천히 가도 괜찮아!"', '"선생님, 어른이 되면 꼭 찾아올게요!"'],
  }[key];
  const E = [{ life: { social: 5, happy: 2 } }, { dream: 2, life: { happy: 2 } }, { st: { care: 2 }, life: { happy: 3 } }];
  const M = ['친구들이 앨범 옆에 저마다 전화번호를 적어 주었어요.', '앨범에 적은 한마디를 소리 내어 읽으니 가슴이 두근거렸어요.', '졸업식이 끝나고 선생님이 내 이름을 부르며 꼭 안아 주셨어요.'];
  return C.map((t, i) => ({ t, e: E[i], msg: M[i] }));
}
function gdEvent(key) {
  return {
    id: 'grad_' + key, icon: '🎓', w: 1, once: true, must: true, extra: true, gd: key,
    cond: () => false,
    get title() { const n = S.school && S.school[key]; return `${n || GD_NAME[key]} 졸업식 날이에요! 졸업 앨범에 어떤 한마디를 남길까요?`; },
    get choices() { return gdChoices(key); },
  };
}
EVENTS.push(gdEvent('e'), gdEvent('m'), gdEvent('h'));
pickEvent = (f => function () {
  const key = GD_AT[S.turn];
  if (key && !S.seen['grad_' + key] && S.phase !== 'event') {
    const G = gdS(); G.notes = G.notes || {};
    if (!G.notes[key]) G.notes[key] = gdNotes(key);
    const fi = (G.notes[key][0] || {}).fi;
    S.cur = { kind: 'event', id: 'grad_' + key, friend: fi != null ? fi : 0 };
    S.seen['grad_' + key] = 1; S.lastEvent = 'grad_' + key;
    S.phase = 'event'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(pickEvent);
choose = (f => function (i) {
  const ev = S.cur && S.cur.kind === 'event' ? EVENTS.find(e => e.id === S.cur.id) : null;
  if (ev && ev.gd) {
    const G = gdS(), key = ev.gd, age = ageOf(S.turn), c = ev.choices[+i];
    G.pick[key] = { k: +i, age, dream: S.dream, t: c.t, school: (S.school && S.school[key]) || GD_NAME[key], fr: ((G.notes || {})[key] || []).filter(n => n.fi != null).map(n => n.fi) };
    if (+i === 0) ((G.notes || {})[key] || []).forEach(n => { if (n.fi != null) addFriend(n.fi, 3); });
    S.log.push({ age, t: `🎓 ${G.pick[key].school} 졸업 · 앨범에 남긴 말: ${c.t.replace(/"/g, '')}` });
  }
  return f.apply(this, arguments);
})(choose);
PHASES.event = (f => function () {
  const h = f.apply(this, arguments);
  const ev = S.cur && S.cur.kind === 'event' ? EVENTS.find(e => e.id === S.cur.id) : null;
  if (!ev || !ev.gd) return h;
  const notes = ((gdS().notes || {})[ev.gd]) || gdNotes(ev.gd);
  const paper = `<div class="gd-paper" style="background:#fffaf0;border:2px dashed #e6c88a;border-radius:14px;padding:10px 14px;margin:8px auto 12px;max-width:560px;text-align:left">
    <div style="font-weight:700;margin-bottom:6px">📜 롤링 페이퍼</div>
    ${notes.map(n => `<div style="margin:5px 0">✏️ <b>${esc(n.who)}</b>: ${n.t}</div>`).join('')}</div>`;
  const k = h.indexOf('</h2>');
  return k < 0 ? h : h.slice(0, k + 5) + paper + h.slice(k + 5);
})(PHASES.event);

// ---------- 직업 생활: 졸업 앨범을 다시 펼친 날 ----------
function gdBackDue() {
  const w = S.wk, G = S.grad; if (!w || w.paused || !G || G.back) return false;
  const p = G.pick && (G.pick.e || G.pick.m || G.pick.h); if (!p) return false;
  const a = wkAge(); return a >= 30 && a <= 42 && w.t >= 2 && Math.random() < 0.35;
}
function gdBackDef() {
  const G = S.grad, p = G.pick.e || G.pick.m || G.pick.h, yrs = wkAge() - p.age;
  const fn = (p.fr || []).map(i => S.friends[i] && S.friends[i].name).filter(Boolean);
  const f0 = fn[0] || '옛 친구', tag = `📌 ${p.age}살 ${p.school} 졸업 앨범에 나는: 「${p.t.replace(/"/g, '')}」`;
  const now = wjob(S.wk.job);
  if (p.k === 0) return { icon: '📒', tag, title: `이사하다 ${p.school} 졸업 앨범을 찾았어요. ${yrs}년 전 친구들이 적어 준 전화번호가 그대로예요`, choices: [
    { t: `롤링 페이퍼 맨 위에 있던 ${f0}에게 전화한다`, e: { life: { social: 6, happy: 4 } }, fr: 8, msg: `"설마 그 앨범 아직 갖고 있어?" ${f0}이(가) 한참을 웃었다. 다음 주에 만나기로 했다.` },
    { t: '앨범 사진을 찍어 옛 친구들에게 보낸다', e: { life: { social: 4, happy: 3 } }, msg: '휴대폰이 밤새 울렸다. 다들 그 시절 얼굴로 돌아가 있었다.' }] };
  if (p.k === 1) {
    const kept = !!p.dream && (S.wk.job === p.dream || (S.wk.jobs || []).includes(p.dream));
    if (kept) return { icon: '📒', tag, title: `${yrs}년 전 졸업 앨범에 적은 약속을 지켰어요. 지금 내 일은 ${now.icon} ${now.name}`, choices: [
      { t: `모교 ${p.school}에 찾아가 후배들에게 내 일을 들려준다`, e: { st: { lead: 2 }, life: { happy: 5 } }, msg: '맨 앞줄 아이가 손을 번쩍 들었다. "저도 앨범에 그렇게 쓸래요!"' },
      { t: '앨범 그 쪽에 오늘 날짜를 적고 "약속 지킴"이라고 쓴다', e: { life: { happy: 6 } }, msg: '삐뚤빼뚤한 어릴 적 글씨 옆에 어른 글씨가 나란히 놓였다.' }] };
    return { icon: '📒', tag, title: `졸업 앨범 속 나는 다른 꿈을 적었어요. 지금 내 일은 ${now.icon} ${now.name}`, choices: [
      { t: '그 꿈이 지금 내 일에 남긴 것을 하나씩 적어 본다', e: { st: { inquiry: 1, creative: 1 }, life: { happy: 5 } }, msg: '생각보다 많았다. 어릴 적 꿈은 사라진 게 아니라 내 안에 섞여 있었다.' },
      { t: '주말마다 그 꿈을 취미로 다시 시작해 본다', e: { life: { happy: 7, health: 1 } }, msg: '서툴러도 즐거웠다. 열세 살의 내가 박수를 쳐 주는 것 같았다.' }] };
  }
  return { icon: '📒', tag, title: `졸업 앨범을 보다가 소식을 들었어요. ${p.school} 담임 선생님이 올해 정년 퇴임을 하신대요`, choices: [
    { t: '퇴임식에 꽃다발을 들고 찾아간다', e: { st: { care: 2 }, life: { happy: 6, social: 3 } }, msg: '선생님이 내 이름을 바로 부르셨다. "편지 쓴 거, 선생님 아직 갖고 있어."' },
    { t: '그때처럼 손편지를 써서 보낸다', e: { st: { care: 1 }, life: { happy: 5 } }, msg: '며칠 뒤 답장이 왔다. 선생님 글씨는 그때와 똑같았다.' }] };
}
wkPickEvent = (f => function () {
  if (gdBackDue()) { S.wk.ev = 'gdb'; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && w.ev === 'gdb') return UI.gdCache || gdBackDef();
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && w.ev === 'gdb') {
    const def = gdBackDef(), c = def.choices[+i], G = S.grad, p = G.pick.e || G.pick.m || G.pick.h; UI.gdCache = def;
    G.back = true;
    if (c.fr && p.fr && p.fr[0] != null) addFriend(p.fr[0], c.fr);
    S.log.push({ age: wkAge(), t: '📌 졸업 앨범을 다시 펼친 날' });
    try { return f.apply(this, arguments); } finally { UI.gdCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
