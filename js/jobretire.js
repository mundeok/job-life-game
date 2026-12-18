// 직업마다 다른 정년 (2026-12-18, 선생님: "의사 같은 전문직은 보통 정년이 없지 않나, 60살 이후로 나이 들수록 능력치 깎는 건 어때")
// - 정해진 정년이 있는 직업은 실제 정년 무렵에 은퇴한다(교사 62살, 조종사 65살 무렵 → 게임에선 64살, 직업 군인 56살 무렵). 나머지 직장인·공무원은 60살.
// - 정년이 없는 전문직·자유직(의사·변호사·작가·요리사 등)은 60살부터 2년마다 "계속 일할까?"를 스스로 고른다(70살까지).
//   60살이 넘어 일하면 해마다 주 능력치가 조금씩 줄어든다(오래 쌓은 경험은 그대로라 단계는 내려가지 않음).
// 은퇴 뒤 삶(8턴)은 은퇴한 나이부터 81살 무렵까지로 맞춘다(life.js rtAgeAt, S.rt.base·step).
const JR_FIXED = { teacher: 62, peteacher: 62, pilot: 64, soldier: 56 };
const JR_FIXED_WHY = {
  teacher: '교사는 62살이 정년이에요.', peteacher: '교사는 62살이 정년이에요.',
  pilot: '비행기 조종사는 65살 무렵까지 하늘을 날 수 있어요.', soldier: '직업 군인은 계급마다 정년이 달라서 보통 55~56살에 전역해요.',
};
const JR_FREE = ['doctor', 'lawyer', 'pharmacist', 'vet', 'counselor', 'architect', 'novelist', 'webtoon', 'designer', 'musician', 'actor', 'magician', 'voice',
  'creator', 'ceo', 'chef', 'baker', 'hairdresser', 'makeup', 'smartfarm', 'pettrainer', 'politician', 'gymceo', 'commentator', 'caster'];
const JR_MAX = 70;
function jrFree(j) { return JR_FREE.includes(j); }
function jrWhyFree(j) {
  return { doctor: '의사는 정해진 정년이 없어요. 나를 찾는 환자가 있으면 계속 진료할 수 있어요.', lawyer: '변호사는 정해진 정년이 없어요.', politician: '정치인은 정년이 없어요. 선거에서 뽑히면 계속 일해요.',
    smartfarm: '농부는 정년이 없어요. 몸이 허락하는 만큼 농사를 지어요.', ceo: '내 회사라 정년이 없어요.' }[j] || `${wjob(j).name}은(는) 정해진 정년이 없어요.`;
}
// 정년이 60살보다 이른 직업: 그 나이가 되면 다음 턴 대신 은퇴
wkStartTurn = (f => function () {
  const w = S.wk, fx = w && JR_FIXED[w.job];
  if (w && !w.paused && !S.rt && fx && fx < 60 && wkAge() >= fx) {
    S.log.push({ age: wkAge(), t: `📅 ${JR_FIXED_WHY[w.job] || '정년이 되었어요.'}` });
    return startRetire();
  }
  return f.apply(this, arguments);
})(wkStartTurn);
// 60살: 정년이 더 늦은 직업은 저절로 더 일하고, 정년이 없는 직업은 스스로 고른다
startRetire = (f => function () {
  const w = S.wk, a = w && w.t >= 1 ? wkAge() : 60;
  if (w && !w.paused && !w.jrStop && !S.rt && a >= 60 && a < JR_MAX) {
    const fx = JR_FIXED[w.job];
    if (fx && fx > a) {
      if (!w.jrSaid) { w.jrSaid = true; S.log.push({ age: a, t: `📅 ${JR_FIXED_WHY[w.job]} ${fx - a}년 더 일함` }); }
      flash('직업 생활', `${a}살`, wkTitle());
      wkStartTurn();
      S.rep.stories.push(`📅 ${JR_FIXED_WHY[w.job]} 마지막 몇 해를 아이들·동료들과 보냈다.`);
      return;
    }
    if (jrFree(w.job)) { S.phase = 'jrAsk'; save(); render(); return; }
  }
  return f.apply(this, arguments);
})(startRetire);
PHASES.jrAsk = function () {
  const w = S.wk, j = wjob(w.job), a = wkAge(), more = w.jrMore || 0;
  return `<div class="card event-card"><div class="back-tag">🧓 ${a}살 · 정년이 없는 일</div><div class="ic">${j.icon}</div>
    <h2>${a}살이 되었어요. ${esc(jrWhyFree(w.job))} 계속 일할까요?</h2>
    <p class="muted">${more ? `60살 뒤로 ${more * 2}년 더 일했어요. ` : ''}계속 일하면 월급은 들어오지만, 나이가 들며 ${statName(j.main)}이(가) 조금씩 줄어요. ${JR_MAX}살까지 일할 수 있어요.</p>
    <div class="answer-list">
      <button class="choice" data-a="jrGo" data-v="more"><b>${j.icon} 2년 더 일한다</b><small style="display:block">아직 나를 찾는 사람이 있어요</small></button>
      <button class="choice" data-a="jrGo" data-v="stop"><b>🌳 이제 은퇴한다</b><small style="display:block">하고 싶었던 일을 할 시간이에요</small></button>
    </div></div>`;
};
ACTIONS.jrGo = v => {
  const w = S.wk; if (!w || S.phase !== 'jrAsk') return;
  const a = wkAge();
  if (v === 'more') {
    w.jrMore = (w.jrMore || 0) + 1;
    S.log.push({ age: a, t: `🧓 ${wjob(w.job).name}(으)로 2년 더 일하기로 함` });
    UI.choiceReply = `${wjob(w.job).icon} 2년 더 일하기로 했어요. 오래 다닌 단골과 후배들이 반겼어요.`;
    flash('직업 생활', `${a}살`, wkTitle());
    return wkStartTurn();
  }
  w.jrStop = true;
  return startRetire();
};
// 60살이 넘어 일하면 나이 들며 주 능력치가 조금씩 줄어든다(선수는 retire.js의 에이징 커브)
wkEndTurn = (f => function () {
  const w = S.wk;
  if (w && !w.paused && w.t >= 1 && wkAge() >= 60) {
    const a = wkAge(), main = wjob(w.job).main || 'detail', loss = Math.min(4, 2 + Math.floor((a - 60) / 4));
    S.stats[main] = Math.max(20, S.stats[main] - loss);
    addLife('health', -1);
    S.rep.msgs.push(`🧓 ${a}살, 예전보다 쉽게 지쳐요. ${statName(main)} -${loss}. 그래도 오래 쌓은 경험은 그대로예요.`);
  }
  return f.apply(this, arguments);
})(wkEndTurn);
