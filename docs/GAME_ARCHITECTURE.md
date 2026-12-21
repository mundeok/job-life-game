# 게임 구조 (GAME_ARCHITECTURE)

> 「직업 인생게임」을 GPT·Claude가 함께 고치기 위한 구조 안내서. 2026-12-17 기준(커밋 `83b54ec`).
> 기획의 기준은 `docs/기획서.md`, 기능별 자세한 결정 기록은 저장소 맨 위 `CLAUDE.md`에 있다.

## 1. 한눈에 보기

- **빌드 도구가 없는 순수 HTML + 자바스크립트 게임**이다. 모듈 시스템(import/export)도, 프레임워크도 쓰지 않는다.
- `index.html`(로컬 실행)과 `artifact-page.html`(게시용)이 `<script>` 태그로 `js/` 파일 75개를 **정해진 순서대로** 읽는다. 모든 파일이 같은 전역 공간을 쓴다.
- 화면은 `render()` 한 함수가 `#app`의 `innerHTML`을 통째로 다시 그린다. 버튼은 `data-a="행동이름" data-v="값"`을 달고, 문서 전체에 건 클릭 하나가 `ACTIONS[행동이름](값)`을 부른다.
- 게임 상태는 전역 객체 3개에 있다.
  - `S` 이번 판 상태 → `localStorage['jlg_save_v3']`에 저장
  - `B` 여러 판에 걸친 도감·기록 → `localStorage['jlg_book_v1']`
  - `UI` 저장하지 않는 화면 상태
- 나중 파일은 앞 파일의 함수를 **감싸서(wrap)** 기능을 더한다. 원래 파일을 고치지 않고 새 파일을 하나 더 붙이는 방식이 이 게임의 기본 확장 방법이다(3장).

```
index.html ─ css/style.css, css/life-ui.css
          └ js/data.js → events.js → … → game.js(엔진) → … → balance.js (75개, 순서 중요)
                         │
        render() ──► renderTitle / renderSetup / renderBirth / renderGame / renderEnd / renderBook
                         │
        renderGame() ──► hud() + feedPanel() + PHASES[S.phase]() + sidePanel()
                         │
        클릭 [data-a] ──► ACTIONS[a](v) ──► S 바꿈 → save() → render()
```

## 2. 생애 단계와 진행 흐름

| 단계 | 나이 | 1턴 | 턴 수 | 상태 객체 | 시작 함수 | 주요 화면(`S.phase`) | 파일 |
|---|---|---|---|---|---|---|---|
| 탄생·설정 | 0 | - | - | `S` 생성 | `newGame(setup)` | `birth`, `luck` | game.js, hometown.js |
| 유년기 | 0~7 | 2년 | 4 | `S.childStep` | `startChild()` | `child` | game.js, story3.js |
| 성장기 | 8~19 | 한 학기 | 24 (`TURNS`) | `S.turn` 0~23 | `startTurn()` | `plan` → `event`/`dice`/`scene`/`moment` … | game.js, hand.js, events.js, career.js 등 |
| 진로 준비 | 20~25(늦으면 33) | 1년 | 6+ | `S.ya` | `startYoung()` | `yaValues` `yaPath` `yaPlan` `yaEvent` `yaRoll` `yaFail` … | young.js, jobreal.js, ya*.js |
| 직업 생활 | 26~59 | 1년(26~35)·2년(36~) | 22 (`WK_TURNS`) | `S.wk` | `startWork()` | `wkPlan` → `wkEvent` (+`mini` `wkProject` `wkRoll` `wkSwitch`) | life.js 외 다수 |
| 은퇴 후 | 60~ | 3년 | 8 (`RT_TURNS`) | `S.rt` | `startRetire()` | `rtIntro` `rtGoal` `rtPlan` `rtEvent` `rtLast` `rtLate` | life.js, retire2.js, lastday.js |
| 마무리·엔딩 | 85~100 | - | - | `S.phase='lifeLast'` → `'end'` | `lifeEnd()` → `finish()` | `lifeLast`, `end` | life.js, game.js, rare.js |

