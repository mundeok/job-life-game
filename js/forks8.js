// 교사·게임 개발자 중년·베테랑 갈림길, 프로게이머 갈림길 (2026-12-19, GPT 15차 평가 · 선생님 "제안대로 모두 진행")
// - 교사·게임 개발자: 초년 갈림길은 forks.js(t·g) 그대로, 중년(m)·베테랑(v)만 F2 틀로 더한다(초년 e가 없는 F2 직업, f2Due가 건너뜀).
// - 프로게이머: 선수 시절이 짧아(20대 후반 은퇴) 두 개만.
//   신인(r): 강팀 후보로 배우기 / 작은 팀 주전 → 다음 해 📌(rb)
//   은퇴 두 해 전(x): 오래 함께한 동료 둘의 제안(어린 선수 코치 / 경기 해설 방송) → 다음 해 📌(xb) → 두 번째 진로 화면에서 그 길이 맨 위에.
//   진로 준비 때 이미 프로면 진로 준비 이야기 틀(YA_EVENTS fg_r·fg_rb)로, 직업 생활이면 w.ev = 'fg:' + r|rb|x|xb.
//   상태: S.fork.gr = { k, age, t, back, end }, S.fork.gx = { k, age, t, back, end }, 동료 이름 S.fork.gm = { p, q }
// - 글 속 {wo:대신 글}: 내가 지은 대표작 이름(「…」), 없으면 대신 글(forks2.js f2Txt, wonames.js).
// forks7.js 뒤, forkinfo.js 앞에 불러온다.
'use strict';

