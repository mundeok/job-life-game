# GPT 기능을 안전하게 붙이는 방법 (GPT_INTEGRATION)

> GPT가 만든 화면·콘텐츠를 기존 게임에 붙일 때 지킬 방법과 코드 예시. 2026-12-17 기준(커밋 `83b54ec`).
> 먼저 `GAME_ARCHITECTURE.md`(구조)와 `GAME_STATE.md`(상태)를 읽는다.

## 0. 다섯 가지 약속

1. **새 기능은 새 파일 하나로.** `js/g-기능이름.js`(GPT 파일은 `g-`로 시작)를 만들고 `index.html`·`artifact-page.html` **둘 다** 맨 끝(`balance.js` 앞)에 `<script>`를 넣는다. 스타일은 `css/g-ui.css`를 `life-ui.css` 뒤에 붙인다.
2. **원래 함수는 고치지 말고 감싼다**(1장). 꼭 고쳐야 하면 DEV_LOG에 "공통 파일 수정"으로 적는다.
3. **새 상태는 처음 쓸 때 만든다**: `S.gX || (S.gX = {...})`. `newGame()`·`SAVE_KEY`는 건드리지 않는다.
4. **이름 앞에 `g`를 붙인다**: 함수 `gMyThing`, 상태 `S.gMy`, `B.gMy`, 화면 `PHASES.gMy`, 행동 `ACTIONS.gMy`, 이벤트 키 `S.wk.ev = 'g_my'`. 다른 모듈과 이름이 겹치지 않는다.
5. **고르기 전에 능력치 숫자를 보여 주지 않는다.** 단서(🕐 시간·🚌 장소·👫 사람·💸 돈)와 돈 금액만 보인다. 고른 뒤에 `UI.choiceReply`로 결과를 보여 준다.

그리고 「지킬 원칙」(CLAUDE.md): 성별 고정관념 없음, 죽음·폭력·심각한 질병·이혼·극단적 가난·범죄·파산은 다루지 않음, 나쁜 일엔 회복 선택지, 승패·순위 없음, 실제 게임·코인·정당 이름 금지, 6학년 눈높이 쉬운 말.

## 1. 기본 도구: 함수 감싸기

```js
// 원래 함수 앞에서 가로채기
someFunc = (f => function () {
  if (조건) { /* 내 일 */ return; }
  return f.apply(this, arguments);
})(someFunc);

// 원래 함수 뒤에 덧붙이기 (화면 HTML 뒤에 내 카드 붙이기 등)
endingCard = (f => function () { return f.apply(this, arguments) + gMyCard(); })(endingCard);
```

- 감쌀 수 있는 것: `function`으로 선언한 전역 함수, `PHASES.x`, `ACTIONS.x`.
- 감쌀 수 없는 것: `const`로 만든 함수(`job`, `wjob`, `pick`, `rnd`, `wkAge`, `rtAge`, `yaCard` 등).
- 나중에 읽힌 파일이 바깥쪽이다. GPT 파일은 끝에 붙으므로 **가장 먼저 실행된다** → 조건을 좁게 잡아야 다른 장면을 막지 않는다.
- 감싼 코드 안에서 오류가 나면 게임이 멈춘다. 꾸미기만 하는 코드는 `try { … } catch (e) {}`로 감싼다(backlog.js 예).

## 2. 새 화면 추가하기

화면 = `PHASES`의 함수 하나(HTML 문자열을 돌려줌) + 버튼이 부를 `ACTIONS`.

```js
// js/g-album.js — 예: 성장기 졸업 학기에 "사진 한 장 고르기" 화면
function gAlbumS() { return S.gAlbum || (S.gAlbum = { pics: [] }); }

PHASES.gAlbum = function () {
  return `<div class="card event-card"><div class="ic">📸</div>
    <h2>졸업 사진 한 장을 골라요</h2>
    <div class="choice-grid">
      ${['운동장', '교실', '급식실'].map((p, i) =>
        `<button class="choice" data-a="gAlbumPick" data-v="${i}">${p}</button>`).join('')}
    </div></div>`;
};
ACTIONS.gAlbumPick = function (v) {
  gAlbumS().pics.push({ age: ageOf(S.turn), v: +v });
  UI.choiceReply = '사진첩에 한 장이 늘었어요!';   // 결과 팝업
  S.phase = 'plan';                                // 다음 화면으로 돌려보내기
  save(); render();
};

// 언제 보여 줄지: 성장기 턴 시작을 감싼다
startTurn = (f => function () {
  const r = f.apply(this, arguments);
  if (S.turn === 23 && !gAlbumS().pics.length) { S.phase = 'gAlbum'; save(); render(); }
  return r;
})(startTurn);
```

- 화면에서 나갈 때는 **원래 흐름의 화면으로 돌려보내야** 게임이 이어진다(성장기 `plan`, 진로 준비 `yaPlan`, 직업 생활 `wkPlan`, 은퇴 `rtPlan`). 확실하지 않으면 Claude에게 "어디로 돌아가야 하나"를 묻는다.
- 오른쪽 패널·피드·HUD는 `renderGame()`이 알아서 붙인다. `PHASES` 함수는 가운데 `#play` 내용만 만든다.
- 화면 전체를 덮는 연출(전환 애니메이션 등)은 `document.body`에 따로 `div`를 붙였다 떼는 방식이 안전하다(titlepop.js의 `titlePopNext()` 참고).

## 3. 기존 화면 디자인 바꾸기

**1순위는 CSS만 바꾸기**다. HTML을 바꾸면 다른 모듈이 깨질 수 있다.

```css
/* css/g-ui.css — life-ui.css 뒤에 붙임 */
.life-game.stage-work .hud { /* 직업 생활 단계만 */ }
.card.event-card h2 { font-family: 'Galmuri11', sans-serif; }
.choice { min-height: 56px; }   /* 태블릿 큰 버튼 */
```

- 단계별 꾸밈: 바깥 `div`에 `stage-child` `stage-school` `stage-prepare` `stage-work` `stage-retired` `stage-ending` 클래스가 붙는다(`lifeStage()`).
- **바꾸면 안 되는 HTML 표시(다른 모듈이 문자열로 찾아서 고침)**:

| 표시 | 찾는 모듈 |
|---|---|
| `<div class="card event-card">` · `</h2>` · `</p>` | deep3, rare, rival, gift, festa, sportsday 등 (제목 아래 📌 줄 끼우기) |
| `class="back-tag"`, 글이 `📌`로 시작 | backlog.js (돌아온 장면 모으기), `rare-tag` 제외 |
| `class="choice" data-a="…" data-v="…"` | 클릭 처리, 여러 모듈 |
| `<small style="display:block" class="muted"></small>`, `<small></small>` | jobreal.js (빈 능력치 칸 지우기) |
| `<div class="answer-list">` · `<div class="ls-rows">` | yastory, lifeset |
| `.board-main .choice-reply` | popup.js (결과 팝업) |
| `#play` · `#feed` · `#app` | game.js |

- 모양을 크게 바꿔야 하면, HTML을 고치는 대신 **렌더 뒤에 DOM을 꾸미는 방식**을 쓴다:

```js
renderGame = (f => function () {
  const r = f.apply(this, arguments);
  try { gDecorate(); } catch (e) {}       // 예: 카드에 직업 그림 붙이기
  return r;
})(renderGame);
function gDecorate() {
  const h = document.querySelector('#play .event-card h2');
  if (h && S.wk && !h.dataset.g) { h.dataset.g = 1; h.insertAdjacentHTML('beforebegin', `<img class="g-job-pic" src="assets/job/${S.wk.job}.webp" alt="">`); }
}
```

- 전면 개편(레이아웃 자체를 바꾸기)이 필요하면 한 번에 하지 말고, 화면 하나씩 바꾼 뒤 Claude가 자동 플레이로 확인한다. 2026-11-30에 "인생 피드·오른쪽 패널을 수첩 팝업으로 숨기기"는 선생님이 빼기로 했다(**화면 방식 유지 원칙**: 손패 6장, 인생 피드, 학년 전환 화면, 오른쪽 육각형·지갑·지표·꿈 로드맵).

## 4. 이벤트 발생 시점 감지하기

지금은 따로 "이벤트 알림 장치"가 없어서 아래처럼 감싸서 감지한다.

| 알고 싶은 때 | 감쌀 곳 |
|---|---|
| 화면이 바뀜(아무 화면) | `renderGame` 뒤에서 `S.phase` 비교 |
| 성장기 학기 시작 / 끝 | `startTurn` / `endTurn` |
| 성장기 이벤트 선택 | `choose(i)` (`S.cur`가 그 이벤트) |
| 진로 준비 해 시작 / 시험 결과 | `yaStartYear` / `yaRollDone` |
| 직업 생활 턴 시작 / 끝 | `wkStartTurn` / `wkEndTurn` |
| 직업 생활 이벤트 선택 | `wkChoose(i)` (`S.wk.ev`가 이벤트 키) |
| 승진 | `wkEndTurn` 앞뒤의 `S.wk.level` 비교 |
| 축하 카드 | `moment(icon, title, sub)` |
| 은퇴 시작 / 삶의 끝 | `startRetire` / `lifeEnd` |
| 엔딩 화면 | `finish` / `renderEnd` |