현재 단계 판정은 `lifeStage(S)`(game.js)가 한다: `child` · `school` · `prepare`(S.ya) · `work`(S.wk) · `retired`(S.rt) · `ending`.

### 2-1. 성장기 한 학기의 흐름 (game.js)

```
startTurn()                 손패 6장(deal), 학기 미션 준비, 입학이면 flash() 넘김 화면
  └ S.phase='plan'          PHASES.plan: 미션 고르기 + 손패에서 에너지만큼 카드 고르기
ACTIONS.planGo → runPlan()  카드 효과 적용(applyEff), 카드 순간·조합
  └ pickEvent()             나이·flag·must 조건으로 이벤트 1장 → S.cur, S.phase='event'
ACTIONS.choose → choose(i)  선택 효과, 주사위면 S.phase='dice'
  └ endTurn()               용돈·이자·지표 감소·성격 카드 성장·꿈 로드맵·미션 판정, 인생 피드에 한 학기 기록
      └ (졸업 턴) startLuck() 행운 카드 → advance() → 다음 startTurn()
```

### 2-2. 진로 준비 한 해 (young.js)

`startYoung()` → 가치 2개(`yaValues`) → 길 고르기(`yaPath`: 대학·전문대·직업훈련·바로 취업·프로 테스트) → 해마다 `yaStartYear()` → `yaPlan`(카드) → `yaPlanGo()` → `yaPickEvent()` → `yaEvent` → `yaEndYear()` → 시험 해이면 `yaRoll`(꿈 직업 주사위) → 붙으면 일 시작/떨어지면 `yaFail` → `yaNextYear()` … → `yaFinish()` → `startWork()`.

### 2-3. 직업 생활 한 턴 (life.js)

`wkStartTurn()` → (3턴마다 미니게임 `mini`) → `wkPlan`("올해 계획" 고르기) → `wkPlanGo()` → `wkPickEvent()` → `S.wk.ev`에 이벤트 키 → `wkEvent` → `wkChoose(i)` → `wkEndTurn()`(월급·생활비·승진 판정·빚) → 다음 턴. `w.t >= WK_TURNS`면 `startRetire()`.

**직업 생활 이벤트는 대부분 `wkPickEvent`·`wkEventDef`·`wkChoose` 세 함수를 감싸서 끼워 넣는다.** `S.wk.ev` 값으로 누가 처리할지 구분한다(예: `pk` 가장 높은 곳, `sl` 슬럼프, `cr` 갈림길, `cb:` 역전, `echo:` 어릴 적 선택, `rv:` 라이벌). 목록은 `GAME_STATE.md` 4장.

### 2-4. 은퇴 후 한 턴

`startRetire()` → `rtIntro`(마지막 출근 날) → `rtGoal`(인생 2막) → 턴마다 `rtStartTurn()` → `rtPlan` → `rtPlanGo()` → `rtEvent` → `rtChoose()` → `rtEndTurn()` → 8턴 뒤 `lifeEnd()` → `lifeLast`(마지막 말·앨범) → `finish()` → `renderEnd()`.

## 3. 확장 방식: 함수 감싸기(wrapping)

이 게임에서 거의 모든 기능 추가는 아래 모양이다. 원래 함수를 바꾸지 않고, 새 파일에서 조건이 맞을 때만 가로챈다.

```js
// 새 파일 js/myfeature.js (index.html·artifact-page.html 맨 끝에 추가)
wkPickEvent = (f => function () {
  if (myDue()) { S.wk.ev = 'my'; S.phase = 'wkEvent'; save(); render(); return; } // 내 차례면 가로챔
  return f.apply(this, arguments);                                                // 아니면 원래대로
})(wkPickEvent);
```

