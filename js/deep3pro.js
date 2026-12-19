// 2026-12-10 선생님(축구선수로 직업 생활 해 봄): "선택지가 아쉽다, 볼수록 몰입이 안 된다", "국대면 월급이 엄청 올라야",
// "은퇴가 너무 빨리 끝나는 느낌".
// → 축구선수 프로 생활을 성장기 꿈 이야기(deep3.js)와 같은 원칙으로:
//   - 해마다 축구선수만 겪는 장면 1개. 선택지는 선수의 생각이 담긴 문장, 고르기 전엔 단서 칩(🕐·🚌·👫·💰)만.
//   - 고른 것은 다음 해에 사람·기회·결과로 돌아온다(📌 지난 선택).
//   - 주전·국가대표·주장이 되면 연봉 협상: 월급이 크게 오른다(국가대표는 신인의 약 5배).
//   - 은퇴는 갑자기 끝나지 않게: 31살 무렵부터 "몸의 신호" → 은퇴 시기를 내가 고르고(늦어도 36~37살) → 은퇴 경기 → 두 번째 진로.
// (workfit.js 다음에 불러와요)
'use strict';

const proYa = () => !!(S && !S.wk && S.ya && S.ya.job === 'athlete' && S.flags && S.flags.sportSoccer && typeof yaYearType === 'function' && yaYearType() === 'work');
const proOn = () => !!(S && S.flags && S.flags.sportSoccer && ((S.wk && S.wk.job === 'athlete' && !S.wk.paused) || proYa()));
const proAge = () => S.wk ? wkAge() : yaAge();
const proLv = () => S.wk ? S.wk.level : 0;
function proS() { return S.pro || (S.pro = { done: [], pend: null, role: 'bench', club: 'home', picks: {}, retire: 0, payPend: 0 }); }
const po = (t, clue, e, p, msg) => ({ t, clue, e: e || {}, p: p || {}, msg });

