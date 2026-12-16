// 모교 6학년 진로 수업에 '직업인 선배'로 간 날 (2026-12-16, 선생님 "시키지 않아도 다음 작업 쭉")
// 이 게임을 하는 6학년 실과 진로 수업과 이어지는 장면. 직업 생활 33~50살에 한 번:
// 내가 다닌 초등학교 6학년 교실에서 내 일을 소개하고, 아이들의 진짜 질문(힘든 때·되는 길·월급)에 답한다.
// 몇 턴 뒤, 그날 맨 앞줄에서 질문하던 아이 이야기가 📌로 돌아온다.
function tkS() { return S.jobTalk || (S.jobTalk = { done: false, k: null, t: 0, age: 0, back: false, kid: '' }); }
function tkDue() {
  const w = S.wk, T = tkS(); if (!w || w.paused || w.ev === 'second') return null;
  const a = wkAge();
  if (!T.done && a >= 33 && a <= 50 && w.t >= 3 && Math.random() < 0.3) return 'tk';
  if (T.done && !T.back && T.k != null && w.t >= T.t + 4 && a <= 58) return 'tkb';
  return null;
}
function tkSchool() { return (S.school && S.school.e) || '내가 다닌 초등학교'; }
function tkAnswer(job) {
  const h = (typeof WK_HARD !== 'undefined' && WK_HARD[job]) ? WK_HARD[job][0] : '';
  const f = (typeof REAL_ENTRY !== 'undefined' && REAL_ENTRY[job] && REAL_ENTRY[job].f) || '';
  const pay = (S.firstPay && S.firstPay.amt) || (typeof fpMine === 'function' ? fpMine() : 0);
  const qs = [];
  if (h) qs.push(['제일 힘든 때는 언제예요?', `「${h.replace(/요$/, '요')}」 같은 날이라고 솔직하게 말해 줬다. 그래도 그런 날을 넘기면 한 뼘 자란다고.`]);
  if (f) qs.push(['어떻게 하면 될 수 있어요?', `${f} 그래도 좋아하는 마음을 오래 지키면 길이 보인다고 말해 줬다.`]);
  if (pay) qs.push(['돈은 얼마나 벌어요?', `첫 달엔 손에 ${won(pay)}쯤 받았다고 알려 줬다. 그리고 돈만큼 중요한 게 무엇인지도 이야기했다.`]);
  if (!qs.length) qs.push(['이 일을 하면 뭐가 제일 좋아요?', '누군가 "고마워요"라고 말해 줄 때라고 대답했다.']);
  return qs[Math.floor(Math.random() * qs.length)];
}
function tkDef(kind) {
  const w = S.wk, T = tkS(), j = wjob(w.job), sch = tkSchool();
  if (kind === 'tk') {
    const qa = UI.tkQA || (UI.tkQA = tkAnswer(w.job));
    const ask = `맨 앞줄 ${T.kid || (T.kid = pick(['서윤', '도윤', '하린', '지우', '시아', '은호', '다온', '로하']))}이(가) 손을 번쩍 들었다. "${qa[0]}" `;
    return { icon: '🏫', tag: `${j.icon} ${j.name} · 6학년 실과 진로 수업`, title: `${sch} 6학년 진로 수업에 '직업인 선배'로 초대받았어요. 무엇을 준비해 갈까요?`,
      choices: [
        { t: '내 일에 쓰는 진짜 도구를 가져가 직접 만져 보게 한다', e: { st: { detail: 2 }, life: { happy: 4 } }, msg: ask + qa[1] + ' 도구를 만져 본 아이들 눈이 반짝였다.' },
        { t: '내가 실패했던 날 이야기부터 솔직하게 들려준다', e: { st: { care: 2 }, life: { happy: 4 } }, msg: ask + qa[1] + ' 교실이 조용해졌다가, 모두가 박수를 쳤다.' },
        { t: '아이들이 1분 동안 내 일을 직접 해 보는 체험을 만든다', e: { st: { lead: 2, creative: 1 }, life: { happy: 3 } }, msg: ask + qa[1] + ' 1분 체험이 끝나자 "한 번 더요!"가 쏟아졌다.' },
      ] };
  }
  const yrs = Math.max(4, wkAge() - T.age), kid = T.kid || '그 아이';
  const tag = `📌 ${T.age}살, ${sch} 6학년 교실에서 나는 ${['진짜 도구를 보여 줬어요', '실패했던 날 이야기를 들려줬어요', '1분 직업 체험을 만들었어요'][T.k]}`;
  const jn = wjob(w.job).name;
  if (T.k === 0) return { icon: '🧰', tag, title: `${yrs}년 전 도구를 만져 보던 ${kid}이(가) ${jn} 일을 배우는 학생이 되어 실습을 왔어요`, choices: [
    { t: '그날 그 도구를 꺼내 실습 첫날 선물한다', e: { life: { happy: 6, social: 3 } }, msg: `${kid}이(가) 도구를 두 손으로 받았다. "이거 그때 그거죠?"` },
    { t: '내가 처음 배울 때 실수했던 것부터 알려 준다', e: { st: { care: 2 }, perf: 1 }, msg: `${kid}은(는) 같은 실수를 한 번도 하지 않았다. 배우는 속도가 놀라웠다.` }] };
  if (T.k === 1) return { icon: '💌', tag, title: `${kid}에게서 편지가 왔어요. "시험에 떨어진 날, 선배님 실패 이야기가 생각났어요"`, choices: [
    { t: '답장에 다음 도전을 응원하는 말을 꾹꾹 눌러 쓴다', e: { st: { care: 2 }, life: { happy: 5 } }, msg: `몇 달 뒤 짧은 답장이 왔다. "붙었어요!"` },
    { t: '직접 만나 밥을 사 주며 이야기를 들어 준다', e: { life: { happy: 4, social: 4 } }, cash: -100000, msg: `${kid}이(가) 웃으며 말했다. "저도 나중에 6학년 교실에 갈래요."` }] };
  return { icon: '⏱️', tag, title: `${sch}에서 연락이 왔어요. 그날 만든 1분 직업 체험을 ${yrs}년째 진로 수업에 쓰고 있대요`, choices: [
    { t: '체험을 새 버전으로 고쳐서 보내 준다', e: { st: { creative: 2 }, perf: 1 }, msg: '선생님이 답장을 보냈다. "올해 아이들이 제일 좋아한 수업이었어요."' },
    { t: '다른 직업 친구들도 체험을 하나씩 만들자고 모은다', e: { st: { lead: 2 }, life: { social: 4 } }, msg: '여섯 가지 직업 체험이 모였다. 학교 진로 주간이 생겼다.' }] };
}
wkPickEvent = (f => function () {
  const k = tkDue();
  if (k) { UI.tkQA = null; S.wk.ev = k; S.phase = 'wkEvent'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkPickEvent);
wkEventDef = (f => function () {
  const w = S.wk;
  if (w && (w.ev === 'tk' || w.ev === 'tkb')) return UI.tkCache || tkDef(w.ev);
  return f.apply(this, arguments);
})(wkEventDef);
wkChoose = (f => function (i) {
  const w = S.wk;
  if (w && (w.ev === 'tk' || w.ev === 'tkb')) {
    const T = tkS(), def = tkDef(w.ev); UI.tkCache = def;
    if (w.ev === 'tk') {
      T.done = true; T.k = +i; T.t = w.t; T.age = wkAge();
      S.log.push({ age: wkAge(), t: `🏫 ${tkSchool()} 6학년 진로 수업에 직업인 선배로 감` });
      (S.shine = S.shine || []).push({ age: wkAge(), icon: '🏫', t: `${tkSchool()} 6학년 교실에서 내 일을 소개한 날` });
    } else {
      T.back = true;
      S.log.push({ age: wkAge(), t: '📌 진로 수업에서 만난 아이가 돌아옴' });
    }
    try { return f.apply(this, arguments); } finally { UI.tkCache = null; UI.tkQA = null; }
  }
  return f.apply(this, arguments);
})(wkChoose);
