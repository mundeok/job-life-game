// 초희귀 인생 사건과 인생 요약 카드 (2026-12-15, GPT 재미 평가 제안 2·3번)
// - 한 판에 아주 드물게 인생이 흔들리는 사건이 생긴다(확률은 화면에 공개). 사건 뒤에는 꼭 새 선택이 이어지고,
//   고른 것이 다음 학기·다음 해에 사람·기회로 돌아온다(📌). 운으로 바로 성공하지 않고, 새 길이 열리기만 한다.
// - 엔딩 맨 위에 친구에게 보여 주고 싶은 "인생 요약 카드". 돈 액수는 넣지 않는다(돈은 순위가 아님).

// ---------- 확률(한 판에) ----------
const RARE_P = { viral: 0.05, scout: 0.03, abroad: 0.03, invent: 0.02, famous: 0.02, genius: 0.005 };
const RARE_NAME = {
  viral: '올린 영상이 갑자기 유명해짐', scout: '이름난 어른에게 발탁됨', abroad: '해외에서 특별한 제안',
  invent: '어린 시절 발명이 다시 빛남', famous: '잊고 지낸 친구가 유명해져 찾아옴', genius: '뒤늦게 찾은 세계적인 재능',
};
const rarePct = k => { const p = RARE_P[k] * 100; return p >= 1 ? `100판 중 ${Math.round(p)}판` : '1000판 중 5판'; };
function rareS() {
  if (!S.rare) {
    const R = { got: [] };
    for (const k in RARE_P) if (Math.random() < RARE_P[k]) R[k] = 1;
    R.viralAge = 13 + rnd(5); R.scoutAge = 15 + rnd(4);
    R.abroadAge = 28 + rnd(14); R.inventAge = 30 + rnd(16); R.famousAge = 30 + rnd(18); R.geniusAge = 35 + rnd(18);
    S.rare = R;
  }
  return S.rare;
}
function rareGot(k, line) {
  const R = rareS(); if (R.got.includes(k)) return;
  R.got.push(k);
  const age = rareAge();
  S.log.push({ age, t: `✨ ${RARE_NAME[k]}` });
  (S.shine = S.shine || []).push({ age, icon: '✨', t: RARE_NAME[k], rare: 1, line });
  if (typeof portAdd === 'function') portAdd(`✨ ${RARE_NAME[k]}`);
}
function rareAge() {
  return S.rt && typeof rtAge === 'function' ? rtAge() : S.wk && typeof wkAge === 'function' ? wkAge() : S.ya && typeof yaAge === 'function' ? yaAge() : ageOf(Math.max(0, S.turn));
}
const rareTag = k => `✨ 아주 드문 일 · ${rarePct(k)}쯤 생겨요`;

// ---------- 꿈에 맞는 말 ----------
function rareDreamJob() { return S.dream ? S.dream : S.childDream && S.childDream !== 'none' ? S.childDream : null; }
function viralWhat() {
  const jid = rareDreamJob();
  const by = {
    athlete: S.flags && S.flags.sportBaseball ? '야구공을 등 뒤로 받아 내는 묘기' : '공 리프팅 100개',
    chef: '냉장고에 남은 재료로 볶음밥 만들기', baker: '처음 구운 쿠키가 부풀어 오르는 모습', webtoon: '네 컷 만화를 한 번에 그리는 모습',
    animator: '공책 귀퉁이 그림이 움직이는 영상', idol: '거울 앞 춤 연습', actor: '혼자 1인 3역 하는 짧은 연극', gamer: '게임 연습 기록 정리',
    creator: '하루를 1분에 담은 브이로그', magician: '동전이 사라지는 마술', musician: '집에서 만든 짧은 노래', voice: '만화 주인공 목소리 흉내',
    pettrainer: '강아지가 하이파이브하는 모습', makeup: '할머니 얼굴에 해 드린 생일 화장', designer: '헌 옷으로 만든 가방', scientist: '부엌에서 한 화산 실험',
  }[jid];
  if (by) return by;
  const top = typeof topStat === 'function' ? topStat() : 'creative';
  return { body: '줄넘기 쌩쌩이 묘기', inquiry: '부엌에서 한 화산 실험', creative: '그림이 완성되는 과정 빨리 감기', care: '동생에게 동화책 읽어 주기', lead: '반 친구들과 만든 짧은 연극', detail: '블록으로 만든 작은 도시' }[top];
}
function scoutWho(jid) {
  return { athlete: '국가대표 출신 감독님', gamer: 'e스포츠 감독님', idol: '이름난 프로듀서님', actor: '영화감독님', musician: '이름난 음악 프로듀서님', chef: '이름난 셰프님', baker: '이름난 제과장님',
    webtoon: '인기 웹툰 작가님', animator: '애니메이션 감독님', novelist: '동화 작가님', designer: '패션 디자이너 선생님', astronaut: '우주항공 연구원님', pilot: '기장님' }[jid] || `이름난 ${job(jid).name} 선배님`;
}
function scoutWhere(jid) {
  return { athlete: '시 대회 결승', gamer: '청소년 게임 대회', idol: '지역 축제 무대', actor: '지역 축제 연극 무대', musician: '지역 축제 무대', chef: '지역 요리 체험 행사', baker: '지역 빵 축제',
    webtoon: '지역 만화 축제 부스', animator: '지역 영상 공모 상영회', novelist: '도서관 글쓰기 행사' }[jid] || '진로 박람회 체험 부스';
}
function scoutCamp(jid) {
  return { athlete: '훈련 캠프', gamer: '연습실', idol: '연습실', actor: '촬영장', musician: '녹음실', chef: '주방', baker: '빵 공방', webtoon: '작업실', animator: '작업실', novelist: '글쓰기 교실' }[jid] || '일터';
}

