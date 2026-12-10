// 첫 판 안내: 처음 보는 화면마다 말풍선 한 번. 한 판을 끝내면 더 나오지 않는다.
const TUT = {
  child: ['🧸', '놀이 3개 중 하나를 골라요. 고른 놀이로 능력치가 자라고, 숨은 재능의 힌트를 얻을 수도 있어요.'],
  luck: ['🍀', '인생의 중요한 순간마다 행운 카드를 뽑아요. 확률은 화면에 다 보여요.'],
  plan: ['🃏', '첫 학기에는 미션을 골라요. 평소에는 바로 활동 카드를 고르고 “학기 시작”을 눌러요. 미션은 바꿀 수 있고, 📌로 카드 한 장을 다음 학기에 남길 수 있어요.'],
  event: ['💬', '이야기 속 나라면 어떻게 할까요? 정답은 없어요. 고른 대로 능력치·친구·꿈이 달라져요.'],
  dice: ['🎲', '주사위 + 보너스가 목표보다 크면 성공! 능력치가 높을수록 보너스가 커요. 떨어져도 다른 길이 있어요.'],
  dream: ['⭐', '꿈을 정하면 꿈 로드맵(오른쪽)이 생겨요. 꿈은 언제든 바꿀 수 있어요.'],
  yaValues: ['🧭', '이제 어른이에요! 일을 고를 때 무엇이 중요한지 골라요. 나중에 직업과 얼마나 맞는지 별로 보여 줘요.'],
  yaPlan: ['🗓️', '1년 동안 할 일을 골라요. 건강하면 더 많이 할 수 있어요.'],
  wkPlan: ['💼', '직업의 기본 일은 해마다 저절로 해요(📅 늘 하는 일). 남는 시간과 힘을 어떻게 쓸지 "올해 계획" 하나를 골라요. 일에 힘을 쏟으면 다음 단계(주전·전문의·인기 작가 등)로 빨리 올라가지만, 건강과 가족 시간도 챙겨야 해요.'],
  wkProject: ['📌', '큰 프로젝트는 성공하면 성과가 크게 오르지만, 이번 턴에 고를 카드가 1개 줄어요. 해 볼지 말지 골라요.'],
  rtPlan: ['🌳', '은퇴 후에는 하고 싶었던 일을 골라요. 건강할수록 많이 고를 수 있어요.'],
};
function tutOn() { return B && !(B.done > 0) && !B.tutOff; }
for (const k in TUT) {
  const base = PHASES[k]; if (!base) continue;
  PHASES[k] = function () {
    const html = base.apply(this, arguments);
    if (!tutOn() || (B.tut && B.tut[k])) return html;
    const [ic, t] = TUT[k];
    return `<div class="tut"><span class="tut-ic">${ic}</span><p>${t}</p><div class="tut-btns"><button class="btn small" data-a="tutOk" data-v="${k}">알겠어요</button><button class="btn ghost small" data-a="tutOff">안내 끄기</button></div></div>` + html;
  };
}
Object.assign(ACTIONS, {
  tutOk(v) { (B.tut = B.tut || {})[v] = true; saveBook(); refreshPlay(); },
  tutOff() { B.tutOff = true; saveBook(); refreshPlay(); },
});