// ---------- 장면 ----------
// seed: 처음 장면, back: 다음 해에 돌아오는 장면(고른 번호 k에 따라)
const PRO = [
  { id: 'proFirst', icon: '🥅', cond: () => true,
    title: () => '프로 첫해. 1군 명단에 내 이름이 없어요. 2군 경기장은 관중석이 텅 비어 있어요.',
    opts: () => [
      po('"관중이 없어도 상관없어. 2군 경기를 매주 90분 다 뛰면서 몸으로 증명할래."', ['🕐 주말마다 2군 경기', '🏟️ 빈 관중석'], { st: { body: 2 } }, { k: 0 }, '2군 경기를 한 번도 빠지지 않았다. 경기 기록지에 내 이름이 쌓였다.'),
      po('"1군 훈련이 끝나면 감독님께 내가 부족한 게 뭔지 직접 여쭤볼래."', ['👫 1군 감독님', '🕐 훈련 끝난 뒤'], { st: { inquiry: 1, lead: 1 } }, { k: 1 }, '감독님이 잠깐 놀라더니 내 경기 영상을 같이 보자고 하셨다.'),
      po('"다른 도시 팀에서 임대로 오라는데… 거기선 바로 뛸 수 있대. 가 볼까?"', ['🚌 낯선 도시', '👫 새 동료들', '🏟️ 바로 출전 기회'], { life: { social: -2 } }, { k: 2, club: 'loan' }, '짐 가방 하나 들고 처음 가 보는 도시의 팀으로 갔다.'),
    ],
    back: k => [
      { title: '2군 감독님이 내 경기 영상을 1군에 보냈대요. 이번 주말, 처음으로 교체 명단에 들었어요! 후반 80분, 감독님이 나를 불러요.', opts: [
        po('"10분이어도 괜찮아. 공을 잡으면 바로 앞으로!"', ['⏱️ 10분', '🎯 한 번의 기회'], { perf: 3, st: { body: 1 } }, { role: 'start' }, '첫 1군 경기에서 슈팅을 두 번 때렸다. 다음 경기엔 선발 명단에 들었다.'),
        po('"실수만 안 하면 돼. 쉬운 패스로 팀을 돕자."', ['🧠 안전하게', '👫 팀 동료'], { perf: 2, st: { detail: 1 } }, {}, '패스 성공률 100%. 감독님이 고개를 끄덕였다.'),
      ] },
      { title: '감독님이 영상 속 나를 멈추고 말씀하셨어요. "너는 공격수보다 측면 수비에서 더 빛날 것 같다." 처음 들어 보는 자리예요.', opts: [
        po('"새 자리에서 해 볼게요. 뛸 수 있는 곳이 내 자리예요."', ['🔄 새 자리', '🏟️ 1군 출전 기회'], { perf: 3, st: { inquiry: 1 } }, { role: 'start', two: 1 }, '측면 수비로 첫 선발 출전. 오버래핑 한 번에 관중이 일어섰다.'),
        po('"원래 자리에서 한 시즌만 더 증명할 기회를 주세요."', ['⚽ 원래 자리', '🕐 한 시즌'], { st: { body: 2 }, life: { happy: 2 } }, {}, '감독님이 "좋다, 한 시즌"이라고 하셨다. 개인 훈련 시간이 두 배가 됐다.'),
      ] },
      { title: '임대 간 팀에서 매주 선발로 뛰었어요. 시즌 마지막 경기, 내 골로 팀이 이겼어요! 원래 팀에서 돌아오라는 연락이 왔어요.', opts: [
        po('"돌아가서 1군 주전 경쟁을 해 볼래요."', ['🏠 원래 팀', '⚔️ 주전 경쟁'], { perf: 3 }, { club: 'home', role: 'start' }, '임대 기록을 본 원래 팀 감독님이 나를 선발로 넣었다.'),
        po('"여기서 완전히 이적할래요. 나를 믿어 준 팀이에요."', ['🤝 나를 믿어 준 팀', '🏟️ 매주 출전'], { perf: 2, life: { happy: 4, social: 3 } }, { club: 'small', role: 'start' }, '팬들이 내 이름이 적힌 현수막을 걸어 줬다.'),
      ] },
    ][k] },
  { id: 'proRival', icon: '⚔️', cond: () => proAge() >= 22,
    title: () => '같은 자리에 국가대표 출신 선배가 새로 왔어요. 훈련 경기에서 선배가 나보다 한 발 빨라요.',
    opts: () => [
      po('"선배한테 어떻게 준비하는지 물어볼래. 이기려면 먼저 배워야지."', ['👫 국가대표 선배', '🕐 훈련 끝난 뒤'], { st: { care: 1, inquiry: 1 } }, { k: 0 }, '선배가 경기 전날 꼭 하는 스트레칭과 영상 보기 습관을 알려 줬다.'),
      po('"다른 자리도 연습해 두자. 감독님이 쓸 수 있는 선수가 될래."', ['🔄 두 자리 연습', '🕐 개인 훈련 시간'], { st: { inquiry: 2 } }, { k: 1, two: 1 }, '측면과 중앙을 번갈아 연습했다. 처음엔 어색했다.'),
      po('"뛰지 못하면 의미가 없어. 다른 팀으로 보내 달라고 할래."', ['🚌 다른 팀', '💰 연봉은 비슷'], { life: { happy: -1 } }, { k: 2 }, '구단에 이적을 요청했다. 한동안 마음이 무거웠다.'),
    ],
    back: k => [
      { title: '📌 선배에게 배운 습관을 한 해 동안 지켰어요. 그런데 이번엔 선배가 다쳐서, 큰 경기에 내가 선발로 나가요.', opts: [
        po('"선배가 알려 준 대로 준비하자. 전날 영상, 아침 스트레칭."', ['📼 영상 준비', '🧘 몸 풀기'], { perf: 3, st: { detail: 1 } }, { role: 'start' }, '경기 뒤 선배가 문자를 보냈다. "잘했다. 이제 네 자리다."'),
        po('"선배 몫까지 뛰자! 처음부터 끝까지 전력으로."', ['🔥 전력', '💪 체력'], { perf: 3, life: { health: -3 } }, { role: 'start' }, '90분 내내 달렸다. 다리가 풀렸지만 팀이 이겼다.'),
      ] },
      { title: '📌 두 자리를 연습해 둔 게 통했어요. 경기 중 측면 선수가 빠지자 감독님이 나를 바로 그 자리에 넣었어요.', opts: [
        po('"연습한 대로! 측면에서 크로스를 올리자."', ['🔄 연습한 자리', '🎯 크로스'], { perf: 3, st: { body: 1 } }, { role: 'start' }, '내 크로스로 동점 골이 났다. 감독님이 "두 자리 다 네 거다"라고 했다.'),
        po('"자리는 달라도 할 일은 같아. 동료를 먼저 살리자."', ['👫 동료', '🧠 팀 먼저'], { perf: 2, st: { care: 2 } }, { role: 'start' }, '동료들이 "네가 들어오면 편하다"고 말했다.'),
      ] },
      { title: '📌 이적 요청을 들은 작은 구단이 연락했어요. "우리 팀에선 바로 주전이에요. 연봉은 지금과 비슷해요."', opts: [
        po('"뛸 수 있는 곳으로 갈래요."', ['🏟️ 매주 출전', '🚌 이사'], { perf: 3, life: { social: -2 } }, { club: 'small', role: 'start' }, '새 팀 첫 경기에서 도움을 기록했다.'),
        po('"마지막으로 한 번 더 지금 팀에서 해 볼래요."', ['🏠 지금 팀', '⚔️ 다시 경쟁'], { st: { body: 2 }, life: { happy: 2 } }, { stay: 1 }, '요청을 거두고 훈련장에 가장 먼저 나왔다. 감독님이 그걸 봤다.'),
      ] },
    ][k] },
  { id: 'proContract', icon: '📝', cond: () => proLv() >= 1 || proS().role === 'start',
    title: () => `계약이 끝나 가요. 지금 팀은 "주장감"이라며 재계약을 원하고, 수도권 큰 구단은 연봉을 두 배 준대요. 대신 그 팀엔 국가대표가 셋이나 있어요.`,
    opts: () => [
      po('"큰 구단에 가 볼래. 최고들 사이에서 부딪쳐 봐야 알지."', ['💰 연봉 두 배', '⚔️ 국가대표 셋과 경쟁', '🚌 수도권'], { cash: 30000000 }, { k: 0, club: 'big', payUp: 0.4 }, '큰 구단과 계약했다. 계약금이 통장에 들어왔다.'),
      po('"나를 키워 준 팀에 남을래. 여기서 주장이 되고 싶어."', ['🏠 지금 팀', '👫 동료·팬', '💰 연봉 조금 오름'], { life: { happy: 3, social: 3 } }, { k: 1, payUp: 0.15, stay: 1 }, '재계약서에 사인했다. 팬들이 박수를 쳤다.'),
      po('"해외 리그 입단 테스트에 도전해 볼래. 안 되면 돌아오면 돼."', ['✈️ 해외', '🗣️ 낯선 말', '🎲 테스트'], { st: { inquiry: 1 } }, { k: 2 }, '비행기표를 끊고, 그 나라 말 인사부터 외웠다.'),
    ],
    back: k => [
      { title: '📌 큰 구단에서의 첫 시즌. 벤치에 앉는 날이 많아요. 그래도 훈련장 수준은 지금까지 본 것 중 최고예요.', opts: [
        po('"벤치에서도 배울 게 많아. 국가대표들 훈련을 따라 해 보자."', ['👫 국가대표 동료', '📈 실력'], { st: { body: 2, inquiry: 1 }, perf: 2 }, {}, '시즌 끝 무렵 선발로 나가 결승 골을 넣었다.'),
        po('"출전 시간이 중요해. 반 시즌 임대를 다녀올래."', ['🚌 임대', '🏟️ 출전'], { perf: 3 }, { role: 'start' }, '임대 팀에서 매주 뛰고 돌아오니 감독님 눈빛이 달라졌다.'),
      ] },
      { title: '📌 남은 팀에서 한 해. 주장이 다쳐 내가 임시 주장 완장을 찼어요. 팀이 3연패 중이에요.', opts: [
        po('"경기 전에 한 명 한 명 눈을 보고 말하자. 우리 할 수 있다고."', ['👫 동료들', '🗣️ 주장 한마디'], { st: { lead: 2 }, perf: 3 }, {}, '연패를 끊었다. 라커룸에서 모두 내 이름을 외쳤다.'),
        po('"말보다 내가 먼저 뛰자. 제일 많이 뛰는 주장."', ['🏃 가장 많이 뛰기', '💪 체력'], { st: { body: 2 }, perf: 2, life: { health: -2 } }, {}, '활동량 1위. 동료들이 따라 뛰기 시작했다.'),
      ] },
      { title: '📌 해외 테스트 마지막 날. 감독이 "실력은 좋은데 우리 말을 못 알아듣는다"며 망설여요.', opts: [
        po('"그 나라 말로 준비한 인사와 각오를 직접 말할래."', ['🗣️ 외워 간 말', '💛 진심'], { st: { lead: 1, inquiry: 1 }, perf: 2, cash: 20000000 }, { club: 'abroad', payUp: 0.3 }, '감독이 웃으며 손을 내밀었다. 해외 팀과 계약했다!'),
        po('"아쉽지만 돌아가서 더 준비할래요."', ['🏠 돌아가기', '📘 말 공부'], { st: { inquiry: 2 }, life: { happy: -1 } }, {}, '돌아와서도 매일 30분씩 그 나라 말을 공부했다.'),
      ] },
    ][k] },
  { id: 'proNat', icon: '🇰🇷', cond: () => proLv() >= 1 || proS().role === 'start',
    title: () => '국가대표 예비 명단 35명에 내 이름이 있어요! 최종 23명은 다음 달에 발표돼요. 그런데 이번 주 소속팀 경기가 세 번이에요.',
    opts: () => [
      po('"소속팀 경기 세 번 다 뛰면서 보여 줄래. 감독님이 보러 오신대."', ['🏟️ 경기 3번', '👀 대표팀 감독', '💪 체력'], { perf: 2, life: { health: -3 } }, { k: 0 }, '세 경기 연속 풀타임. 마지막 경기에서 골을 넣었다.'),
      po('"한 경기는 쉬고 몸을 아끼자. 다치면 다 끝이야."', ['🧘 몸 관리', '🕐 쉬는 하루'], { life: { health: 4 } }, { k: 1 }, '감독님께 솔직히 말하고 한 경기를 쉬었다.'),
      po('"대표팀 경기 영상을 보면서 그 팀 전술을 미리 익혀 둘래."', ['📼 대표팀 영상', '🧠 전술'], { st: { inquiry: 2 } }, { k: 2 }, '대표팀의 움직임을 공책에 그려 가며 외웠다.'),
    ],
    back: k => [
      { title: '📌 세 경기 연속 골 덕분에 최종 명단에 들었어요! 그런데 소집 첫날 발목이 조금 시큰해요.', opts: [
        po('"의무팀에 바로 말할래. 숨기면 더 큰일 나."', ['🩺 의무팀', '💛 솔직하게'], { st: { detail: 1 }, life: { health: 3 } }, { nat: 1 }, '이틀 쉬고 나니 괜찮아졌다. 대표팀 데뷔전에서 20분을 뛰었다.'),
        po('"참고 뛰자. 이 기회는 다시 안 올지도 몰라."', ['🔥 참고 뛰기', '⚠️ 발목'], { perf: 2, life: { health: -5 } }, { nat: 1 }, '데뷔전은 뛰었지만, 그 뒤 소속팀 경기 몇 개를 쉬어야 했다.'),
      ] },
      { title: '📌 쉬었던 덕분에 몸이 가벼워요. 최종 명단 발표 날, 마지막 23번째로 내 이름이 불렸어요!', opts: [
        po('"마지막 자리라도 좋아. 훈련에서 제일 먼저 나가자."', ['🏃 가장 먼저', '👫 대표팀 동료'], { perf: 2, st: { body: 1 } }, { nat: 1 }, '교체로 들어간 경기에서 결승 도움을 기록했다.'),
        po('"가족에게 먼저 전화할래."', ['📞 가족', '💛 기쁨'], { life: { happy: 6 } }, { nat: 1 }, '어릴 적 나를 축구 교실에 데려다주던 가족이 울먹였다.'),
      ] },
      { title: '📌 전술을 미리 외워 간 게 통했어요. 대표팀 감독이 "처음 온 선수가 어떻게 이걸 아냐"며 놀랐어요.', opts: [
        po('"공책에 그린 걸 보여 드릴래요."', ['📒 전술 공책', '🧠 분석'], { st: { inquiry: 1, detail: 1 }, perf: 2 }, { nat: 1 }, '감독님이 공책을 넘겨 보더니 "선발"이라고 하셨다.'),
        po('"동료들한테도 같이 보자고 할래요."', ['👫 동료', '🤝 함께'], { st: { care: 1, lead: 1 }, perf: 2 }, { nat: 1 }, '어린 선수들이 내 방에 모여 전술 공책을 봤다.'),
      ] },
    ][k] },
  { id: 'proPK', icon: '🎯', cond: () => proAge() >= 24,
    title: () => '컵 대회 결승, 승부차기! 다섯 번째 키커를 정해야 해요. 감독님이 나를 바라봐요.',
    opts: () => [
      po('"제가 찰게요. 매일 훈련 끝나고 찬 게 백 번이 넘어요."', ['🎯 다섯 번째 키커', '🕐 연습한 시간'], { st: { lead: 1 } }, { k: 0 }, '공을 내려놓고 숨을 크게 쉬었다.'),
      po('"오늘 컨디션이 제일 좋은 후배가 차는 게 맞아요."', ['👫 후배', '🤝 팀 먼저'], { st: { care: 2 } }, { k: 1 }, '후배 어깨를 두드려 줬다. "네가 제일 잘 차."'),
      po('"상대 골키퍼가 어느 쪽으로 뛰는지 봐 둔 게 있어요. 키커에게 알려 줄게요."', ['📼 골키퍼 습관', '🧠 분석'], { st: { inquiry: 2 } }, { k: 2 }, '키커 귀에 대고 속삭였다. "왼쪽 아래."'),
    ],
    back: k => [
      { title: '📌 지난 결승, 내가 찬 공이 골망을 흔들었어요. 그 장면이 뉴스에 나온 뒤로 광고 제안이 왔어요.', opts: [
        po('"어린이 축구화 광고라면 할래요."', ['💰 광고비', '🧒 어린이'], { cash: 40000000, life: { happy: 3 } }, {}, '광고 촬영장에서 어린이 모델들과 공을 찼다.'),
        po('"지금은 축구에만 집중할래요."', ['⚽ 집중', '🕐 훈련 시간'], { st: { body: 2 }, perf: 2 }, {}, '광고 대신 훈련장에 남았다. 다음 시즌 골이 더 늘었다.'),
      ] },
      { title: '📌 그날 후배가 넣은 골로 우승했어요. 1년 뒤, 그 후배가 인터뷰에서 내 이름을 말했어요. "선배가 믿어 줘서 찼어요."', opts: [
        po('"후배들 승부차기 연습을 같이 봐 줄래."', ['👫 후배들', '🧑‍🏫 가르치기'], { st: { care: 1, lead: 1 }, mentor: 1, perf: 1 }, {}, '훈련 끝나고 후배들과 승부차기 내기를 했다.'),
        po('"나도 다시 키커로 나설 수 있게 연습하자."', ['🎯 연습', '💪 자신감'], { st: { body: 1, detail: 1 }, perf: 2 }, {}, '다음 승부차기에선 내가 첫 번째 키커였다.'),
      ] },
      { title: '📌 내가 알려 준 방향대로 차서 우승했어요. 구단 분석팀이 "같이 일해 보지 않겠냐"며 경기 영상 분석을 부탁했어요.', opts: [
        po('"선수로 뛰면서 분석도 도울게요."', ['📊 분석팀', '🕐 쉬는 시간'], { st: { inquiry: 2 }, perf: 2 }, { sp: 1 }, '내 분석 노트가 팀 회의에 쓰였다. 은퇴 뒤 길이 하나 더 보였다.'),
        po('"지금은 선수에 집중할래요. 나중에 꼭 할게요."', ['⚽ 선수 먼저', '📘 나중에'], { st: { body: 2 } }, {}, '분석팀장이 "언제든 오라"며 명함을 줬다.'),
      ] },
    ][k] },
  { id: 'proKid', icon: '✉️', cond: () => proAge() >= 25,
    title: () => `${S.place ? placeShort() + '에 사는 ' : ''}초등학생에게 편지가 왔어요. "저도 선수가 되고 싶은데 우리 학교엔 축구부가 없어요."`,
    opts: () => [
      po('"쉬는 날 그 학교에 가서 같이 공을 차 줄래."', ['🚌 그 학교', '🧒 아이들', '🕐 쉬는 날'], { st: { care: 2 }, life: { happy: 3 } }, { k: 0 }, '운동장에 아이들이 서른 명이나 모였다.'),
      po('"답장에 내가 어릴 때 했던 혼자 하는 연습법을 적어 줄래."', ['✉️ 답장', '📝 연습법'], { st: { detail: 1, care: 1 } }, { k: 1 }, '벽에 공 차기, 줄넘기, 공 멈추기. 세 가지를 그림으로 그려 보냈다.'),
      po('"홈 경기에 가족이랑 초대할래."', ['🎟️ 초대권', '🏟️ 경기장'], { life: { happy: 2, social: 2 } }, { k: 2 }, '경기 전, 관중석에 앉은 그 아이에게 손을 흔들었다.'),
    ],
    back: k => [
      { title: '📌 그 학교 아이들이 "주말 축구 모임"을 만들었대요. 학교에 첫 축구 클럽이 생겼어요!', opts: [
        po('"공 스무 개를 보내 줄래."', ['💸 공 20개', '🧒 아이들'], { cash: -1000000, vol: 1, life: { happy: 4 } }, {}, '아이들이 공에 내 이름을 써서 사진을 보냈다.'),
        po('"은퇴하면 이런 교실을 직접 열고 싶어."', ['🧑‍🏫 유소년 코치', '🌱 은퇴 뒤 꿈'], { st: { care: 1, lead: 1 } }, { sp: 1 }, '은퇴 뒤 하고 싶은 일 목록 맨 위에 "유소년 축구 교실"을 적었다.'),
      ] },
      { title: '📌 그 아이가 연습 영상을 보내왔어요. 벽에 공 차기를 백 번 연속으로 했어요!', opts: [
        po('"다음 단계 연습법을 또 보내 줄래."', ['📝 다음 연습', '✉️ 편지 친구'], { st: { care: 2 } }, {}, '편지가 오갈 때마다 아이 실력이 늘었다.'),
        po('"구단 유소년 테스트를 알려 줄래."', ['🏟️ 유소년 테스트', '🚌 먼 길'], { st: { lead: 1 }, mentor: 1 }, {}, '아이는 테스트에 붙었다. 축하 편지를 보냈다.'),
      ] },
      { title: '📌 그날 경기를 본 아이가 그림을 그려 보냈어요. 내가 골을 넣고 관중석을 가리키는 그림이에요.', opts: [
        po('"라커룸에 붙여 둘래."', ['🖼️ 그림', '💛 힘'], { life: { happy: 5 } }, {}, '힘든 날마다 그 그림을 봤다.'),
        po('"다음 골 세리머니는 그 아이를 위해 할래."', ['⚽ 골 세리머니', '🧒 약속'], { perf: 2, life: { happy: 3 } }, {}, '골을 넣고 관중석을 가리켰다. 중계 카메라가 그 아이를 비췄다.'),
      ] },
    ][k] },
];

