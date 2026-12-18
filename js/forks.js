// 중요한 갈림길이 다음 플레이를 바꾸게 (2026-12-18, 선생님: "선택지를 많이 보여 주는 것보다, 중요한 갈림길에서 내가 고른 결정이 다음 플레이를 바꾸게")
// 갈림길마다 보기는 2개. 누르기 전에 "✅ 얻는 것 / ⚖️ 포기하는 것"을 짧게 보여 준다(능력치 숫자는 여전히 숨김).
// 고른 것은 스탯만이 아니라 다음 장면·역할·선택지를 바꾼다.
//  ⚽ 축구선수(첫 시범, 원래 장면 틀 재사용: 성장기 dpSeed, 프로 PRO·proNow)
//   1) 유소년(15~18살) "주전 윙어에 도전 / 빈자리 풀백으로 출전"(S.deep.youth) → 다음 학기 대회 장면이 다르고,
//      프로 첫 출전 장면에서 다시 돌아온다(윙어: 교체 10분 측면 공격 / 풀백: 컵 대회 90분 선발).
//   2) 신인(프로 첫해) "강팀에 남아 배우기 / 임대로 실전"(S.pro.rookie: learn·play) → 다음 해 첫 출전 장면·팀(club)·역할(role)이 다르다.
//      원래의 "프로 첫해"(proFirst) 장면 대신 나온다(이미 그 장면을 본 저장은 그대로).
//   3) 베테랑(30살~) "후배에게 자리를 내주기 / 다른 팀에서 주전으로 한 시즌 더"(S.pro.vet: yield·move) → 다음 해 장면, 은퇴 경기 모습,
//      두 번째 진로(코치 길)가 다르다. 이 길을 고르면 "몸의 신호" 장면 대신 은퇴 경기로 이어진다.
//  🍎 교사: 발표를 어려워하는 아이에게 어떤 참여 기회를 줄까(짝과 함께 발표 / 그림·글로 먼저) → 두 턴 뒤 그 아이의 다른 역할(학예회 사회 / 학급 신문 그림 편집장)
//  🕹️ 게임 개발자: 출시 직전 기능을 넣을까 안정성을 높일까 → 다음 턴 출시 날이 다르다(서버가 멈춘 밤 / 조용한 첫날과 이용자 바람), 맡는 역할도(라이브 운영 / 품질 책임)
// 상태: S.deep.youth, S.pro.rookie·vet, S.fork = { t: {k, t, kid, back, end}, g: {k, t, back, end, role} }
// (bond2.js 다음, retire.js 앞에 불러와요: retire.js가 wkPickEvent 맨 바깥이어야 함)
'use strict';

// ---------- 얻는 것 / 포기하는 것 (모든 갈림길 공통) ----------
const fkGL = (g, l) => ({ g, l });
function fkGLHtml(gl) {
  return `<span class="fork-gl" style="display:block;margin-top:4px;font-size:14px;line-height:1.45;font-weight:500"><span style="display:block">✅ 얻는 것: ${fill(gl.g)}</span><span style="display:block">⚖️ 포기하는 것: ${fill(gl.l)}</span></span>`;
}
effPreview = (f => function (e) { const r = f.apply(this, arguments); return e && e.gl ? fkGLHtml(e.gl) + (r || '') : r; })(effPreview);
// 버튼(data-a=act, data-v=i) 끝에 얻는 것/포기하는 것을 끼운다
function fkInject(h, act, list) {
  list.forEach((gl, i) => {
    if (!gl) return;
    const key = `data-a="${act}" data-v="${i}">`, a = h.indexOf(key); if (a < 0) return;
    const b = h.indexOf('</button>', a); if (b < 0) return;
    h = h.slice(0, b) + fkGLHtml(gl) + h.slice(b);
  });
  return h;
}
PHASES.wkEvent = (f => function () {
  const h = f.apply(this, arguments), d = S.wk && wkEventDef();
  return d && d.choices && d.choices.some(c => c.e && c.e.gl) ? fkInject(h, 'wkChoose', d.choices.map(c => c.e && c.e.gl)) : h;
})(PHASES.wkEvent);
PHASES.proYa = (f => function () {
  const h = f.apply(this, arguments), d = S.ya && S.ya.proEv && proDef(S.ya.proEv);
  return d ? fkInject(h, 'proYaChoose', d.opts.map(o => o.e && o.e.gl)) : h;
})(PHASES.proYa);