```js
// 예: 화면이 바뀔 때마다 효과음
let gLastPhase = null;
renderGame = (f => function () {
  const r = f.apply(this, arguments);
  if (S && S.phase !== gLastPhase) { gLastPhase = S.phase; try { gSound(S.phase); } catch (e) {} }
  return r;
})(renderGame);

// 예: 승진하는 순간 연출
wkEndTurn = (f => function () {
  const before = S.wk.level, r = f.apply(this, arguments);
  if (S.wk && S.wk.level > before) try { gLevelUpFx(S.wk.level); } catch (e) {}
  return r;
})(wkEndTurn);
```

> 제안: 이 감싸기를 Claude가 `js/hooks.js` 한 파일로 모아 `GameHooks.on('levelUp', fn)` 같은 알림 장치를 만들면, GPT는 엔진 함수를 직접 감싸지 않아도 된다(ROADMAP "Claude 담당 예정").

## 5. 미니게임 호출과 결과 전달

2026-12-20 GPT 18차. `js/mini.js`가 기존처럼 직업 생활 3턴마다(`w.t % 3 === 2`) 한 차례 도전을 연다. `js/g-challenge.js`는 두 진입 화면에서 `g-practice.js` 다음에 불러온다.

- 정식 도전은 기존 미니게임과 해당 직업의 추가 체험 중 하나를 선택한다. 추가 체험은 `window.gPractice.info(job)`로 이름과 안내를 얻고 `window.gPractice.play(job, complete)`로 시작한다. `ACTIONS.gChallenge`가 마지막 점수만 전달한다. 일터의 `gPractice` 버튼은 보상 없는 자유 연습이다.
- 미니게임은 게임 상태를 직접 고치지 않고 0~3점을 `UI.mini.score`에 넣은 뒤 `miniFinish()`를 한 번 부른다. 이때 `wkApply`에 성과 0.5 × 별 수, 주 능력치 1 × 별 수를 전달하고 실제 차이를 표시한다. `ACTIONS.miniEnd`에서는 중복 지급 없이 새 턴의 보고서에 기록한다. 건너뛰기와 0점에는 보상이나 감점이 없다.
- `S.gMini.jobs[직업ID]`는 이번 판의 누적 숙련도 `stars`, 첫 만점 여부 `perfect`, 고른 특별 사건 한 줄 `memory`를 보관한다. 결과 화면이 열려 있는 동안만 `S.gMini.pending`에 턴·직업·점수·실제 증감·첫 만점·칭호 획득 여부가 남는다. 재접속하면 같은 결과를 보여 준다. 예전 저장에 이 필드가 없어도 된다.
- 각 직업의 첫 만점에는 결과창에 두 가지 선택이 나온다. 첫 보기는 행복, 둘째 보기는 인간관계에 2점의 기본 보너스를 준다. 실제 증가는 기존 `addLife` 규칙을 따른다. 선택은 일지와 은퇴 앨범에 남는다. 일반 직업 50개와 회사원·두 번째 진로 8개에 각각 이야기와 칭호가 있다. 한 판에서 같은 직업으로 누적 별 6개(프로게이머 3개)를 모으면 `gMini_직업ID` 칭호가 생긴다. `titleChecks`와 기존 엔딩의 도감 저장을 쓴다.
- `node tests/challenge.cjs`로 점수별 보상, 새로고침과 중복 지급, 첫 만점 선택, 이직, 칭호와 앨범을 확인한다. `node tests/practice.cjs`는 10개 자유 연습의 3라운드와 다시 하기가 저장에 영향을 주지 않는지 확인한다.

새 미니게임 연결 예시

```js
// js/g-mini-cook.js — 예: 요리사 전용 새 미니게임 'g_cook'
miniType = (f => function (jid) { return jid === 'chef' ? 'g_cook' : f.apply(this, arguments); })(miniType);
miniNew = (f => function (jid) {
  const M = f.apply(this, arguments);
  if (M.t === 'g_cook') { M.title = '🍳 재료 썰기'; M.how = '선을 따라 3번 썰어요!'; M.cuts = 0; }
  return M;
})(miniNew);
PHASES.mini = (f => function () {
  const M = UI.mini;
  if (!M || M.t !== 'g_cook' || M.stage === 'done') return f.apply(this, arguments); // 결과 화면은 원래 것
  return `<div class="card event-card"><div class="back-tag">⚡ 오늘의 순간</div><h2>${M.title}</h2>
    <p>${M.how}</p><button class="choice" data-a="gCut">썰기 (${M.cuts}/3)</button></div>`;
})(PHASES.mini);
ACTIONS.gCut = function () {
  const M = UI.mini; M.cuts++; if (Math.random() < 0.7) M.score++;
  if (M.cuts >= 3) return miniFinish();   // 점수 0~3 확정 → 실제 보상 저장 → 결과 화면 → miniEnd로 다음 장면
  refreshPlay();
};
```

- 다른 시기(성장기·은퇴)에도 미니게임을 부르고 싶으면 Claude에게 요청한다(호출 시점과 돌아갈 화면, 반영 방식은 Claude 담당).
- 꼭 지킬 것: 건너뛰기 버튼(`miniSkip`), 15초 안팎, 틀려도 훈계 없음, 타이머는 `miniStop()`이 끌 수 있게 `M.raf`·`M.to`·`M.iv`에 저장.

## 6. 특별 엔딩 조건 확인하기

| 엔딩 | 상태 | 조건이 정해지는 곳 | 화면 |
|---|---|---|---|
| 숨은 엔딩 14개 | `S.ending` | `HIDDEN_ENDINGS[].cond`(growth.js, lifejobs.js가 앞에 8개 더함), `pickEnding()` | `endingCard()` |
| 직업 특별 엔딩 255 | `S.careerTale` `{ id: 직업, first, end }`, `B.tales` | tale-play.js (일한 지 3턴 째 위기 → 4턴 뒤 두 번째 선택) | `PHASES.lifeLast` 앞 카드, `endingBook()` |
| 역전 엔딩 150 | `S.cb`, `B.comebacks` | comeback.js | `endingCard`, `endingBook` |
| 뒤늦게 이룬 꿈 200 | `S.late.end`, `B.lates` | latedream.js | 요약 카드, `endingBook` |
| 라이벌 엔딩 | `S.rival.picks` | rival.js `RV_END` | 요약 카드 |
| 인생 2막 | `S.rt.goal2` | retire2.js | 엔딩 이름 |

**연출만 바꿀 때**(GPT 담당): 상태는 읽기만 하고 카드 HTML을 덧붙이거나 CSS로 꾸민다.

```js
// 엔딩 화면 맨 위에 직업 특별 엔딩 일러스트 붙이기
endingCard = (f => function () {
  const t = S.careerTale, pic = t && t.end != null ? `<img class="g-tale-pic" src="assets/tale/${t.id}-${t.end}.webp" alt="">` : '';
  return pic + f.apply(this, arguments);
})(endingCard);
```

**새 엔딩·조건을 만들 때**: 글(시나리오)은 GPT가 쓰고, 조건·상태·저장은 Claude가 붙인다. 숨은 엔딩 하나는 이 모양이다:

```js
HIDDEN_ENDINGS.unshift({ id: 'gStarTeacher', icon: '🌟', name: '별을 키운 선생님',
  cond: () => S.wk && S.wk.jobs.includes('teacher') && (S.jobTalk || {}).done === true,   // ← 조건은 Claude가 검토
  text: '내가 가르친 아이가 …' });
```

## 7. 칭호와 도감에 추가하기

```js
// 1) 칭호 정의 (g: '일반'·'희귀'·'전설'·'숨은')
TITLES.push({ id: 'gPhotographer', name: '추억 수집가', g: '희귀', hint: '사진첩에 사진 10장' });

// 2) 획득 조건: titleChecks를 감싼다 — 플레이 중 알림(titlepop.js)과 엔딩 둘 다 이 함수를 쓴다
titleChecks = (f => function (give) {
  f.apply(this, arguments);
  if (((S.gAlbum || {}).pics || []).length >= 10) give('gPhotographer');
})(titleChecks);

// 3) 새 수집 도감 탭: endingBook 뒤에 붙인다 (칭호 탭 아래쪽에 나옴)
endingBook = (f => function () {
  const got = B.gPhotos || {};
  return f.apply(this, arguments) + `<h3>📸 사진첩 ${Object.keys(got).length} / 30</h3>…`;
})(endingBook);
// 모을 때: B.gPhotos = B.gPhotos || {}; B.gPhotos[id] = 1; saveBook();
```