// ---------- 성장기(13~19살): 영상이 유명해짐, 발탁 ----------
const rTurnsSince = f => S.flagAt && S.flagAt[f] != null ? S.turn - S.flagAt[f] : -1;
const RARE_GROW = [
  { id: 'rViral', icon: '📱', must: true, once: true, w: 1, rare: 'viral',
    cond: s => !!rareS().viral && s.age >= rareS().viralAge && s.age <= 18,
    get title() { return `장난처럼 올린 "${viralWhat()}" 영상이 하룻밤 사이에 조회수 120만이 됐어요! 학교에 가니 모두 그 이야기뿐이에요. 어떻게 할까요?`; },
    choices: [
      { t: '"이참에 계속 올려 볼래. 숙제 끝나고 일주일에 한 번만."', e: { st: { creative: 3, lead: 2 }, life: { happy: 3 }, flag: 'rvGo', discover: 'creator' }, msg: '일주일에 한 번, 영상을 올리기로 했어요. 구독자가 하루에 천 명씩 늘었어요.' },
      { t: '"부모님과 상의해서 댓글은 닫고, 하던 연습을 그대로 할래."', e: { st: { detail: 2 }, life: { happy: 2 }, dream: 2, flag: 'rvCalm' }, msg: '댓글을 닫고 평소처럼 연습했어요. 마음이 편했어요.' },
      { t: '"{friend}랑 같이 찍어서 올리자! 혼자보다 재밌을 거야."', e: { life: { social: 4, happy: 2 }, friend: 6, flag: 'rvTeam' }, msg: '{friend}와(과) 둘이 채널을 만들었어요. 찍다가 웃느라 열 번은 다시 찍었어요.' },
    ] },
  { id: 'rViralGo', icon: '📱', must: true, once: true, back: true, w: 1,
    cond: s => !!s.flags.rvGo && rTurnsSince('rvGo') >= 1,
    title: '📌 지난 학기 나는 영상을 계속 올리기로 했어요. 구독자가 3만 명이 됐는데, 영상 만드느라 요즘 잠이 부족해요.',
    choices: [
      { t: '"한 달에 두 번으로 줄일래. 잠이 먼저야."', e: { life: { health: 4, happy: 2 }, flag: 'rvDone' }, msg: '올리는 날을 줄였더니 영상이 오히려 더 재밌어졌다는 댓글이 달렸어요.' },
      { t: '"편집 방법을 제대로 배워서 시간을 줄일래."', e: { st: { inquiry: 3, detail: 2 }, flag: 'rvDone' }, msg: '편집 강의를 듣고 세 시간 걸리던 편집을 한 시간에 끝냈어요.' },
      { t: '"응원 댓글을 단 아이에게 답장 영상을 만들어 줄래."', e: { st: { care: 3 }, life: { social: 3 }, flag: 'rvDone' }, msg: '답장 영상을 받은 아이가 "덕분에 나도 시작했어요!"라고 썼어요.' },
    ] },
  { id: 'rViralCalm', icon: '📱', must: true, once: true, back: true, w: 1,
    cond: s => !!s.flags.rvCalm && rTurnsSince('rvCalm') >= 1,
    get title() { const j = rareDreamJob(); return `📌 지난 학기 나는 하던 연습을 그대로 하기로 했어요. 그런데 그 영상을 본 진짜 ${j ? job(j).name : '어른'}이(가) 연락을 했어요. "하루 같이 지내 보지 않을래?"`; },
    choices: [
      { t: '"네! 가서 옆에서 하루 종일 지켜볼래요."', e: { dream: 5, life: { happy: 3 }, flag: 'rvDone' }, msg: '하루 동안 진짜 일터를 봤어요. 영상에선 안 보이던 준비가 훨씬 많았어요.' },
      { t: '"궁금한 걸 열 개 적어서 영상 통화로 여쭤볼래요."', e: { st: { inquiry: 3 }, dream: 3, flag: 'rvDone' }, msg: '열 개 질문에 하나하나 답해 주셨어요. 공책 두 쪽이 꽉 찼어요.' },
      { t: '"{friend}도 같이 가도 되는지 여쭤볼래요."', e: { life: { social: 3 }, friend: 4, dream: 3, flag: 'rvDone' }, msg: '{friend}와(과) 함께 갔어요. 돌아오는 버스에서 둘 다 말이 멈추지 않았어요.' },
    ] },
  { id: 'rViralTeam', icon: '📱', must: true, once: true, back: true, w: 1,
    cond: s => !!s.flags.rvTeam && rTurnsSince('rvTeam') >= 1, flagFriend: 'rvTeam',
    title: '📌 지난 학기 나는 {friend}와(과) 채널을 만들었어요. 학교 방송부가 우리 채널을 보고 "학교 소식 코너를 같이 만들자"고 해요.',
    choices: [
      { t: '"좋아! 우리가 학교 소식 코너를 맡을게."', e: { st: { lead: 3 }, life: { social: 3 }, discover: 'announcer', flag: 'rvDone' }, msg: '우리 코너가 점심 방송에 나갔어요. 선생님들도 챙겨 보신대요.' },
      { t: '"우리 채널은 그대로 두고, 촬영 방법만 알려 줄게."', e: { st: { care: 3 }, life: { happy: 2 }, flag: 'rvDone' }, msg: '방송부 후배들에게 찍는 법을 알려 줬어요. 가르치니 나도 더 알게 됐어요.' },
      { t: '"{friend}랑 이번 영상을 마지막으로 공부에 집중하자."', e: { st: { detail: 3 }, life: { health: 2 }, flag: 'rvDone' }, msg: '마지막 영상 제목은 "고마웠어요, 다음에 또 만나요!"였어요.' },
    ] },
  { id: 'rScout', icon: '🤝', must: true, once: true, w: 1, rare: 'scout',
    cond: s => !!rareS().scout && !!s.dream && s.age >= rareS().scoutAge && s.age <= 19,
    get title() { const j = S.dream; return `${scoutWhere(j)}에서 ${scoutWho(j)}이(가) 나를 한참 지켜보시더니 명함을 주셨어요. "방학 때 우리 ${scoutCamp(j)}에 와 볼래?"`; },
    choices: [
      { t: '"방학 내내 갈래요. 다른 계획은 잠깐 미룰게요."', e: { dream: 5, life: { health: -2 }, flag: 'rsCamp' }, msg: '방학 첫날부터 짐을 쌌어요. 가슴이 계속 두근거렸어요.' },
      { t: '"학교 공부랑 같이 할 수 있는지 먼저 메일로 여쭤볼게요."', e: { dream: 3, st: { detail: 2 }, flag: 'rsMail' }, msg: '"주말마다 와도 된다"는 답장이 왔어요.' },
      { t: '"부모님과 같이 찾아가서 이야기를 먼저 들어 볼게요."', e: { dream: 2, life: { social: 2, happy: 2 }, flag: 'rsParent' }, msg: '부모님과 함께 가서 궁금한 걸 다 여쭤봤어요. 부모님도 마음이 놓이신대요.' },
    ] },
  { id: 'rScoutB', icon: '🤝', must: true, once: true, back: true, w: 1,
    cond: s => !!(s.flags.rsCamp || s.flags.rsMail || s.flags.rsParent) && Math.max(rTurnsSince('rsCamp'), rTurnsSince('rsMail'), rTurnsSince('rsParent')) >= 1,
    get title() { const j = S.dream || 'office', how = S.flags.rsCamp ? '방학 내내' : S.flags.rsMail ? '주말마다' : '부모님과 함께'; return `📌 ${how} ${scoutCamp(j)}에 다녔어요. 마지막 날, ${scoutWho(j)}이(가) 물으셨어요. "앞으로 어떻게 하고 싶니?"`; },
    choices: [
      { t: '"나중에 진짜 도전할 때 추천서를 써 주실 수 있나요?"', e: { st: { lead: 2 }, flag: 'rsRec' }, msg: '"그때까지 오늘처럼만 해. 그럼 꼭 써 줄게."' },
      { t: '"제가 아직 부족한 게 뭔지 솔직하게 말씀해 주세요."', e: { dream: 4, life: { happy: -1 }, flag: 'rsRec' }, msg: '부족한 점 세 가지를 들었어요. 아팠지만 무엇을 할지 분명해졌어요.' },
      { t: '"제 친구 {friend}도 이 일을 좋아하는데, 같이 와도 될까요?"', e: { life: { social: 3 }, friend: 5, flag: 'rsRec' }, msg: '다음엔 {friend}와(과) 같이 오기로 했어요.' },
    ] },
];
EVENTS.push(...RARE_GROW);