// 은퇴: 31살 무렵부터 몸의 신호 → 은퇴 시기를 내가 고른다 → 은퇴 경기
const PRO_BODY = {
  id: 'proBody', icon: '🦵',
  title: () => {
    const a = proAge(), r = proS().retire;
    return r ? `${a}살. 회복이 예전보다 느려요. 지난해 "${r === 1 ? '조금만 더' : '몸 관리하며 계속'}"이라고 정했죠. 올해는 어떻게 할까요?`
      : `${a}살. 경기 다음 날 아침, 다리가 예전 같지 않아요. 어린 후배들은 점점 빨라지고요.`;
  },
  opts: () => {
    const a = proAge(), out = [];
    if (a < 35) out.push(po('"아직 뛸 수 있어. 훈련 방법을 바꿔서 몸을 지키며 계속 뛸래."', ['🧘 몸 관리', '🏟️ 한 시즌 더'], { life: { health: 3 }, st: { detail: 1 } }, { retire: 1 }, '회복 운동과 식단을 바꿨다. 한 시즌을 더 뛰었다.'));
    if (a < 35) out.push(po('"뛰면서 은퇴 뒤를 준비할래. 지도자 자격증 공부를 시작하자."', ['📘 지도자 자격증', '🕐 쉬는 날'], { st: { lead: 1, inquiry: 1 } }, { retire: 2, sp: 1 }, '쉬는 날마다 지도자 자격증 수업을 들었다.'));
    out.push(po('"지금이 가장 멋지게 마무리할 때야. 이번 시즌 끝으로 은퇴할래."', ['🏟️ 은퇴 경기', '👋 팬들과 인사'], { life: { happy: 2 } }, { retire: 9 }, '구단에 은퇴 뜻을 전했다. 마지막 시즌이 시작됐다.'));
    return out;
  },
};
const PRO_FAREWELL = {
  id: 'proFarewell', icon: '👋',
  title: () => { const w = S.wk; return `은퇴 경기 날. 관중석에 "${(w.years.athlete || 0) + (proS().yaYears || 0)}년 동안 고마웠어요" 현수막이 걸렸어요.${proS().nat ? ' 대표팀 동료들도 보러 왔어요.' : ''} 마지막 경기, 어떻게 보낼까요?`; },
  opts: () => [
    po('"마지막까지 90분 다 뛸래. 내 방식대로."', ['🏃 90분', '💪 마지막 힘'], { life: { happy: 5 } }, {}, '종료 휘슬이 울리자 동료들이 나를 헹가래 쳤다.'),
    po('"후반에 후배와 교체되면서 내 주장 완장을 넘겨줄래."', ['👫 후배', '🎗️ 완장'], { st: { care: 1 }, life: { happy: 4, social: 3 } }, {}, '완장을 받은 후배가 울었다. 관중이 모두 일어섰다.'),
    po('"경기 끝나고 관중석을 한 바퀴 돌며 팬들 한 명 한 명과 인사할래."', ['💛 팬들', '🕐 오래오래'], { life: { happy: 4, social: 4 } }, {}, '한 시간 넘게 사인을 하고 사진을 찍었다. 어릴 적 편지를 보낸 아이도 와 있었다.'),
  ],
};