Object.assign(F2, {
  teacher: { mid: 40, vet: 52, who: '동료 선생님',
    m: { title: '{role}로 {yrs}. 교감 선생님이 "내년에 학년 부장을 맡아 줄래요?" 하셨어요. 부장이 되면 학년 전체 행사를 맡지만, 우리 반 아이들과 보내는 시간은 줄어요.',
      o: [f2o('담임만 맡아 우리 반에 집중한다', '아이 한 명 한 명과 보내는 시간', '학년 전체를 바꿀 기회', { care: 2 }, '올해도 교실 뒷문 옆에 "고민 우체통"을 달았다. 첫 주에 쪽지가 일곱 장 들어왔다.', { role: '우리 반 담임 선생님' }),
        f2o('학년 부장을 맡는다', '다섯 반이 함께하는 큰 행사', '우리 반 아이들과 노는 쉬는 시간', { lead: 2 }, '첫 학년 회의. 선생님 다섯 명이 각자 다른 현장 체험 장소를 내놓았다.', { role: '학년 부장 선생님' })],
      b: [{ title: '고민 우체통에 이름 없는 쪽지가 왔어요. "요즘 쉬는 시간에 혼자 있어요." 글씨를 보니 누군지 알 것 같아요.', o: [
          f2o('모둠을 바꿀 때 그 아이 곁에 마음 따뜻한 친구를 앉힌다', '아이도 모르게 생기는 친구', '아이에게 직접 들을 이야기', { care: 2 }, '한 달 뒤, 그 아이가 쉬는 시간에 보드게임 상자를 들고 친구들 사이에 앉았다.', { life: { happy: 2 } }),
          f2o('점심시간에 그 아이와 화분에 물을 주며 이야기한다', '아이가 직접 털어놓는 마음', '점심시간 내 쉬는 시간', { care: 1, inquiry: 1 }, '"전학 온 뒤로 말 걸기가 어려웠어요." 아이가 처음으로 길게 이야기했다.')] },
        { title: '학년 현장 체험학습 날, 버스 한 대가 고장 나 출발이 한 시간 늦어진대요. 아이들 150명이 운동장에서 기다려요.', o: [
          f2o('운동장에서 학년 전체 놀이를 바로 연다', '기다림이 놀이가 된 하루', '계획대로 짠 체험 시간 한 시간', { lead: 1, creative: 1 }, '반 대항 꼬리잡기가 열렸다. 버스가 오자 아이들이 "벌써?" 했다.', { life: { social: 2 } }),
          f2o('체험 장소에 전화해 일정을 뒤로 미룬다', '빠짐없이 다 하는 체험', '집에 일찍 돌아오는 시간', { detail: 2 }, '부모님들께 안내 문자를 보냈다. 저녁 늦게 왔지만 한 곳도 빠지지 않았다.')] }] },
    v: { title: '교사로 {yrs}. 정년까지 남은 몇 해를 어디서 보낼지 정해요. 학생이 열두 명뿐인 섬마을 학교에서 와 달라는 연락이 왔어요.',
      o: [f2o('섬마을 작은 학교로 간다', '전교생 이름을 다 아는 학교', '오래 다닌 학교와 동료들', { care: 1, creative: 1 }, '배를 타고 첫 출근. 전교생 열두 명이 선착장에 나와 있었다.', { role: '섬마을 학교 선생님', rt: '마지막 날, 섬 아이들이 선착장에서 직접 만든 깃발을 흔들었어요.' }),
        f2o('지금 학교에 남아 새내기 선생님들을 돕는다', '내 교실 노하우가 이어짐', '새로운 곳에서의 시작', { lead: 1, care: 1 }, '새내기 선생님 세 명과 매주 목요일 "교실 고민 모임"을 열었다.', { role: '새내기 선생님들의 선배', rt: '마지막 날, 새내기였던 선생님들이 내 교실 칠판에 "고맙습니다"를 크게 써 두었어요.' })],
      b: [{ title: '섬마을 학교 졸업식이 다가와요. 올해 졸업생은 딱 두 명이에요. 두 아이가 "큰 졸업식을 해 보고 싶어요" 해요.', o: [
          f2o('온 마을 어르신들을 졸업식에 초대한다', '마을 모두가 축하하는 졸업식', '조용하고 짧은 졸업식', { care: 2 }, '어르신들이 꽃 대신 직접 기른 귤을 들고 왔다. 강당이 꽉 찼다.', { life: { social: 3 } }),
          f2o('옛 제자들에게 축하 영상을 부탁한다', '먼저 자란 형·누나들의 응원', '영상을 모으느라 늦게 자는 며칠', { creative: 1, lead: 1 }, '{wo:예전 우리 반} 제자들이 보낸 축하 영상이 스무 개 넘게 왔다. 두 아이가 끝까지 화면을 봤다.')] },
        { title: '"교실 고민 모임"에 온 새내기 선생님이 울먹여요. "우리 반 아이들이 제 말을 안 들어요."', o: [
          f2o('그 반 수업에 한 시간 함께 들어가 본다', '같은 교실에서 찾은 실마리', '내 반 수업 준비 시간', { detail: 1, care: 1 }, '뒤에서 보니 아이들은 말을 안 듣는 게 아니라 질문할 틈이 없었다.'),
          f2o('내가 처음 담임을 맡던 해 이야기를 들려준다', '"나만 그런 게 아니구나" 하는 마음', '바로 쓸 수 있는 방법', { care: 2 }, '{wo:첫 우리 반} 아이들과 첫 한 달 동안 매일 헤맸던 이야기를 했다. 새내기 선생님이 웃었다.')] }] } },

  gamedev: { mid: 38, vet: 48, who: '개발 동료',
    m: { title: '{role}로 {yrs}. 회사가 큰 게임의 책임자를 맡아 달래요. 그런데 마음속엔 오래 키운 작은 게임 아이디어가 있어요.',
      o: [f2o('큰 게임의 책임자가 된다', '많은 사람이 하는 게임을 이끄는 경험', '내 아이디어를 직접 만들 시간', { lead: 2 }, '첫 회의에 팀원이 예순 명. 이름을 다 외우는 데 일주일이 걸렸다.', { role: '큰 게임의 책임자' }),
        f2o('회사를 나와 작은 팀으로 내 게임을 만든다', '내가 정말 만들고 싶던 게임', '꼬박꼬박 나오는 월급', { creative: 2 }, '{q}와 둘이 작은 사무실을 빌렸다. 화이트보드에 첫 그림을 그렸다.', { role: '작은 게임 팀 대표' })],
      b: [{ title: '업데이트를 일주일 앞두고, 미리 해 본 아이들이 "이 보스는 너무 어려워서 재미없어요" 해요.', o: [
          f2o('출시를 일주일 미루고 보스를 다시 만든다', '아이들이 끝까지 즐기는 게임', '약속한 출시 날짜', { detail: 1, creative: 1 }, '사과 공지를 올렸다. 일주일 뒤 "이제 깰 수 있어요!" 댓글이 쏟아졌다.'),
          f2o('그대로 내고, 돌아가는 쉬운 길을 하나 더 만든다', '날짜도 지키고 길도 하나 더', '처음 생각한 딱 하나의 길', { lead: 1, inquiry: 1 }, '보스 옆에 "돌아가는 숲길"이 생겼다. 어떤 아이들은 일부러 어려운 길로 갔다.')] },
        { title: '내 게임을 만든 지 1년, 모아 둔 돈이 반으로 줄었어요. 큰 회사가 "게임을 사고 싶다"고 해요.', o: [
          f2o('팔지 않고 먼저 체험판을 낸다', '끝까지 내 뜻대로 만드는 게임', '마음 편한 통장', { creative: 1, lead: 1 }, '체험판에 "우리 동네 같아요" 후기가 달렸다. 그 힘으로 한 해를 더 버텼다.'),
          f2o('큰 회사와 함께 만들기로 한다', '든든한 돈과 더 많은 사람', '혼자 정하던 게임의 모든 것', { care: 1, detail: 1 }, '큰 회사 사람들이 내 그림을 보고 "이건 꼭 남기자"고 했다.')] }] },
    v: { title: '게임 개발자로 {yrs}. 대학에서 게임 만들기를 가르쳐 달래요. 그런데 오래 함께한 팀이 "마지막으로 한 게임만 더 같이 만들자"고 해요.',
      o: [f2o('대학에서 학생들을 가르친다', '내 노하우를 이어받는 학생들', '직접 게임을 만드는 손맛', { care: 1, lead: 1 }, '첫 수업 숙제는 "종이로 게임 하나 만들어 오기"였다.', { role: '게임 만들기 교수', rt: '마지막 날, 학생들이 만든 게임 열 개가 연구실 책상 위에 놓여 있었어요.' }),
        f2o('팀과 마지막 게임을 만든다', '오랜 동료들과 완성하는 마지막 작품', '쉬어 가며 정리할 몇 해', { creative: 2 }, '{wo:첫 게임}에 나왔던 캐릭터를 다시 꺼내 그렸다.', { role: '마지막 게임을 만든 개발자', rt: '마지막 날, 팀원들이 마지막 게임의 엔딩 화면에 내 이름을 넣어 보여 줬어요.' })],
      b: [{ title: '내 수업을 들은 학생이 게임 대회에 나가요. 그런데 대회 전날 밤, 게임이 자꾸 멈춘다며 연락이 왔어요.', o: [
          f2o('밤늦게까지 화면을 같이 보며 원인을 찾는다', '학생이 끝까지 내는 게임', '학생 혼자 원인을 찾아보는 경험', { detail: 2 }, '새벽 두 시, 멈추는 곳을 찾았다. 학생이 "잠 못 주무셨죠" 하며 웃었다.', { life: { health: -1 } }),
          f2o('"멈추는 곳을 적어 보면 길이 보여" 한마디만 해 준다', '학생 스스로 찾은 해결', '대회에서 실수 없는 게임', { care: 1, inquiry: 1 }, '학생이 혼자 찾아냈다. 대회에서 한 번 멈췄지만 "제가 고쳤어요" 하고 발표했다.')] },
        { title: '마지막 게임이 나온 날, 한 이용자가 글을 남겼어요. "{wo:첫 게임}을 하던 아이가 이제 어른이 되어 자기 아이와 같이 해요."', o: [
          f2o('그 가족을 게임 속 마을 사람으로 넣는다', '게임 속에 남은 한 가족', '처음 짠 게임 내용 그대로', { creative: 1, care: 1 }, '다음 업데이트에 그 가족이 마을 빵집 주인으로 나왔다.'),
          f2o('이용자들의 옛 이야기를 모아 개발 일기를 쓴다', '함께 자란 이용자들과의 추억', '다음 게임을 구상할 시간', { detail: 1, care: 1 }, '개발 일기 마지막 장에 이용자들이 보낸 사진 백 장을 붙였다.')] }] } },
});