// 사건을 만나면 기록
choose = (f => function (i) {
  const ev = S.cur && S.cur.kind === 'event' ? EVENTS.find(e => e.id === S.cur.id) : null;
  if (ev && ev.rare) rareGot(ev.rare, `${ageOf(S.turn)}살, ${RARE_NAME[ev.rare]}`);
  if (ev && ev.id === 'rScoutB') { const R = rareS(); R.rec = S.dream; R.recWho = scoutWho(S.dream); }
  return f.apply(this, arguments);
})(choose);

// 꿈 직업 도전: 발탁해 준 분의 추천(+2), 영상으로 생긴 응원(+1)
examInfo = (f => function (kind) {
  const r = f.apply(this, arguments);
  if (kind !== 'exam' || !S.rare) return r;
  if (S.rare.rec && r.jid === S.rare.rec) { r.bonus += 2; r.parts.push(`${S.rare.recWho}의 추천 2`); }
  if (S.flags.rvDone && r.jid === rareDreamJob()) { r.bonus += 1; r.parts.push('영상으로 만난 응원 1'); }
  return r;
})(examInfo);

// ---------- 직업 생활(28살~): 해외 제안, 발명, 유명해진 친구, 뒤늦은 재능 ----------
function abroadPlace(jid) {
  return { athlete: '유럽 리그 구단', gamer: '해외 프로팀', chef: '프랑스 파리의 식당', baker: '일본 도쿄의 빵집', doctor: '해외 의료 봉사 병원', nurse: '해외 의료 봉사 병원',
    teacher: '해외 한국학교', idol: '해외 공연 기획사', actor: '해외 영화 제작사', webtoon: '해외 만화 출판사', animator: '해외 애니메이션 스튜디오',
    astronaut: '국제 우주 연구 기관', pilot: '해외 항공사', attendant: '해외 항공사', climate: '국제 기후 기구', architect: '해외 건축 사무소' }[jid] || `해외에 있는 ${wjob(jid).name} 일터`;
}
function inventThing() {
  if (S.rocket) return `과학의 달에 ${S.rocket.best || S.rocket.first || 30}m를 날렸던 물로켓 날개 모양`;
  if (S.flags.inventor) return '초등학교 발명대회에 냈던 발명 아이디어';
  return '초등학생 때 공책 맨 뒤에 그려 둔 "이런 게 있으면 좋겠다" 그림';
}
function famousFriendIdx() {
  const fs = S.friends.map((f, i) => ({ f, i })).filter(x => !x.f.moved);
  if (!fs.length) return null;
  return fs.sort((a, b) => a.f.score - b.f.score)[0].i;
}
function geniusStat() {
  const main = wjob(S.wk.job) && wjob(S.wk.job).main;
  return pick(STATS.map(x => x.id).filter(k => k !== main && k !== S.talent));
}
const RW = (t, clue, e, msg, k) => ({ t, e: Object.assign({}, e, { clue }), msg, k });
const RARE_WORK = {
  abroad: {
    icon: '✈️', due: R => wkAge() >= R.abroadAge && wkAge() <= 45 && !S.wk.paused && !(typeof wpAbroad === 'function' && wpAbroad()),
    title: () => `${abroadPlace(S.wk.job)}에서 연락이 왔어요. "당신의 일을 봤어요. 우리와 2년 동안 함께 일해 보지 않을래요?"`,
    opts: () => [
      RW('"가 볼래요. 낯설어도 2년이면 많이 배울 거예요."', ['✈️ 2년', '🌏 낯선 곳'], { perf: 3, skill: 1, st: { inquiry: 2 }, life: { happy: 2, social: -2 } }, '짐을 싸서 떠났다. 첫 석 달은 말이 안 통해 손짓으로 일했다.', 'go'),
      RW('"석 달만 짧게 다녀올게요. 여기 일도 소중해서요."', ['🕐 석 달', '🏠 돌아올 곳'], { perf: 1, skill: 1, life: { happy: 2 } }, '석 달 동안 그곳의 일하는 방식을 공책 한 권에 적어 왔다.', 'short'),
      RW('"저는 여기 남을게요. 대신 그쪽 동료를 우리 일터에 초대하고 싶어요."', ['👫 초대', '🏠 여기서'], { life: { social: 3 }, mentor: 1 }, '초대한 동료가 한 달 동안 우리 일터에 머물렀다.', 'invite'),
    ],
    back: k => ({
      title: { go: '📌 2년 전 나는 해외로 떠났어요. 이제 돌아갈 때예요. 그곳 사람들이 "더 있어 달라"고 해요.',
        short: '📌 석 달 동안 해외에서 배워 온 방법을 우리 일터에 써 볼 때예요. 동료들은 반신반의해요.',
        invite: '📌 초대했던 해외 동료가 고향에 돌아가 편지를 보냈어요. "이번엔 우리가 함께 큰일을 해 보자!"' }[k],
      opts: [
        RW(k === 'go' ? '"고마워요. 하지만 배운 걸 고향에 나누러 돌아갈래요."' : '"작게 한 번 해 보고 결과를 보여 줄게요."', ['🏠 나누기', '📋 작게 먼저'], { perf: 2, mentor: 1, st: { lead: 2 } }, '배워 온 방법을 작게 시작했더니, 동료들이 하나둘 따라 했다.'),
        RW(k === 'go' ? '"1년만 더 있을게요. 아직 배울 게 남았어요."' : '"그쪽과 함께하는 일을 만들어 볼래요."', ['🌏 함께', '🕐 1년 더'], { perf: 2, skill: 1, payBonus: 0.1, life: { social: -1 } }, '두 나라를 잇는 일을 하나 맡게 됐다. 월급도 조금 올랐다.'),
        RW('"이 이야기를 후배들에게 들려주는 자리를 만들래요."', ['🎤 이야기', '👫 후배'], { mentor: 1, st: { care: 2 }, life: { happy: 3 } }, '후배들 앞에서 낯선 곳에서 일한 이야기를 했다. 질문이 끝나지 않았다.'),
      ],
    }),
  },
  invent: {
    icon: '💡', due: R => wkAge() >= R.inventAge && wkAge() <= 52,
    title: () => `한 회사에서 연락이 왔어요. ${inventThing()}을(를) 우연히 보고, 진짜 물건으로 만들고 싶대요!`,
    opts: () => [
      RW('"아이디어를 회사에 넘길게요. 대신 만든 사람으로 제 이름을 넣어 주세요."', ['📄 계약', '🏷️ 내 이름'], { cash: 30000000, life: { happy: 3 } }, `아이디어 값으로 ${won(30000000)}을 받았다. 설명서 맨 뒤에 내 이름이 들어갔다.`, 'sell'),
      RW('"주말마다 같이 만들어 볼래요. 제 손으로 끝까지 해 보고 싶어요."', ['🛠️ 주말', '🧪 시제품'], { st: { inquiry: 3, body: 2 }, life: { health: -2, happy: 3 } }, '주말마다 공장에 가서 시제품을 만들었다. 열두 번 고쳤다.', 'make'),
      RW('"모교 아이들에게 이 아이디어를 선물할래요. 아이들이 더 키워 주면 좋겠어요."', ['🏫 모교', '🎁 선물'], { st: { care: 3 }, life: { social: 3, happy: 2 } }, '{school}에 아이디어 공책을 보냈다. 교장 선생님이 직접 전화를 주셨다.', 'gift'),
    ],
    back: k => ({
      title: { sell: '📌 내가 넘긴 아이디어로 만든 물건이 가게에 나왔어요. 상자에 내 이름이 작게 적혀 있어요.',
        make: '📌 열두 번 고친 시제품이 드디어 완성됐어요. 회사에서 "이제 많이 만들어 팔자"고 해요.',
        gift: '📌 모교 아이들이 내 아이디어로 발명대회에 나가 상을 받았대요. 아이들이 나를 초대했어요.' }[k],
      opts: [
        RW('"그 물건을 사서 제 어릴 적 공책 옆에 나란히 둘래요."', ['📓 공책', '🖼️ 추억'], { life: { happy: 4 } }, '어릴 적 공책과 완성된 물건을 나란히 놓고 한참 바라봤다.'),
        RW('"다음 아이디어도 생겼어요. 이번엔 처음부터 같이 만들어요."', ['💡 다음 것', '🛠️ 같이'], { st: { creative: 3, inquiry: 2 }, perf: 1 }, '두 번째 아이디어 공책을 새로 펼쳤다.'),
        RW('"아이들 앞에서 \'공책 맨 뒤 그림\' 이야기를 해 줄래요."', ['🏫 강연', '👧 아이들'], { mentor: 1, st: { care: 2 }, life: { social: 3 } }, '"여러분 공책 맨 뒤에도 미래가 있어요." 아이들이 공책을 뒤집어 봤다.'),
      ],
    }),
  },
  famous: {
    icon: '🌟', due: R => wkAge() >= R.famousAge && wkAge() <= 55 && famousFriendIdx() != null,
    pick: () => famousFriendIdx(),
    title: () => `오랫동안 연락이 끊겼던 {friend}이(가) 이름난 {fjob}이(가) 되어 TV에 나왔어요. 인터뷰에서 "초등학교 때 나를 처음 믿어 준 친구"라며 내 이름을 말했어요!`,
    opts: () => [
      RW('"바로 연락해서 만나자고 할래. 할 이야기가 너무 많아."', ['☕ 만나기', '📞 연락'], { life: { happy: 4, social: 4 }, friend: 15 }, '{friend}와(과) 밤늦게까지 이야기했다. 30년이 하루 같았다.', 'meet'),
      RW('"축하 메시지만 짧게 보낼래. 바쁠 테니까."', ['💌 메시지', '🕐 짧게'], { life: { happy: 2 }, friend: 6 }, '"고마워, 너도 잘 지내지?" 짧은 답장이 왔다.', 'msg'),
      RW('"내 일터에 초대해서 함께할 수 있는 일을 찾아볼래."', ['🤝 함께', '💼 내 일터'], { perf: 2, life: { social: 3 }, friend: 10 }, '{friend}이(가) 내 일터에 와서 동료들과 사진을 찍었다.', 'work'),
    ],
    back: k => ({
      title: { meet: '📌 다시 만난 {friend}이(가) 제안했어요. "우리 어릴 때 꿈 이야기, 같이 무언가로 만들어 볼래?"',
        msg: '📌 {friend}이(가) 동창회에 온대요. 모두 나에게 "그때 무슨 일이 있었던 거야?" 하고 물어요.',
        work: '📌 {friend}와(과) 함께한 일이 소문이 나서, 다른 곳에서도 같이 해 달라는 부탁이 왔어요.' }[k],
      opts: [
        RW('"좋아! 어린이들을 위한 진로 강연을 둘이 같이 하자."', ['🎤 강연', '👫 둘이서'], { mentor: 1, life: { social: 3, happy: 3 }, friend: 5 }, '둘이 모교에서 강연을 했다. "우리도 여러분 자리에 앉아 있었어요."'),
        RW('"초등학교 때 이야기를 솔직하게 들려줄게."', ['📖 옛이야기', '😊 웃음'], { life: { happy: 4, social: 2 }, friend: 4 }, '그날 이야기를 하자 모두 웃었다. {friend}이(가) 조금 울었다.'),
        RW('"이번엔 내가 {friend}을(를) 도울 차례야."', ['🙌 돕기', '🤝 함께'], { perf: 1, st: { care: 3 }, friend: 6 }, '{friend}의 일을 주말마다 도왔다. 서로의 일을 더 잘 알게 됐다.'),
      ],
    }),
  },
  genius: {
    icon: '💎', due: R => wkAge() >= R.geniusAge && wkAge() <= 58,
    title: () => { const R = rareS(); R.gStat = R.gStat || geniusStat(); const st = STATS.find(x => x.id === R.gStat);
      const where = { body: '동네 마라톤 대회', inquiry: '퇴근길 퍼즐 대회', creative: '주민 센터 그림 교실', care: '봉사 단체 상담 교육', lead: '아파트 주민 회의', detail: '동네 모형 만들기 대회' }[R.gStat];
      return `${wkAge()}살, ${where}에 재미로 나갔다가 모두가 깜짝 놀랐어요. 전문가가 "${st.name} 쪽에 세계적인 재능이 숨어 있었네요!"라고 해요.`; },
    opts: () => [
      RW('"취미로 즐겁게 키워 볼래요. 지금 일도 좋으니까요."', ['🎈 취미', '😊 즐겁게'], { life: { happy: 4 } }, '주말마다 그 재능을 키웠다. 나이는 상관없었다.', 'hobby'),
      RW('"이 재능으로 새 길을 걸어 볼래요. 늦은 때란 없어요."', ['🔀 새 길', '🌱 처음부터'], { life: { happy: 2 }, switchJob: true }, '새 길을 찾아보기로 했다. 가슴이 다시 뛰었다.', 'new'),
      RW('"나처럼 늦게 재능을 찾는 사람을 돕는 모임을 만들래요."', ['👫 모임', '🙌 나누기'], { mentor: 1, st: { care: 2, lead: 2 }, life: { social: 3 } }, '"늦게 핀 꽃 모임"을 만들었다. 첫날 열두 명이 왔다.', 'club'),
    ],
    back: k => ({
      title: '📌 재능을 찾은 지 한 해가 지났어요. 세계 대회 아마추어 부문에서 초대장이 왔어요.',
      opts: [
        RW('"나가 볼래요. 결과보다 그 무대에 서 보고 싶어요."', ['🌏 세계 대회', '🎟️ 초대장'], { life: { happy: 5 }, st: { lead: 2 } }, '세계 대회 무대에 섰다. 관중석에서 가족이 손을 흔들었다.'),
        RW('"이번엔 구경만 하고, 내년을 준비할래요."', ['👀 구경', '📅 내년'], { st: { detail: 2, inquiry: 2 } }, '세계 대회를 보며 공책에 배울 점을 빼곡히 적었다.'),
        RW('"초대장을 우리 모임 막내에게 양보할래요."', ['🎁 양보', '👫 막내'], { st: { care: 3 }, life: { social: 4 } }, '막내가 무대에서 내 쪽을 보며 웃었다.'),
      ],
    }),
  },
};
const RARE_WORK_ORDER = ['abroad', 'invent', 'famous', 'genius'];
function rareWorkDue() {
  const R = rareS(), w = S.wk;
  if (R.pend && w.t >= R.pend.t) return 'back';
  if (R.pend) return null;
  for (const k of RARE_WORK_ORDER) if (R[k] && !R.got.includes(k)) { try { if (RARE_WORK[k].due(R)) return k; } catch (e) {} }
  return null;
}
function rareWorkDef(id) {
  const R = rareS();
  if (id === 'back') { const W = RARE_WORK[R.pend.k], b = W.back(R.pend.c); return { icon: W.icon, title: b.title, opts: b.opts, tag: `📌 그 뒤 이야기: ${R.pend.text.replace(/^"|"$/g, '')}` }; }
  const W = RARE_WORK[id]; return { icon: W.icon, title: W.title(), opts: W.opts(), tag: rareTag(id) };
}
wkPickEvent = (f => function () {
  const w = S.wk;
  if (w && !w.switchNow && !(w.ev === 'second')) {
    const id = rareWorkDue();
    if (id) {
      const R = rareS();
      if (id === 'back' && R.pend.fr != null) w.evFriend = R.pend.fr;
      else if (id !== 'back' && RARE_WORK[id].pick) { const fr = RARE_WORK[id].pick(); if (fr != null) w.evFriend = fr; }
      else w.evFriend = activeFriends().length ? pick(activeFriends()) : 0;
      w.ev = 'rare:' + id; S.phase = 'wkEvent'; save(); render(); return;
    }
  }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('rare:')) {
    if (UI.rareCache && UI.rareCache.ev === w.ev) return UI.rareCache.def;
    const d = rareWorkDef(w.ev.slice(5));
    const def = { icon: d.icon, title: d.title, tag: d.tag, choices: d.opts.map(o => ({ t: o.t, e: o.e, msg: o.msg, k: o.k })) };
    UI.rareView = { ev: w.ev, def };
    return def;
  }
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('rare:')) {
    const id = w.ev.slice(5), R = rareS();
    const def = UI.rareView && UI.rareView.ev === w.ev ? UI.rareView.def : wkEventDef();
    UI.rareCache = { ev: w.ev, def };
    const c = def.choices[i];
    if (c) {
      if (id === 'back') R.pend = null;
      else { rareGot(id, `${wkAge()}살, ${RARE_NAME[id]}`); R.pend = { k: id, c: c.k, t: w.t + 1, text: c.t, fr: w.evFriend }; }
      if (c.e.payBonus) w.payBonus = (w.payBonus || 0) + c.e.payBonus;
      if (id === 'genius' && !S.lateGenius) { S.lateGenius = R.gStat; }
    }
    try { return f.apply(this, arguments); } finally { UI.rareCache = null; UI.rareView = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
// 화면: 단서 칩
PHASES.wkEvent = (f => function () {
  let h = f.apply(this, arguments);
  const w = S.wk;
  if (!(w && typeof w.ev === 'string' && w.ev.startsWith('rare:'))) return h;
  const d = wkEventDef();
  h = h.replace('<div class="card event-card">', '<div class="card event-card rare-card">');
  d.choices.forEach((c, i) => {
    const chips = (c.e.clue || []).map(x => `<span class="dp-clue">${x}</span>`).join('');
    if (!chips) return;
    const key = `data-a="wkChoose" data-v="${i}">`, a = h.indexOf(key); if (a < 0) return;
    const b = h.indexOf('</button>', a); if (b < 0) return;
    h = h.slice(0, b) + `<span class="dp-clues small" style="display:block">${chips}</span>` + h.slice(b);
  });
  return h;
})(PHASES.wkEvent);
// 성장기 화면: 드문 사건은 금빛 카드
PHASES.event = (f => function () {
  const h = f.apply(this, arguments);
  const ev = S.cur && S.cur.kind === 'event' ? EVENTS.find(e => e.id === S.cur.id) : null;
  if (!ev || !ev.rare) return h;
  const h2 = h.replace('card event-card', 'card event-card rare-card');
  const i2 = h2.indexOf('<div class="ic">');
  return i2 < 0 ? h2 : h2.slice(0, i2) + `<div class="back-tag rare-tag">${rareTag(ev.rare)}</div>` + h2.slice(i2);
})(PHASES.event);
// 뒤늦게 찾은 재능은 1.5배로 자란다
mult = (f => function (stat) { const m = f.apply(this, arguments); return S && S.lateGenius === stat ? m * 1.5 : m; })(mult);

// 칭호
TITLES.push({ id: 'miracle', name: '기적 같은 하루', g: '희귀', hint: '아주 드문 인생 사건을 겪음' });
titleChecks = (f => function (give) { f.apply(this, arguments); if (S.rare && S.rare.got && S.rare.got.length) give('miracle'); })(titleChecks);

// ---------- 빛나는 순간 기록(요약 카드용) ----------
moment = (f => function (icon, title, sub, chapter) {
  if (!chapter) (S.shine = S.shine || []).push({ age: rareAge(), icon, t: title });
  return f.apply(this, arguments);
})(moment);

// ---------- 인생 요약 카드 ----------
const TITLE_RANK = { '전설': 4, '숨은': 3, '희귀': 2, '일반': 1 };
function lifeNickname() {
  if (S.ending) { const e = HIDDEN_ENDINGS.find(x => x.id === S.ending); if (e) return `${e.icon} ${e.name}`; }
  const ts = (S.titles || []).map(id => TITLES.find(t => t.id === id)).filter(Boolean).sort((a, b) => TITLE_RANK[b.g] - TITLE_RANK[a.g]);
  if (ts[0]) return `🏅 ${ts[0].name}`;
  return '🌱 나만의 길을 걸은 사람';
}
function shineMoment() {
  const list = S.shine || [];
  const best = list.find(x => x.rare) || list.find(x => /꿈|합격|올림픽|대통령|첫 직업|금/.test(x.t)) || list[list.length - 1];
  return best;
}
function startLine() {
  const dj = S.dream ? job(S.dream) : null;
  if (!dj) return '';
  const age = S.dreamTurn != null ? ageOf(S.dreamTurn) : 11;
  const did = S.wk && S.wk.jobs.includes(dj.id);
  return did ? `${age}살, ${dj.icon} ${dj.name}을(를) 꿈으로 정한 그날이 모든 것의 시작이었어요.`
    : `${age}살에 꿈꾼 ${dj.icon} ${dj.name}과(와) 다른 길을 걸었지만, 그 꿈을 향해 달린 시간이 지금의 나를 만들었어요.`;
}
function lifeSummaryCard() {
  if (!S.rt || !S.wk) return '';
  const w = S.wk, lastAge = S.rt.lastAge || rareAge();
  const jobs = w.jobs.map(id => `${wjob(id).icon} ${wjob(id).name}`).join(' → ');
  const lvl = typeof wkLevelName === 'function' ? wkLevelName() : '';
  const gift = S.gift && (S.seen || {}).giftFound ? `${job(S.gift).icon} 타고난 ${job(S.gift).name} 재능` : S.talentFound ? `${S.genius ? '💎' : '🌟'} ${statName(S.talent)}` : `숨은 재능 ${statName(S.talent)} (찾지 못함)`;
  const friends = S.friends.filter(f => f.score >= 40).length;
  const sh = shineMoment();
  const rares = (S.rare && S.rare.got || []).map(k => RARE_NAME[k]);
  const rows = [
    ['📍', '태어난 곳', `${typeof placeFull === 'function' ? placeFull() : ''}`],
    ['🌱', '재능', gift],
    ['💼', '걸어온 일', jobs || '—'],
    ['🏆', '가장 높이 오른 곳', lvl ? `${wjob(w.job).name} · ${lvl}` : '—'],
    ['😊', '마지막 행복', `${S.life.happy}점`],
    ['🤝', '오래 이어진 친구', friends ? `${friends}명` : '새로 만난 동료들'],
    ['🎖️', '얻은 칭호', `${(S.titles || []).length}개`],
  ];
  if (S.careerTale && S.careerTale.end != null && typeof CareerTales !== 'undefined') rows.push(['📖', '직업 특별 엔딩', CareerTales.db[S.careerTale.id][3 + S.careerTale.end]]);
  if (S.rt && S.rt.goal2 && S.rt.goal2.end) rows.push(['🌳', '인생 2막', S.rt.goal2.end]);
  if (S.rival && S.rival.end) rows.push(['🤝', '같은 꿈 친구', `${S.rival.name} · ${S.rival.end}`]);
  if (S.cb && S.cb.end != null) rows.push(['🔄', '역전 엔딩', S.cb.title]);
  if (rares.length) rows.push(['✨', '아주 드문 일', rares.join(', ')]);
  return `<div class="card life-sum">
    <div class="ls-top"><div class="ls-nick">${lifeNickname()}</div><div class="ls-name">${esc(S.name)}의 ${lastAge}년 인생</div></div>
    <div class="ls-rows">${rows.map(([ic, k, v]) => `<div class="ls-row"><span>${ic} ${k}</span><b>${v}</b></div>`).join('')}</div>
    ${sh ? `<div class="ls-shine"><small>⭐ 인생에서 가장 빛났던 순간</small><div>${sh.age}살, ${sh.icon} ${sh.t}</div></div>` : ''}
    ${startLine() ? `<p class="ls-start">${startLine()}</p>` : ''}
    <p class="muted center" style="font-size:13px;margin:6px 0 0">📸 친구에게 내 인생 카드를 보여 주세요. 돈이 얼마였는지는 넣지 않았어요.</p>
  </div>`;
}
endingCard = (f => function () { return lifeSummaryCard() + f.apply(this, arguments); })(endingCard);
