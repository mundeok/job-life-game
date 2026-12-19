'use strict';
// 갈림길이 앞 선택을 이어받게 (2026-12-19 선생님이 드론 전문가로 해 본 뒤:
// "드론 쇼를 맡았는데 다음 선택지는 구조 드론, 회사를 차렸는데 사수가 되는 것도 이상하고,
//  회사를 차리면 회사 흥망과 관련된 선택지가 나와야 한다. 꼬꼬무처럼 이어지게.")
// 1) 초년 갈림길(F2 e)이 내가 고른 일터를 안다: 지금 일터와 같은 길은 "지금 「일터」에서 계속",
//    다른 길은 일터를 옮기는 것(옮기면 일터 이름도 바뀌고 옛 일터 장면은 끝남), 둘 다 아니면 "남기"도 고를 수 있다.
//    일터와 전혀 안 맞는 갈림길(학교 급식실에서 오픈 키친 등)은 건너뛴다. 드론은 일터마다 다른 갈림길(eBy).
// 2) 가게·회사를 열면(중년 갈림길 또는 처음부터 내 가게 일터) 사장 이야기: 사수 장면은 "첫 직원을 가르치는 대표"로,
//    이직·스카우트·해외 근무 제안과 일터 옮기기는 나오지 않고, 몇 해 뒤 회사 흥망 이야기 2단계(fl:b1 → fl:b2).
// forks8.js·wonames.js 뒤, retire.js 앞에 읽는다(retire.js가 wkPickEvent 맨 바깥이어야 함).