- 칭호 id는 한 번 정하면 바꾸지 않는다(`B.titles`에 저장되어 있음).
- 끝 모습으로만 정해지는 칭호는 `TITLE_END_ONLY`(titlepop.js)에 넣어야 플레이 중에 미리 뜨지 않는다.
- 직업 도감은 `B.jobs`. 직업을 발견시키려면 `discover(id)`.

## 8. 캐릭터·배경 이미지 넣기

- 지금 그림 파일은 `assets/life-town.webp`(표지·HUD), `assets/schoolyard.webp`(성장기 HUD) 두 개뿐이다. 캐릭터는 이모지 `avatar(age)`(game.js), 직업은 `job(id).icon`.
- 폴더 약속(제안):

```
assets/char/   성장 단계 캐릭터   baby.webp kid.webp teen.webp adult.webp senior.webp
assets/job/    직업 복장          {직업 id}.webp   (예: athlete.webp, chef.webp — id는 GAME_STATE 6장)
assets/bg/     배경               school.webp campus.webp office.webp retire.webp …
assets/tale/   특별 엔딩 그림      {직업 id}-{0~4}.webp
```

- 파일은 **webp, 가로 1024px 이하, 한 장 200KB 이하**(게시 용량과 학교 태블릿 속도). 픽셀아트는 작게 그리고 CSS `image-rendering: pixelated`로 키운다.
- 그림이 없을 때도 게임이 돌아가야 한다: `<img … onerror="this.remove()">` 또는 CSS 배경으로 넣기.
- 캐릭터 바꾸기 예(이모지 → 그림, 없으면 이모지 유지):

```js
avatar = (f => function (age) {
  const k = age <= 7 ? 'baby' : age <= 13 ? 'kid' : age <= 19 ? 'teen' : age < 60 ? 'adult' : 'senior';
  return `<img class="g-avatar" src="assets/char/${k}.webp" alt="${f.apply(this, arguments)}" onerror="this.replaceWith(this.alt)">`;
})(avatar);
```

- 배경은 CSS만으로: `.life-game.stage-work>.hud:before { background-image: url('../assets/bg/office.webp'); }`
- 성별에 따라 다른 캐릭터를 만들지 않는다(성별 고정관념 원칙). 복장·머리 모양을 고를 수 있게 하는 건 괜찮다.

## 8-1. 인연 수첩 꾸미기 (2026-12-17)

인연 수첩(`js/bond.js`)은 데이터·로직과 화면을 나눠 두었다. GPT는 **아래 세 가지만** 바꾸면 된다.

1. **자료**: `bondView()` → 사람 배열. 고치지 말고 읽기만.
   ```js
   { pid: 'f0', kind: 'desk', role: '1학년 첫 짝꿍', icon: '✏️', name: '민준', age: 75, since: 8,
     how: '1학년 첫날 옆자리에 앉았어요', close: 62, stage: '친한 친구', stageIcon: '😊',
     far: false, moved: false, bf: true, job: '운동선수', dream: '운동선수',
     look: { face: 0~5, hair: 0~7, color: 0~5, acc: 0~3 },   // 이름으로 정해져 판마다 같음
     life: [{ age: 39, t: '세종특별자치시로 이사했대요.', k: 'move' }, …], next: true }
   ```
   `kind`: friend·desk·rival·sasu·junior. `life[].k`: job·move·family·kid·award·shop·study·abroad·late·marathon·retire·grand·garden·call·meet.
2. **초상화**: `bondPortrait(v)` 하나를 감싸는 예시다. 실제 구현은 8-13을 참고한다.
   ```js
   // js/g-bond.js (GPT 파일) — 그림이 없으면 원래 이모지
   bondPortrait = (f => function (v) {
     const stage = v.age < 14 ? 'kid' : v.age < 20 ? 'teen' : v.age < 60 ? 'adult' : 'senior';
     return `<img class="bond-face g-face" src="assets/char/face-${v.look.face}-${stage}.webp" alt=""
       onerror="this.outerHTML=${JSON.stringify(f.apply(this, arguments)).replace(/"/g, '&quot;')}">`;
   })(bondPortrait);
   ```
3. **수첩 모양**: `css/bond.css`의 클래스를 `css/g-ui.css`에서 덮어쓴다.
   `.bond-book`(어두운 배경) `.bond-paper`(수첩 종이) `.bond-head` `.bond-person`(한 사람, `.far` 연락 뜸함, `.kind-desk` 등) `.bond-face` `.bond-info` `.bond-name` `.bond-how` `.bond-job` `.bond-close .bar b`(가까움 막대) `.bond-life`(소식 목록) `.bond-entry`(오른쪽 패널 버튼) `.bond-sum`(엔딩 한 줄).
   책장 넘기기처럼 화면을 통째로 바꾸고 싶으면 `bondBookHtml`을 감싸서 `bondView()`로 새 HTML을 만들면 된다. 단추 `data-a="bondClose"`는 남겨 둔다.

- 인생 2막 "누구와 함께할까?" 화면은 `PHASES.rtBondWith`, 장면마다 `.back-tag.bond-with` 줄이 붙는다(여기에 `bondPortrait(bondView().find(v => v.pid === S.rt.goal2.with))`를 넣으면 초상화가 함께 나온다).
- 연출을 붙일 수 있는 때: 📮 소식은 턴 끝 인생 피드 줄(`📮 ○○ 소식:`), 다시 연락 장면 `S.wk.ev === 'wk_bondCall'`, 75살 모임 `S.rt.ev === 'rt_bondMeet'`(고른 뒤 `S.bond.meet`가 생김).

## 8-2. 빠른 진행·진행률 (2026-12-18)

- **진행률 막대**: `lifeProgress()`가 단계별 `turns`·`done`·`pct`와 지금 단계(`now`)를 준다(GAME_STATE 2-1). HUD에 막대를 그릴 때 `hud`를 감싸 이 자료만 쓰면 된다.
  ```js
  hud = (f => function () {
    const h = f.apply(this, arguments), P = typeof lifeProgress === 'function' && lifeProgress();
    if (!P) return h;
    const bar = `<div class="g-progress">${P.parts.map(p => `<i class="${p.now ? 'now' : ''}" style="flex:${p.turns}"><b style="width:${p.pct}%"></b></i>`).join('')}</div>`;
    return h.replace('</header>', bar + '</header>');
  })(hud);
  ```
- **설정 칸**: 오른쪽 패널 맨 아래 `.fp-opt`(버튼 `data-a="optFast"`, 속도 칩 `data-a="optSpeed" data-v="0.6|1|1.6"`). 자리·모양은 바꿔도 되고, 같은 `data-a`만 남기면 된다. 값은 `OPT.fast` `OPT.speed`.
- **한 번에 고르기 버튼**: `data-a="planKeep"`(성장기), `yaKeep`(진로 준비), `rtKeep`(은퇴 후). 지금은 `btn ghost`로 "학기 시작" 옆에 붙어 있다.
- **작은 축하 알림**: `.title-pop.fp-toast`(칭호 알림 모양을 빌려 씀). 연출을 바꾸려면 `fpToast(icon, title, sub)`를 감싼다.
- 연출 시간은 `OPT.speed`를 곱해 주면 "결과 보기 속도" 설정과 맞는다.

## 8-3. 결정적 순간(갈림길) 연출 (2026-12-18, GPT 10차용)

중요한 갈림길은 모두 같은 모양의 자료로 읽을 수 있다(`js/forkinfo.js`). 게임 진행은 바꾸지 않고 읽기만 하면 된다.

- **지금 화면이 갈림길인가?** `forkNow()` → 갈림길이 아니면 `null`, 맞으면
  ```js
  { id: 'fork.doctor.early',   // 갈림길 고유 ID (FORK_LIST에 목록)
    job: 'doctor',             // 직업 id (축구·야구는 'athlete')
    stage: 'early',            // youth(학생 때)·rookie(프로 첫해)·early(초년)·mid(중년)·vet(베테랑)
    stageName: '초년',
    kind: 'fork',              // fork(고르는 순간)·back(📌 고른 길이 돌아온 장면)·gone(🔄 고르지 않은 길이 돌아온 장면)
    age: 27, title: '전공의 1년 차. …',
    options: [{ i: 0, t: '응급의학과로 간다', gain: '생명을 바로 구하는 순간들', lose: '규칙적인 잠과 저녁 시간' }, …] }
  ```
- **화면 표시**: 갈림길 화면이면 `#app`에 `data-fork-id`·`data-fork-kind`·`data-fork-stage`, 이야기 카드(`.event-card` 또는 `#play .card`)에 `data-fork-id`가 붙는다. CSS만으로도 꾸밀 수 있다.
  ```css
  #app[data-fork-kind="fork"] .event-card { /* 결정적 순간 배경·테두리 */ }
  #app[data-fork-id="fork.firefighter.vet"] .event-card { /* 직업·시기별 그림 */ }
  ```
  보기 버튼은 지금처럼 `data-a="wkChoose|choose|yaChoose|proYaChoose" data-v="i"`, 그 안의 `.fork-gl`이 "✅ 얻는 것 / ⚖️ 포기하는 것"이다.
