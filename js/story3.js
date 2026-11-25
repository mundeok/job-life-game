// 선생님 플레이 피드백 (2026-11-25 오후)
// 1) 첫 1분 직업 맛보기에서 '틀린 답 → 훈계 한 줄'을 없앤다. 두 선택 모두 다른 결과가 나오는 장면으로.
//    마술사는 선생님 안: 친구가 "나도 마술 해 보고 싶어!"
// 2) 유년기: 시기마다 놀이 하나만 고르고, 그 시기의 추억은 바로 이야기로 보여 준다.
//    유치원 졸업 때 "커서 뭐가 되고 싶니?"만 따로 고른다. 재능 힌트(딸랑이 → 체육 시간)는 그대로.
// 3) 친구 미션: 우정 숫자 대신, 내가 지난 학기에 한 활동을 기억한 친구의 부탁으로 시작한다.
// (story2.js 다음에 불러와요)
'use strict';

// ================= 1) 첫 1분 직업 맛보기 =================
FUTURE.magician = { sit: '친구가 "나도 마술 해 보고 싶어!"라고 해요. 어떻게 할까?', art: '🎩 🃏 🙋',
  choices: [
    { t: '친구를 무대 조수로 초대한다', art: '🎩 🧑‍🤝‍🧑 ✨', res: '둘이 함께 무대에 섰어요. 친구가 카드를 내밀자 박수가 터졌어요. "다음 축제에도 같이 하자!"' },
    { t: '처음 배울 만한 쉬운 마술을 가르쳐 준다', art: '🪙 ✋ ❓', res: '친구가 동전 마술을 연습하더니, 며칠 뒤 자기만의 마술을 만들어 나에게 보여 줬어요!' }] };
const _futureOf3 = futureOf;
futureOf = function (jid) {
  if (FUTURE[jid]) return FUTURE[jid];
  // 다른 직업은 직업 이야기 갈래의 신입 장면을 쓴다 (두 선택 모두 다른 결과가 나오는 장면)
  const sc = (WS[jid] || []).find(s => s.tier === 0);
  if (sc) {
    const ab = sc.choices.filter(c => !c.hint && !c.help).slice(0, 2);
    if (ab.length === 2) return { sit: sc.title.replace(/^[^:]{1,20}:\s*/, ''), art: `${job(jid).icon} ${sc.icon}`, choices: ab.map(c => ({ t: c.t, res: c.now })) };
  }
  return _futureOf3.apply(this, arguments);
};

// ================= 2) 유년기: 놀이 하나만 고르기 =================
const _childPlay3 = childPlay;
childPlay = function (i) {
  if (S.childPlay != null) return;
  const step = S.childStep, last = step >= CHILDHOOD.length - 1;
  _childPlay3.apply(this, arguments);
  if (last) return; // 유치원: 졸업 때 꿈 질문은 따로 고른다
  const c = CHILDHOOD[step], m = pick(c.moments.choices);
  applyEff(m.e);
  if (m.log) S.log.push({ age: parseInt(c.age, 10) + 1, t: m.log });
  S.rep.msgs.push(`📸 그 무렵 추억: ${fill(m.t)}. ${fill(m.msg)}`);
  childNext();
};
// 고른 놀이와 그 무렵 추억은 위쪽 인생 피드에 바로 나온다(따로 상자를 두지 않음)