// ---------- 1) 일터 ↔ 초년 갈림길 ----------
// 일터 순서대로 한 글자: 0·1 = 그 보기가 지금 일터와 같은 길, n = 둘 다 다른 곳(남기 보기 더함, N은 남을 때 기준 보기 1),
// a = 일터 안에서 고르는 일(그대로), x = 이 일터와 맞지 않아 건너뜀(X는 기준 보기 1), v = 일터마다 따로 쓴 갈림길
const FL_MAP = {
  doctor: 'axa', idol: 'aaa', chef: 'aaxx', profiler: '101', firefighter: 'a1a', webtoon: 'aaa', ceo: 'aaa', creator: 'aaa',
  police: '001', vet: '01n', nurse: 'n1n', baker: '1nx', actor: '01n', designer: '01N', biologist: 'aaa', pilot: '10x',
  attendant: '010', musician: 'aaa', animator: 'anx', novelist: 'aaa', pharmacist: '01n', lawyer: '01N', announcer: 'aaa',
  makeup: '01n', hairdresser: '01n', pettrainer: 'N01', zookeeper: 'aNN', voice: 'aaa', architect: '01N', robot: '01a',
  ai: 'aaa', astronaut: 'aaa', reporter: 'aaa', counselor: '01', weather: '0n1', magician: '011', drone: 'vvv',
  librarian: '0NN', civil: '10N', smartfarm: 'aaa', socialworker: 'a0a', travel: 'aaa', politician: 'aaa', soldier: 'aaa',
  climate: 'aaa', store: '110',
};
// 드론: 일터마다 다른 초년 갈림길. 보기 0은 사람 곁 현장, 보기 1은 넓게 잇는 일(뒤 장면 {ek:}가 이 순서를 씀).
F2.drone.eBy = [
  { title: '「드론 배송 회사」에서 {n}. 회사가 새 일을 두 가지 시작해요. 섬 보건소에 급한 약을 보내는 "응급 배송"과, 산골 마을 여러 곳을 한 번에 잇는 "마을 배송 길" 중 무엇을 맡을까요?',
    o: [f2o('응급 배송을 맡는다', '급한 약이 제때 닿는 보람', '규칙적인 퇴근 시간', { detail: 1, body: 1 }, '첫 출동, 밤 11시에 섬 보건소로 해열제를 보냈다.', { role: '응급 배송 조종사', life: { health: -1 } }),
      f2o('마을 배송 길을 맡는다', '산골 마을 열 곳을 잇는 지도', '급한 현장의 긴장감', { inquiry: 1, detail: 1 }, '산골 마을 열 곳을 잇는 첫 배송 길을 지도에 그었다.', { role: '마을 배송 길 기획자' })],
    b: [{ title: '태풍이 지나간 새벽, 섬 보건소에서 "아기 해열제가 떨어졌어요" 하고 연락이 왔어요. 바람이 아직 세요.', o: [
        f2o('바람이 약해지는 틈을 계산해 바로 띄운다', '한시라도 빠른 약', '흔들리는 비행의 긴장', { inquiry: 1, detail: 1 }, '12분 동안 숨을 참듯 조종했다. 약 상자가 보건소 마당에 내렸다.'),
        f2o('배에 실어 보내고, 드론은 선착장에서 보건소까지 마지막 1km만 맡는다', '안전한 비행', '30분 더 걸리는 시간', { detail: 2 }, '배와 드론이 이어 달리기를 했다. 약이 무사히 닿았다.')] },
      { title: '배송 길에 새로 넣은 산골 마을 할아버지가 "드론 말고 사람이 와 줬으면" 하세요. 혼자 사셔서 말벗이 그립대요.', o: [
        f2o('한 달에 한 번은 직접 가서 물건을 전한다', '할아버지의 웃음', '쉬는 주말 하루', { care: 2 }, '할아버지가 마당에 의자 두 개를 내놓고 기다리셨다.', { life: { social: 3 } }),
        f2o('드론 상자에 마을 소식지와 손 편지를 함께 넣는다', '날마다 오는 이야기', '배송 상자 한 칸', { care: 1, creative: 1 }, '다음 배송 때 상자 안에 할아버지의 답장이 들어 있었다.')] }],
    g: [{ title: '마을 배송 길을 맡은 동료 {p}가 "산골에 급한 약이 필요할 때 어떻게 해?" 하며 응급 비행법을 묻네요.', o: [
        f2o('바람 센 날 비행법을 알려 준다', '더 안전한 산골 배송', '쉬는 날', { care: 1, detail: 1 }, '비 오는 날, {p}의 드론이 산골 보건진료소에 약을 무사히 내렸다.', { life: { social: 3 } }),
        f2o('{p}의 배송 길을 하루 따라가 본다', '산골 사람들의 고마움', '쉬는 주말', { care: 2 }, '할머니가 드론에 "수고했다" 하며 쓰다듬었다.')] },
      { title: '응급 배송을 맡은 동료 {p}가 "약을 더 먼 섬까지 보내고 싶어" 하며 배송 길 짜는 법을 묻네요.', o: [
        f2o('배송 길 짜는 법을 함께 연구한다', '더 멀리 닿는 약', '주말에 날리던 내 드론 비행', { inquiry: 1, detail: 1 }, '약 상자가 바다 위 3km 떨어진 섬까지 날았다.'),
        f2o('{p}와 하루 응급 출동 훈련을 같이 한다', '현장의 긴장을 배움', '배송 일정 하루', { body: 1, care: 1 }, '응급 배송 화면을 보며 손에 땀이 났다.')] }] },
  { title: '「농업 드론 팀」에서 {n}. 논밭 위를 날던 솜씨를 보고 두 가지 일이 들어왔어요. 장마와 산불 때 마을을 살피는 "재난 감시"와, 농부님들 드론 사진을 모아 "작물 지도"를 만드는 일이에요.',
    o: [f2o('재난 감시를 맡는다', '위험한 날 마을을 지키는 보람', '비 오는 밤의 단잠', { detail: 1, body: 1 }, '첫 장마, 드론 화면으로 둑이 무너지기 직전인 곳을 찾아 알렸다.', { role: '재난 감시 드론 조종사', life: { health: -1 } }),
      f2o('작물 지도를 만든다', '마을 논밭을 한눈에 보는 지도', '직접 하늘을 나는 시간', { inquiry: 1, detail: 1 }, '드론 사진 300장을 이어 붙이자 마을 논밭 지도가 완성됐다.', { role: '작물 지도 기획자' })],
    b: [{ title: '산불 조심 기간, 뒷산에서 연기가 보인다는 연락이 왔어요. 소방 헬기도 곧 온대요.', o: [
        f2o('헬기가 오기 전까지 드론으로 불길 방향을 알린다', '빠른 첫 정보', '헬기가 오면 바로 내려야 하는 긴장', { inquiry: 1, detail: 1 }, '불길이 마을 반대쪽으로 번진다는 화면을 소방서에 보냈다. 헬기가 곧장 그쪽으로 갔다.'),
        f2o('하늘길은 헬기에 비워 주고, 마을 사람들 대피 길을 드론으로 살핀다', '안전한 대피', '불길을 직접 보는 일', { care: 1, detail: 1 }, '어르신들이 마을 회관으로 다 모인 것을 화면으로 확인했다.')] },
      { title: '작물 지도를 본 옆 마을 농부님이 "우리 마을도 만들어 줄 수 있어?" 하세요. 그런데 비용을 낼 형편이 어렵대요.', o: [
        f2o('마을 청년들에게 드론 사진 찍는 법을 가르쳐 함께 만든다', '스스로 지도를 만드는 마을', '내 주말 몇 번', { care: 1, lead: 1 }, '청년들이 찍은 사진으로 옆 마을 지도가 완성됐다.', { life: { social: 3 } }),
        f2o('군청에 지도를 보여 주고 함께 만들 방법을 묻는다', '여러 마을에 닿는 지도', '서류 준비하는 시간', { lead: 1, detail: 1 }, '군청이 마을 지도 만들기를 내년 계획에 넣었다.')] }],
    g: [{ title: '작물 지도를 맡은 동료 {p}가 "지도에 물이 잘 고이는 곳도 넣고 싶어" 하며 재난 감시 화면 보는 법을 묻네요.', o: [
        f2o('장마철 화면 보는 법을 알려 준다', '홍수에 강한 지도', '쉬는 날', { care: 1, detail: 1 }, '{p}의 지도에 파란 점이 생겼다. 그해 물난리를 미리 막았다.'),
        f2o('{p}와 하루 논둑을 함께 걸어 본다', '땅을 직접 아는 눈', '쉬는 주말', { body: 1, care: 1 }, '둘이 논둑에서 장화를 털며 웃었다.')] },
      { title: '재난 감시를 맡은 동료 {p}가 "위험한 곳을 지도로 미리 알면 좋겠어" 하며 작물 지도 만드는 법을 묻네요.', o: [
        f2o('지도 만드는 법을 함께 연구한다', '미리 아는 위험', '주말 비행', { inquiry: 1, detail: 1 }, '산사태 위험 지도가 마을 회관 벽에 붙었다.'),
        f2o('{p}와 하루 비상 출동 훈련을 같이 한다', '현장의 긴장을 배움', '지도 작업 하루', { body: 1, care: 1 }, '빗속에서 드론을 띄우며 손에 땀이 났다.')] }] },
  { title: '「드론 라이트 쇼 팀」에서 {n}. 밤하늘 쇼가 알려지자 두 가지 길이 생겼어요. 밤 산속 수색 때 드론 불빛으로 길을 비추는 "야간 구조 지원" 일과, 쇼 팀에 남아 전국 축제의 큰 쇼를 기획하는 일이에요.',
    o: [f2o('야간 구조 지원 일을 맡는다', '어두운 산에서 길을 비춰 주는 보람', '축제 무대의 박수', { detail: 1, body: 1 }, '첫 출동, 드론 30대가 산길에 불빛 길을 만들자 구조대가 등산객을 찾았다.', { role: '야간 구조 지원 조종사', life: { health: -1 } }),
      f2o('쇼 팀에 남아 큰 쇼를 기획한다', '수만 명이 함께 올려다보는 하늘', '주말 저녁', { creative: 1, detail: 1 }, '첫 기획 쇼, 드론 500대로 고향 바다의 고래를 그렸다.', { role: '드론 쇼 기획자' })],
    b: [{ title: '안개 낀 밤, 산에서 아이 둘이 길을 잃었대요. 드론 불빛이 안개에 번져요.', o: [
        f2o('불빛을 낮게 깔아 발밑만 비춘다', '안개 속에서도 보이는 길', '넓게 찾는 시간', { detail: 2 }, '낮게 뜬 불빛을 따라 아이 둘이 구조대 쪽으로 걸어 나왔다.'),
        f2o('드론 스피커로 "불빛 쪽으로 오세요" 안내 방송을 한다', '아이들이 듣는 목소리', '배터리 시간', { care: 1, inquiry: 1 }, '"여기요!" 하는 작은 목소리가 들렸다. 구조대가 그쪽으로 뛰었다.')] },
      { title: '바닷가 축제 쇼 날, 바람이 세지고 있어요. 관객 2만 명이 기다려요.', o: [
        f2o('드론 수를 줄여 낮게 쇼를 한다', '안전하게 지킨 약속', '처음 계획한 큰 그림', { detail: 1, lead: 1 }, '작아진 고래가 바다 위에서 헤엄쳤다. 관객들이 더 크게 손뼉을 쳤다.'),
        f2o('30분 미루고 관객에게 까닭을 알린다', '바람이 잦아든 뒤의 완벽한 쇼', '기다리는 관객의 아쉬움', { lead: 1, care: 1 }, '30분 뒤, 바람이 멎은 하늘에 처음 계획한 고래가 떠올랐다.')] }],
    g: [{ title: '쇼 팀에 남은 동료 {p}가 "쇼 드론도 사람을 도울 수 있을까?" 하며 야간 구조 지원 이야기를 묻네요.', o: [
        f2o('구조 때 불빛 쓰는 법을 알려 준다', '사람을 돕는 쇼 드론', '쉬는 날', { care: 1, detail: 1 }, '{p}의 쇼 끝에 "산에 갈 땐 손전등을 챙겨요" 글자가 떴다.', { life: { social: 3 } }),
        f2o('{p}의 쇼를 보러 간다', '오랜만의 밤하늘 축제', '쉬는 주말', { care: 1, creative: 1 }, '하늘에 떠오른 고래를 보며 처음 쇼 팀 시절이 떠올랐다.')] },
      { title: '야간 구조 지원을 맡은 동료 {p}가 "구조 끝난 날 아이들에게 작은 쇼를 보여 주고 싶어" 하며 쇼 짜는 법을 묻네요.', o: [
        f2o('작은 쇼 짜는 법을 함께 만든다', '구조된 아이들의 웃음', '주말 비행', { creative: 1, care: 1 }, '산 아래 마을 하늘에 드론 별 스무 개가 반짝였다.'),
        f2o('{p}와 하루 야간 구조 훈련을 같이 한다', '현장의 긴장을 배움', '쇼 준비 하루', { body: 1, care: 1 }, '어두운 산길에 불빛을 깔며 손에 땀이 났다.')] }] },
];
F2.drone.e0 = F2.drone.e; // 일터가 없는 예전 판은 원래 갈림길(구조/배송)