- **알림**: 화면에 처음 뜰 때 `window`에 `jlg:fork-show`(detail = `forkNow()`), 고른 뒤 `jlg:fork-pick`(detail = 아래 한 줄).
  ```js
  window.addEventListener('jlg:fork-pick', e => {
    const d = e.detail; // { id, job, stage, kind, age, pick, t, gain, lose, result }
    gForkCutscene(d.id, d.pick, d.result); // 예: GPT 연출 함수
  });
  ```
  `result`는 "내 선택의 결과" 팝업 글(태그 뺀 글자)이다. 팝업 자체는 `UI.choiceReply`·`popApply`(popup.js)가 그대로 띄운다.
- **기록**: `S.forkHist`(저장에 들어감, 40개까지) = 고른 순서대로 위 한 줄들. 엔딩·앨범에서 "내가 고른 갈림길"을 그릴 때 쓰면 된다.
- **ID 목록**: `FORK_LIST` = `[{ id, job, stage, about }]`. 지금 있는 것:
  - 축구 `fork.soccer.youth`·`fork.soccer.rookie`·`fork.soccer.vet`, 야구 `fork.baseball.youth`·`fork.baseball.rookie`·`fork.baseball.vet`
  - 교사 `fork.teacher.early`, 게임 개발자 `fork.gamedev.early`
  - 의사·아이돌·요리사·과학수사관(profiler)·소방관·웹툰 작가·창업가(ceo) 각각 `fork.{job}.early|mid|vet`
  - 2026-12-19 더함(forks3.js): 크리에이터(creator)·경찰(police)·수의사(vet)·간호사(nurse)·제빵사(baker)·배우(actor)·디자이너(designer)·생명과학자(biologist) 각각 `fork.{job}.early|mid|vet`.
  - 2026-12-19 더함(forks4.js): 비행기 조종사(pilot)·승무원(attendant)·작곡가(musician)·애니메이터(animator)·작가(novelist)·약사(pharmacist)·변호사(lawyer)·아나운서(announcer) 각각 `fork.{job}.early|mid|vet`.
  - 2026-12-19 더함(forks5.js): 메이크업 아티스트(makeup)·헤어 디자이너(hairdresser)·반려동물 훈련사(pettrainer)·사육사(zookeeper)·성우(voice)·건축가(architect)·로봇 공학자(robot)·AI 개발자(ai) 각각 `fork.{job}.early|mid|vet`. `g-turning.js`가 직업 목록을 따로 가지고 있다면 새 직업들도 넣어 주세요(넣지 않아도 게임은 그대로 돎).
  - 2026-12-19 더함(forks6.js): 우주비행사(astronaut)·기자(reporter)·심리 상담사(counselor)·기상 캐스터(weather)·마술사(magician)·드론 전문가(drone)·사서(librarian)·공무원(civil) 각각 `fork.{job}.early|mid|vet`.
  - 2026-12-19 더함(forks7.js): 스마트팜 농업인(smartfarm)·사회복지사(socialworker)·공정여행 기획자(travel)·정치인(politician)·직업 군인(soldier)·기후 환경 전문가(climate)·매장 매니저(store) 각각 `fork.{job}.early|mid|vet`. 이제 일반 직업 모두 갈림길이 있음.
  - 2026-12-19 forklink.js(Claude): 갈림길 ID는 그대로. 초년 갈림길 카드에 셋째 보기 "지금 「일터」에 남는다"가 붙을 수 있고(이때 `S.forkHist`엔 안 남음), 태그 끝에 "🏢 지금 일터 「…」". 드론 초년 갈림길은 일터마다 글이 다름(ID 같음). 가게·회사 흥망 `fl:b1`·`fl:b2`는 갈림길 ID가 없는 독립 장면(연출하려면 `S.wk.ev`로 구분).
  - 2026-12-19 prolink.js(Claude): `fork.soccer.vet` 보기 둘째가 상황에 따라 "이 팀에서 한 시즌 더 경쟁"(k=2, `S.pro.vet = 'stay'`)·"고향 팀으로 돌아가 한 시즌 더"(k=1, `vetHome`)·원래 "다른 팀에서 한 시즌 더"(k=1)로 바뀜. 돌아온 장면도 세 가지. 운동선수 단계 이름 순서가 신인·주전·팀의 주장·국가대표로 바뀜(레벨 2 = 주장, 3 = 국가대표).
  - 2026-12-19 gamermil.js(Claude): 프로게이머 은퇴 28~31살. 진로 준비 때 프로였던 남자 캐릭터는 은퇴하는 해에 두 번째 진로(`second`)를 고른 뒤 같은 해에 군 복무 장면 `w.ev = 'gmil'`(🪖, 보기 3개)이 이어짐. 갈림길이 아니라 forkNow에는 없음.
  - 2026-12-19 더함(forks8.js, Claude): `fork.teacher.mid|vet`, `fork.gamedev.mid|vet`(F2 틀), `fork.gamer.rookie`(진로 준비 `fg_r`·직업 생활 `fg:r`, 돌아옴 `fg_rb`·`fg:rb`)·`fork.gamer.vet`(`fg:x`, 돌아옴 `fg:xb`). GPT 17차에서 6개 ID와 각 선택의 후속 장면에 연출을 붙였고 tests/turning.cjs의 예외 목록을 없앴다. 프로게이머는 `fg:x`에서 고른 쪽이 은퇴 뒤 `second` 화면 맨 위(🔁 표시)로 온다.
- **고르지 않은 길**: forks2~7 직업은 초년 갈림길에서 고르지 않은 쪽이 몇 해 뒤 `kind: 'gone'` 장면으로 돌아온다(그 길을 간 동료가 나타남).
- 하지 말 것: `forkNow()`가 주는 객체를 고쳐 쓰지 않기(읽기 전용), 보기 순서 바꾸지 않기(`i`가 게임 쪽 선택 번호).

## 8-4. 갈림길·일터·대표작과 은퇴 앨범 (2026-12-19)

- `js/g-turning.js`의 `careerScene(card)`는 `renderGame`이 이미 호출한 `forkNow()`의 결과인 `UI.forkCur`를 읽는다. 연속 장면에서 캐시가 지워진 경우에는 카드와 앱의 ID가 같을 때 화면 속성을 사용한다. 직업별 장면에 맞는 제목은 `chapters`와 `routes`에 있다. 새 직업에 전용 제목이 없어도 도구와 일터 그림이 있으면 기본 제목을 사용한다.
- `FORK_LIST`의 ID 152개는 일반 46개 직업의 세 시기 138개, 교사·게임 개발자 각 3개, 프로게이머 2개, 축구·야구 각 3개다. `transition(card)`는 별도로 공통 중년 제안과 후속 이야기(`cr`), 선수의 두 번째 진로(`second`, 프로게이머 포함)를 꾸민다. 원래 현수막이 있으면 그대로 쓴다. 이 두 장면에 가짜 ID를 붙이거나 `S.forkHist`에 추가하지 않는다.
- `js/g-keepsakes.js`와 `css/g-keepsakes.css`는 두 HTML 파일 끝에 추가했다. `scan()`은 `#play`의 카드와 `.legacy-album`을 한 번씩 꾸민다. `workplace()`는 `wpPick`·`wpMove` 버튼과 단서를 유지한다. `naming()`은 기존 `#woName` 입력칸과 확정 버튼을 연결하고 `postcard()`에 입력 중인 이름을 텍스트로만 표시한다. 이름 결정과 저장은 계속 `works.js`가 담당한다.
- `album()`은 직업별 기록, 숫자, 해당 직업의 `S.forkHist` 중 `kind === 'fork'`인 선택을 모은다. 이전 기록이 없으면 펼침 영역이 생기지 않는다. 일한 햇수만 있는 경우 실제 `S.wk.years` 값을 사용한다. 그림은 기존 `window.gPaintWorkplace`, `window.gToolIndex`와 이번에 공개한 `window.gGalleryArt(jobId)`를 사용한다. 마지막 함수는 기존 도감의 직업 그림 HTML이나 빈 문자열을 반환한다.
- 새 저장 상태, 행동, 난수 호출은 없다. `node tests/turning.cjs`와 `node tests/keepsakes.cjs`로 두 진입 화면을 확인한다.

## 8-5. 성장기와 갈림길 화면 (2026-12-20, GPT 17차)