// ================= 🎮 프로게이머 =================
const FG_ICON = '🎮';
function fgS(k) { const F = S.fork || (S.fork = {}); return F[k] || (F[k] = { k: null, t: 0, back: false }); }
function fgMates() {
  const F = S.fork || (S.fork = {});
  if (!F.gm) { const pool = F2_PEOPLE.filter(n => !(S.friends || []).some(f => f.name === n)); const p = pick(pool) || '민재'; F.gm = { p, q: pick(pool.filter(n => n !== p)) || '다은' }; }
  return F.gm;
}
const fgYa = () => !!(!S.wk && S.ya && S.ya.job === 'gamer' && typeof yaYearType === 'function' && yaYearType() === 'work');
const fgWk = () => { const w = S.wk; return !!(w && w.job === 'gamer' && !w.paused && !w.athDone2 && !w.secondAsked && w.ev !== 'second' && !w.switchNow); };
const fgAge = () => (S.wk ? wkAge() : yaAge());
const fgRetire = () => (S.wk && typeof rtRetireAge === 'function' ? rtRetireAge() : 99);
function fgTxt(t) {
  const M = fgMates();
  const J = { p: M.p, q: M.q, jid: 'gamer' };
  return typeof f2Txt === 'function' ? f2Txt(t, J) : t;
}
function fgDue() {
  const ya = fgYa(), wk = fgWk(); if (!ya && !wk) return null;
  const a = fgAge(), R = fgS('gr'), X = fgS('gx');
  if (wk && a >= fgRetire()) return null; // 은퇴하는 해는 은퇴가 먼저
  if (R.k == null && a <= 28 && !(X.k != null)) return 'r';
  if (R.k != null && !R.back && a >= R.age + 1) return 'rb';
  if (!wk) return null;
  const w = S.wk;
  if (X.k == null && wkAgeAt(w.t + 2) >= fgRetire()) return 'x';
  if (X.k != null && !X.back && w.t >= X.t + 1) return 'xb';
  return null;
}
const fgC = (t, g, l, st, msg, x) => ({ t: fgTxt(t), msg: fgTxt(msg), e: Object.assign({ gl: fkGL(fgTxt(g), fgTxt(l)), st }, x || {}) });
function fgDef(ev) {
  const R = fgS('gr'), X = fgS('gx'), M = fgMates();
  if (ev === 'r') return { icon: FG_ICON, tag: '🔀 프로 첫해의 갈림길', title: '프로 첫해. 우승을 노리는 강팀은 "1년 동안 후보로 연습하며 배우자"고 하고, 작은 팀은 "바로 주전으로 대회에 나가자"고 해요.', choices: [
    fgC('강팀 후보로 들어가 배운다', '최고 선수들과 하는 매일 연습', '대회 무대에 서는 1년', { inquiry: 2, detail: 1 }, '하루 열 판씩, 선배들 경기 화면을 처음부터 끝까지 다시 봤다.'),
    fgC('작은 팀 주전으로 바로 대회에 나간다', '큰 대회 무대 경험', '강팀 선배들에게 배울 시간', { lead: 1, detail: 1 }, '첫 대회 첫 경기. 손이 떨려 마우스를 두 번 놓쳤다. 그래도 끝까지 했다.')] };
  if (ev === 'rb') {
    const tag = `📌 ${R.age}살 프로 첫해에 나는 ${R.k === 0 ? '강팀 후보로 들어가 배웠어요' : '작은 팀 주전으로 바로 뛰었어요'}`;
    if (R.k === 0) return { icon: FG_ICON, tag, title: '강팀 후보로 1년. 결승전 날, 주전 선배가 손목이 아파 내가 대신 나가요. 상대는 내가 매일 영상으로 연구한 팀이에요.', choices: [
      fgC('연구한 상대 습관에 맞춰 작전을 바꾸자고 말한다', '내가 연구한 것이 통하는 순간', '선배들이 익숙한 원래 작전', { inquiry: 1, lead: 1 }, '상대가 늘 쓰던 길목을 먼저 막았다. 세트 스코어 3대 2, 우승!', { perf: 3 }),
      fgC('원래 작전대로 내 자리만 실수 없이 지킨다', '믿고 맡길 수 있는 선수라는 평가', '내 이름을 알릴 큰 장면', { detail: 2 }, '눈에 띄는 장면은 없었지만 실수도 없었다. 감독님이 "다음 시즌 주전"이라고 했다.', { perf: 2 })] };
    return { icon: FG_ICON, tag, title: '작은 팀 주전으로 1년. 대회마다 졌지만 조금씩 가까워졌어요. 그런데 강팀이 "우리 팀으로 오라"고 해요. 동료들은 내가 떠날까 봐 걱정해요.', choices: [
      fgC('작은 팀에 남아 함께 올라가기로 한다', '동료들과 처음 함께 이기는 날', '강팀에서 우승할 기회', { care: 1, lead: 1 }, '다음 시즌 8강. 대기실에서 동료들과 끌어안고 소리를 질렀다.', { perf: 2, life: { social: 3 } }),
      fgC('강팀으로 옮긴다', '우승을 노리는 큰 무대', '처음 함께한 동료들', { inquiry: 1, detail: 1 }, '떠나는 날, 옛 동료들이 내 의자에 "다음 대회에서 보자" 쪽지를 붙여 두었다.', { perf: 3, life: { social: -2 } })] };
  }
  if (ev === 'x') return { icon: FG_ICON, tag: '🔀 선수 생활 끝 무렵의 갈림길', title: fgTxt(`${wkAge()}살. 손이 예전만큼 빠르지 않다는 걸 느껴요. 오래 함께한 동료 둘이 제안해요. {q}는 "남은 시즌 같이 연습생들을 가르치자", {p}는 "쉬는 날마다 같이 경기 해설 방송을 해 보자"고 해요.`), choices: [
    fgC('{q}와 함께 연습생들을 가르친다', '은퇴 뒤 코치로 가는 길', '마지막 시즌 내 연습 시간', { care: 2, lead: 1 }, '연습실 한쪽에 연습생 자리 다섯 개를 만들었다. {q}가 시간표를 짰다.', { fgSecond: 'escoach' }),
    fgC('{p}와 함께 해설 방송을 해 본다', '은퇴 뒤 방송인으로 가는 길', '쉬는 날 저녁', { creative: 1, lead: 1 }, '첫 방송 시청자는 서른두 명. {p}가 "시작이 좋다" 했다.', { fgSecond: 'caster' })] };
  const tag = `📌 ${X.age}살에 나는 ${X.k === 0 ? `${f2Jo(M.q, '와')} 연습생들을 가르치기로 했어요` : `${f2Jo(M.p, '와')} 해설 방송을 시작했어요`}`;
  if (X.k === 0) return { icon: FG_ICON, tag, title: '내가 가르치던 열일곱 살 연습생이 첫 대회에 나가요. 경기 직전, 긴장해서 손이 얼음처럼 차가워요.', choices: [
    fgC('손을 녹이는 내 경기 전 습관을 알려 준다', '연습생이 첫 무대를 버티는 힘', '감독님과 나눌 마지막 작전 설명', { care: 2 }, '따뜻한 물에 손을 담그고 숨을 세 번. 연습생이 첫 판을 이겼다.', { perf: 1 }),
    fgC('"져도 괜찮아, 다음 판이 있어" 하고 웃어 준다', '긴장 대신 웃음', '꼼꼼한 마지막 점검', { lead: 1, care: 1 }, '연습생이 웃으며 들어갔다. 졌지만 나오면서 "다음엔 이길래요" 했다.', { perf: 1 })] };
  return { icon: FG_ICON, tag, title: fgTxt('{p}와 해설 방송을 한 지 1년. 오늘 화면에 내 옛 경기 영상이 나와요. 채팅창에 {wo:내 이름}이 줄줄이 올라와요.'), choices: [
    fgC('그 경기에서 실수한 장면까지 솔직하게 설명한다', '믿을 수 있는 해설가라는 평가', '멋있게만 남고 싶은 마음', { inquiry: 1, care: 1 }, '"이 장면은 제가 너무 서둘렀어요." 채팅창이 웃음으로 가득 찼다.', { perf: 1 }),
    fgC('오늘 경기 선수들 이야기로 바로 넘어간다', '오늘 선수들이 주인공인 방송', '옛 팬들과 나눌 추억', { detail: 1, lead: 1 }, '방송이 끝나자 {p}가 "선수 시절보다 침착하네" 했다.', { perf: 1 })] };
}
function fgRecord(ev, c, i) {
  const F = fgS(ev[0] === 'r' ? 'gr' : 'gx'), a = fgAge();
  if (ev.length === 1) { F.k = +i; F.age = a; F.t = S.wk ? S.wk.t : -1; S.log.push({ age: a, t: `🔀 ${c.t}` }); (S.fork.log = S.fork.log || []).push({ age: a, t: c.t }); }
  else { F.back = true; F.end = +i; S.log.push({ age: a, t: `📌 ${c.t}` }); (S.shine = S.shine || []).push({ age: a, icon: FG_ICON, t: c.t }); }
}
// 진로 준비 때 이미 프로가 된 해
['r', 'rb'].forEach(k => YA_EVENTS.push({ id: 'fg_' + k, icon: FG_ICON, cond: () => false,
  get title() { return (UI.fgYaCache && UI.fgYaCacheEv === 'fg_' + k ? UI.fgYaCache : fgDef(k)).title; },
  get choices() { return (UI.fgYaCache && UI.fgYaCacheEv === 'fg_' + k ? UI.fgYaCache : fgDef(k)).choices; } }));