function flWp(jid) { const c = S.wp && S.wp[jid]; return c && typeof wpPlace === 'function' && wpPlace(jid, c.k) ? c : null; }
function flWpName(jid) { const c = flWp(jid); return c ? (c.fk ? c.fk.name : wpPlace(jid, c.k).name) : ''; }
function flCode(jid) { const c = flWp(jid), m = FL_MAP[jid]; return c && m ? m[c.k] || 'a' : null; }
// 드론처럼 일터마다 갈림길이 다르면 지금 판의 것으로 바꿔 둔다(f2Def·f2Role이 F2[직업].e를 읽으므로).
function flVariant(jid) {
  const D = F2[jid]; if (!D || !D.eBy) return;
  const J = S.fork && S.fork.j && S.fork.j[jid], c = flWp(jid);
  const v = J && J.e && J.e.k != null ? J.e.wv : c ? c.k : null;
  D.e = v != null && D.eBy[v] ? D.eBy[v] : D.e0;
}
f2Def = (f => function (key) { if (S.wk) flVariant(S.wk.job); return f.apply(this, arguments); })(f2Def);
f2Role = (f => function (J) { if (J && J.jid) flVariant(J.jid); const r = f.apply(this, arguments); return flRoleFix(J, r); })(f2Role);
function flYrs(c) { return c && c.n >= 1 ? c.n + '년' : '몇 해'; }
function flMoveText(t) { // "동네 지구대에 남는다" → "동네 지구대로 옮긴다"
  return t.replace(/^(.+?)에 남는다$/, (m, w) => f2Jo(w, '로') + ' 옮긴다').replace(/^(.+?)에 남을지/, (m, w) => f2Jo(w, '로') + ' 옮길지');
}
// 초년 갈림길 화면 고치기
function flEDef(d) {
  const jid = S.wk.job, c = flWp(jid), code = flCode(jid); if (!c || !code) return d;
  const W = flWpName(jid), J = f2S(jid);
  d = Object.assign({}, d, { tag: `${d.tag} · 🏢 지금 일터 「${W}」`, choices: d.choices.slice() });
  if (code === 'v') { d.title = d.title.replace('{n}', flYrs(c)); return d; }
  if (code === '0' || code === '1') {
    const i = +code;
    d.choices[i] = Object.assign({}, d.choices[i], { t: `지금 「${W}」에서 계속 일한다`, flStay: 1 });
    const o = 1 - i, stayWord = /에 남는다$/.test(d.choices[o].t); // 옮겨 가는 보기가 "…에 남는다"였으면 제목의 "남을지"도 "옮길지"로
    d.choices[o] = Object.assign({}, d.choices[o], { t: flMoveText(d.choices[o].t), flMove: 1 });
    const body = d.title.replace(/^[^.]*?\d+년( 차)?[.,] /, '');
    d.title = `「${W}」에서 일한 지 ${flYrs(c)}. ` + (stayWord ? flMoveText(body) : body);
  } else if (code === 'n' || code === 'N') {
    d.choices = d.choices.map(ch => Object.assign({}, ch, { t: flMoveText(ch.t), flMove: 1 }));
    d.title = `「${W}」에서 일한 지 ${flYrs(c)}. 내 일솜씨를 알아본 두 곳에서 함께 일하자는 연락이 왔어요. ` + flMoveText(d.title.replace(/^[^.]*?\d+년( 차)?[.,] /, ''));
    d.choices.push({ t: `지금 「${W}」에 남는다`, k: 2, flKeep: 1, msg: `「${W}」 사람들이 "역시 함께해서 좋다" 하며 웃었다. 하던 일을 더 깊이 파기로 했다.`,
      e: { gl: fkGL(`「${W}」에서 쌓아 온 사람과 일`, '새 자리에서 배울 기회'), st: { [wjob(jid).main || 'detail']: 1 }, life: { social: 2 }, perf: 0 } });
  }
  void J; return d;
}
function flEPicked(i, d) { // 고른 뒤: 일터 옮김·남기
  const jid = S.wk.job, c = flWp(jid), J = f2S(jid), ch = d.choices[+i]; if (!c || !ch) return;
  if (F2[jid].eBy && J.e) J.e.wv = c.k;
  if (J.e && !ch.flKeep) J.e.tx = ch.t; // 📌 돌아온 장면에 내가 본 글 그대로
  if (ch.flKeep) {
    const code = flCode(jid);
    J.e = { k: code === 'N' ? 1 : 0, t: S.wk.t, age: wkAge(), back: true, gone: true, stay: true };
    S.log.push({ age: wkAge(), t: `🏠 「${flWpName(jid)}」에 남기로 함` });
  } else if (ch.flMove) {
    const D = F2[jid].e, o = D.o[ch.k], old = flWpName(jid);
    c.fk = { name: (o && o.role) || ch.t, age: wkAge(), from: old }; c.ev = [1, 1]; c.moveDone = true;
    S.log.push({ age: wkAge(), t: `🚚 「${old}」에서 「${c.fk.name}」로 옮김` });
  }
}
// 건너뛰는 일터: 초년 갈림길을 고른 것처럼 두고 지나간다(뒤 장면의 {e:} 글은 기준 보기)
function flSkip() {
  const w = S.wk; if (!w || !F2[w.job] || !F2[w.job].e) return;
  const code = flCode(w.job); if (code !== 'x' && code !== 'X') return;
  const J = f2S(w.job); J.jid = w.job;
  if (!J.e) J.e = { k: code === 'X' ? 1 : 0, t: w.t, age: wkAge(), back: true, gone: true, skip: true };
}