// ---------- 고르기 ----------
function proPickState(id, o) { const P = proS(); P.done.push(id); if (o.p.k != null) P.pend = { id, k: o.p.k, at: proAge() + 1, text: o.t }; }
function proCommon(o, noMsg) {
  const P = proS(), p = o.p || {};
  if (p.role) P.role = p.role;
  if (p.club) P.club = p.club;
  if (p.two) P.two = 1;
  if (p.nat) P.nat = 1;
  if (p.sp) P.sp = (P.sp || 0) + 1;
  if (o.msg && !noMsg) S.rep.msgs.push(`⚽ ${o.msg}`);
}
function proNow() {
  const P = proS(), a = proAge();
  if (P.pend && P.pend.at <= a) return 'back';
  if (S.wk && P.retire === 9) return 'farewell';
  if (S.wk && a >= 36 && !S.wk.athDone2) return 'farewell';
  if (S.wk && a >= 31 && (P.retire === 0 || a - (P.bodyAt || 0) >= 2 || a >= 35)) return 'body';
  const sc = PRO.find(s => !P.done.includes(s.id) && s.cond());
  return sc ? sc.id : null;
}
function proDef(id) {
  const P = proS();
  if (id === 'back') { const sc = PRO.find(s => s.id === P.pend.id), b = sc.back(P.pend.k); return { icon: sc.icon, title: b.title.replace(/^📌\s*/, ''), opts: b.opts, tag: `📌 지난해 나는: ${P.pend.text.replace(/^"|"$/g, '')}` }; }
  if (id === 'body') return { icon: PRO_BODY.icon, title: PRO_BODY.title(), opts: PRO_BODY.opts(), tag: '🦵 선수의 시간' };
  if (id === 'farewell') return { icon: PRO_FAREWELL.icon, title: PRO_FAREWELL.title(), opts: PRO_FAREWELL.opts(), tag: '👋 은퇴 경기' };
  const sc = PRO.find(s => s.id === id); return sc ? { icon: sc.icon, title: sc.title(), opts: sc.opts(), tag: '⚽ 축구선수의 한 해' } : null;
}
// 선수 은퇴는 이 장면들이 정한다(31살부터). 원래의 "34살 은퇴"는 미룬다.
wkPickEvent = (f => function () {
  const w = S.wk;
  if (proOn() && !w.switchNow) {
    if (wkAge() >= 31 && !w.athDone) { w.athDone = true; w.athHold = true; }
    const id = proNow();
    if (id) { w.ev = 'pro:' + id; w.evFriend = activeFriends().length ? pick(activeFriends()) : 0; S.phase = 'wkEvent'; save(); render(); return; }
  }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('pro:')) {
    if (UI.proCache && UI.proCache.ev === w.ev) return UI.proCache.def;
    const d = proDef(w.ev.slice(4)) || { icon: '⚽', title: '', opts: [po('계속', [], {})] };
    return { icon: d.icon, title: d.title, tag: d.tag, choices: d.opts.map(o => ({ t: o.t, e: Object.assign({}, o.e, { clue: o.clue }), msg: o.msg, p: o.p })) };
  }
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('pro:')) {
    const id = w.ev.slice(4), P = proS(), d = proDef(id), o = d && d.opts[i];
    UI.proCache = { ev: w.ev, def: wkEventDef() };
    if (o) {
      const p = o.p || {};
      if (id === 'back') { P.pend = null; }
      else if (id === 'body') { P.bodyAt = proAge(); P.retire = p.retire || P.retire; }
      else if (id === 'farewell') { w.athDone2 = true; w.athDone = false; w.athHold = false; P.retired = wkAge(); S.log.push({ age: wkAge(), t: '👋 은퇴 경기' }); if (typeof moment === 'function') moment('👋', '선수 생활 마무리', `${wkAge()}살, 마지막 휘슬이 울렸어요.`); }
      else proPickState(id, o);
      proCommon(o, true);
      if (p.payUp) { const before = wkMonthPay(); w.payBonus = (w.payBonus || 0) + p.payUp; S.rep.msgs.push(`💰 새 계약: 한 달 월급 ${won(before)} → ${won(wkMonthPay())}`); }
    }
    try { return f.apply(this, arguments); } finally { UI.proCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
// 은퇴 경기 다음 턴에 두 번째 진로 장면(원래 것)이 바로 나오게(계획 화면보다 먼저)
wkDeal = (f => function () {
  const w = S.wk;
  if (w && w.job === 'athlete' && S.pro && S.pro.retired && !w.secondAsked) {
    w.secondAsked = true; w.athDone = true; w.ev = 'second'; S.phase = 'wkEvent'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(wkDeal);
wkPickEvent = (f => function () {
  const w = S.wk;
  if (w && w.job === 'athlete' && S.pro && S.pro.retired && !w.athDone && !w.secondAsked && wkAge() > S.pro.retired) {
    w.secondAsked = true; w.athDone = true; w.ev = 'second'; S.phase = 'wkEvent'; save(); render(); return;
  }
  return f.apply(this, arguments);
})(wkPickEvent);

// 화면: 단서 칩·지난 선택 표시
PHASES.wkEvent = (f => function () {
  let h = f.apply(this, arguments);
  const w = S.wk;
  if (!(w && typeof w.ev === 'string' && w.ev.startsWith('pro:'))) return h;
  const d = wkEventDef();
  d.choices.forEach((c, i) => {
    const chips = c.e.clue && c.e.clue.length ? c.e.clue.map(x => `<span class="dp-clue">${x}</span>`).join('') : '';
    const money = c.e.cash ? `<span class="dp-clue">${c.e.cash > 0 ? '💰 +' : '💸 '}${won(Math.abs(c.e.cash))}</span>` : '';
    if (!chips && !money) return;
    const key = `data-a="wkChoose" data-v="${i}">`, a = h.indexOf(key); if (a < 0) return;
    const b = h.indexOf('</button>', a); if (b < 0) return;
    h = h.slice(0, b) + `<span class="dp-clues small" style="display:block">${chips}${money}</span>` + h.slice(b);
  });
  return h;
})(PHASES.wkEvent);

// ---------- 연봉: 주전·국가대표·주장이 되면 크게 오른다 ----------
const PRO_PAY_UP = [0, 0.6, 1.4, 0.4]; // 프로게이머: 레벨이 오를 때 payBonus 더하기
const PRO_PAY_UP_ATH = [0, 0.6, 0.6, 1.2]; // 운동선수: 주전 → 주장 → 국가대표(2026-12-19 국가대표가 마지막 단계, 합은 그대로 → 국가대표면 신인의 약 5배)
wkEndTurn = (f => function () {
  const w = S.wk, lv = w && w.level, before = w && wkMonthPay();
  if (w && (w.job === 'athlete' || w.job === 'gamer')) {
    const res = f.apply(this, arguments);
    if (S.wk === w && w.level > lv) {
      const ath = w.job === 'athlete', natUp = ath && w.level === 3; // 국가대표 수당·광고는 운동선수가 국가대표가 됐을 때만
      w.payBonus = (w.payBonus || 0) + (ath ? PRO_PAY_UP_ATH : PRO_PAY_UP)[w.level];
      const after = wkMonthPay(), last = S.feed[S.feed.length - 1];
      const line = `💰 연봉 협상: 한 달 월급 ${won(before)} → ${won(after)}${natUp ? ' (국가대표 수당·광고도 들어와요)' : ''}`;
      if (last) last.lines.push(line);
      w.payNote = { t: w.t, text: line + (natUp ? `<br>📺 광고 제안도 들어왔어요: 광고비 ${won(50000000)}` : '') };
      if (natUp) { addCash(50000000); S.wallet.received += 50000000; if (last) last.lines.push(`📺 국가대표가 되자 광고 제안이 들어왔다. 광고비 ${won(50000000)}.`); }
      save(); if (S.phase === 'wkPlan') render();
    }
    return res;
  }
  return f.apply(this, arguments);
})(wkEndTurn);

// ---------- 진로 준비 때(20~25살) 이미 프로가 된 해에도 축구선수 장면 ----------
yaPickEvent = (f => function () {
  if (proYa()) {
    const id = proNow();
    if (id) { S.ya.proEv = id; S.phase = 'proYa'; save(); render(); return; }
  }
  return f.apply(this, arguments);
})(yaPickEvent);
PHASES.proYa = function () {
  const d = proDef(S.ya.proEv); if (!d) return '';
  return `<div class="card event-card"><div class="back-tag">${d.tag}</div><div class="ic">${d.icon}</div><h2>${fill(d.title)}</h2>
    <div class="answer-list">${d.opts.map((o, i) => `<button class="choice" data-a="proYaChoose" data-v="${i}">${fill(o.t)}<span class="dp-clues small">${(o.clue || []).map(x => `<span class="dp-clue">${x}</span>`).join('')}${o.e.cash ? `<span class="dp-clue">${o.e.cash > 0 ? '💰 +' : '💸 '}${won(Math.abs(o.e.cash))}</span>` : ''}</span></button>`).join('')}</div></div>`;
};
ACTIONS.proYaChoose = v => {
  const id = S.ya.proEv, d = proDef(id), o = d && d.opts[+v]; if (!o) return;
  const P = proS(), p = o.p || {};
  if (id === 'back') P.pend = null; else proPickState(id, o);
  proCommon(o);
  if (p.payUp) { P.payPend = (P.payPend || 0) + p.payUp; S.rep.msgs.push('💰 새 계약을 맺었다. 연봉이 올랐다.'); }
  if (typeof growSnapNow === 'function') { try { _growSnap = growSnapNow(); } catch (e) {} }
  yaApply({ st: o.e.st, life: o.e.life, cash: o.e.cash });
  if (typeof growTake === 'function') { try { growTake(); growShow(); } catch (e) {} }
  S.ya.proEv = null;
  yaEndYear();
};
// 진로 준비 때 주전·국가대표가 됐으면 직업 생활도 그 단계에서
startWork = (f => function () {
  const r = f.apply(this, arguments), w = S.wk, P = S.pro;
  if (w && P && w.job === 'athlete' && !P.carried) {
    P.carried = true; P.yaYears = Math.max(0, (S.wk ? wkAge() : 26) - (S.hireAge || 26));
    const lv = P.nat ? 2 : P.role === 'start' ? 1 : 0;
    if (lv > w.level) { for (let i = w.level + 1; i <= lv; i++) w.payBonus = (w.payBonus || 0) + PRO_PAY_UP[i]; w.level = lv; }
    if (P.payPend) w.payBonus = (w.payBonus || 0) + P.payPend;
    save(); render();
  }
  return r;
})(startWork);

// ---------- 2026-12-10 선생님: 평소 능력치를 올리는 선택지(올해 계획)도 구체적인 문장 하나로 ----------
// 축구선수: 한 해를 어떻게 보낼지 문장 하나에 여러 활동을 묶는다. 고르기 전엔 단서 칩만(능력치는 숨김).
// k: push(실력에 몰두) · mid(고르게) · rest(몸과 마음) — 해마다 종류별로 하나씩 나온다.
const SP_PLANS = [
  { k: 'push', icon: '🎯', t: '훈련이 끝나면 혼자 남아 프리킥 100개. 밤에는 다음 상대 경기 영상을 본다.', clue: ['🕐 밤늦게까지', '⚽ 프리킥'], st: { body: 2, inquiry: 1 }, perf: 3, life: { health: -4, happy: -1 }, story: '훈련장 불이 꺼질 때까지 프리킥을 찼다. 밤에는 상대 팀 수비 영상을 공책에 그렸다.' },
  { k: 'push', icon: '🌅', t: '새벽 6시 개인 체력 훈련, 오후엔 팀 훈련, 저녁엔 근력 운동까지.', clue: ['🕐 새벽부터 저녁까지', '💪 체력'], st: { body: 3 }, perf: 3, life: { health: -3, social: -2 }, story: '새벽 운동장을 혼자 달렸다. 시즌 막바지에도 다리가 끝까지 버텼다.' },
  { k: 'push', icon: '🥅', t: '감독님께 부탁해 2군 경기까지 뛰며 경기 감각을 끌어올린다.', clue: ['🏟️ 경기 두 배', '👀 감독님 눈'], st: { body: 2, detail: 1 }, perf: 3, life: { health: -3 }, story: '1군과 2군을 오가며 한 해에 마흔 경기를 넘게 뛰었다.' },
  { k: 'push', icon: '🦶', t: '한 시즌 내내 약한 왼발만 따로 연습해서 두 발을 다 쓰는 선수가 된다.', clue: ['🦶 약한 발', '🕐 매일 30분'], st: { body: 1, creative: 2 }, perf: 2, life: { happy: -1 }, story: '처음엔 공이 엉뚱한 데로 날아갔다. 시즌 끝, 왼발로 첫 골을 넣었다.' },
  { k: 'mid', icon: '🤝', t: '팀 훈련엔 온 힘을 다하고, 쉬는 날엔 후배들과 슈팅 내기를 한다.', clue: ['👫 후배들', '😄 즐겁게'], st: { body: 1, care: 1, lead: 1 }, perf: 1, life: { social: 3 }, mentor: 1, story: '슈팅 내기에서 진 사람이 음료수를 샀다. 후배들이 나를 "형·언니"보다 "코치님"이라 불렀다.' },
  { k: 'mid', icon: '📼', t: '분석관과 함께 내 경기 영상을 다시 보며, 잘한 장면과 아쉬운 장면을 공책에 정리한다.', clue: ['📊 경기 분석', '📓 내 경기 공책'], st: { inquiry: 2, detail: 1 }, perf: 1, story: '공을 받기 전에 고개를 드는 횟수가 늘었다. 공책이 두 권째가 됐다.' },
  { k: 'mid', icon: '🧑‍🏫', t: '개인 코치에게 한 달에 두 번 자세를 교정받는다.', clue: ['💸 600만 원', '🔧 자세 교정'], st: { body: 2, detail: 2 }, perf: 2, cash: -6000000, story: '달릴 때 상체가 흔들리는 버릇을 고쳤다. 공 차는 소리가 달라졌다.' },
  { k: 'mid', icon: '✈️', t: '해외 진출을 꿈꾸며 저녁마다 외국어 수업을 듣는다.', clue: ['🗣️ 외국어', '🕐 저녁 1시간'], st: { inquiry: 2, lead: 1 }, perf: 1, noAbroad: 1, story: '외국인 동료와 처음으로 농담을 주고받았다.' },
  { k: 'mid', icon: '🍽️', t: '저녁마다 그 나라 말 수업을 듣고, 주말엔 현지 동료 집에 초대받아 밥을 먹는다.', clue: ['🗣️ 그 나라 말', '👫 현지 동료'], st: { inquiry: 2, care: 1 }, perf: 1, life: { social: 3 }, onlyAbroad: 1, story: '동료 어머니가 만든 음식을 처음 먹어 봤다. 그 뒤로 라커룸 농담이 귀에 들어왔다.' },
  { k: 'rest', icon: '😴', t: '쉬는 날엔 휴대폰을 끄고 푹 잔다. 스트레칭과 마사지로 몸을 회복한다.', clue: ['🛌 푹 자기', '🧘 회복'], life: { health: 8, happy: 3 }, story: '다친 곳 없이 한 시즌을 마쳤다. 몸이 가볍다는 말을 처음 해 봤다.' },
  { k: 'rest', icon: '🧒', t: '쉬는 날엔 동네 어린이 축구 교실에서 아이들에게 공 차는 법을 가르친다.', clue: ['🧒 동네 아이들', '⚽ 재능 나눔'], st: { care: 2 }, life: { happy: 4, social: 4 }, vol: 1, story: '아이들이 내 이름을 부르며 달려왔다. 축구를 처음 좋아했던 마음이 떠올랐다.' },
  { k: 'rest', icon: '🥗', t: '구단 영양사와 식단을 짜고, 잠자는 시간과 몸무게를 매일 기록한다.', clue: ['🥗 식단', '📓 몸 기록'], st: { detail: 2 }, life: { health: 6 }, perf: 1, story: '야식을 끊고 일찍 잤다. 후반 막판에도 숨이 덜 찼다.' },
  { k: 'rest', icon: '📘', t: '은퇴 뒤를 생각해 쉬는 날마다 지도자 자격증 공부를 조금씩 한다.', clue: ['📘 지도자 자격증', '🕐 쉬는 날'], st: { lead: 2, inquiry: 1 }, life: { health: 2 }, minAge: 27, story: '자격증 책에 밑줄이 늘었다. 언젠가 내가 가르칠 아이들을 떠올렸다.' },
  { k: 'rest', icon: '🧘', t: '다치지 않으려고 요가와 필라테스를 배우고, 훈련 전후 스트레칭을 두 배로 늘린다.', clue: ['🧘 유연성', '🩹 부상 예방'], st: { body: 1, detail: 1 }, life: { health: 7, happy: 1 }, story: '햄스트링이 뻐근한 날이 줄었다. 한 시즌 동안 한 번도 다치지 않았다.' },
  { k: 'rest', icon: '🧠', t: '중요한 경기 전마다 스포츠 심리 상담을 받고, 떨릴 때 쓰는 나만의 루틴을 만든다.', clue: ['🧠 마음 훈련', '🔁 경기 전 루틴'], st: { inquiry: 1, lead: 1 }, life: { happy: 4 }, perf: 1, story: '승부차기 전에 숨을 세 번 쉬는 루틴이 생겼다. 떨려도 발이 흔들리지 않았다.' },
];
const spOn = () => proOn() && S.wk && !S.wk.paused && !S.wk.athDone2;
function spDeal() {
  const w = S.wk, a = wkAge();
  const ab = typeof wpAbroad === 'function' && wpAbroad();
  const ok = p => (!p.minAge || a >= p.minAge) && (!p.needKids || (w.kids && !w.kidOut)) && !(p.noAbroad && ab) && !(p.onlyAbroad && !ab);
  const last = w.spLast || [];
  const pickK = k => { const pool = SP_PLANS.map((p, i) => i).filter(i => SP_PLANS[i].k === k && ok(SP_PLANS[i])); const fresh = pool.filter(i => !last.includes(i)); return pick(fresh.length ? fresh : pool); };
  w.spOpts = ['push', 'mid', 'rest'].map(pickK);
  w.spLast = w.spOpts.slice();
}
wkDeal = (f => function () { const r = f.apply(this, arguments); if (S.wk && S.phase === 'wkPlan' && spOn()) { spDeal(); save(); render(); } return r; })(wkDeal);
wkCard = (f => function (id) {
  if (typeof id === 'string' && id.startsWith('sp:')) {
    const p = SP_PLANS[+id.slice(3)], m = Math.max(2, wkEnergy()) / 2.5, sc = o => { const r = {}; for (const k in o || {}) r[k] = o[k] > 0 ? Math.max(1, Math.round(o[k] * m)) : o[k]; return r; };
    return { id, name: p.t, icon: p.icon, st: sc(p.st), perf: p.perf ? Math.round(p.perf * m * 10) / 10 : 0, life: p.life, cash: p.cash, invest: p.invest, vol: p.vol, mentor: p.mentor, kidTime: p.kidTime, story: p.story };
  }
  return f.apply(this, arguments);
})(wkCard);
PHASES.wkPlan = (f => function () {
  let h = f.apply(this, arguments); const w = S.wk;
  if (!spOn() || !w.spOpts || UI.wkManual) return h;
  const opp = (w.hand || []).find(id => id.startsWith('opp:'));
  const ids = [...w.spOpts.map(i => 'sp:' + i), ...(opp ? [opp] : [])];
  const a = h.indexOf('<p style="margin:8px 0;font-weight:700">'), b = h.indexOf('<div class="row" style="justify-content:flex-end');
  if (a < 0 || b < 0) return h;
  const sel = UI.wkPick || [];
  const cards = `<p style="margin:8px 0;font-weight:700">훈련과 경기 말고, 올해는 무엇에 더 힘을 쏟을까요? 하나를 골라요.</p><div class="answer-list">${ids.map(id => {
    const d = wkCard(id), on = sel.length === 1 && sel[0] === id;
    const p = id.startsWith('sp:') ? SP_PLANS[+id.slice(3)] : null;
    const chips = p ? p.clue.map(x => `<span class="dp-clue">${x}</span>`).join('') : `<span class="dp-clue">⏳ 이번뿐인 기회</span>${d.cost ? `<span class="dp-clue">💸 ${won(d.cost)}</span>` : ''}`;
    return `<button class="choice ${on ? 'on' : ''}" data-a="spPick" data-v="${id}">${p ? '' : `${d.icon} `}${wkFill(p ? `"${d.name}"` : d.name)}<span class="dp-clues small" style="display:block">${chips}</span></button>`;
  }).join('')}</div><p style="text-align:right;margin:4px 0"><button class="btn ghost small" data-a="wkManual">✋ 카드로 직접 고르기</button></p>`;
  const go = `<div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn orange" data-a="wkPlanGo" ${sel.length ? '' : 'disabled'}>${sel.length ? `${wkYrs()}년 보내기 ▶` : '올해 계획을 하나 골라요'}</button></div></div>`;
  return (h.slice(0, a) + cards + go).replace(/\(📌 ([^)]*?)에 힘을 쏟느라 1개 적어요\)/, '(📌 올해는 「$1」도 함께 준비해요)');
})(PHASES.wkPlan);
ACTIONS.spPick = v => { UI.wkPick = [v]; refreshPlay(); };