yaPickEvent = (f => function () {
  const k = fgYa() ? fgDue() : null, y = S.ya;
  if (k === 'r' || k === 'rb') { y.done = (y.done || []).filter(id => id !== 'fg_' + k); y.ev = 'fg_' + k; y.evFriend = activeFriends().length ? pick(activeFriends()) : 0; S.phase = 'yaEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(yaPickEvent);
yaChoose = (f => function (i) {
  const y = S.ya;
  if (y && /^fg_/.test(y.ev || '')) { const ev = y.ev.slice(3), def = fgDef(ev), c = def.choices[+i]; UI.fgYaCache = def; UI.fgYaCacheEv = y.ev;
    if (c) fgRecord(ev, c, i);
    try { return f.apply(this, arguments); } finally { UI.fgYaCache = null; } }
  return f.apply(this, arguments);
})(yaChoose);
PHASES.yaEvent = (f => function () {
  const h = f.apply(this, arguments), y = S.ya;
  if (!y || !/^fg_/.test(y.ev || '')) return h;
  const d = UI.fgYaCache || fgDef(y.ev.slice(3));
  return h.replace('<div class="card event-card">', `<div class="card event-card"><div class="back-tag">${d.tag}</div>`);
})(PHASES.yaEvent);
// 직업 생활
wkPickEvent = (f => function () {
  const k = fgWk() ? fgDue() : null;
  if (k) { S.wk.ev = 'fg:' + k; S.wk.evFriend = activeFriends().length ? pick(activeFriends()) : 0; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('fg:')) return (UI.fgCache && UI.fgCacheEv === w.ev && UI.fgCache) || fgDef(w.ev.slice(3));
  const d = f.apply(this, arguments);
  // 두 번째 진로: 은퇴 무렵 고른 동료의 길이 맨 위에
  const X = S.fork && S.fork.gx;
  if (w && w.ev === 'second' && w.job === 'gamer' && X && X.k != null && d && d.choices && !d.fgDone) {
    const id = X.k === 0 ? 'escoach' : 'caster', M = fgMates(), i = d.choices.findIndex(c => c.e && c.e.second === id);
    if (i >= 0) { const ch = d.choices.slice(); ch.unshift(ch.splice(i, 1)[0]);
      return Object.assign({}, d, { choices: ch, fgDone: 1, tag: (d.tag ? d.tag + ' · ' : '') + (X.k === 0 ? `🔁 ${f2Jo(M.q, '와')} 연습생들을 가르친 시즌이 코치의 길을 열었어요` : `🔁 ${f2Jo(M.p, '와')} 해 온 해설 방송이 방송인의 길을 열었어요`) }); }
  }
  return d;
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && typeof w.ev === 'string' && w.ev.startsWith('fg:')) {
    const ev = w.ev.slice(3), def = fgDef(ev), c = def.choices[+i]; UI.fgCache = def; UI.fgCacheEv = w.ev;
    if (c) fgRecord(ev, c, i);
    try { return f.apply(this, arguments); } finally { UI.fgCache = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