// ---------- 2) 가게·회사를 연 뒤 ----------
// m: 중년 갈림길에서 가게·회사를 여는 보기 번호, own: 처음부터 내 가게인 일터 번호, mo: 이미 내 가게면 그 보기를 바꿀 글,
// biz: 가게 이름(처음부터 내 가게면 wp), thing: 파는 것, big: 크게 클 기회, small: 지킬 것, rival: 어려운 일
const FL_BIZ = {
  chef: { m: 0, own: [3], biz: '식당', thing: '요리', big: '큰 회사 구내식당이 날마다 점심 300그릇을 맡아 달래요', small: '단골손님 상', rival: '길 건너에 큰 프랜차이즈 식당이 문을 열었어요',
    mo: ['가게를 넓혀 두 번째 가게를 연다', '더 많은 손님이 맛보는 내 요리', '모든 접시를 내가 맛보던 날들', '두 번째 가게 문을 열던 날, 첫 가게 단골들이 화분을 보냈다.', '두 가게 사장 셰프'] },
  baker: { m: 0, own: [2], biz: '빵집', thing: '빵', big: '큰 카페 열 곳이 날마다 우리 빵을 받고 싶대요', small: '동네 단골 빵', rival: '근처에 큰 빵집 체인이 들어왔어요',
    mo: ['빵집을 넓혀 빵 공방 교실도 연다', '빵 굽는 법을 나누는 기쁨', '새벽에 혼자 반죽하던 조용한 시간', '공방 교실 첫날, 아이들이 밀가루를 뒤집어쓰고 웃었다.', '빵집·공방 사장'] },
  designer: { m: 0, own: [1], biz: '옷 브랜드', thing: '옷', big: '큰 온라인 쇼핑몰이 우리 옷 1,000벌을 한꺼번에 팔자고 해요', small: '한 벌씩 맞추는 단골 옷', rival: '비슷한 옷을 싸게 파는 큰 브랜드가 나왔어요',
    mo: ['내 브랜드의 두 번째 매장을 연다', '더 많은 사람이 입는 내 옷', '한 벌씩 직접 꿰매던 시간', '두 번째 매장 진열장에 첫 옷을 걸었다.', '두 매장 브랜드 대표'] },
  pharmacist: { m: 1, own: [1], biz: '약국', thing: '약 상담', big: '큰 병원 앞으로 약국을 옮기면 손님이 세 배가 된대요', small: '동네 어르신 단골', rival: '길 건너에 큰 약국이 생겼어요',
    mo: ['약국에 어르신 약 상담 방을 따로 연다', '약을 천천히 설명해 드리는 시간', '손님을 빨리 맞는 계산대 자리', '상담 방 첫 손님 할머니가 약 봉투에 큰 글씨 이름표를 받아 가셨다.', '상담 약국 약사'] },
  makeup: { m: 0, own: [1], biz: { m: '분장 학원', wp: '메이크업 숍' }, thing: '메이크업', big: '결혼식장 세 곳이 신부 화장을 모두 맡아 달래요', small: '오래 찾아오는 단골 손님', rival: '영상만 보고 따라 하는 화장법이 인기라 손님이 줄었어요' },
  hairdresser: { m: 0, own: [1], biz: '미용실', thing: '머리 손질', big: '결혼식장 세 곳이 신부 머리를 모두 맡아 달래요', small: '동네 단골 머리', rival: '근처에 값싼 체인 미용실이 문을 열었어요',
    mo: ['미용실을 넓혀 후배 디자이너 셋과 함께한다', '함께 크는 후배들', '손님 한 분 한 분을 내가 다 맡던 날들', '거울이 네 개로 늘었다. 후배들이 첫 손님을 맞았다.', '큰 미용실 원장'] },
  architect: { m: 0, own: [1], biz: '설계 사무소', thing: '설계', big: '새 도시의 학교 다섯 곳 설계를 한꺼번에 맡아 달래요', small: '오래된 집 고치기', rival: '큰 건축 회사가 같은 일을 싼값에 하겠대요',
    mo: ['사무소를 넓혀 젊은 건축가들을 모은다', '여럿이 함께 짓는 큰 건물', '혼자 도면을 그리던 조용한 밤', '젊은 건축가 다섯이 첫 회의 탁자에 둘러앉았다.', '큰 설계 사무소 대표'] },
  smartfarm: { m: 0, own: [1], biz: { m: '마을 농업 회사', wp: '스마트팜' }, thing: '채소', big: '큰 마트 50곳이 우리 채소를 날마다 받고 싶대요', small: '채소 꾸러미 단골', rival: '외국에서 싼 채소가 많이 들어오기 시작했어요' },
  travel: { m: 1, own: [1], biz: { m: '여행 협동조합', wp: '여행 회사' }, thing: '여행', big: '큰 여행사가 우리 마을 여행을 전국에 팔자고 해요. 손님이 열 배가 된대요', small: '마을 주민과 만드는 작은 여행', rival: '비슷한 여행을 반값에 파는 곳이 생겼어요' },
  doctor: { own: [1], biz: '동네 의원', thing: '진료', big: '새 아파트 단지에 더 큰 의원을 내자는 제안이 왔어요', small: '동네 단골 환자', rival: '근처에 큰 병원이 문을 열었어요', mLeave: 1 },
  webtoon: { m: 1, biz: '웹툰 스튜디오', thing: '웹툰', big: '큰 플랫폼이 스튜디오 작품 다섯 편을 한꺼번에 연재하자고 해요', small: '작가 셋이 한 편씩 정성껏 그리기', rival: 'AI로 빨리 그리는 스튜디오들이 생겨 연재 자리가 줄었어요' },
  creator: { m: 0, biz: '크리에이터 회사', thing: '영상', big: '큰 회사가 광고 영상 50편을 한꺼번에 맡기고 싶대요', small: '구독자와 함께 만드는 영상', rival: '짧은 영상 앱이 인기라 긴 영상 조회 수가 줄었어요' },
  vet: { m: 1, biz: '동물 병원', thing: '진료', big: '반려동물 호텔과 놀이터가 함께하자고 해요. 큰 건물로 옮겨야 해요', small: '동네 강아지·고양이 단골', rival: '24시간 여는 큰 동물 병원이 근처에 생겼어요' },
  pettrainer: { m: 0, biz: '반려견 놀이 학교', thing: '훈련 수업', big: '아파트 단지 열 곳이 우리 수업을 열어 달래요', small: '작은 반 수업', rival: '영상만 보고 따라 하는 싼 훈련 앱이 인기예요' },
  robot: { m: 0, biz: '로봇 회사', thing: '로봇', big: '큰 병원 서른 곳이 우리 로봇을 한꺼번에 주문하고 싶대요', small: '꼭 필요한 곳에 한 대씩', rival: '외국 큰 회사가 비슷한 로봇을 반값에 내놓았어요' },
  ai: { m: 0, biz: 'AI 회사', thing: 'AI', big: '큰 회사가 우리 AI를 전국 학교에 넣자고 해요', small: '한 학교씩 함께 다듬기', rival: '세계적인 큰 회사가 비슷한 AI를 공짜로 내놓았어요' },
  magician: { m: 0, biz: '마술 학교', thing: '마술 수업', big: '방과 후 학교 스무 곳이 마술 수업을 열어 달래요', small: '작은 교실 수업', rival: '온라인 마술 강의가 인기예요' },
  drone: { m: 0, biz: '드론 회사', thing: '드론', big: '전국 택배 회사가 우리 드론 50대를 한꺼번에 주문하고 싶대요', small: '꼭 필요한 마을에 한 대씩', rival: '외국 큰 회사가 비슷한 드론을 반값에 내놓았어요' },
  store: { m: 1, biz: '가게', thing: '물건', big: '근처 회사 다섯 곳이 간식과 물건을 날마다 배달해 달래요', small: '동네 단골', rival: '근처에 큰 마트가 문을 열었어요' },
  gamedev: { m: 1, own: [2], biz: { m: '게임 팀', wp: '인디 게임 팀' }, thing: '게임', big: '큰 게임 회사가 우리 게임을 전 세계에 내 주겠대요. 대신 1년 안에 큰 업데이트를 해야 해요', small: '우리 게임을 아끼는 사용자', rival: '비슷한 게임이 큰 광고와 함께 나왔어요',
    mo: ['혼자 하던 개발을 작은 팀으로 키운다', '함께 만드는 더 큰 게임', '내 마음대로 정하던 자유', '첫 팀 회의, 화이트보드에 게임 지도가 가득 찼다.', '작은 게임 팀 대표'] },
};
function flBizS() { const F = S.fork || (S.fork = {}); return F.biz || (F.biz = {}); }
function flBiz(jid) { const b = flBizS()[jid]; return b && !b.closed ? b : null; }
function flBizName(jid) { const B = FL_BIZ[jid], b = flBizS()[jid]; if (!B) return ''; return typeof B.biz === 'string' ? B.biz : (b && b.from === 'wp' ? B.biz.wp : B.biz.m); }
function flOwnStart(jid) { const B = FL_BIZ[jid], c = flWp(jid); return !!(B && B.own && c && !c.fk && B.own.includes(c.k)); }
// 처음부터 내 가게인 일터면 사장으로 시작
function flBizCheck() {
  const w = S.wk; if (!w) return;
  const jid = w.job, all = flBizS();
  if (!all[jid] && flOwnStart(jid)) all[jid] = { from: 'wp', t: w.t, age: wkAge() };
}
// 이미 내 가게인데 중년 갈림길이 "가게를 연다"면 넓히는 이야기로
function flMDef(d) {
  const jid = S.wk.job, B = FL_BIZ[jid], b = flBiz(jid); if (!B || B.m == null || !b || b.from !== 'wp' || !B.mo) return d;
  const [t, g, l, msg] = B.mo, ch = d.choices[B.m]; if (!ch) return d;
  d = Object.assign({}, d, { choices: d.choices.slice() });
  d.choices[B.m] = Object.assign({}, ch, { t, msg, e: Object.assign({}, ch.e, { gl: fkGL(g, l) }) });
  return d;
}
function flRoleFix(J, r) {
  const jid = J && J.jid, B = jid && FL_BIZ[jid]; if (!B || !B.mo || !J.m || J.m.k !== B.m || !J.m.mo) return r;
  const orig = F2[jid].m.o[B.m].role, mo = B.mo[4];
  return Array.isArray(r) ? r.map(x => (x === orig ? mo : x)) : r === orig ? mo : r;
}
function flMPicked(i) {
  const jid = S.wk.job, B = FL_BIZ[jid], J = f2S(jid), all = flBizS(); if (!B) return;
  const b = flBiz(jid);
  if (B.m != null && +i === B.m) {
    if (b && b.from === 'wp') {
      if (B.mo && J.m) { J.m.mo = 1; const m = S.rep && S.rep.msgs, last = m && m.length - 1; if (last >= 0 && /^🔀 이제 나는/.test(m[last])) m[last] = `🔀 이제 나는 「${B.mo[4]}」예요.`; }
      b.grow = 1;
    }
    else if (!b) {
      all[jid] = { from: 'm', t: S.wk.t, age: wkAge() };
      const c = flWp(jid); if (c) { c.fk = { name: '내가 세운 ' + flBizName(jid), age: wkAge(), from: flWpName(jid) }; c.ev = [1, 1]; c.moveDone = true; }
      S.log.push({ age: wkAge(), t: `🏢 내 ${f2Jo(flBizName(jid), '를')} 열었어요` });
    }
  } else if (b && B.mLeave) { b.closed = true; }
}
// 회사 흥망 이야기: 연 지 3턴 뒤 큰 기회(키우기/지키기) → 2턴 뒤 결과
function flBizDue() {
  const w = S.wk; if (!w || w.paused || w.ev === 'second' || w.switchNow) return null;
  const b = flBiz(w.job); if (!b || !FL_BIZ[w.job]) return null;
  if (b.b1 == null && w.t >= b.t + 3 && wkAge() <= 57) return 'fl:b1';
  if (b.b1 != null && b.b2 == null && w.t >= b.b1t + 2) return 'fl:b2';
  return null;
}
function flBizDef(key) {
  const jid = S.wk.job, B = FL_BIZ[jid], b = flBiz(jid), N = flBizName(jid), j = wjob(jid), yrs = Math.max(1, wkAge() - b.age);
  const NJ = f2Jo(N, '를'), Q = t => '「' + f2Jo(N, t).replace(N, N + '」');
  if (key === 'fl:b1') return { icon: '🏢', tag: `🏢 내 ${N} ${yrs}년 차 · 회사가 클까, 단단해질까`,
    title: `${Q('를')} 꾸린 지 ${yrs}년. ${B.big}. 받으려면 사람을 더 뽑고 은행에서 3,000만 원을 빌려야 해요.`,
    choices: [
      { t: `큰 기회를 잡아 ${NJ} 키운다`, k: 0, msg: '사람 넷을 더 뽑았다. 첫 월급날, 통장을 몇 번이나 다시 봤다.', e: { gl: fkGL(`더 많은 사람에게 닿는 ${B.thing}`, '은행 빚 3,000만 원과 쉬는 주말'), st: { lead: 2 }, life: { health: -2 } } },
      { t: `지금 크기로 ${f2Jo(B.small, '을')} 지킨다`, k: 1, msg: '정중히 거절했다. 대신 단골들 이름을 하나씩 다시 외웠다.', e: { gl: fkGL('나를 믿어 주는 단골', `${f2Jo(N, '가')} 크게 클 기회`), st: { care: 2 }, life: { happy: 2 } } },
    ] };
  if (b.b1 === 0 && b.ok) return { icon: '📈', tag: `📌 ${b.b1age}살에 나는 큰 기회를 잡아 ${NJ} 키우기로 했어요`,
    title: `밤낮없이 해낸 끝에 ${Q('가')} 두 배로 컸어요! 빌린 돈도 다 갚았어요. 이제 함께 일하는 사람이 열 명이 넘어요. 대표로서 무엇부터 할까요?`,
    choices: [
      { t: `일을 사람들에게 나눠 맡기고, 나는 다음 ${f2Jo(B.thing, '을')} 고민한다`, k: 0, msg: '처음으로 하루를 통째로 새 생각에 썼다. 공책 한 권이 다 찼다.', e: { st: { lead: 2, creative: 1 }, perf: 1 } },
      { t: '처음처럼 현장에서 사람들과 같이 일한다', k: 1, msg: '함께 땀 흘리는 대표를 보고 새로 온 사람들이 금방 마음을 열었다.', e: { st: { care: 2 }, life: { social: 3 }, perf: 1 } },
    ] };
  if (b.b1 === 0) return { icon: '🌧️', tag: `📌 ${b.b1age}살에 나는 큰 기회를 잡아 ${NJ} 키우기로 했어요`,
    title: `큰 일을 맡았는데, ${B.rival}. 일이 절반으로 줄고 빌린 돈이 남았어요. ${Q('를')} 어떻게 다시 세울까요?`,
    choices: [
      { t: `${NJ} 다시 작게 줄이고 ${B.small}부터 챙긴다`, k: 0, msg: '처음 문을 연 날처럼 작게 다시 시작했다. 1년 뒤, 빚이 절반으로 줄었다. 단골들이 "돌아와서 반가워" 했다.', e: { st: { detail: 2 }, life: { happy: 2 }, perf: 1 } },
      { t: `큰 곳과는 다른, 우리만 만들 수 있는 ${f2Jo(B.thing, '을')} 찾는다`, k: 1, msg: '함께 일하는 사람들과 밤새 이야기했다. 우리만의 것을 찾자 손님이 다시 늘기 시작했다.', e: { st: { creative: 2, lead: 1 }, perf: 1 } },
    ] };
  return { icon: '🏪', tag: `📌 ${b.b1age}살에 나는 「${N}」의 지금 크기를 지키기로 했어요`,
    title: `${B.rival}. 손님이 조금 줄었지만, 오래된 단골들은 그대로 와요. ${Q('를')} 어떻게 이어 갈까요?`,
    choices: [
      { t: `단골들과 함께 새 ${f2Jo(B.thing, '을')} 만든다`, k: 0, msg: '단골들이 낸 생각으로 만든 새것이 입소문을 탔다.', e: { st: { creative: 1, care: 1 }, life: { social: 3 }, perf: 1 } },
      { t: `근처 작은 가게·회사들과 손잡고 함께 알린다`, k: 1, msg: '작은 곳 다섯이 모여 함께 행사를 열었다. 사람들이 줄을 섰다.', e: { st: { lead: 2 }, life: { social: 2 }, perf: 1 } },
    ] };
}
function flBizPick(key, i) {
  const w = S.wk, b = flBiz(w.job), N = flBizName(w.job), a = wkAge();
  if (key === 'fl:b1') {
    b.b1 = +i; b.b1t = w.t; b.b1age = a;
    if (+i === 0) {
      S.wallet.debt += 30000000;
      const main = (S.stats && S.stats[wjob(w.job).main]) || 0, lead = (S.stats && S.stats.lead) || 0;
      b.ok = Math.random() < 0.45 + (main >= 60 ? 0.15 : 0) + (lead >= 50 ? 0.1 : 0);
    }
    S.log.push({ age: a, t: +i === 0 ? `🏢 ${f2Jo(N, '를')} 키우기로 함(빚 3,000만 원)` : `🏪 ${N}의 지금 크기를 지키기로 함` });
  } else {
    b.b2 = +i;
    if (b.b1 === 0 && b.ok) {
      S.wallet.debt = Math.max(0, S.wallet.debt - 30000000); addCash(50000000);
      S.log.push({ age: a, t: `📈 ${f2Jo(N, '가')} 두 배로 컸어요` });
      if (typeof moment === 'function') moment('📈', `「${N}」${f2Jo(N, '가').slice(N.length)} 두 배로 컸어요!`, `${a}살, 함께 일하는 사람이 열 명이 넘었어요.`);
      (S.shine = S.shine || []).push({ age: a, icon: '📈', t: `${f2Jo(N, '가')} 두 배로 큼` });
    } else S.log.push({ age: a, t: b.b1 === 0 ? `🌧️ ${f2Jo(N, '를')} 다시 세움` : `🏪 ${f2Jo(N, '를')} 단골과 함께 이어 감` });
  }
}

