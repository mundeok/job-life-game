// 은퇴 생활 다양화: 인생 2막 프로젝트 (2026-12-15, GPT 재미 평가 제안 8번 — 줄이지 않고 다양하게)
// 60살에 하고 싶은 일 하나를 고르고(7가지 중 4개가 나옴), 66살·72살쯤 중간 장면, 마지막 턴에 마무리 장면.
// 고른 것이 다음 장면에 📌로 돌아오고, 마지막 선택이 그 프로젝트의 엔딩 이름을 정한다.
const RG = {
  library: { icon: '📚', name: '우리 동네 작은 도서관 열기',
    steps: [
      ['빈 가게를 빌렸어요. 책장은 생겼는데 책이 아직 반도 안 찼어요.', ['"이웃들에게 집에 잠든 책을 한 권씩 부탁할래."', { life: { social: 4 } }, '현관 앞에 책 상자가 쌓이기 시작했다.'], ['"아이들이 좋아할 그림책부터 골라 채울래."', { st: { care: 2 }, life: { happy: 2 } }, '그림책 칸이 가장 먼저 꽉 찼다.'], ['"내가 평생 읽은 책에 쪽지를 붙여 꽂을래."', { st: { creative: 2 }, life: { happy: 3 } }, '책마다 "이 책을 읽은 날" 쪽지가 붙었다.']],
      ['도서관에 사람이 늘었어요. 그런데 매일 문을 열기엔 힘이 부족해요.', ['"동네 어르신 자원봉사 당번을 만들래."', { life: { social: 4 } }, '당번표에 이름 열네 개가 적혔다.'], ['"중학생들에게 도서관 하루 관장을 맡겨 볼래."', { st: { lead: 2 }, life: { happy: 3 } }, '하루 관장이 된 아이가 나보다 더 꼼꼼했다.'], ['"일주일에 사흘만 열고, 그날을 잔칫날로 만들래."', { life: { health: 3, happy: 2 } }, '여는 날마다 동네가 북적였다.']],
      ['도서관 다섯 번째 생일이에요. 모두가 나에게 한마디 해 달래요.', ['"이 도서관은 이제 여러분 거예요."', { life: { social: 3, happy: 4 } }, '열쇠를 동네 사람들에게 건넸다.', '모두의 열쇠를 남긴 도서관지기'], ['"그림책 읽어 주기는 내가 끝까지 할게요."', { st: { care: 2 }, life: { happy: 4 } }, '목요일 오후는 여전히 내 그림책 시간이다.', '목요일의 그림책 할머니·할아버지'], ['"다음엔 옆 동네에도 하나 열어 봐요."', { st: { lead: 2 }, life: { happy: 3 } }, '두 번째 도서관 자리를 보러 갔다.', '도서관을 퍼뜨린 사람']],
    ] },
  book: { icon: '✍️', name: '내 인생 이야기 책 쓰기',
    steps: [
      ['첫 장을 쓰려는데, 어디서부터 써야 할지 막막해요.', ['"내가 태어난 동네 이야기부터 쓸래."', { st: { detail: 2 } }, '{place}의 골목을 떠올리며 첫 장을 썼다.'], ['"11살에 꿈을 정한 날부터 쓸래."', { st: { creative: 2 } }, '꿈 카드를 고르던 그날이 생생하게 떠올랐다.'], ['"가장 힘들었던 날부터 솔직하게 쓸래."', { life: { happy: 2 }, st: { care: 1 } }, '쓰고 나니 마음이 가벼워졌다.']],
      ['원고가 절반쯤 됐어요. 옛 친구에게 읽어 보라고 줄까요?', ['"{friend}에게 보여 주고 빠진 이야기를 물어볼래."', { life: { social: 4 } }, '{friend}이(가) 내가 잊은 이야기 세 개를 기억하고 있었다.'], ['"아무에게도 안 보여 주고 끝까지 혼자 쓸래."', { st: { detail: 2 }, life: { happy: 2 } }, '밤마다 조용히 한 쪽씩 썼다.'], ['"손주(동네 아이)에게 읽어 주며 고칠래."', { st: { care: 2 }, life: { happy: 3 } }, '"그래서 그다음엔요?" 아이가 자꾸 물었다.']],
      ['드디어 마지막 장이에요. 책 제목을 정할 때예요.', ['"제목은 내가 살아온 직업 이름으로 할래."', { life: { happy: 4 } }, '표지에 내 직업 이름이 크게 적혔다.', '한 길을 글로 남긴 작가'], ['"제목은 어릴 적 꿈으로 할래."', { life: { happy: 4 } }, '표지 그림은 11살의 내가 그린 꿈 그림이었다.', '어릴 적 꿈을 책으로 묶은 사람'], ['"제목은 \'고마운 사람들\'로 할래."', { life: { social: 3, happy: 3 } }, '책 맨 뒤에 고마운 사람 이름 백 개를 적었다.', '고마움을 책으로 남긴 사람']],
    ] },
  travel: { icon: '🌏', name: '젊을 때 못 가 본 곳 여행하기',
    steps: [
      ['첫 여행지를 정할 때예요. 지도를 펼쳤어요.', ['"우리나라 섬을 하나씩 다 가 볼래."', { life: { health: 2, happy: 3 } }, '첫 섬에서 해 뜨는 걸 봤다.'], ['"어릴 때 꿈꾸던 먼 나라로 갈래."', { life: { happy: 4 }, cash: -5000000 }, '비행기 창밖으로 구름 바다가 펼쳐졌다.'], ['"옛 친구와 함께 기차 여행을 할래."', { life: { social: 4, happy: 2 } }, '기차에서 밤새 옛날 이야기를 했다.']],
      ['여행 중에 다리가 조금 아파요. 계획을 어떻게 할까요?', ['"천천히 걷는 길로 바꿀래. 더 많이 보일 거야."', { life: { health: 3, happy: 2 } }, '천천히 걸으니 작은 꽃까지 보였다.'], ['"한 곳에 오래 머무르며 그 동네 사람처럼 살아 볼래."', { life: { happy: 3, social: 2 } }, '한 달 살기 동네의 빵집 주인과 친구가 됐다.'], ['"집에서 여행 사진을 정리하며 다음 여행을 꿈꿀래."', { st: { detail: 2 }, life: { happy: 2 } }, '사진첩이 다섯 권이 됐다.']],
      ['여행 사진이 잔뜩 모였어요. 이 사진들로 무엇을 할까요?', ['"동네 복지관에 사진전을 열래."', { life: { social: 4, happy: 3 } }, '사진전 첫날 줄이 길게 섰다.', '사진으로 세계를 보여 준 여행자'], ['"손주(동네 아이)들에게 세계 이야기를 들려줄래."', { st: { care: 2 }, life: { happy: 4 } }, '아이들이 지구본을 돌리며 다음 여행지를 골라 줬다.', '아이들의 세계 지도가 된 사람'], ['"다음 여행 계획을 또 세울래. 아직 갈 곳이 많아."', { life: { happy: 4 } }, '지도에 새 동그라미를 세 개 그렸다.', '끝나지 않는 여행자']],
    ] },
  school: { icon: '🎓', name: '대학에 다시 입학해 공부하기',
    steps: [
      ['무슨 공부를 할지 정할 때예요.', ['"젊을 때 하고 싶었던 공부를 할래."', { st: { inquiry: 3 }, life: { happy: 3 } }, '첫 수업 날, 맨 앞자리에 앉았다.'], ['"내 직업과 이어진 새 공부를 할래."', { st: { inquiry: 2, detail: 2 } }, '평생 해 온 일이 다르게 보이기 시작했다.'], ['"전혀 모르는 분야에 도전할래."', { st: { creative: 3 }, life: { happy: 2 } }, '처음 듣는 말이 가득했지만 신났다.']],
      ['스무 살 동기들과 조별 과제를 하게 됐어요.', ['"경험이 많은 내가 일정을 짜 볼게."', { st: { lead: 2 }, life: { social: 3 } }, '동기들이 나를 "반장님"이라고 불렀다.'], ['"요즘 방법을 동기들에게 배울래."', { st: { inquiry: 2 }, life: { social: 3 } }, '발표 자료 만드는 새 방법을 배웠다.'], ['"우리 조 간식은 내가 챙길게."', { st: { care: 2 }, life: { social: 4 } }, '우리 조는 늘 웃음이 끊이지 않았다.']],
      ['졸업식 날이에요. 학사모를 썼어요.', ['"졸업 논문을 동네 사람들에게 쉽게 설명해 줄래."', { st: { lead: 2 }, life: { happy: 4 } }, '동네 강연에 서른 명이 왔다.', '배움을 나눈 늦깎이 학생'], ['"대학원에도 가 볼래. 아직 궁금한 게 많아."', { st: { inquiry: 3 }, life: { happy: 3 } }, '대학원 입학 원서를 썼다.', '평생 학생'], ['"스무 살 동기들과 사진을 찍을래."', { life: { social: 4, happy: 3 } }, '사진 속 내가 제일 크게 웃고 있었다.', '나이를 잊은 졸업생']],
    ] },
  farm: { icon: '🌾', name: '고향에서 텃밭 농장 가꾸기',
    steps: [
      ['{place}에 작은 밭을 얻었어요. 무엇부터 심을까요?', ['"어릴 때 먹던 채소부터 심을래."', { life: { health: 3, happy: 2 } }, '상추가 쑥쑥 자랐다.'], ['"스마트팜 장치를 조금 써 볼래."', { st: { inquiry: 3 } }, '휴대폰으로 흙의 물기를 확인했다.'], ['"이웃 어르신께 하나하나 배울래."', { life: { social: 4 } }, '어르신이 30년 비법을 알려 주셨다.']],
      ['수확한 게 너무 많아요!', ['"마을 경로당과 나눠 먹을래."', { life: { social: 4, happy: 2 } }, '경로당 점심이 푸짐해졌다.'], ['"주말 장터에서 팔아 볼래."', { cash: 1500000, life: { happy: 2 } }, '첫날 다 팔렸다.'], ['"아이들 수확 체험 날을 열래."', { st: { care: 2 }, life: { happy: 3 } }, '아이들이 고구마를 캐며 소리를 질렀다.']],
      ['밭을 가꾼 지 여러 해. 이 밭을 앞으로 어떻게 할까요?', ['"마을 공동 텃밭으로 내놓을래."', { life: { social: 4, happy: 3 } }, '밭 입구에 "모두의 밭" 팻말을 세웠다.', '모두의 밭을 만든 농부'], ['"계속 내 손으로 가꿀래. 이게 내 즐거움이야."', { life: { health: 3, happy: 3 } }, '오늘도 새벽에 밭에 나갔다.', '새벽 밭의 주인'], ['"청년 농부에게 밭과 비법을 물려줄래."', { st: { care: 2 }, life: { happy: 3 } }, '청년 농부가 첫 수확을 들고 왔다.', '비법을 물려준 농부']],
    ] },
  band: { icon: '🎸', name: '친구들과 실버 밴드 만들기',
    steps: [
      ['밴드를 만들었어요. 나는 무엇을 맡을까요?', ['"노래! 목소리는 아직 자신 있어."', { life: { happy: 4 } }, '첫 연습에 목이 쉬었다.'], ['"드럼. 늘 해 보고 싶었어."', { life: { health: 3, happy: 2 } }, '쿵쿵, 박자가 엉망이어도 신났다.'], ['"악보 정리와 연습 일정은 내가 맡을게."', { st: { detail: 2 }, life: { social: 3 } }, '단체 대화방에 연습표를 올렸다.']],
      ['첫 공연 제안이 왔어요. 어디서 할까요?', ['"동네 축제 무대에 설래."', { life: { happy: 4, social: 2 } }, '관객 중에 어릴 적 친구들도 있었다.'], ['"요양원을 찾아가 공연할래."', { st: { care: 3 }, life: { happy: 2 } }, '할머니 한 분이 따라 부르며 우셨다.'], ['"학교 축제에 초대받아 갈래."', { life: { social: 3, happy: 3 } }, '학생들이 휴대폰 불빛을 흔들었다.']],
      ['밴드 10주년 공연이에요. 마지막 곡은 무엇으로 할까요?', ['"우리가 처음 연습한 곡으로 하자."', { life: { happy: 5 } }, '첫 곡을 다시 부르니 다들 웃다 울었다.', '처음 그 노래를 지킨 밴드'], ['"관객이 다 같이 부르는 곡으로 하자."', { life: { social: 4, happy: 3 } }, '공연장 전체가 하나의 합창단이 됐다.', '모두를 노래하게 한 밴드'], ['"우리가 직접 만든 노래로 하자."', { st: { creative: 3 }, life: { happy: 4 } }, '우리 노래를 처음 들은 관객이 앙코르를 외쳤다.', '자기 노래를 만든 밴드']],
    ] },
  jobclass: { icon: '🧑‍🏫', name: '내 직업 이야기 교실 열기',
    steps: [
      ['{job} 이야기 교실을 열기로 했어요. 첫 수업은 누구와 할까요?', ['"초등학생들과 할래. 진로 시간에."', { st: { care: 2 }, life: { happy: 3 } }, '"선생님은 몇 살에 꿈을 정했어요?" 질문이 쏟아졌다.'], ['"처음 일을 시작한 청년들과 할래."', { st: { lead: 2 }, life: { social: 3 } }, '청년들이 공책을 꺼내 받아 적었다.'], ['"동네 어르신들과 서로의 직업 이야기를 나눌래."', { life: { social: 4 } }, '어르신마다 다른 직업 이야기가 끝이 없었다.']],
      ['교실이 인기예요. 무엇을 더 해 볼까요?', ['"직접 해 보는 체험 시간을 넣을래."', { st: { body: 2, care: 1 }, life: { happy: 3 } }, '아이들 손에 진짜 도구를 쥐여 줬다.'], ['"실패했던 이야기를 솔직하게 들려줄래."', { st: { care: 2 }, life: { happy: 2 } }, '"선생님도 떨어진 적 있어요?" 아이들이 놀랐다.'], ['"옛 동료들을 초대해 같이 할래."', { life: { social: 4 } }, '옛 동료들과 다시 한 팀이 됐다.']],
      ['교실 마지막 날, 아이 하나가 물었어요. "저도 이 일 할 수 있을까요?"', ['"그럼! 오늘부터 시작하면 돼."', { life: { happy: 5 } }, '아이의 눈이 반짝였다.', '꿈의 첫 문을 열어 준 사람'], ['"이 일이 아니어도 괜찮아. 네가 좋아하는 걸 찾아봐."', { st: { care: 2 }, life: { happy: 4 } }, '아이가 고개를 끄덕이며 웃었다.', '여러 길을 보여 준 선생님'], ['"내 공책을 줄게. 내가 일하며 적은 거야."', { life: { happy: 4 } }, '낡은 공책이 아이 가방에 들어갔다.', '공책을 물려준 선배']],
    ] },
};
const RG_AT = [2, 4, 7]; // 은퇴 후 몇 번째 턴에 장면이 나오는지(0부터)
function rgS() { return S.rt && (S.rt.goal2 || null); }
function rgFill(t) { return rtFill(String(t).replace(/\{job\}/g, wjob(S.wk.job).name)); }
function rgDue() {
  const r = S.rt; if (!r) return null;
  if (r.t === 0 && !r.goal2) return 'pick';
  const G = r.goal2; if (!G || G.end) return null;
  const i = RG_AT.indexOf(r.t); if (i < 0 || G.step !== i) return null;
  return 'step';
}
rtStartTurn = (f => function () {
  const d = rgDue();
  if (d && S.rt.rgFor !== S.rt.t) {
    S.rt.rgFor = S.rt.t;
    if (d === 'pick') S.rt.rgOffer = shuffle(Object.keys(RG)).slice(0, 4);
    S.phase = 'rtGoal'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(rtStartTurn);
PHASES.rtGoal = function () {
  const r = S.rt, G = r.goal2;
  if (!G) {
    return `<div class="card event-card"><div class="back-tag">🌳 인생 2막</div><div class="ic">🌳</div><h2>${r.base || 60}살, 일을 마쳤어요. 앞으로 꼭 해 보고 싶은 일 하나를 골라요.</h2>
      <p class="muted">고른 일은 은퇴 후 내내 이어지고, 몇 해마다 새 장면이 열려요.</p>
      <div class="answer-list">${(r.rgOffer || Object.keys(RG).slice(0, 4)).map(k => `<button class="choice" data-a="rgPick" data-v="${k}">${RG[k].icon} ${rgFill(RG[k].name)}</button>`).join('')}</div></div>`;
  }
  const g = RG[G.k], st = g.steps[G.step], last = G.picks[G.picks.length - 1];
  return `<div class="card event-card"><div class="back-tag">${last ? `📌 ${last.age}살 때 나는: ${esc(rgFill(last.t).replace(/^"|"$/g, ''))}` : `🌳 인생 2막 · ${g.icon} ${esc(rgFill(g.name))}`}</div><div class="ic">${g.icon}</div>
    <h2>${rgFill(st[0])}</h2><div class="answer-list">${st.slice(1).map((c, i) => `<button class="choice" data-a="rgStep" data-v="${i}">${rgFill(c[0])}${c[1].cash ? `<small>${lifeChips({ cash: c[1].cash })}</small>` : ''}</button>`).join('')}</div></div>`;
};
Object.assign(ACTIONS, {
  rgPick(k) {
    if (!RG[k] || S.rt.goal2) return;
    S.rt.goal2 = { k, step: 0, picks: [] };
    S.log.push({ age: rtAge(), t: `🌳 인생 2막: ${rgFill(RG[k].name)}` });
    rtStartTurn();
    S.rep.msgs.push(`🌳 인생 2막 프로젝트를 정했다: ${rgFill(RG[k].name)}`);
    UI.choiceReply = `${RG[k].icon} ${rgFill(RG[k].name)}! 몇 해마다 새 장면이 열려요.`;
    save(); render();
  },
  rgStep(v) {
    const r = S.rt, G = r.goal2; if (!G || G.end) return;
    const g = RG[G.k], st = g.steps[G.step], c = st[1 + +v]; if (!c) return;
    G.picks.push({ age: rtAge(), t: c[0] });
    const isLast = G.step === g.steps.length - 1;
    G.step++;
    rtStartTurn();
    applyEff(Object.assign({}, c[1], { cash: undefined }), { friend: S.wk.evFriend });
    if (c[1].cash) { addCash(c[1].cash); if (c[1].cash > 0) S.wallet.received += c[1].cash; else S.wallet.spent += -c[1].cash; }
    S.rep.msgs.push(`${g.icon} ${rgFill(c[2])}`);
    UI.choiceReply = rgFill(c[2]);
    if (isLast) {
      G.end = c[3];
      S.log.push({ age: rtAge(), t: `🌳 인생 2막 마무리: ${G.end}` });
      (S.shine = S.shine || []).push({ age: rtAge(), icon: g.icon, t: G.end });
      if (typeof moment === 'function') moment(g.icon, `인생 2막: ${G.end}`, `${rgFill(g.name)}. ${S.rt.base || 60}살에 시작한 꿈을 끝까지 이어 갔어요.`);
    }
    save(); render();
  },
});
// 엔딩: 요약 카드 줄과 은퇴 카드 한 줄
endingCard = (f => function () {
  const h = f.apply(this, arguments), G = rgS();
  if (!G) return h;
  const g = RG[G.k];
  return h + `<div class="card tale-end"><h3>🌳 나의 인생 2막</h3><div class="te-title">${g.icon} ${esc(G.end || rgFill(g.name))}</div>
    <div class="timeline">${G.picks.map(p => `<div><b>${p.age}살</b><span>${esc(rgFill(p.t))}</span></div>`).join('')}</div></div>`;
})(endingCard);