// ================= ⚽ 1) 유소년: 주전 윙어 도전 / 빈자리 풀백 =================
dpSeed('athlete', { id: 'dpFork', icon: '🔀', min: 14, max: 18, need: s => (s.deep && s.deep.done && s.deep.done.dpS3 != null) || s.age >= 16,
  title: () => '전국 대회를 앞두고 감독님이 말씀하셨어요. "주전 윙어 자리는 3학년 선배와 경쟁해야 해. 대신 오른쪽 풀백 자리가 비어 있어. 어디서 뛸래?"',
  opts: () => [
    dpOpt('"주전 윙어에 도전할래요. 제일 좋아하는 자리니까요."', [], { st: { body: 2, creative: 1 }, gl: fkGL('좋아하는 자리에서 키우는 드리블', '선배를 이기기 전까지는 벤치에서 기다리기') }, { set: { youth: 'wing', pos: '공격수' } }, '선배와 같은 자리에서 매일 1대1 연습을 했다. 대회 첫 경기는 벤치에서 시작했다.'),
    dpOpt('"빈자리인 풀백으로 뛸래요. 경기에 나가는 게 먼저예요."', [], { st: { detail: 1, care: 1 }, gl: fkGL('대회 모든 경기에 나가는 출전 경험', '좋아하는 공격 자리와 골 넣을 기회') }, { set: { youth: 'fb', pos: '수비수' }, add: { games: 2 } }, '처음 서 보는 풀백 자리. 상대 공격수를 따라가느라 숨이 찼지만 대회 첫 경기부터 선발로 뛰었다.'),
  ],
  backs: [
    { title: () => '대회 8강전, 0대 0인 후반 35분. 감독님이 드디어 나를 불러요. 남은 시간은 5분이에요.',
      opts: () => [
        dpOpt('"공을 잡자마자 드리블로 측면을 뚫을래요."', [], { st: { body: 1, creative: 1 }, gl: fkGL('내 장점을 보여 줄 한 번의 기회', '공을 뺏기면 우리 팀이 역습을 당해요') }, { add: { games: 1 }, set: { wingShow: 1 } }, '수비 둘을 제치고 올린 크로스가 결승 골이 됐다. 관중석의 스카우트가 내 등번호를 적었다.'),
        dpOpt('"선배에게 공을 내주고 빈 곳으로 뛰어 들어갈래요."', [], { st: { care: 1, inquiry: 1 }, gl: fkGL('선배와 함께 만드는 골, 감독님의 믿음', '내 이름이 남는 화려한 장면') }, { add: { games: 1 } }, '선배의 패스를 받아 골문 앞에서 차 넣었다. 선배가 먼저 달려와 안아 줬다.'),
      ] },
    { title: () => '풀백으로 대회 다섯 경기를 모두 선발로 뛰었어요. 결승 상대는 이번 대회 득점 1위 윙어예요.',
      opts: () => [
        dpOpt('"그 윙어만 끝까지 따라붙어 막을래요."', [], { st: { body: 1, detail: 1 }, gl: fkGL('"막는 선수"로 이름 알리기', '공격에 올라갈 기회는 거의 없어요') }, { add: { games: 1 } }, '득점 1위 윙어가 결승에서 한 골도 넣지 못했다. 경기 뒤 그 선수가 먼저 악수를 청했다.'),
        dpOpt('"기회를 봐서 공격에도 올라가 크로스를 올릴래요."', [], { st: { body: 1, inquiry: 1 }, gl: fkGL('공격도 수비도 하는 선수라는 평가', '내가 올라간 사이 뒤에 빈 곳이 생겨요') }, { add: { games: 1 }, set: { two: 1 } }, '내 크로스로 동점 골이 났다. 감독님이 "너 두 자리 다 되겠다"며 웃으셨다.'),
      ] },
  ] });
{ // 원래 꿈 이야기 순서 안에 끼운다: 팀을 정한 뒤(dpS3, 16살이 되면 먼저), 영상 분석(dpS4)·프로 테스트 1년 전(dpS5)보다 먼저
  const arr = DP_SEEDS.athlete, me = arr.pop(), i3 = arr.findIndex(d => d.id === 'dpS3');
  arr.splice(i3 < 0 ? arr.length : i3, 0, me);
}