- `function` 선언으로 만든 전역 함수와 `PHASES.x`, `ACTIONS.x`는 감쌀 수 있다. **`const`로 만든 함수(예: `yaCard`, `rnd`, `pick`, `job`)는 다시 대입할 수 없어 감쌀 수 없다.**
- 같은 함수가 여러 번 감싸여 있다. 예: `PHASES.wkEvent` 12번, `wkPickEvent`·`wkChoose` 20번 이상, `renderGame` 5번(lifemore → jobreal → popup → titlepop → backlog). **나중에 읽힌 파일이 바깥쪽**이라 먼저 실행된다.
- 그래서 **파일 순서가 곧 우선순위**다. 꼭 나와야 하는 장면이 다른 장면에 밀리면 파일 순서나 조건을 본다.

## 4. 파일별 담당 (로딩 순서대로)

순서는 `index.html`과 `artifact-page.html`이 **똑같아야 한다**(새 파일은 두 곳 모두에 추가).

### 4-1. 데이터와 엔진

| 순서 | 파일 | 담당 |
|---|---|---|
| 1 | `data.js` | 능력치 `STATS`(6개)·삶의 지표 `LIFE`, 지역 `REGIONS`, 가족 `FAMILIES`, 성격 카드 `CARDS`, 직업 21개 `JOBS`·`HIDDEN_JOBS`, 활동 `ACTIVITIES`, 한정 카드 `LIMITED`, 행운 `LUCK`, 칭호 `TITLES`, 용돈·물건 값 |
| 2 | `events.js` | 성장기 이벤트 133장 `EVENTS` |
| 3 | `choices.js` | 이벤트 선택지 더하기·잠금 선택지 `CHOICE_MORE` |
| 4 | **`game.js`** | **엔진**: 저장(`save` `loadSave` `saveBook`), 공용 도구(`rnd` `pick` `shuffle` `clamp` `esc` `won` `fill`), 능력치(`addStat` `addLife` `addFriend` `applyEff` `slow` `mult`), 화면(`render` `renderGame` `hud` `feedPanel` `sidePanel` `PHASES`), 성장기 턴(`startTurn` `runPlan` `pickEvent` `choose` `endTurn`), 유년기, 행운 카드, 엔딩(`finish` `titleChecks` `renderEnd` `renderBook`), `ACTIONS`, 클릭 처리 |
| 5~9 | `hand.js` `opp.js` `scenes.js` `growth.js` `career.js` | 손패 다양화·카드 순간, 기회 카드, 학기 미션·1분 체험, 카드 성장·친구 단계·숨은 엔딩 `HIDDEN_ENDINGS`·해금 `UNLOCKS`, 꿈 경험 카드·부모님 바람·용돈 사정 |
| 10~12 | `places.js` `schools.js` `hometown.js` | 전국 229개 시·군·구, 실제 학교 이름, 태어날 곳·입학·고등학교 고르기 |
| 13 | `young.js` | 진로 준비 전체 |
| 14~17 | `life.js` `lifemore.js` `lifejobs.js` `lifereal.js` | 직업 생활·은퇴 엔진, 직업별 장면, 축하 카드 `moment()`, 두 번째 진로, 직급 이름·월급 명세서·뉴스, 조직 직업 확인 `cfOrg(strict)`(발령·어린 팀장) |
| 18 | `jobs2.js` | 직업 28개 추가(짧은 글 형식 → 모든 표에 등록) → 49개, 매장 매니저 더해 50개 |
| 19~29 | `trywork.js` `growmore.js` `early.js` `jobstat.js` `hobby.js` `story.js` `story2.js` `story3.js` `polish.js` `tutorial.js` `again.js` | 입직 단계·1분 직업 체험, 조사 고침 `josaFix`·덱, 일찍 시작하는 직업, 직업별 능력치 이름, 취미↔꿈, 직업 이야기 갈래, 다듬기, 첫 판 안내 |

### 4-2. 그 뒤 기능 모듈 (대부분 감싸기 방식)