- `js/g-reading.js`는 `renderSetup`의 첫 화면에 선택 항목을 넣는다. `UI.setup.gMoneyScenes`가 참이면 `applyBonus(setup)`을 감싼 함수가 첫 저장 전에 `S.flags.gMoneyScenes`를 참으로 둔다. 보너스 선택과 무관하며 다른 판으로 복사하지 않는다.
- `js/scenes.js`의 `SCENE_AT[3]`과 `[9]`는 위 값이 참일 때만 문구점과 용돈 계획을 돌려준다. 달력도 이 값을 읽는다. 예전 저장에 이 값이 없으면 앞으로 남은 두 체험은 생략한다. 이미 시작한 체험은 `S.scene`으로 계속하고, 뒤의 직업 일 순서와 면접은 그대로 진행한다. 두 체험으로 얻는 경제 감각 칭호는 선택한 판에서만 새로 얻을 수 있다.
- `js/game.js`의 `pickEvent`에서 중3 2학기에만 나오는 `highSchoolPick`이 후보에 있으면 먼저 고른다. 졸업식과 고등학교 선택 순서, 선택 번호와 입학 판정은 기존과 같다. 이전 저장의 지난 학기를 되돌리지는 않는다.
- 빠른 진행에서 `hdBar`는 `fpFirst('gHold-'+종류,1)`로 단계별 첫 안내만 길게 보여 준다. 기존 `S.fp.seen`과 `seenAt`을 사용한다. 활동 목록을 접어도 `holdStop`이 보인다. `PHASES.wkPlan`은 바로 진행되는 `jpPick`·`spPick`에만 비활성 확인 버튼을 숨기고 `wkYrs()`로 기간을 표시한다.
- `js/g-turning.js`에서 `returnTitles`는 새 갈림길 6개의 후속 제목을 선택 번호순으로 담는다. 프로게이머는 `S.fork.gr`·`gx`, 나머지는 `S.fork.j`의 기록을 읽는다. 드론은 현재 일터에 맞는 제목을 쓰고, 세 번째 보기도 원래 버튼 순서와 값을 유지한다. `transition(card)`는 `fl:b1`·`fl:b2`에도 일터 그림과 제목을 붙인다. 기존 갈림길 이력은 건드리지 않는다.
- `node tests/reading.cjs`는 두 진입 화면에서 50개 꿈별 진학 선택, 돈 관리 설정, 학예회, 반복 안내와 수동 진행을 점검한다. `node tests/turning.cjs`는 모든 등록 ID, 프로게이머 진로 준비·직업 생활, 일터별 드론 제목, 세 번째 보기와 사업 후속 장면을 점검한다.

## 8-6. 일터와 성장, 추억 화면 (2026-12-20, GPT 19~24차)

두 HTML 끝에 `g-live.css`와 `g-live.js`를 추가했다. 기존 스크립트 순서, 저장 형식, 행동 이름, 선택 결과, 점수, 난수는 유지한다. 새 저장 변수와 추가 필수 조작은 없다.

- 19차 · `g-live.js`의 내부 함수 `decorate()`가 `.stage-work .gs-view .gw-world`에 배경과 같은 비율의 SVG를 한 번 붙인다. 드론의 배송·농업·쇼는 `S.wp.drone.k`, 야구는 `S.flags.sportBaseball`, 회사의 동료 수는 `S.wk.level`을 읽는다. `wkEvent`의 `gmil`에서만 군 복무 배경과 복장을 보여 준다. 배경이 없는 갈림길에는 겹쳐 그리지 않는다.
- 20차 · `g-ages.js`의 `regalia()`(37차부터 `outfit` 안에 통합)가 현재 직업의 단계와 대표팀 기록을 옷에 반영한다. `window.gLifePortrait(age,id)`는 현재 주인공의 해당 나이 기본 복장 HTML을, `window.gLifeUniform()`은 현재 또는 마지막 직업의 옷과 도구 HTML을 돌려준다. 지나간 시점의 승진 단계는 추정하지 않는다.
- 21차 · `g-practice.js`에서 골키퍼·드론·나무·소방차를 SVG로 그린다. 재료를 쌓을 때는 새 재료에만 움직임이 붙는다. 판단은 원래 버튼과 라운드 로직이 맡는다.
- 22차 · `g-feelings.js`의 `feedback(pop)`은 결과가 나온 뒤에만 기존 자란 힘 문구를 나눠 강조한다. 알림 시간을 계산하는 본문 텍스트를 유지한다.
- 23차 · `g-room.js`는 이번 판의 `S.gMini.jobs`, `S.titleGot`, `S.titles`, 마지막 일터·옷을 기존 `data-a="gRoomLook"`으로 보여 준다.
- 24차 · `g-live.js`의 `montage()`가 `renderEnd` 뒤에 꿈·졸업 기록·일터·대표작·선택한 갈림길·선수 은퇴 후 새 진로·인생 2막 중 있는 기록을 시간순으로 보여 준다. 글은 textContent로 넣고, 기록이 두 장 미만이면 생략한다. 원래 앨범은 그대로 이어진다.

`node tests/live.cjs`로 두 진입점, 50개 직업, 드론 세 일터, 선수 네 단계, 군 복무와 두 번째 직업 복장, 동작 줄이기, 결과 표시, 방과 엔딩을 확인할 수 있다.

## 8-7. 갈림길 선택지 그림과 성장 지도 (2026-12-20, GPT 25~30차)

두 HTML에서 기존 파일 순서를 유지한다. 스타일은 `g-live.css` 다음에 `g-choice-art.css`, `g-journey.css` 순서로, 스크립트는 `g-live.js` 다음에 `g-pixels.js`, `g-choice-art.js`, `g-journey.js` 순서로 넣었다. 모두 로컬 SVG와 기존 일터 그림을 쓴다. 새 저장 필드, 추가 진행 버튼, 게임 난수 호출은 없다.

- 25차 · `g-turning.js`에서 원래 선택 버튼에 클래스를 붙인 뒤 `window.gChoiceArt(card)`를 부른다. `forkNow()` 결과에서 이미 정해진 `data-fork-id`와 버튼의 `data-v`로 그림을 고른다. `data-gt-step="fork"`만 해당하며 후속 장면이나 동료 소식에는 첫 선택 그림을 반복하지 않는다. 선택지 순서나 뜻이 바뀌면 `g-choice-art.js`의 `pairs`도 맞춰 준다. 일반은 early/mid/vet, 축구·야구는 youth/rookie/vet, 프로게이머는 rookie/vet 순서다. 드론 초년은 일터 번호별로 따로 그린다. 세 번째 보기(현재 일터에 남기)도 기존 버튼을 쓴다.
- 26~28차 · `window.gPixels`가 공통 도형, 인물, 색과 이름으로 정해지는 그림 번호를 제공한다. `g-journey.js`는 `bondPortrait(v)`의 기존 틀과 인물 ID를 유지하며 이름·외모·나이로 초상화를 그린다. 게임에서는 `lifeStage(S)`로 현재 위치를 정하고, 앨범에서는 `window.gGrowthTown(age,id)`로 해당 나이대의 마을을 그린다. `window.gCoatColor(id)`는 직업의 옷 색이다. 화면 안에서만 쓰는 `lastStop`은 같은 시기·직업에 들어온 뒤 걸음 동작이 계속 반복되는 것을 막는다.
- 29차 · `g-milestones.js`의 `emblem(level,medal)`이 취업·승진·최고 단계·금메달 그림을 만든다. 금메달은 실제 장면과 `S.flags.gold`를 함께 확인한다. 표지 → 성장 앨범 → 특별 연출 미리보기에서도 볼 수 있다.
- 30차 · `g-journey.css`가 표지·상단 상태 표시·인연 수첩을 정리한다. 작은 화면의 갈림길에서는 마을을 접고 선택 버튼에 작은 그림을 넣는다. 직업명이 같은 경우에만 위치 줄의 중복 직업명을 뺀다.

검사는 `node tests/turning.cjs`와 `node tests/journey.cjs`로 한다. 전자는 현재 152개 갈림길 ID의 그림과 버튼, 후자는 앨범 8개 연령대와 수첩, 실제 보상 표시, 동작 줄이기, 가로 320~1180px 상단 배치를 확인한다.

## 8-8. 다시 쓴 베테랑 갈림길 17개 (2026-12-20, Claude)

요리사·과학수사관·창업가·경찰·수의사·제빵사·약사·변호사·미용사·성우·마술사·드론·스마트팜·사회복지사·정치인·상담사·AI 개발자의 `fork.<직업>.vet` 보기 A·B 뜻이 바뀌었다(ID·보기 수·순서 자리는 그대로). `g-choice-art.js` `pairs`의 마지막 두 칸을 새 뜻에 맞춰 주면 된다. 직업별 새 보기와 지금 그림 칸은 `docs/GPT_VET_FORKS_2026-12-20.md`.

## 8-8. 성장 앨범 그림체의 갈림길 (2026-12-20, GPT 31차)