// ================= ⚽ 2) 신인: 강팀에 남아 배우기 / 임대로 실전 =================
// 지금 팀이 큰 팀(명문·빅리그·일터 없음)이면 "남기 / 임대 가기", 작은 팀·해외 작은 팀이면 "큰 팀으로 가서 배우기 / 지금 팀에서 뛰기"
const fkRkMode = () => { const W = S.wp && S.wp.athlete; return W && (W.k === 1 || W.k === 2) ? 'small' : 'big'; };
const fkYouth = () => (S.deep && S.deep.youth) || null;
const fkYouthLine = () => fkYouth() === 'fb' ? '유소년 때 빈자리 풀백으로 대회를 다 뛴 경험이 다시 불려 나왔어요.' : fkYouth() === 'wing' ? '유소년 때 주전 윙어 자리를 두고 선배와 겨루며 익힌 드리블을 보여 줄 때예요.' : '';
const fkWithLine = t => { const y = fkYouthLine(); return y ? `${t}<br><small class="muted" style="font-size:16px">🔁 ${y}</small>` : t; };
const PRO_ROOKIE = { id: 'proRookie', icon: '🔀', cond: () => !proS().done.includes('proFirst'),
  title: () => fkRkMode() === 'big'
    ? '프로 첫해. 우리 팀은 우승 후보라 같은 자리에 국가대표 선배가 있어요. 나는 벤치예요. 그때 다른 도시 팀이 "1년 임대로 오면 바로 선발로 뛸 수 있다"고 해요.'
    : '프로 첫해. 작은 우리 팀에선 매주 선발이에요. 그런데 우승 후보 구단이 "1년 임대로 와서 국가대표 선배들과 같이 훈련하자. 대신 처음엔 벤치야"라고 해요.',
  opts: () => fkRkMode() === 'big' ? [
    po('"강팀에 남아 선배들 곁에서 배울래요."', [], { st: { inquiry: 2, detail: 1 }, gl: fkGL('국가대표 선배들과 매일 하는 훈련', '경기에 나가는 시간(한동안 벤치)') }, { k: 0, rookie: 'learn', role: 'bench' }, '벤치에 앉는 날이 많았다. 대신 훈련장에서 국가대표 선배의 첫 터치와 몸 쓰는 법을 매일 따라 했다.'),
    po('"임대를 가서 매주 실전을 쌓을래요."', [], { st: { body: 2 }, life: { social: -2 }, gl: fkGL('매주 선발 출전, 실전 감각', '강팀 선배들에게 배울 시간, 익숙한 동네') }, { k: 1, rookie: 'play', role: 'start', club: 'loan' }, '짐 가방 하나 들고 처음 가 보는 도시의 팀으로 갔다. 첫 주부터 선발로 뛰었다.'),
  ] : [
    po('"우승 후보 팀으로 임대 가서 배울래요."', [], { st: { inquiry: 2, detail: 1 }, life: { social: -2 }, gl: fkGL('국가대표 선배들과 매일 하는 훈련', '매주 선발로 뛰던 경기 시간') }, { k: 0, rookie: 'learn', role: 'bench', club: 'loan' }, '큰 팀 훈련장은 속도가 달랐다. 벤치에 앉아도 선배들 움직임을 공책에 적었다.'),
    po('"지금 팀에서 매주 뛰며 실전을 쌓을래요."', [], { st: { body: 2 }, life: { social: 2 }, gl: fkGL('매주 선발 출전, 나를 믿는 팬들', '큰 팀 선배들에게 배울 기회') }, { k: 1, rookie: 'play', role: 'start' }, '작은 팀에서 한 시즌 내내 선발로 뛰었다. 원정 버스에서 경기 영상을 돌려 봤다.'),
  ],
  back: k => {
    const big = (proS().rkMode || fkRkMode()) === 'big', y = fkYouth();
    if (k === 0) return y === 'fb' ? { title: fkWithLine('1년 동안 선배들 곁에서 훈련했어요. 컵 대회 날, 주전 풀백 둘이 모두 다쳤어요. 감독님이 말해요. "유소년 때 풀백 뛰었다며? 오늘 선발이다." 프로 첫 출전이 90분 선발이에요!'), opts: [
        po('"상대 윙어만 끝까지 막을래요."', [], { perf: 3, st: { detail: 1 }, gl: fkGL('실수 없는 첫 경기, 수비수로 받는 믿음', '공격에 나설 기회') }, { role: 'start', posPro: '풀백' }, '90분 동안 한 번도 뚫리지 않았다. 다음 리그 경기에도 풀백 자리에 내 이름이 있었다.'),
        po('"선배에게 배운 대로 공격에도 올라갈래요."', [], { perf: 3, st: { body: 1 }, gl: fkGL('공격도 수비도 하는 모습 보여 주기', '내 뒤에 빈 곳이 생길 수 있어요') }, { role: 'start', two: 1, posPro: '풀백' }, '오버래핑 한 번에 관중이 일어섰다. 감독님이 "측면 어디든 쓸 수 있겠다"고 했다.'),
      ] } : { title: fkWithLine('1년 동안 선배들 곁에서 훈련했어요. 리그 경기 후반 80분, 측면 공격수가 다치자 감독님이 나를 불러요. 프로 첫 출전, 남은 시간은 10분이에요.'), opts: [
        po('"드리블로 직접 슛까지 노릴래요."', [], { perf: 3, st: { body: 1, creative: 1 }, gl: fkGL('프로 첫 골 기회, 내 이름', '막히면 다시 벤치로 돌아가요') }, { role: 'start', posPro: '윙어' }, '두 명을 제치고 찬 공이 골망을 흔들었다. 다음 경기엔 선발 명단에 들었다.'),
        po('"선배에게 배운 대로 한 번 접고 크로스를 올릴래요."', [], { perf: 2, st: { detail: 1, care: 1 }, gl: fkGL('팀 공격을 살리고 감독님의 믿음 얻기', '내 골 기회는 양보해요') }, { posPro: '윙어' }, '내 크로스가 동점 골이 됐다. 감독님이 "급하지 않은 신인"이라고 했다.'),
      ] };
    // 실전을 쌓은 1년
    return y === 'fb' ? { title: fkWithLine(`${big ? '임대 팀' : '우리 팀'}은 풀백이 모자랐어요. 개막전부터 풀백으로 매주 선발! 시즌이 끝나자 ${big ? '원래 팀과 임대 팀' : '우리 팀과 우승 후보 구단'}이 동시에 연락했어요.`), opts: [
        po(big ? '"원래 팀으로 돌아가 주전 풀백 경쟁을 할래요."' : '"우승 후보 구단으로 옮겨 주전 경쟁을 할래요."', [], { perf: 2, st: { body: 1 }, gl: fkGL('큰 팀 주전에 도전', '다시 벤치에서 시작할 수도 있어요') }, { club: big ? 'home' : 'big', role: 'start', posPro: '풀백' }, '큰 팀 훈련장에 돌아오자 감독님이 바로 풀백 자리를 맡겼다.'),
        po(big ? '"나를 키워 준 임대 팀으로 완전히 옮길래요."' : '"나를 키워 준 지금 팀에 남을래요."', [], { perf: 2, life: { happy: 3, social: 3 }, gl: fkGL('매주 선발, 팬들의 사랑', '큰 팀 무대') }, { club: 'small', role: 'start', posPro: '풀백' }, '팬들이 내 이름이 적힌 현수막을 걸어 줬다.'),
      ] } : { title: fkWithLine(`${big ? '임대 팀' : '우리 팀'}에서 매주 윙어로 선발로 뛰었어요. 시즌 마지막 경기 상대는 ${big ? '하필 원래 팀' : '우승 후보 구단'}이에요. 국가대표 선배가 내 앞에 서요.`), opts: [
        po('"선배 앞에서 내 드리블을 보여 줄래요."', [], { perf: 3, st: { body: 1, creative: 1 }, gl: fkGL(`${big ? '원래 팀으로 돌아갈' : '큰 팀으로 갈'} 기회`, '선배와 정면 승부, 막힐 수도 있어요') }, { club: big ? 'home' : 'big', role: 'start', posPro: '윙어' }, `선배를 한 번 제치고 골대를 맞혔다. 경기 뒤 ${big ? '원래 팀 감독님이 "돌아와라"' : '우승 후보 구단이 "우리 팀으로 와라"'}고 했다.`),
        po('"동료들과 끝까지 팀플레이로 버틸래요."', [], { perf: 2, st: { care: 1, lead: 1 }, life: { social: 3 }, gl: fkGL('동료들의 믿음, 이 팀에서 오래 뛰기', '큰 팀으로 가는 길은 멀어져요') }, { club: 'small', role: 'start', posPro: '윙어' }, '비겼다. 라커룸에서 동료들이 내 이름을 외쳤다. 구단이 오래 함께하자는 계약서를 내밀었다.'),
      ] };
  } };