// ================= 3) 친구 미션: 친구가 건넨 부탁 =================
// say: 친구가 하는 말(지난 학기 내 활동을 기억함) · again: 그 활동을 또 했을 때 · together: 친구와 함께 놀았을 때
const FRIEND_ASK = {
  garden: { say: '네 상추 싹 봤어! 운동회 응원 팻말도 우리가 키운 잎 모양으로 만들까?', again: '상추를 더 돌봤다. 급식 시간에 {f}와(과) 첫 수확한 상추를 나눠 먹었다.', together: '{f}와(과) 잎 모양 팻말을 만들었다. 운동회 날 응원석에서 초록 팻말이 흔들렸다.' },
  sport: { say: '너 지난번에 공 진짜 잘 차더라! 쉬는 시간에 나한테도 알려 줄래?', again: '또 공을 차며 연습했다. {f}도 옆에서 따라 하다 첫 골을 넣고 소리를 질렀다.', together: '{f}에게 공 멈추는 법을 알려 줬다. 다음 날 {f}이(가) "됐어!" 하고 달려왔다.' },
  run: { say: '너 줄넘기 엄청 오래 하더라! 우리 둘이 쌩쌩이 몇 번 하는지 세어 볼까?', again: '줄넘기를 또 했다. {f}이(가) 옆에서 숫자를 세어 주니 기록이 늘었다.', together: '{f}와(과) 번갈아 줄을 넘었다. 둘 다 숨이 차서 바닥에 누워 웃었다.' },
  make: { say: '네가 만든 거 봤어! 우리 반 상자 로봇도 같이 만들래?', again: '또 만들기를 했다. 이번엔 로봇 팔이 움직였다. {f}이(가) 박수를 쳤다.', together: '{f}와(과) 상자 로봇을 만들었다. 교실 뒤 게시판에 둘의 이름이 붙었다.' },
  science: { say: '지난번 실험 재밌어 보이더라. 나도 같이 해 봐도 돼?', again: '또 실험을 했다. {f}이(가) "어? 색이 바뀌었어!" 하고 눈이 동그래졌다.', together: '{f}와(과) 실험 공책을 같이 썼다. 둘만의 실험 이름도 지었다.' },
  read: { say: '너 그 책 다 읽었다며? 나도 빌려줄 수 있어? 다 읽으면 이야기하자!', again: '같은 작가의 책을 또 읽었다. {f}에게 줄거리를 들려주니 {f}도 빌려 갔다.', together: '{f}와(과) 같은 책을 읽고 제일 좋아하는 장면을 서로 말했다. 둘 다 같은 장면이었다!' },
  coding: { say: '네가 만든 코딩 게임 해 봤어! 내가 그린 캐릭터도 넣어 줄래?', again: '코딩을 또 했다. {f}의 캐릭터가 화면에서 폴짝폴짝 뛰었다.', together: '{f}와(과) 같이 게임을 고쳤다. {f}이(가) "내 캐릭터가 움직여!" 하고 신나 했다.' },
  draw: { say: '네 그림 복도에 붙은 거 봤어! 우리 반 생일 카드 같이 그릴래?', again: '또 그림을 그렸다. {f}이(가) 색연필을 빌려 가며 옆에서 따라 그렸다.', together: '{f}와(과) 생일 카드를 함께 그렸다. 받은 친구가 카드를 가방에 소중히 넣었다.' },
  music: { say: '너 연주하는 거 들었어! 학예회 때 내가 노래하고 네가 반주해 줄래?', again: '연주 연습을 또 했다. {f}이(가) 와서 박자에 맞춰 손뼉을 쳤다.', together: '{f}와(과) 함께 노래와 반주를 맞췄다. 학예회 날 둘이 나란히 인사했다.' },
  cook: { say: '네가 만든 주먹밥 맛있다며? 소풍 때 같이 만들어 갈까?', again: '요리를 또 도왔다. 이번엔 달걀말이도 했다. {f}에게 한 조각 나눠 줬다.', together: '{f}와(과) 주먹밥을 만들어 소풍에 갔다. 모양은 삐뚤빼뚤해도 제일 맛있었다.' },
  video: { say: '네가 찍은 영상 봤어! 우리 반 소개 영상도 같이 찍을래?', again: '또 영상을 찍었다. {f}이(가) 출연자가 되어 손을 흔들었다.', together: '{f}와(과) 반 소개 영상을 찍었다. 반 친구들이 보고 깔깔 웃었다.' },
  volunteer: { say: '너 봉사 갔었다며? 다음엔 나도 데려가 줄래?', again: '봉사를 또 갔다. {f}에게 들려줄 이야기가 하나 더 생겼다.', together: '{f}와(과) 함께 공원 쓰레기를 주웠다. 깨끗해진 벤치에 둘이 앉아 쉬었다.' },
  help: { say: '네가 동생들 도와주는 거 봤어. 나도 받아쓰기 좀 도와줄래?', again: '친구·동생 돕기를 또 했다. {f}도 옆에서 같이 도와줬다.', together: '{f}와(과) 받아쓰기 연습을 했다. {f}이(가) 백 점을 받고 시험지를 흔들었다.' },
  speech: { say: '너 발표할 때 하나도 안 떨더라! 나 발표 연습 좀 들어 줄래?', again: '발표 연습을 또 했다. {f}이(가) 맨 앞에서 고개를 끄덕여 줬다.', together: '{f}의 발표를 들어 주고 한 가지씩 칭찬했다. {f}이(가) 발표를 무사히 마쳤다.' },
  council: { say: '임원 일 하느라 바쁘지? 교실 꾸미기는 내가 도와줄게!', again: '학급 일을 또 맡았다. {f}이(가) 먼저 와서 의자를 정리해 줬다.', together: '{f}와(과) 교실 게시판을 꾸몄다. 선생님이 "둘이 손발이 척척이네" 하셨다.' },
  diary: { say: '너 일기 매일 쓴다며? 우리 둘이 교환 일기 해 볼래?', again: '일기를 또 썼다. {f}에게 보여 줄 페이지에 작은 그림도 그렸다.', together: '{f}와(과) 교환 일기를 시작했다. 공책 한 권이 둘의 이야기로 채워졌다.' },
  budget: { say: '너 용돈기입장 쓴다며? 나도 쓰는 법 알려 줘!', again: '용돈기입장을 또 썼다. {f}도 자기 공책을 사서 따라 썼다.', together: '{f}에게 기입장 쓰는 법을 알려 줬다. 둘 다 이번 달에 조금씩 모았다.' },
  tidy: { say: '네 책상 진짜 깔끔하더라. 내 사물함 정리하는 것 좀 도와줄래?', again: '정리정돈을 또 했다. {f}이(가) 보고 "나도 해야지!" 했다.', together: '{f}의 사물함을 같이 정리했다. 잃어버린 줄 알았던 지우개가 나왔다!' },
  study: { say: '너 그 문제 풀었다며? 나 그 부분만 알려 줄래?', again: '공부를 또 했다. 이번엔 {f}이(가) 모르는 문제를 들고 먼저 찾아왔다.', together: '{f}와(과) 같이 문제를 풀었다. 설명하다 보니 나도 더 잘 알게 됐다.' },
  game: { say: '너 그 게임 잘한다며? 우리 같이 할 때 작전 짜 줄래?', again: '게임을 또 했다. {f}와(과) 정한 작전이 딱 맞았다.', together: '{f}와(과) 같이 게임하며 작전을 짰다. 지고 나서도 둘이 깔깔 웃었다.' },
  play: { say: '지난번에 너랑 노는 거 진짜 재밌었어! 이번엔 내가 새 놀이 알려 줄게!', again: '또 친구들과 놀았다. {f}이(가) 알려 준 새 놀이가 반 전체에 퍼졌다.', together: '{f}이(가) 알려 준 새 놀이를 했다. 해가 질 때까지 놀았다.' },
  walkpet: { say: '너네 강아지 산책하는 거 봤어! 다음엔 나도 같이 걸어도 돼?', again: '또 산책을 했다. {f}도 와서 강아지 목줄을 같이 잡았다.', together: '{f}와(과) 강아지를 데리고 공원을 한 바퀴 돌았다. 강아지가 {f}을(를) 졸졸 따라다녔다.' },
};
const _makeMissions3 = makeMissions;
makeMissions = function () {
  const out = _makeMissions3.apply(this, arguments), i = out.findIndex(m => m.type === 'friend' && !m.carried);
  if (i < 0) return out;
  const m = out[i], f = S.friends[m.friend], acts = (S.lastActs || []).filter(id => FRIEND_ASK[id]);
  const act = acts.length ? pick(acts) : null;
  if (!act) { m.text = `💬 ${f.name}: "우리 이번 학기에 같이 놀자! 뭐 하고 놀지 네가 정해."`; m.hint = `${f.name}와(과) 노는 카드나 친구 이야기에서 채워요`; return out; }
  const a = actOf(act);
  out[i] = Object.assign(m, { ask: act, text: `💬 ${f.name}: "${FRIEND_ASK[act].say}"`, hint: act === 'play' ? `${f.name}와(과) 노는 카드를 내면 돼요` : `${f.name}와(과) 놀거나, ${a ? a.name : '그 활동'}을(를) 또 하면 이야기가 달라져요` });
  return out;
};
const _missionProg3 = missionProg;
missionProg = function (m) {
  if (m && m.type === 'friend' && m.ask) {
    const again = (S.lastPicked || []).some(c => c.id === m.ask) ? m.need : 0;
    return [Math.max(0, Math.min(m.need, S.friends[m.friend].score - m.base + again)), m.need];
  }
  return _missionProg3.apply(this, arguments);
};
const _checkMission3 = checkMission;
checkMission = function () {
  const m = S.mission;
  if (m && m.type === 'friend' && m.ask && FRIEND_ASK[m.ask]) {
    const [h] = missionProg(m), f = S.friends[m.friend], A = FRIEND_ASK[m.ask];
    if (h > 0) {
      const again = (S.lastPicked || []).some(c => c.id === m.ask);
      S.rep.stories.push(`💛 ${(again ? A.again : A.together).replace(/\{f\}/g, f.name)}`);
    }
    const short = m.text; m.text = `${f.name}의 부탁 들어주기`;
    const r = _checkMission3.apply(this, arguments); m.text = short; return r;
  }
  return _checkMission3.apply(this, arguments);
};