- 교사와 게임 개발자의 초년·중년·베테랑 첫 선택에만 적용한다. `g-turning.js`가 기존 갈림길 ID와 단계로 `.gt-album`을 붙이고 `gLifePortrait(wkAge(), job)`으로 주인공을 표시한다. 성별과 나이는 현재 게임에서 읽는다. 새 저장값과 버튼은 없다.
- `g-choice-art.css`와 함께 `assets/g-choice-teacher.webp`, `assets/g-choice-gamedev.webp` 두 파일을 포함한다. 각 파일의 윗줄부터 초년·중년·베테랑, 한 줄에서 왼쪽은 A, 오른쪽은 B다. 원래 버튼의 `data-v`로 구분하며 이미지를 못 읽으면 기존 그림이 보인다.
- 교사는 짝 발표와 그림 지도, 담임과 학년 부장, 섬마을 학교와 새내기 교사 돕기 순이다. 개발자는 같이 하기와 버그 수정, 큰 게임과 작은 팀, 대학 강의와 마지막 작품 순이다. 보기의 뜻이나 순서가 바뀌면 그림도 확인한다.
- 두 진입점의 그림 위치와 버튼 검사는 `node tests/turning.cjs`로 한다. 교사와 게임 개발자 외의 직업, 후속 이야기와 동료 소식은 기존 연출을 사용한다.

## 8-9. 모든 직업의 갈림길 그림 (2026-12-20, GPT 32차)

- 31차의 범위를 50개 직업, 152개 갈림길의 첫 선택으로 넓혔다. 후속 장면과 동료 소식의 연출은 유지한다. 주인공은 `gLifePortrait`에 현재 갈림길 나이와 직업을 넘겨 그린다. 선택지 그림은 상황 예시로, 인물의 성별과 모습은 고정이다.
- 배포할 때 `js/g-turning.js`, `js/g-choice-art.js`, `css/g-choice-art.css`와 `assets/g-choice-*.webp` 57개(기존 2개 포함)를 함께 넣는다. CSS의 상대 경로를 유지하거나 단일 HTML에 그림까지 포함한다. 웹에서는 표시하는 선택지의 그림 파일만 요청하며 읽지 못하면 기존 SVG를 보여 준다.
- 직업별 기본 파일은 왼쪽 A, 오른쪽 B 순으로 초년·중년·베테랑 각 한 줄이다. 운동선수는 축구·야구 두 파일에 유소년·신인·베테랑 순으로, 프로게이머는 신인·은퇴 전 두 줄로 담았다. `g-turning.js`는 드론 초년에 실제로 쓰인 `F2.drone.eBy` 번호만 `data-gt-drone`에 담는다. 번호가 없으면 구조와 배송을 고르는 기존 장면을 쓴다.
- `g-choice-art.js` 안의 `albumCell`은 선택지마다 `data-sheet`와 `data-cell`을 정한다. 기본 304칸과 드론 세 일터의 6칸, 지금 일터에 남는 C 19칸, 이미 가게를 열었을 때 달라지는 7칸을 합쳐 336칸이다. 마지막 26칸은 `stay` 다음에 `grow` 순서로 이어지며 `work0`부터 `work4`까지 여섯 칸씩 채운다. 저장 항목과 전역 함수는 추가하지 않았다.
- 선택지 순서나 의미가 바뀌면 해당 칸, 예비 그림 `pairs`, 갈림길 제목도 함께 확인한다. `node tests/turning.cjs`는 두 HTML에서 그림 위치, 파일 읽기, 일터별 보기, 버튼과 저장 상태 보존을 검사한다.

## 8-10. 성장기부터 첫 선배까지 (2026-12-20, GPT 33차)

- 두 HTML이 이미 불러오는 `js/g-chapters.js`와 `css/g-stage.css`를 갱신하고 `assets/g-school-*.webp` 16개를 함께 게시한다. CSS의 상대 경로를 유지한다. 그림 파일은 합계 약 1.06 MB로, 웹에서는 해당 장면의 그림만 불러온다.
- 학교생활에서는 첫 등교(첫 학기 미션 선택 전), 첫 짝꿍(`desk_0`), 학예회(`festa_0`), 숙제 고민(`hwSeed`), 타임캡슐, 운동회(`sports_0`), 11살 첫 꿈 카드에 그림을 붙인다. `fight`는 14살부터 교복 차림 그림으로 바뀐다.
- 중학교 입학(`middleStart`), 자유학기 진로 탐색(`freeSemester`), 고교 선택(`highSchoolPick`), 마지막 학교 축제(`lastFestival`), 졸업 후 진로(`yaPath`), 대학 지원(`yaUni`), 첫 선배(`ya_sasu` 또는 `ss`)가 이어진다. 모든 그림이 한 판에 나오지는 않는다.
- 내부 함수 `schoolPicture`와 `illustrate`는 현재 화면과 사건 ID를 읽어 `#play` 안에 `.g-school[data-school-art]` 한 장을 표시한다. 인물은 장면 예시이며 내 캐릭터는 상단 성장 앨범 버튼에 남는다. 새 전역 함수·저장값·버튼은 없다. 선택·후속 사건·판정 규칙을 바꾸지 않는다.
- 확인은 `node tests/school-art.cjs`와 `node tests/reading.cjs`로 한다. 그림을 바꿀 때는 작은 화면에서도 얼굴과 행동이 보이는지 확인한다.

## 8-11. 성장 앨범 직업 카드와 직업 찾기 (2026-12-20, GPT 34차)

- 게시할 때 `js/g-icons.js`, `css/g-icons.css`, `js/g-chapters.js`와 `assets/g-jobs-0.webp`부터 `assets/g-jobs-4.webp`까지 5장을 함께 넣는다. CSS에서 `../assets/` 경로를 사용한다. 기존 `assets/g-tools.webp`도 유지한다.
- `portrait`는 버튼의 `data-v`를 내부 목록 `portraits`에서 찾아 그림을 붙인다. 파일마다 5열 2행으로 왼쪽 위부터 10개씩이다. 직업을 유형별로 재배열해도 ID와 그림이 연결된다. 새 그림은 어릴 적 꿈, 타임캡슐, 꿈 카드, 직업 체험, 하루 체험, 발견한 직업의 도감에 보인다. 미발견 직업과 융합 직업은 원래 표시를 유지한다.
- `finder`는 `childDream`, `capJob`, `dreamSel`의 긴 목록에서만 이름과 별칭을 검색한다. `pending`은 카드를 눌러 같은 화면을 다시 그릴 때만 검색어를 넘긴다. `아직 몰라요`와 `다음`은 기존 버튼이다. `g-chapters.js`의 `selectionObserver`는 타임캡슐과 첫 꿈 선택에서 `#play`만 다시 그릴 때도 33차 장면을 유지한다.
- 새 전역 함수, 저장값, 행동 ID가 없다. `node tests/job-cards.cjs`로 그림 50개, 유형별 정렬, 검색, 선택, 편지, 도감을 확인하고 `node tests/icons.cjs`와 `node tests/school-art.cjs`로 기존 화면도 확인한다.

## 8-12. 직업 생활과 성장 앨범의 경력 그림 (2026-12-20, GPT 35차)

- 게시할 때 `js/g-ages.js`, `js/g-workplaces.js`, `js/g-icons.js`, `css/g-workplaces.css`와 `assets/g-career-0.webp`부터 `assets/g-career-12.webp`까지 13장을 함께 넣는다. 34차의 `css/g-icons.css`와 `assets/g-jobs-*.webp` 5장도 유지한다. 기존 HTML의 스크립트 순서는 그대로다.
- 일반 직업 50개, 회사원, 두 번째 진로 7개를 다룬다. 운동선수는 축구와 야구를 따로 그려 총 59가지에 세 장씩이다. 일반 직업 신입 50장은 직업 선택 카드 그림을 공유한다. 새 파일 0~4는 일반 직업 중견, 5~9는 베테랑이다. 각 파일은 직업 카드와 같은 순서로 5열 2행이다. 10~12는 각각 신입·중견·베테랑이며 야구, 회사원, 스포츠 코치, 스포츠 해설가, 운동 센터 대표, 체육 교사, 구단 프런트, 게임 방송인, e스포츠 코치 순서로 3열 3행이다.
- `window.gCareerPicture(id,band)`는 그림 요소 한 개 또는 null을 돌려준다. 직업 ID를 사용하며 야구 그림에만 내부 키 `baseball`을 쓴다. `activeCareer`는 현재 직업과 기존 `wkBand()` 결과(0·1·2)를 읽는다. 경력과 승진에 따른 이야기상의 구분이며 직급 4단계와 다르다. 전직·이직·복귀 때도 기존 판정을 따른다. 군 복무 사건, 육아 휴직, 은퇴 후에는 일하는 사진을 붙이지 않는다.
- `decorateCareer`는 원래 일터 위에 현재 단계 한 장을 놓는다. 성장 앨범의 `album`은 표지에서 직업을 고르면 세 단계를, 게임 중에는 현재 직업의 현 단계까지를 보여 준다. 사진과 설명은 직업 활동 예시다. 주인공의 외모와 선택 기록은 별도로 유지된다. 60살 이후에도 일하고 있다면 내 앨범에 경력 사진이 보인다. 새 저장값, 행동 ID, 필수 조작은 없다.
- `node tests/career-art.cjs`로 177개 조합, 승진과 경력에 따른 단계, 전직, 군 복무, 휴직, 앨범을 확인한다. `tests/live.cjs`, `tests/job-cards.cjs`, `tests/gallery.cjs`도 함께 확인한다.