PRO.unshift(PRO_ROOKIE);
{ const first = PRO.find(s => s.id === 'proFirst'); if (first) first.cond = () => !proS().done.includes('proRookie'); }

// ================= ⚽ 3) 베테랑: 후배에게 자리를 / 다른 팀에서 주전으로 한 시즌 더 =================
const PRO_VET = { id: 'proVet', icon: '🔀', cond: () => false, // proNow가 직접 부른다(몸의 신호보다 먼저)
  title: () => `${proAge()}살. 같은 자리의 스무 살 후배가 쑥쑥 크고 있어요. 감독님은 고민 중이고, 다른 도시 팀은 "우리 팀에서 주전으로 한 시즌 더 뛰자"고 해요.`,
  opts: () => [
    po('"후배에게 자리를 내주고, 옆에서 도울래요."', [], { st: { care: 2, lead: 2 }, gl: fkGL('후배를 키우는 경험, 은퇴 뒤 코치의 길', '주전 자리와 경기 시간') }, { k: 0, vet: 'yield', role: 'bench', sp: 1 }, '훈련이 끝나면 후배와 남아 자리 잡는 법을 알려 줬다. 경기 날엔 벤치 맨 앞에서 소리쳤다.'),
    po('"다른 팀에서 주전으로 한 시즌 더 뛸래요."', [], { st: { body: 1 }, life: { social: -2 }, gl: fkGL('주전으로 뛰는 한 시즌 더', '오래 뛴 팀과 팬, 익숙한 동네') }, { k: 1, vet: 'move', role: 'start', club: 'small' }, '오래 뛴 팀의 팬들에게 손편지를 남기고, 새 팀의 유니폼을 받았다.'),
  ],
  back: k => k === 0 ? { title: '내가 자리를 내준 후배가 컵 대회 결승에 선발로 나섰어요. 1대0으로 앞선 후반 40분, 감독님이 나를 봐요. "경험 있는 네가 들어가서 지켜 줘."', opts: [
      po('"들어가서 후배 옆에서 수비를 지휘할래요."', [], { perf: 2, st: { lead: 2 }, gl: fkGL('마지막 우승을 함께 지키기', '후배가 혼자 끝까지 해낼 기회') }, { retireNow: 1 }, '내가 들어간 뒤 우리 수비는 한 번도 흔들리지 않았다. 우승 메달을 후배 목에 먼저 걸어 줬다.'),
      po('"후배에게 끝까지 맡겨 보자고 말할래요."', [], { st: { care: 2 }, life: { happy: 3 }, gl: fkGL('후배가 스스로 지킨 첫 우승', '내가 그라운드에 서는 마지막 결승') }, { retireNow: 1, sp: 1 }, '벤치에서 끝까지 소리쳤다. 휘슬이 울리자 후배가 나에게 달려왔다. 이번 시즌 끝으로 은퇴하기로 했다.'),
    ] } : { title: '새 팀에서 주전으로 뛴 한 시즌. 어린 선수들이 나만 바라봐요. 그런데 시즌 마지막 경기 상대가 하필 내가 오래 뛴 옛 팀이에요.', opts: [
      po('"옛 팀 상대로도 끝까지 내 몫을 할래요."', [], { perf: 3, st: { body: 1 }, gl: fkGL('주전으로서 끝까지 뛴 시즌', '옛 팀 팬들이 서운해할 수도 있어요') }, { retireNow: 1 }, '90분을 다 뛰었다. 옛 팀 팬들도 박수를 쳐 줬다.'),
      po('"경기 뒤 옛 팀 팬들에게 먼저 인사하러 갈래요."', [], { life: { happy: 4, social: 4 }, gl: fkGL('두 팀 팬 모두와 나누는 인사', '경기에만 쏟을 마지막 힘') }, { retireNow: 1 }, '두 팀 관중석이 함께 내 이름을 불렀다. 이번 시즌 끝으로 은퇴하기로 했다.'),
    ] } };