| 파일 | 기능 | 끼어드는 곳 |
|---|---|---|
| `jobreal.js` | 고른 뒤에만 보이는 능력치, 직업별 취업 나이·어려움 `REAL_ENTRY` | `renderGame` 교체, 여러 PHASES의 HTML `.replace()` |
| `deep3.js` `dream2.js` | 꿈 이야기 장면(축구·웹툰·요리 깊게 / 나머지 47개) | `pickEvent`, `PHASES.yaRoll` |
| `gift.js` | 타고난 직업 재능 2% | 성장기 |
| `workfit.js` `deep3pro.js` `jobplan.js` `lifeset.js` | 직업 생활 "올해 계획", 축구 프로 생활, 적금·취미 설정 | `PHASES.wkPlan` |
| `localjob.js` | 지역 시설·구단 104곳 | 기회 카드 |
| `popup.js` | 선택 결과 팝업·한마디 | `renderGame` 뒤 |
| `titlepop.js` | 칭호 획득 알림 | `renderGame` 뒤 `titleScan()` |
| `epilogue.js` `tale-next.js` `tale-play.js` | 직업별 특별 엔딩 255갈래 (GPT 시험판 + Claude 두 번째 선택) | `PHASES.wkPlan`, `PHASES.lifeLast` |
| `rare.js` | 초희귀 사건, 인생 요약 카드 `lifeSummaryCard()` | `pickEvent`, `wkPickEvent` |
| `comeback.js` `echo.js` `rival.js` | 역전 엔딩, 어릴 적 선택 귀환, 라이벌 | `wkPickEvent`·`pickEvent` |
| `mini.js` | 직업 미니게임 5종 | `wkStartTurn` |
| `retire2.js` `lastday.js` | 인생 2막, 마지막 출근 날 | 은퇴 화면 |
| `yadream.js` `examday.js` `examfail.js` `yafirst.js` `yaintern.js` `yastory.js` `yagrad.js` `values.js` | 진로 준비 장면들 | `yaPickEvent`, `PHASES.yaRoll` 등 |
| `peak.js` `firstpay.js` `jobtalk.js` `sasu.js` | 가장 높은 곳·첫 월급·모교 진로 수업·첫 사수 | `wkPickEvent` |
| `gradday.js` `sportsday.js` `election.js` `festa.js` `deskmate.js` | 졸업식·운동회·선거·학예회·첫 짝꿍 | `pickEvent` |
| `backlog.js` | 📌 돌아온 장면 모으기 `S.backs` | `renderGame` 뒤 |
| `workplace.js` `xpback.js` `latedream.js` `slump.js` `works.js` `era.js` `crossroads.js` | 일터·경험 재활용·뒤늦은 꿈·슬럼프·대표작 앨범·시대 변화·갈림길 | `wkPickEvent` 등 |
| `jobplace1.js` ~ `jobplace5.js` | 나머지 45개 직업의 일터(`wpRegister`, `WP_ASK`)·대표작(`WO`)·경험 장면(`xpRegister`) 자료만 | works.js 뒤 |
| `josa2.js` | 화면 글의 이름·직업·직급·일터 이름과 「…」 뒤 조사 바로잡기(josaFix·innerHTML 감싸기), `jxPick`·`jxStats` | jobplace5.js 뒤 |
| `pace-base.js` | 평소 장면 고르기 함수를 `WK_PICK_ORDINARY`로 붙잡아 둠 | polish.js 바로 뒤 |
| `balance.js` | 밸런스 손보기(📌 보너스 상한 등) | `rtEndTurn` 등 |
| `pace.js` | 이야기 감독: 큰 장면 다음 턴은 평범한 해(가족·집·옛 친구 먼저, `PACE_LIFE`) | `wkPickEvent` 맨 바깥 |
| `fastplay.js` | 빠른 진행: 지난번처럼 한 번에, 올해 계획 한 번 누름, 작은 축하는 알림, 반복 안내 줄이기, 설정 칸, `lifeProgress()` | 맨 마지막. `moment` `popDur` `growTalk` 계획 화면들 `sidePanel` |
| `hold.js` | 반복 활동 덜 묻기: 한 번 고른 학기 활동·진로 준비·올해 계획·은퇴 계획을 다음 2턴 저절로, "🔁 이어 하는 활동" 띠와 ✋ 바꾸기, 설정 `OPT.hold` | fastplay.js 뒤. `ACTIONS.planGo/yaPlanGo/wkPlanGo/rtPlanGo` `startTurn` `yaDeal` `wkDeal` `rtStartTurn` `renderGame` `sidePanel` |
| `readease.js` | 읽기 피로도 줄이기(2026-12-21): 다가오는 일 달력에서 세 학기 넘게 본 일 빼기, 학기 미션 채우는 방법 설명은 처음 세 학기만. 빠른 진행이 켜졌을 때만 | hold.js 뒤. `calendarBox` `missionBox` |
| `pickpop.js` | 진로 준비·직업 생활·은퇴 뒤 이야기 결과를 "내 선택의 결과" 팝업으로 바로 | hold.js 뒤. `wkChoose` `yaChoose` `rtChoose` |
| `retireday.js` | 선수 은퇴 두 해 전 암시 문구(`.rd-hint`)와 은퇴 날 현수막(`.rd-banner`) | pickpop.js 뒤. `renderGame` `wkEventDef` |
| `forkinfo.js` | 갈림길 공통 데이터: `forkNow()`·`FORK_LIST`·`S.forkHist`, 화면 `data-fork-id`, 알림 `jlg:fork-show`·`jlg:fork-pick` (GPT 연출용, 진행은 안 바꿈) | retireday.js 뒤, g- 파일 앞. `renderGame`, `ACTIONS.choose` `wkChoose` `yaChoose` `proYaChoose` |
| `jobbal.js` | 튀는 직업의 최고 단계 달성률 고르게: 쌓이는 성과에 직업별 배율 `JOB_PERF_MUL` | forkinfo.js 뒤. `wkApply` |
| `forks2.js` | 7개 직업(의사·아이돌·요리사·과학수사관·소방관·웹툰 작가·창업가) 초년·중년·베테랑 갈림길(`F2`), 고른 길이 돌아오는 장면, 고르지 않은 길이 동료 모습으로 돌아오는 장면, 계획 화면 "🔀 내가 고른 길", 베테랑 선택에 따라 은퇴 장면 한 줄. 어릴 적 경험 기회(xpback.js)를 모든 직업으로 | forks.js 뒤. `wkPickEvent` `wkEventDef` `wkChoose` `renderGame` `PHASES.rtIntro` |
| `forks3.js` | 8개 직업(크리에이터·경찰·수의사·간호사·제빵사·배우·디자이너·생명과학자) 갈림길 자료를 `F2`에 더함(틀·진행은 forks2.js 그대로) | forks2.js 뒤, forkinfo.js 앞(`FORK_LIST`가 읽을 때 F2 키로 만들어짐) |
| `forks4.js` | 8개 직업(조종사·승무원·작곡가·애니메이터·작가·약사·변호사·아나운서) 갈림길 자료를 `F2`에 더함 | forks3.js 뒤, forkinfo.js 앞 |
| `forks5.js` | 8개 직업(메이크업·헤어·반려동물 훈련사·사육사·성우·건축가·로봇 공학자·AI 개발자) 갈림길 자료를 `F2`에 더함 | forks4.js 뒤, forkinfo.js 앞 |
| `forks6.js` | 8개 직업(우주비행사·기자·심리 상담사·기상 캐스터·마술사·드론 전문가·사서·공무원) 갈림길 자료를 `F2`에 더함 | forks5.js 뒤, forkinfo.js 앞 |
| `forks7.js` | 7개 직업(스마트팜 농업인·사회복지사·공정여행 기획자·정치인·직업 군인·기후 환경 전문가·매장 매니저) 갈림길 자료를 `F2`에 더함 | forks6.js 뒤, forkinfo.js 앞 |
| `forks8.js` | 교사·게임 개발자 중년·베테랑 갈림길(`F2`), 프로게이머 첫해·은퇴 전 갈림길(`fg_r`·`fg:x`, 두 번째 진로 순서) | forks7.js 뒤, wonames.js·forkinfo.js 앞. `yaPickEvent` `yaChoose` `wkPickEvent` `wkEventDef` `wkChoose` |
| `wonames.js` | 지은 대표작 이름을 뒤 장면 제목 아래 한 줄로 다시 보여 줌(직업 생활 3곳까지·마지막 출근 날·75살) | forks8.js 뒤. `wkEventDef` `PHASES.rtIntro` `PHASES.rtLast` |
| `forklink.js` | 초년 갈림길이 고른 일터를 이어받음(`FL_MAP`, 드론 `F2.drone.eBy`), 가게·회사를 연 뒤 사장 장면과 흥망 이야기(`FL_BIZ`, `fl:b1`·`fl:b2`) | wonames.js 뒤, retire.js 앞. `f2Def` `f2Role` `wkPickEvent` `wkEventDef` `wkChoose` `PHASES.wkPlan` `lifeSummaryCard` `ssBackDef` `ssSeedDef` `crDef` `slDef` |
| `prolink.js` | 축구선수의 팀을 일터 하나로(프로 장면·고향 팀 연락에서 옮기면 `S.wp.athlete.fk`), 베테랑 갈림길·은퇴 경기가 남기/해외/옮기기를 따라감, 큰 프로젝트 한 판 3번(`wkProjDue`), 국가대표 단계 성장 말 | forklink.js 뒤, retire.js 앞. `proCommon` `wpAbroad` `ACTIONS.wpMove` `wkChoose` `wkPickEvent` `wkGrowMsg`, `PRO_VET`·`PRO_FAREWELL`·`proContract`·`proNat` 고침 |
| `lifefix.js` | 직업 생활 개연성 고침(2026-12-20): 때가 있는 장면(다시 일터로·사수가 되는 날·일터 장면) 먼저, 글 속 햇수를 실제와 맞춤, 공무원 갈림길, 직원 최고 단계 이름(`LF_EMP`), 가게 주인 중년 갈림길, 처음엔 못 가는 일터(`need`), 숫자·영어 이름 조사 | prolink.js 뒤, retire.js 앞. `wkPickEvent` `ssBackDue` `f2Yrs` `wkEventDef` `crDef` `crBackDef` `pkDef` `flMDef` `flMPicked` `josaFix`, `WK_LEVELS`·`WK_GROW` getter |
| `workroute.js` | "바로 취업" 길(2026-12-20): 꿈과 이어진 일터(`WR_ROLE`: 빵집 제빵 보조·식당 주방 보조 등 11개 직업)에 보조로, 그 밖엔 이름 있는 회사(`WR_OFFICE`). 속은 `y.job === 'office'` 그대로, 이름표·카드 글·첫 사수·장면의 "회사" 말만 바뀜. 꿈 직업 시험에 붙으면 일하던 곳에서 정식 채용(`wpSet`, 일터 고르기 화면 없음) | lifefix.js 뒤. `yaStartPath` `ACTIONS.yaFailPick` `PHASES.yaFail` `yaLabel` `PHASES.yaEvent` `ssMake` `ssSeedDef` `yaRollDone` `yaFinish` `examInfo`, `YA_PATHS.work.desc`·`y_learnJob`·`y_coworker` getter |
| `lvexam.js` | 높은 단계는 시험·심사로(2026-12-20, 지금은 제빵사만): `LX[직업][단계]` — 성과·능력이 차면 다음 턴 시험 장면(`w.ev = 'lx'`, 준비 3가지·단서만) → 주사위(주 능력치/25 + 고른 방법 능력치 60↑ +1 + 다시 도전 최대 +3) ≥ 목표면 그 턴 끝에 오름. 제과기능장(목표 7)·대한민국 제과명장(목표 8, 15년 넘게 일한 뒤) | workroute.js 뒤, retire.js 앞. `wkEndTurn`(그 턴만 `WK_PERF[lv]` 크게) `wkRepay` `wkBlocker` `wkPickEvent` `wkEventDef` `wkChoose` `PHASES.wkEvent` |
| `lvexam2.js` | 시험·심사 단계를 다른 직업으로(2026-12-20): `LX_SRC`(직업\|단계\|그림\|시험\|목표\|햇수\|장면\|준비~능력치~결과 ×3, 53개) → `LX`, `LV_NEW_SRC`(25개 직업 단계 이름·축하 글·가장 높은 곳 장면) → `WK_LEVELS`·`WK_GROW`·`PK`, 그 직업 `LF_EMP` 지움 | lvexam.js 바로 뒤 |
| `careerfix-wp.js` `careerfix-vet.js` `careerfix.js` | 직업 생활 선택 손보기 2차(2026-12-20): 일터 장면 304곳 얻는 것/포기하는 것·값 고르게(`CF_WPGL`), 연차·직업 장면 숫자 고르게(`cfEvenList`), 일터 첫 장면이 둘째 장면에 📌(`pk0`), 베테랑 갈림길 "마지막" 21개 직업 은퇴 6년 전(`CF_VET_LATE`), 베테랑 직업 고유 장면 `cfv` 47개(`CF_VET`)와 연차 베테랑 장면을 먼저(`cfVetDue`·`cfBusy`), 은퇴 첫 화면 한 줄 | lvexam.js 뒤, retire.js 앞(-wp·-vet 자료 먼저). 불러올 때 `WP`·`WK_CAREER`·`WK_JOB_EV`·`F2[..].vet`을 바꿈. `wkPickEvent` `wkEventDef` `wkChoose` `PHASES.rtIntro` |
| `rolefit.js` | 직급과 안 맞는 직업 생활 사건 거르기(2026-12-21): `RF_JOB[직업][사건 번호·'h'] = [최저, 최고 단계]`, 공통 `RF_COMMON`(wk_award·wk_fRival·wk_promoTest). G_ROLE_EVENTS가 있는 사건은 거르지 않음(`rfGpt`). 뽑는 동안만 `w.jobEvDone`·`w.done`에 잠깐 넣었다 뺌 | 두 HTML 맨 끝(g-roles.js 뒤). `wkPickEvent` 맨 바깥 |
| `gamermil.js` | 프로게이머 군 복무를 은퇴 뒤로(진로 준비 때 프로면 미룸 → 두 번째 진로를 고른 해에 군 복무 장면 `gmil`) | jobbal.js 뒤. `yaStartYear` `wkPickEvent` `wkEventDef` `wkChoose` |
| `kidfix.js` | 예전 저장의 운동회·회장 선거 학년 글 고치기, 고교 진학 선택을 못 고른 예전 저장은 중3 2학기 끝나기 직전에 고르게 | gamermil.js 뒤, g- 파일 앞. `loadSave` `endTurn`(맨 바깥) |
|  | 갈림길 글 표시(forks2.js `f2Txt`): `{p}` `{q}` `{role}` `{yrs}` `{e:A|B}` `{m:A|B}` `{v:A|B}`, 이름 뒤 조사 자동. 점검 `node tests/forktext.cjs` | |
| `forks.js` | 중요한 갈림길(보기 2개 + 얻는 것/포기하는 것): 축구 유소년 자리 → 프로 첫 출전, 신인 남기/임대, 베테랑 양보/한 시즌 더, 야구 투수/유격수 → 2군/1군 → 플레잉 코치/한 시즌 더, 교사 발표 기회, 개발자 출시 직전 | retire.js 앞. `dpSeed`(deep3) `PRO`·`proNow`·`proCommon`(deep3pro) `effPreview` `PHASES.wkEvent/proYa` `wkPickEvent` `wkEventDef` `wkChoose` |
| `bond.js` + `css/bond.css` | 인연 수첩: 사람들의 어른 인생·📮 소식·다시 연락·75살 모임, 수첩 창 | `wkChoose` `wkEndTurn` `yaEndYear` `rtEndTurn` `rtChoose` `rtPlanGo` `startWork` `sidePanel` `lifeSummaryCard` |
| `retire.js` | 선수(축구·야구·프로게이머) 은퇴 나이와 에이징 커브. 은퇴 확인을 다른 장면보다 먼저 | `wkPickEvent` 맨 바깥(pace.js보다 바깥), `wkEventDef` `wkEndTurn` |
| `jobretire.js` | 직업마다 다른 정년: 교사 62·조종사 64·직업 군인 56, 정년 없는 전문직·자유직은 60살부터 2년마다 계속 일할지 고름(`PHASES.jrAsk`, 70살까지), 60살 넘어 일하면 주 능력치 조금씩 감소 | `startRetire` 맨 바깥, `wkStartTurn` `wkEndTurn` |
| `bond2.js` | 라이벌 재회에 그 사람의 인생, 옛 친구와 함께 하는 일, 인생 2막 함께할 사람(`PHASES.rtBondWith`) | `wkEventDef` `wkChoose` `ACTIONS.rgPick/rgStep` `PHASES.rtGoal` `endingCard` |