## 8-13. 함께 나이 드는 인연 수첩 (2026-12-20, GPT 36차)

- 게시할 때 `js/g-journey.js`, `css/g-journey.css`, `assets/g-friends-0.webp`, `assets/g-friends-1.webp` 네 파일을 함께 반영한다. 기존 HTML의 순서와 35차 경력 그림을 유지한다. 두 그림에는 각각 5명씩, 한 줄에 한 사람의 어린이·청소년·청년·중년·노년 모습이 담겨 있다.
- `identity(v)`는 수첩에 적힌 순서와 이름·외모로 얼굴을 배정한다. `face`는 그 사람의 나이로 14·20·40·60살부터 다음 그림을 쓴다. `personAt`은 선배와 후배의 나이 차이(`older`)를 반영한다. `bondPortrait`에서 `pair`가 첫 만남과 지금의 그림이 다를 때만 두 장을 보여 준다. 웹 그림을 못 읽으면 기존 SVG가 보인다.
- `guest`와 `encounters`는 첫 짝꿍, 친구와의 다툼·전학·비밀, 라이벌, 선배·후배, 옛 친구 연락·협업, 은퇴 후 동행 장면에서 이미 정해진 인물만 표시한다. `rt_bondMeet`에서는 `bondPeopleAtMeet`과 같은 참석 조건으로 얼굴을 모은다. 조건을 바꾸면 두 곳을 함께 확인한다.
- `ACTIONS.bondOpen`과 `bondClose`를 감싸 내 수첩 위에서 열고 닫는다. 생일에 사진을 고른 경우(`S.bond.meet.k === 'photo'`)에만 당시 나이와 참석자(`age`, `who`)로 수첩 맨 앞에 사진을 남긴다. 새 저장값·행동 ID·버튼은 없다.
- `node tests/friends.cjs`로 두 HTML에서 수첩 열기·닫기, 인물 구분과 나이, 라이벌 재회, 사진 선택, 인생 2막 동행을 확인한다. 통합 게시 후 휴대폰에서 내 수첩을 통해 인연 수첩을 열어 보고, 닫았을 때 원래 버튼으로 돌아오는지 확인한다.

## 8-14. 주인공의 성장과 옷차림 (2026-12-20, GPT 37차)

- 36차 통합본에서 `assets/g-leads.webp`, `js/g-ages.js`, `js/g-feelings.js`, `js/g-workplaces.js`, `css/g-ages.css`, `css/g-feelings.css`, `css/g-workplaces.css`, `css/g-journey.css`를 함께 반영한다. HTML의 순서는 그대로다. 주인공 그림은 `g-ages.png`에서 `g-leads.webp`로 바뀌었다. CSS의 이미지 주소를 직접 묶어 게시할 때 새 파일을 포함한다.
- `face`가 주인공 두 명의 8단계 그림을 고른다. 960×960 이미지의 윗줄 두 줄과 아랫줄 두 줄이 각각 한 사람이다. 왼쪽부터 0·2·8·14살, 다음 줄은 20·26·45·60살이다. `data-portrait`는 왼쪽 위부터 0~15다. `fit`은 옷깃, `anchors`는 표정의 기준점이므로 새 그림을 넣을 때 함께 확인한다.
- `jobNow`는 20대 진로 준비 중의 취업도 반영한다. `outfit`은 기존 직업 58종의 옷·장식·도구를 표시한다. 군 복무는 군복, 육아 휴직은 일상복, 은퇴 후는 일상복과 기념 배지다. `now`는 이른 은퇴와 마지막 장면에서도 현재 나이를 읽는다. `lastGame`과 `lastStep`은 성장 순간의 짧은 효과에만 쓴다. 새 저장값이나 조작은 없다.
- `node tests/growth.cjs`로 두 HTML에서 주인공 선택, 연령별 그림과 표정, 복장, 은퇴 나이, 320~1180px 앨범을 확인한다. 게시한 게임에서 320px로 성장 앨범을 열고 긴 직업명을 고른 후 오른쪽 감정 버튼과 경력 사진이 잘리지 않는지 확인한다.

## 8-15. 메인 화면과 내 수첩 (2026-12-20, GPT 38차)

- 37차까지 합친 게임에서 `js/g-journey.js`와 `css/g-journey.css`를 함께 교체한다. 그림 파일과 HTML의 순서는 그대로다. 표지와 성장 앨범에는 마을 지도를 유지하고, 진행 중에는 현재 장면이 먼저 보이도록 위쪽의 중복 지도를 숨긴다.
- `statusBar`와 `showResources`가 나이, 학기·직업, 다음 목표 옆에 현재 상태를 붙인다. `resources`의 ‘쓸 수 있는 돈’은 `canPay`와 같은 현금 + 통장 잔액이다. 집값과 빚을 반영한 순자산은 지갑에서 본다. 선택에 따라 바뀔 능력치는 미리 보여 주지 않는다.
- 상태 줄 전체가 기존 `data-a="journalOpen"` 버튼이다. `journal`은 내 수첩이 열리거나 탭이 바뀔 때 작동한다. 본문에 있는 이야기 기록과 겹치지 않게 수첩 안의 기록만 `#gj-log`로 구별한다. `skills`는 옆 칸과 수첩 안에서 직업별 능력치 6개를 표시한다. 원래의 육각형 그래프도 펼쳐 볼 수 있다. `refreshPlay`로 화면 일부만 바꾸는 경우에도 현재 수치를 다시 읽는다. 새 저장값과 필수 조작은 없다.
- 일반 사건의 보기 번호와 활동 카드의 선택 표시는 CSS로 그린다. `data-a`, `data-v`, 본문, 순서와 효과는 유지한다. 통합 후 `node tests/dashboard.cjs`로 320~1160px에서 너비와 내 수첩 동작을 확인한다. 카드 선택·타임캡슐 입력 도중 수첩을 열었다 닫고 선택한 내용이 남는지도 확인한다.

## 8-16. 선택 뒤 짧은 결과 알림 (2026-12-21, GPT 39차)

- 38차가 포함된 최신 게임에서 `js/g-feelings.js`와 `css/g-feelings.css`를 함께 교체한다. HTML과 그림은 그대로 쓴다. 결과 알림이 장면 그림 자리에 잠깐 나타난다. 다음 선택지를 바로 누를 수 있고, 닫히면 원래 장면이 보인다. 프로필, 성장 앨범의 표정, 갈림길과 기념 장면은 따로 유지한다.
- `changes`는 선택 전후의 능력치와 건강·행복·인간관계를 비교한다. `growLine`을 감싸서 원래 선택한 표시 항목과 순서를 유지하고 실제로 바뀐 값만 부호와 함께 쓴다. 마지막 출근 날은 `ACTIONS.ldPick`을 감싸서 선택이 끝난 뒤 비교한다. 선택 전에는 숫자를 예고하지 않는다. 새 저장값은 없다.
- `feedback`에서 닫기 버튼에 `data-a="gResultClose"`와 `data-auto="1"`을 붙인다. 기존 결과창의 닫기 동작을 쓰며 자동 플레이는 이 버튼을 건너뛴다. `advice`는 한마디를 펼친 동안 자동 닫기를 멈춘다. `popDur`은 접힌 글을 제외하고 기존 속도 설정을 따른다.
- `node tests/feedback.cjs`로 320·360·1160px에서 요리사가 칼을 물려주는 장면, 인생 2막 바로 고르기, 학교생활 조언, 자동 닫기, 키보드 닫기와 실제 증감을 확인한다.

## 8-17. 휴대폰에서 선택지까지 짧게 (2026-12-21, GPT 40차)

- 39차가 들어간 최신 게임에 `js/g-reading.js`와 `css/g-reading.css`를 함께 넣는다. 두 HTML의 순서와 그림 파일은 그대로 쓴다. 너비 620px 이하에서 일반 장면의 그림과 안내 여백을 줄인다. 짧은 알림은 보기 위로 겹치지 않게 화면 상단에 표시한다. 갈림길과 주요 기념 그림, 은퇴 앨범은 유지한다.
- 빠른 진행을 켠 작은 화면에서 `grCompact`가 지난 학기의 대표 변화 한 가지를 보여 준다. `grWork`는 일터, 지난 선택, 시대와 일정을 모아 보여 준다. 첫 월급은 처음부터 펼쳐 두고 이후 바뀐 월급은 실제 통장 입금액을 먼저 표시한다. 세금과 보험료는 눌러 확인한다.
- `grNote`는 읽기 전용 내용만 접고 버튼과 입력이 든 영역은 건너뛴다. 화면이 넓어지면 원래 위치로 돌려놓는다. `active`와 `undo`는 현재 화면에만 쓰는 지역 변수다. 새 저장값이나 필수 조작은 없다. `data-a`, `data-v`, 선택지 순서와 효과를 유지한다.
- `node tests/mobile-reading.cjs`로 320·360·412px에서 학기 기록, 첫 월급과 월급 변경, 생활 설정, 수동 카드 선택, 화면 회전과 빠른 진행 끄기를 확인한다. `node tests/keepsakes.cjs`는 첫 취업 때 경력 조건이 있는 일터를 제외하고 선택지 번호까지 확인한다.