PRO.push(PRO_VET);
function fkVetOk() {
  const P = proS();
  return !!(S.wk && proAge() >= 30 && !P.retired && !P.vet && P.retire === 0 && !P.bodyAt && !P.done.includes('proVet'));
}
proNow = (f => function () {
  const P = proS(), a = proAge();
  if (P.pend && P.pend.at <= a) return 'back';
  if (S.wk && (P.retire === 9 || (a >= 36 && !S.wk.athDone2))) return f.apply(this, arguments);
  if (fkVetOk()) return 'proVet';
  return f.apply(this, arguments);
})(proNow);
proCommon = (f => function (o) {
  const P = proS(), p = (o && o.p) || {};
  if (p.rookie) { P.rookie = p.rookie; P.rkMode = fkRkMode(); } // 고른 그때의 팀 사정을 기억(뒤에 일터가 바뀌어도 장면이 맞게)
  if (p.vet) P.vet = p.vet;
  if (p.posPro) P.posPro = p.posPro;
  if (p.retireNow) P.retire = 9;
  if (o && o.t && (p.rookie || p.vet)) (S.fork = S.fork || {}).log = (S.fork.log || []).concat({ age: proAge(), t: o.t.replace(/^"|"$/g, '') });
  return f.apply(this, arguments);
})(proCommon);
// 은퇴 경기: 베테랑 갈림길에 따라 장면과 보기가 다르다
{ const T = PRO_FAREWELL.title, O = PRO_FAREWELL.opts;
  PRO_FAREWELL.title = () => { const v = proS().vet, t = T();
    const q = '마지막 경기, 어떻게 보낼까요?', put = (head, tail) => `${head} ${t.replace(q, `${tail} ${q}`)}`;
    return v === 'yield' ? put('후배에게 자리를 물려준 지 1년.', '내 등번호를 이어받고 싶다는 후배가 라커룸 앞에서 기다려요.')
      : v === 'move' ? put('새 팀에서 주전으로 뛴 마지막 시즌.', '옛 팀 팬들도 원정석에 와 있어요.') : t; };
  PRO_FAREWELL.opts = () => { const v = proS().vet, o = O();
    if (v === 'yield') o[1] = po('"후배에게 내 등번호와 축구화를 물려줄래."', [], { st: { care: 2 }, life: { happy: 5, social: 3 } }, { sp: 1 }, '등번호가 적힌 유니폼을 후배에게 건넸다. 다음 시즌, 그 번호를 단 후배가 첫 골을 넣고 벤치를 가리켰다.');
    if (v === 'move') o[2] = po('"경기 끝나고 두 팀 팬들에게 차례로 인사할래."', [], { life: { happy: 4, social: 5 } }, {}, '새 팀 팬들에게 한 바퀴, 옛 팀 원정석에 한 바퀴. 두 팀 응원가가 번갈아 울렸다.');
    return o; }; }