// ---------- 끼워 넣기 ----------
wkPickEvent = (f => function () {
  const w = S.wk;
  if (w && !w.paused) {
    flBizCheck(); flSkip();
    const b = flBiz(w.job), c = flWp(w.job);
    if (b && c && b.from === 'm') { c.ev = [1, 1]; c.moveDone = true; } // 회사를 연 뒤엔 옛 일터 장면·옮기기 없음
    if (b && c) c.moveDone = true;
    if (!(typeof f2Due === 'function' && f2Due())) {
      const k = flBizDue();
      if (k) { w.ev = k; S.phase = 'wkEvent'; save(); render(); return; }
    }
  }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk, ev = w && w.ev;
  if (ev === 'fl:b1' || ev === 'fl:b2') return UI.flCache || flBizDef(ev);
  let d = f.apply(this, arguments);
  if (d && ev === 'f2:e') d = flEDef(d);
  if (d && ev === 'f2:m') d = flMDef(d);
  if (d && (ev === 'f2:eb' || ev === 'f2:eg')) { // 돌아온 장면 표시도 내가 본 글로
    const J = S.fork && S.fork.j && S.fork.j[w.job];
    if (J && J.e && J.e.tx && ev === 'f2:eb') d = Object.assign({}, d, { tag: d.tag.replace(/「.*」[을를] 골랐어요$/, '「' + f2Jo(J.e.tx, '를').replace(J.e.tx, J.e.tx + '」') + ' 골랐어요') });
    if (ev === 'f2:eg' && flWp(w.job)) d = Object.assign({}, d, { tag: d.tag.replace(/「(.*?)에 남는다」/, (m, x) => '「' + f2Jo(x, '로') + ' 옮긴다」') });
  }
  return d;
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk, ev = w && w.ev;
  if (ev === 'fl:b1' || ev === 'fl:b2') {
    UI.flCache = flBizDef(ev); flBizPick(ev, i);
    try { return f.apply(this, arguments); } finally { UI.flCache = null; }
  }
  if (ev === 'f2:e') { const d = wkEventDef(), r = f.apply(this, arguments); flEPicked(i, d); return r; }
  if (ev === 'f2:m') { const r = f.apply(this, arguments); flMPicked(i); return r; }
  if (ev === 'sl') { const r = f.apply(this, arguments); if (flBiz(S.wk.job)) S.wk.slMove = false; return r; }
  return f.apply(this, arguments);
})(wkChoose);
// 계획 화면의 "나의 일터": 옮긴 곳·내가 세운 회사
['wkPlan'].forEach(ph => {
  PHASES[ph] = (f => function () {
    const h = f.apply(this, arguments), w = S.wk; if (!w) return h;
    const c = flWp(w.job); if (!c || !c.fk) return h;
    const p = wpPlace(w.job, c.k);
    return h.replace(`${p.icon} 나의 일터: <b>${p.name}</b> · ${p.clues.join(' · ')}`, `🏢 나의 일터: <b>${esc(c.fk.name)}</b> · 전에 「${esc(c.fk.from)}」`);
  })(PHASES[ph]);
});
lifeSummaryCard = (f => function () {
  const h = f.apply(this, arguments); if (!h) return h;
  const add = Object.keys(S.wp || {}).filter(j => S.wp[j].fk).map(j => S.wp[j].fk.name);
  if (!add.length) return h;
  return h.replace(/(<span>🏢 일한 곳<\/span><b>)([^<]*)(<\/b>)/, (m, a, b, c) => a + b + ' → ' + add.map(esc).join(' / ') + c);
})(lifeSummaryCard);
// 사장이 된 뒤: 사수 장면은 "첫 직원을 가르치는 대표", 처음부터 내 가게면 사수 대신 이웃 선배
if (typeof ssBackDef === 'function') ssBackDef = (f => function () {
  const d = f.apply(this, arguments), w = S.wk; if (!d || !w || !flBiz(w.job)) return d;
  const rk = S.sasu && S.sasu.rk, N = flBizName(w.job);
  return Object.assign({}, d, { title: `내 ${f2Jo(N, '에')} 첫 신입 ${f2Jo(rk, '이')} 들어왔어요! 이제 대표인 내가 직접 일을 가르칠 차례예요. 잔뜩 긴장한 얼굴로 서 있어요` });
})(ssBackDef);
if (typeof ssSeedDef === 'function') ssSeedDef = (f => function () {
  const d = f.apply(this, arguments), w = S.wk; if (!d || !w || !flOwnStart(w.job)) return d;
  const P = S.sasu, j = wjob(w.job), N = flBizName(w.job);
  return Object.assign({}, d, { title: `${j.icon} 내 ${f2Jo(N, '를')} 연 첫해, 근처에서 오래 ${j.name} 일을 해 온 ${P.name} 선배가 "모르는 건 언제든 물어봐" 하며 찾아왔어요. 어떻게 배우는 게 편할까요?` });
})(ssSeedDef);
// 사장이면 이직·스카우트·해외 근무 같은 인생 중반 제안 대신 다른 갈림길
if (typeof crDef === 'function') crDef = (f => function () {
  const w = S.wk, C = crS();
  if (w && !C.k && flBiz(w.job)) { C.k = pick(CR_KEYS.filter(k => k !== 'scout' && k !== 'abroad')); C.friend = pick(FRIEND_NAMES); }
  return f.apply(this, arguments);
})(crDef);
// 슬럼프의 "다른 곳으로 옮기기"는 사장에게 "잠시 맡기고 배우러 가기"
if (typeof slDef === 'function') slDef = (f => function () {
  const d = f.apply(this, arguments), w = S.wk; if (!d || !w || !flBiz(w.job)) return d;
  const N = flBizName(w.job);
  return Object.assign({}, d, { choices: d.choices.map(c => (c.k === 'move' ? Object.assign({}, c, { t: `믿는 사람에게 ${f2Jo(N, '를')} 잠시 맡기고, 다른 곳의 일하는 방식을 보고 온다` }) : c)) });
})(slDef);