## 8-18. 교직 경력과 전근 (2026-12-21, GPT 41차)

- 일반 교사 경로(`teacher`)만 바꾼다. `index.html`과 `artifact-page.html` 모두 `js/g-journey.js` 뒤에 `js/g-teacher.js`를 읽는다. `js/g-workplaces.js`와 `js/g-challenge.js`도 같이 반영한다. 교직 화면과 규칙은 이 세 파일에 있고 기존 직급 번호와 갈림길 ID는 유지한다.
- `byRank`는 계획, 기본 업무, 연간 일정, 능력치 설명, 미니게임, 마지막 날 자료를 현재 직급으로 고른다. `wpPlace`와 `wkEventDef`는 관리자용 사건을 선택한다. 새 담당 학급을 짓거나 가르친 학생 수를 더하는 일은 교감부터 멈춘다. 교직원 업무 조정과 학교 운영의 예시는 `courses`, `vp`, `principal`, `workplace`에 있다.
- 교감과 교장은 `review`로 만든 `LX.teacher[2/3]` 자료를 사용한다. 게임에서 교감은 교직 18년, 교장은 교직 24년과 교감 3년이 필요하다. 기존 성과와 능력 기준도 충족해야 한다. 연수 선택(`gTeacherStudy`) → 상황 심사(`wkChoose`) → 발령 순이다. 마지막 심사는 발령 뒤 적어도 한 턴을 맡도록 배치한다. 이 숫자와 절차는 게임 진행을 위한 단순화다.
- 한 학교에서 최대 5년 근무하는 게임 규칙은 `due`, `moveScreen`, `transfer`와 `wpYear`에서 처리한다. 2년 턴 도중 학교가 바뀌면 다음 학교를 미리 고르고 두 학교의 수당을 연도별로 나눈다. 생활·능력 변화는 첫 학교 기준으로 한 번만 처리한다. 이미 선택을 끝낸 예전 저장이 기한을 넘겼으면 결산 때 다른 학교에 배정한다.
- 중년은 고민 우체통과 함께 떠나는 탐방, 베테랑은 섬마을 학교 교류와 새내기 교사 모임이다. `f2Pick` 기록에서 새 선택만 구분한다. 이전 선택은 그때의 후속 장면과 은퇴 회상을 유지한다. ID와 보기 순서, 기존 그림 좌표는 유지한다.
- `node tests/teacher-career.cjs`와 `node tests/role-audit.cjs`로 점검한다. 다른 직업의 검토 후보는 [직급별 점검](ROLE_AUDIT_2026-12-21.md)에 정리했다.

## 8-19. 직급에 맞는 일과 직업인 사례 (2026-12-21, GPT 42~45차)

- 두 HTML에서 `css/g-roles.css`를 읽고, `g-teacher.js` → `g-duties.js` → `g-roles.js` 순으로 실행한다. 세 파일 모두 번들에 넣는다. 사례는 정적 텍스트로 저장하며 게임 중에 외부 사이트를 열지 않는다.
- 교직은 41차의 승진·전근을 유지한다. 나머지 기본 직업 49개와 회사원용 `G_DUTIES`는 각 블록의 첫 줄에 직업과 은퇴 장면, 다음 세 줄에 직급별 업무와 계획, 끝 줄에 고민·보기·결과 두 쌍을 둔다. 첫 단계는 기존 자료를 쓴다. 주인공의 직업이 일치할 때만 일터별 직책과 심사 문구를 고른다. 파견·전직 뒤에는 다시 새 일터를 확인한다.
- `wkDeal`이 승진 직후 자동 이어 하기를 멈춘다. 3·4단계(코드 2·3)에 해당 직업에서 아직 고른 적이 없으면 집중과 협력 두 칸을 선택 장면으로 쓴다. 기존 세 번째 활동과 기회는 계속 고를 수 있다. 별도 턴이나 강제 확인은 없다. `jpDeal/jpCard`와 축구 전용 `spDeal/wkCard`는 기존 효과와 비용을 유지한다. 축구 이외의 모든 스포츠를 동일한 훈련으로 간주하지 않는다.
- `wkPlanGo`가 보기 확정 때만 기록한다. `PHASES.wkPlan`은 해당 직업의 다음 계획에 결과를 보여 준다. 마지막 턴이면 `PHASES.rtIntro`에서 보고 `ACTIONS.ldPick`에서 확인을 기록한다. `wk.gDuty`, `wk.gResults`, `rt.lastDay.gDuty`는 GAME_STATE 참조. `G_FIELD_NOTES`는 꿈의 직업 설명과 선택 후속 장면에서 펼쳐 읽는다. 교직은 고민 우체통 후속편에 연결한다.
- `G_ROLE_EVENTS`의 키는 직업, 최소 단계, 일터 번호 모음(별표는 공통), 사건 번호(`h`는 고충)다. `wkEventDef`에서 기존 선택 효과에 새 문장만 얹는다. 원본 사건 순서나 보기 수가 바뀌면 이 대응도 확인한다. `G_DUTY_VETERANS`는 `CF_VET`의 직업 10개에서 일터나 직책 조건에 맞춰 읽는다. 이미 고른 경우 저장된 문구로 원본과 새 버전을 구분한다. 기존 `fork.*`와 선택 ID 및 순서는 그대로다.
- `wkTasksNow`, `WK_FLOW`, `wkProjPick`, `miniNew`, `LD`는 지급된 직급의 기본 업무, 계절, 과제, 연습, 마지막 날을 각각 결정한다. `routes`는 일부 일터의 `WK_LEVELS`, `WK_GROW`, `PK`, `LX`를 함께 고른다. 게임에서 직책과 성취를 네 단계로 압축했다. 자격·인사 규정이나 실제 진급 확률로 해석하지 않는다.
- Claude `js/rolefit.js`(두 HTML 맨 끝, g-roles.js 뒤): G_ROLE_EVENTS가 없는 직업 사건 중 그 직급에서 맡지 않는 일은 `RF_JOB`으로 그 직급일 때 뽑지 않는다. G_ROLE_EVENTS에 줄을 더하면 그 사건·직급은 자동으로 거르지 않는다(`rfGpt`). 검사 `node tests/rolefit.cjs`.
- [직업별 사례와 원문 자료](ROLE_STORIES_2026-12-21.md) · 재검사 명령은 `node tests/duties.cjs`, `node tests/teacher-career.cjs`, `node tests/role-audit.cjs`다.

## 9. 효과음

- 학교에서 여러 태블릿이 동시에 켜지므로 **처음엔 소리 꺼짐**, 화면 구석에 켜기 버튼. 설정은 `B.gSound`에.
- 소리 파일은 `assets/sfx/*.mp3`, 한 개 50KB 이하.

## 10. 고치기 전에 Claude와 먼저 이야기할 파일·함수

| 파일·함수 | 까닭 |
|---|---|
| `game.js`의 `render` `renderGame` `hud` `sidePanel` `feedPanel` | 5개 모듈이 감싸고, 여러 모듈이 HTML을 문자열로 고친다 |
| `game.js`의 `save` `loadSave` `newGame` `SAVE_KEY` | 저장이 깨지면 학생들 이어 하기가 사라진다 |
| `life.js`의 `wkPickEvent` `wkEventDef` `wkChoose` `wkEndTurn` | 20개 넘는 모듈이 감싼다. 순서·조건이 얽혀 있다 |
| `game.js`의 `pickEvent` `choose` `endTurn` `startTurn` | 성장기 꼭 나오는 장면(졸업식·운동회·선거 등)이 여기 걸려 있다 |
| `young.js`의 `yaRollDone` `yaFinish` | 취업 판정, 직업 생활로 넘어가는 곳 |
| `data.js` `STATS` `JOBS`, `life.js` `WK_*` 숫자 | 밸런스. 바꾸면 Claude가 자동 플레이로 다시 확인 |
| `index.html`·`artifact-page.html`의 `<script>` 순서 | 순서가 바뀌면 감싸기 순서가 바뀐다. 끝에 추가만 |
| `jobreal.js` `popup.js` `titlepop.js` `backlog.js` | 화면 HTML·DOM을 읽어서 동작한다 |

## 11. 넘겨줄 때 (GPT → 저장소)

GPT가 GitHub에 직접 올리기 어려우면 zip으로 넘긴다. 그때 꼭:

1. zip 안에 `BASE.txt` 한 줄: **어느 커밋 위에서 고쳤는지**(예: `83b54ec`). 그래야 Claude가 정확히 비교해 합칠 수 있다.
2. 새 파일과 고친 파일 목록, `DEV_LOG.md`에 적을 내용(DEV_LOG 양식).
3. 공통 파일(10장)을 고쳤다면 어디를 왜 고쳤는지.