// 두 번째 진로: 후배에게 자리를 내준 선수는 코치 길이 맨 위에
wkEventDef = (f => function () {
  const d = f.apply(this, arguments), w = S.wk;
  if (w && w.ev === 'second' && w.job === 'athlete' && S.pro && S.pro.vet === 'yield' && d && d.choices && !d.fkCoach) {
    const i = d.choices.findIndex(c => c.e && c.e.second === 'coach');
    if (i >= 0) { const ch = d.choices.slice(); ch.unshift(ch.splice(i, 1)[0]); return Object.assign({}, d, { choices: ch, fkCoach: 1, tag: (d.tag ? d.tag + ' · ' : '') + '🔁 후배를 키워 본 1년이 코치의 길을 열었어요' }); }
  }
  return d;
})(wkEventDef);

// ================= 🍎 교사 · 🕹️ 게임 개발자 =================
const FK_KIDS = ['서윤', '하준', '도윤', '지민', '예린', '수현'];
function fkS(k) { const F = S.fork || (S.fork = {}); return F[k] || (F[k] = { k: null, t: 0, back: false }); }
const FK_JOB = { teacher: 't', gamedev: 'g' };
const FK_GAP = { t: 2, g: 1 };
function fkDue() {
  const w = S.wk; if (!w || w.paused || w.ev === 'second' || w.switchNow) return null;
  const key = FK_JOB[w.job]; if (!key) return null;
  const F = fkS(key);
  if (F.k == null && w.t >= 1 && wkAge() <= 55) return key;
  if (F.k != null && !F.back && F.job === w.job && w.t >= F.t + FK_GAP[key]) return key + 'b';
  return null;
}
const fkC = (t, gl, e, msg, k) => ({ t, e: Object.assign({ gl }, e), msg, k });
function fkDef(ev) {
  const F = fkS(ev[0]);
  if (ev === 't') { const kid = F.kid || (F.kid = pick(FK_KIDS));
    return { icon: '🙋', tag: '🔀 선생님의 갈림길', title: `우리 반 ${kid}이는 발표 시간만 되면 고개를 숙여요. 다음 주는 모둠마다 "우리 동네 소개"를 발표하는 날이에요. ${kid}이에게 어떤 기회를 줄까요?`, choices: [
      fkC('짝과 둘이 함께 발표하게 한다', fkGL('친구 옆이라 덜 떨리는 첫 발표', '혼자 해내 보는 경험은 다음으로'), { st: { care: 2 }, perf: 1 }, `${kid}이는 짝 옆에 꼭 붙어 서서 한 문장을 읽었다. 목소리는 작았지만 끝까지 읽었다.`, 0),
      fkC('말 대신 그림 지도와 글로 먼저 참여하게 한다', fkGL('자기 속도로 생각을 보여 주기', '말로 하는 발표 연습'), { st: { creative: 1, detail: 1 }, perf: 1 }, `${kid}이는 동네 지도를 그려 왔다. 빵집 아저씨 얼굴까지 그려 넣은 지도에 모둠 친구들이 감탄했다.`, 1),
    ] }; }
  if (ev === 'tb') { const kid = F.kid, tag = `📌 ${F.age}살 때 나는 ${kid}이에게 ${F.k === 0 ? '짝과 함께 발표할 기회를 줬어요' : '그림과 글로 먼저 참여할 기회를 줬어요'}`;
    if (F.k === 0) return { icon: '🎤', tag, title: `학기 말 학예회. ${kid}이가 짝과 둘이 사회를 보겠다고 손을 들었어요! 그런데 리허설 날 짝이 감기로 결석했어요.`, choices: [
      fkC(`${kid}이에게 첫인사 한 줄만 혼자 해 보자고 한다`, fkGL('혼자 무대에 서 보는 첫걸음', '떨려서 울음이 날 수도 있어요'), { st: { care: 1, lead: 1 }, perf: 2, life: { happy: 3 } }, `"안녕하세요, 학예회를 시작하겠습니다." ${kid}이의 한 줄에 강당이 박수로 가득 찼다.`, 0),
      fkC('다른 친구를 새 짝으로 붙여 준다', fkGL('마음 편한 무대, 함께하는 즐거움', '혼자 해 볼 기회는 또 다음으로'), { st: { care: 2 }, perf: 1, life: { social: 3 } }, `새 짝과 ${kid}이는 쉬는 시간마다 대본을 맞췄다. 둘이 주고받는 사회에 강당이 웃음바다가 됐다.`, 1),
    ] };
    return { icon: '📰', tag, title: `${kid}이가 그린 동네 지도가 복도에 걸렸어요. 다른 반 아이들이 "이거 누가 그렸어?" 하고 물어요. 마침 학급 신문 편집장을 뽑는 날이에요.`, choices: [
      fkC(`${kid}이에게 학급 신문 그림 편집장을 맡긴다`, fkGL('친구들을 그림으로 이끄는 역할', '말하기 연습은 또 뒤로'), { st: { creative: 1, lead: 1 }, perf: 2, life: { happy: 3 } }, `${kid}이는 신문 한쪽을 네 칸 만화로 채웠다. 친구들이 "다음 호는 언제 나와?" 하고 물었다.`, 0),
      fkC('지도 앞에서 1분만 설명해 보자고 권한다', fkGL('내 그림이라 말이 쉬운 첫 발표', '거절하면 서로 머쓱할 수도 있어요'), { st: { care: 1, inquiry: 1 }, perf: 2 }, `${kid}이는 지도 위 빵집을 가리키며 말을 시작했다. 1분이 3분이 됐다.`, 1),
    ] }; }
  if (ev === 'g') return { icon: '🕹️', tag: '🔀 개발자의 갈림길', title: '내가 만든 게임 출시 일주일 전! 기획자가 말해요. "친구랑 같이 하기 기능, 지금 넣으면 크게 화제가 될 거야." 그런데 아직 고칠 버그가 37개 남았어요.', choices: [
    fkC('같이 하기 기능을 넣는다', fkGL('새로운 재미, 출시 날의 큰 화제', '버그 고칠 시간과 일주일 동안의 잠'), { st: { creative: 2 }, life: { health: -3 }, perf: 1 }, '일주일 동안 사무실 불이 꺼지지 않았다. 출시 전날 밤, 친구 둘이 함께 뛰는 장면이 처음으로 움직였다.', 0),
    fkC('기능은 다음으로 미루고 버그부터 고친다', fkGL('튼튼한 게임, 마음 편한 출시 날', '출시 날의 큰 화제, 기획자의 아쉬움'), { st: { detail: 2 }, perf: 1 }, '37개 버그를 하나씩 지웠다. 기획자는 아쉬워했지만, 마지막 버그가 사라진 날 팀이 다 같이 박수를 쳤다.', 1),
  ] };
  const tag = `📌 지난해 나는 ${F.k === 0 ? '출시 직전에 같이 하기 기능을 넣었어요' : '기능 대신 버그부터 고쳤어요'}`;
  if (F.k === 0) return { icon: '🔥', tag, title: '출시 첫날, 같이 하기 덕분에 이용자가 열 배로 늘었어요! 그런데 밤 9시, 서버가 멈췄어요. 게시판에 화난 글이 쏟아져요.', choices: [
    fkC('팀과 밤새 서버를 고친다', fkGL('내 손으로 지킨 게임, 서버 실력', '건강과 잠'), { st: { inquiry: 2 }, life: { health: -4 }, perf: 3, fkRole: 'live' }, '새벽 4시, 서버가 다시 살아났다. 아침에 "밤새 고쳐 줘서 고마워요"라는 글이 맨 위에 올라왔다. 그날부터 라이브 운영을 맡게 됐다.', 0),
    fkC('솔직한 사과문을 쓰고 이틀 동안 점검한다', fkGL('이용자의 믿음, 덜 지친 팀', '이틀 동안 떠나는 이용자'), { st: { care: 2 }, perf: 2, life: { happy: 2 }, fkRole: 'live' }, '"저희가 서둘렀습니다." 사과문에 "다음엔 천천히 해도 기다릴게요"라는 댓글이 달렸다. 그날부터 라이브 운영을 맡게 됐다.', 1),
  ] };
  return { icon: '🌱', tag, title: '출시 첫날, 버그 없이 조용히 열렸어요. 리뷰엔 "튼튼해서 좋다. 그런데 친구랑 같이 하고 싶다"는 글이 많아요.', choices: [
    fkC('다음 달 업데이트로 같이 하기 기능을 넣는다', fkGL('이용자 바람을 들어준 두 번째 화제', '또 바쁜 한 달'), { st: { creative: 1, detail: 1 }, perf: 3, fkRole: 'quality' }, '업데이트 날, 이용자가 두 배가 됐다. 이번엔 서버도 끄떡없었다. 팀은 나에게 품질 책임을 맡겼다.', 0),
    fkC('이용자 모임을 열어 무엇을 더 원하는지 직접 듣는다', fkGL('진짜 원하는 것, 오래 남을 팬', '업데이트가 늦어져요'), { st: { care: 1, inquiry: 1 }, perf: 2, life: { social: 3 }, fkRole: 'quality' }, '이용자 열두 명이 사무실에 왔다. 그중 한 명이 낸 아이디어가 다음 업데이트의 이름이 됐다. 팀은 나에게 품질 책임을 맡겼다.', 1),
  ] };
}
wkPickEvent = (f => function () {
  // 축구 신인 갈림길과 그 돌아온 장면(프로 첫 출전)은 다른 장면에 밀리지 않게 먼저
  const w = S.wk;
  if (w && typeof proOn === 'function' && proOn() && !w.switchNow) {
    const id = proNow(), P = proS();
    if (id === 'proRookie' || (id === 'back' && P.pend && P.pend.id === 'proRookie')) { w.ev = 'pro:' + id; w.evFriend = activeFriends().length ? pick(activeFriends()) : 0; S.phase = 'wkEvent'; save(); render(); return; }
  }
  const k = fkDue();
  if (k) { S.wk.ev = 'fk:' + k; S.wk.evFriend = activeFriends().length ? pick(activeFriends()) : 0; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('fk:')) return UI.fkCache || fkDef(w.ev.slice(3));
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('fk:')) {
    const ev = w.ev.slice(3), F = fkS(ev[0]), def = fkDef(ev), c = def.choices[+i]; UI.fkCache = def;
    if (c) {
      if (ev.length === 1) { F.k = c.k; F.t = w.t; F.age = wkAge(); F.job = w.job; S.log.push({ age: wkAge(), t: `🔀 ${c.t}` }); (S.fork.log = S.fork.log || []).push({ age: wkAge(), t: c.t }); }
      else { F.back = true; F.end = c.k; if (c.e.fkRole) F.role = c.e.fkRole; S.log.push({ age: wkAge(), t: `📌 ${c.t}` }); (S.shine = S.shine || []).push({ age: wkAge(), icon: def.icon, t: c.t }); }
    }
    try { return f.apply(this, arguments); } finally { UI.fkCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