## 5. 화면 전환 방식

- **전체 다시 그리기**: `render()` → `S.phase`에 맞는 `PHASES[phase]()`가 HTML 문자열을 돌려주고, `renderGame()`이 HUD·피드·옆 패널과 합쳐 `#app`에 넣는다.
- **가운데만 다시 그리기**: `refreshPlay()`는 `#play` 영역만 바꾼다(카드 고르기처럼 자주 바뀌는 곳).
- **넘김 화면**: `flash(작은글, 큰글, 태그)` → `UI.flash`, 1.7초 뒤 사라짐(입학·학년 전환).
- **축하 카드**: `moment(icon, title, sub)`(lifemore.js) → `S.phase='moment'` 큰 카드.
- **결과 팝업**: `UI.choiceReply`·`UI.growLine`·`UI.growTalk`에 글을 넣으면 popup.js가 3~7초 팝업으로 보여 준다.
- **알림 한 줄**: `toast(글)`.
- **화면 맨 위로**: polish.js가 화면이 바뀔 때 스크롤을 올린다.

## 6. 주요 의존 관계

```
data.js ──► game.js ──► (거의 모든 파일)
young.js ──► life.js ──► lifemore/lifejobs/lifereal ──► jobs2.js(표 채우기)
jobs2.js ──► jobstat, story2, epilogue, peak, lastday … (직업 id 50개를 같이 씀)
life.js의 wkPickEvent / wkEventDef / wkChoose / wkEndTurn ◄── 20여 개 모듈이 감쌈
game.js의 pickEvent / choose / endTurn ◄── 성장기 장면 모듈이 감쌈
game.js의 titleChecks ◄── life.js lifeTitles, growth.js hiddenTitles
renderGame ◄── lifemore, jobreal, popup, titlepop, backlog
```

- 직업 정보 찾기: `job(id)`(성장기 직업), `wjob(id)`(두 번째 진로까지 포함, lifejobs.js). 직업 생활 중에는 `wjob`을 쓴다.
- 나이: 성장기 `ageOf(S.turn)`, 직업 생활 `wkAge()`, 은퇴 `rtAge()`.

## 7. 실행과 확인

- 로컬: `index.html`을 더블클릭하거나 `python3 -m http.server 8742`(Windows는 `serve.ps1`) 뒤 `http://localhost:8742`.
- 특별 엔딩 갈래 검사: `node tests/tales.cjs`.
- 자동 플레이: 지금까지 Claude가 클라우드 임시 폴더에서 Playwright 봇으로 돌렸다(저장소에는 아직 없음 → ROADMAP의 첫 Claude 작업).
- 게시: `artifact-page.html`을 페이지로, `assets/` `css/` `js/`를 함께 같은 게임 링크에 다시 게시한다.

### 자동 플레이 (2026-12-17)
```
node tests/autoplay.cjs 12 --par 3                       # 무작위 12판, 오류 확인
node tests/autoplay.cjs 80 --job athlete,chef --mode focus --out /tmp/b.json   # 꿈 고정
node tests/analyze.cjs /tmp/a.json /tmp/b.json > report.md # 시간·겹침·같은 직업 비교
node tests/autoplay.cjs 1 --shot /tmp/shots              # 인연 수첩·엔딩 사진
```
봇은 `index.html`을 file://로 열고 진짜 버튼(`[data-a]`)을 누른다. 한 판 약 10~20초. 파일을 고치는 동안 돌리면 섞인 코드로 잴 수 있으니 끝난 뒤에 고친다.
