# 개발 기록 (DEV_LOG)

> GPT와 Claude가 함께 쓰는 변경 기록. **새 기록은 맨 위에** 쌓는다.
> 2026-12-17 이전의 자세한 결정은 `CLAUDE.md`(기능별 결정·숫자)와 `git log`에 있다. 여기에는 요약만 둔다.

## 2026-12-18 · GPT(Claude 반영) · 화면 문제 3가지 고침

- 기준 커밋: ecd4247
- 추가·수정 기능: 게임 이름을 "직업의 세계"로 통일(탭 이름·표지 왼쪽 위·큰 제목, `renderTitle`). 칭호 도감 탭 맨 아래 "📖 직업 특별 엔딩 n/255"를 빼고 엔딩 도감 탭에만 둠(tale-play.js `endingBook` 감싸기 삭제). g- 화면 버튼에 `data-a`(myGrowth·growthDemo·growthPage·growthFeeling·growthClose·galleryTour·tourPage·tourClose·endingDetail·endingClose, ACTIONS에는 없음 → 눌러도 게임 진행엔 영향 없음).
- 변경 파일: index.html, artifact-page.html, ⚠️ 공통 js/game.js(제목 글자만), ⚠️ 공통 js/tale-play.js, js/g-ages·g-chapters·g-feelings·g-gallery.js, tests/autoplay.cjs(새 data-a 건너뜀), tests/branches.txt, 새 tests/gallery.cjs.
- 테스트 결과: tests/tales.cjs PASS 255, tests/gallery.cjs 두 페이지 PASS, 자동 플레이 80판(무작위 60·꿈 집중 20) 오류 0, 예전 저장 이어 하기 8판 오류 0.
- 다음 개발자가 알 것: 화면 확인은 `node tests/gallery.cjs`. 게임 링크 이름도 "직업의 세계"로 바꿈.

## 2026-12-18 · Claude · GPT 그래픽 1~8차 확인·게시

- 기준 커밋: 59f7a88 (GPT 1~8차 통합)
- 추가·수정 기능: 없음(확인만). 게임 링크에 다시 게시.
- 변경 파일: 이 기록, ROADMAP 상태.
- 기존 시스템 영향: g- 파일은 `feedPanel`·`hud`·`renderBirth`·`renderBook`·`PHASES.moment/plan/yaValues/rtEvent`·`popApply`를 감싸고 MutationObserver로 그림만 덧붙인다. 상태(S·B)·저장 키·확률은 그대로. 선택지 능력치 숨김(`effPreview`)도 그대로.
- 테스트 결과: 자동 플레이 180판(무작위 120·꿈 집중 40·빠른 진행 끔 20) 오류 0. 저장 호환: 고치기 전 코드(5602825)로 60·150·250·330걸음 하다가 새 코드로 이어 하기 16판 오류 0. 고치기 전 60판과 비교해 누름 410→412, 글자 62,294→62,228로 같음(진행 로직 바뀌지 않음). 성장 앨범·특별 연출 미리보기·그림 앨범·엔딩 도감 직접 눌러 봄, 브라우저 오류 0. 1180px·390px 사진 확인.
- 다음 개발자가 알 것(GPT 화면 확인 목록): ① 표지 큰 제목은 "직업의 세계"인데 왼쪽 위·탭 이름은 "나의 한평생" ② 엔딩 도감 탭(내가 모은 결말 n/255)과 칭호 탭 맨 아래 "📖 직업 특별 엔딩 n/255"가 두 곳에 있음 ③ 봇은 `data-a` 버튼만 누르므로 g- 화면(앨범·도감 탭 안)은 자동 플레이로 확인되지 않음 → 새 버튼에도 `data-a`를 쓰면 자동 확인이 쉬움.

## 2026-12-18 · GPT · 그래픽 및 도감 1~8차 통합

- 5602825 기준으로 index.html과 artifact-page.html에 g- 모듈 9개와 스타일 8개를 연결하고 이미지 15개를 추가했다.
- 성장 앨범과 표정, 직업별 일터, 인생 진행률, 지난 기록 접기, 특별 연출과 엔딩 도감을 적용했다. 기존 저장 키와 B.tales를 그대로 사용한다.
- 특별 엔딩 255개 분기 검사 통과. 빠른 진행 자동 테스트에서 성우, 제과제빵사, 매장 매니저, 사서 4판이 오류 없이 끝났다.
- 두 실행 페이지를 360px 및 1366px에서 확인했다. 새 게임, 성장 앨범, 직업 검색, 엔딩 도감에서 브라우저 오류가 없었다.

## 기록 양식

```
## YYYY-MM-DD · 담당(GPT/Claude) · 한 줄 제목
- 기준 커밋: (이 작업을 시작한 커밋, 예: 83b54ec)
- 추가·수정 기능:
- 변경 파일: (새 파일 / 공통 파일 수정은 "⚠️ 공통" 표시)
- 새 상태 변수: (S.… / B.… / UI.… — 처음 쓸 때 만드는지)
- 기존 시스템 영향: (감싼 함수, 바뀌는 확률·숫자, 저장 호환)
- 테스트 결과: (자동 플레이 N판 오류 0 / 직접 해 본 화면 / node tests/tales.cjs)
- 다음 개발자가 알 것:
```

## 협업 방식 (2026-12-17 선생님 결정)

- **브랜치는 `main` 하나.** 선생님이 플레이하는 게시 버전과 같다. 작업 시작 전 최신 `main`과 이 문서·ROADMAP을 읽는다.
- **GPT → zip**: GPT는 바꾸거나 새로 만든 파일만 zip으로 준다(`BASE.txt`에 기준 커밋). Claude가 기존 코드와 합치고 자동 플레이로 정상 작동을 확인한 뒤 `main`에 반영하고 게임 링크에 게시한다.
- **GPT는 그래픽·UI·애니메이션·연출**에 집중. Claude는 새로 만든 상태 변수와 함수를 GAME_STATE·GAME_ARCHITECTURE·이 기록에 계속 적는다.
- **같은 파일을 동시에 고치지 않는다.** GPT는 `g-`로 시작하는 새 파일과 `css/g-ui.css`, `assets/` 위주로. 공통 파일(GPT_INTEGRATION 10장)을 고칠 땐 미리 이 기록에 적는다.
- **합치기 전 확인**: `index.html`·`artifact-page.html` 스크립트 목록이 같은지, `node tests/tales.cjs`, `node tests/autoplay.cjs 12 --par 3`(오류 0), 저장해 둔 예전 판 이어 하기.

---

## 2026-12-18 · Claude · 가장 높은 단계 비율 다시 확인
- 선생님 요청: 빠른 진행 뒤 가장 높은 단계 비율이 33% → 약 20%로 떨어진 까닭 찾기.
- 결과: 우연. 고치기 전 코드를 같은 봇으로 다시 돌리면 15~22%. 모두 모아 고치기 전 25%(280판)·고친 뒤 21%(300판)로 우연과 구별되지 않음. 빠른 진행 끔 40판도 13%. 코드는 고치지 않음. 자세한 표는 `docs/PLAYTEST_2026-12-18.md` 5장.
- 배운 점: 30~60판 한 묶음은 ±8~10% 흔들림 → 밸런스 숫자는 여러 묶음을 모아서 본다.

## 2026-12-18 · Claude · 플레이 피로도 줄이기(빠른 진행)
- 기준 커밋: `75cc5e0`
- 선생님 결정: 교실 모드와 인생 모드는 나누지 않는다. 64턴·콘텐츠는 그대로 두고 누름과 글 피로를 줄인다. 화면 디자인은 GPT 몫이라 로직 위주로.
- 추가·수정 기능 (`js/fastplay.js`, "⚡ 빠른 진행" 켜면, 처음엔 켜짐):
  - "🔁 지난 학기처럼"(성장기)·"🔁 지난해처럼"(진로 준비)·"🔁 지난번처럼"(은퇴 후): 지난번과 같은 쪽 카드(꿈 경험·꿈·쉬기·같은 힘)로 한 번에 고르고 바로 시작. 꿈을 정했으면 꿈 카드 하나는 꼭 넣음.
  - 직업 생활 "올해 계획"은 문장 하나를 누르면 바로 한 해가 지나감(고르기 = 시작).
  - 작은 축하 카드(큰 도전 성공·마지막이 아닌 단계 오름)는 누르지 않아도 되는 알림(`.fp-toast`). 합격·가족·꿈·마지막 단계·특별 엔딩·장 넘김은 그대로 카드.
  - 행운 카드는 뽑은 뒤 잠깐 보여 주고 저절로 다음(추가 뽑기권이 있으면 고르게 둠).
  - 안내 말풍선은 한 번 보이면 본 것으로 침. 바뀌지 않는 안내(손패 설명 3번·진로 준비/은퇴 계획 설명 2번·큰 도전 설명 2번·확률 설명 2번·늘 하는 일 상자 2년·올해 계획 질문 2번·월급 명세서 풀이 1번)는 처음만. 나의 생활 상자는 한 해 본 뒤 한 줄로 접힘. 같은 "💬 한마디"는 다시 안 나옴.
  - 결과 팝업 속도(빠르게 0.6·보통 1·천천히 1.6배), 오른쪽 패널 맨 아래 설정 칸(`.fp-opt`).
  - 진행률 자료 `lifeProgress()`.
  - polish.js: 축하 카드가 다시 그려질 때마다 0.8초 누름 막기가 새로 시작돼 "계속"이 씹히던 것 고침(카드 내용이 같으면 그대로).
- 새 상태 변수: `S.fp`(sem·ya·rt 지난 선택, seen·seenAt 안내 본 횟수, lsAt), 기기 설정 `OPT`(localStorage `jlg_opt_v1`: fast·speed, 저장 파일과 따로라 예전 저장과 상관없음).
- 새 함수: `lifeProgress()` `fpOn()` `fpFirst(key, n)` `fpSemPicks()` `fpListPicks()` `fpToast()` `fpMinorMoment()` `ACTIONS.planKeep/yaKeep/rtKeep/optFast/optSpeed`, 상수 `OPT` `OPT_SPEED` `LIFE_PARTS`.
- 기존 시스템 영향: `moment` `popDur` `growTalk` `ACTIONS.planGo/jpPick/spPick` `yaPlanGo` `rtPlanGo` `PHASES.plan/yaPlan/rtPlan/wkPlan/wkProject/luck`·튜토리얼 화면들, `sidePanel`을 감쌈. 빠른 진행을 끄면 예전과 같다.
- 측정 도구: `tests/autoplay.cjs`에 새로 읽는 글(story·choice)·반복 글(rep)·숫자(stat)와 누름 4종류(실질 선택·반복 관리·화면 전환·단순 확인), `--keep 0~1`(지난번처럼 쓰는 비율) `--fastoff` `--root`(다른 폴더 코드) `--switch N`(예전 코드로 N걸음 뒤 지금 코드로 이어 하기). 보고 `node tests/fatigue.cjs 결과.json --vs 비교.json`.
- 테스트 결과: `docs/PLAYTEST_2026-12-18.md`. 예전 저장 이어 하기(성장기·진로 준비·직업 생활에서 바꿔 열기) 오류 0.

## 2026-12-17 · Claude · 친구·라이벌의 어른 인생과 재회, 인생 2막을 함께할 사람
- 기준 커밋: `c1c6a86`
- 추가·수정 기능 (`js/bond2.js`, 선생님 순서 4·5번):
  - 라이벌을 어른이 되어 다시 만날 때 제목 위에 "📒 그 사이 ○○에게는: …"(수첩 소식). 라이벌의 어른 직업은 늘 같은 꿈 직업(bond.js 고침, 만남 장면과 맞춤).
  - "같이 해 볼래?"(`wk_bondTogether`, 38~55살): 우정 30 넘는 옛 친구(다른 직업)가 두 직업을 합친 일(하루 직업 교실·축제 부스·작은 책·봉사 모임)을 제안 → 처음부터 함께·필요한 부분만·응원만. 함께하면 2~4년 뒤 📮 그 일의 소식. 이야기 감독의 평범한 해 목록(`PACE_LIFE`)에 들어감.
  - 인생 2막(retire2.js) 프로젝트를 고르면 "누구와 함께할까?"(`PHASES.rtBondWith`): 수첩에서 가까운 사람 3명 또는 혼자. 장면마다 "🤝 함께하는 사람" 줄과 그 사람의 말(`BW_TALK`, 친구·짝꿍·라이벌·사수·신입마다 다름), 우정 +5, 엔딩 "🌳 나의 인생 2막 · 🤝 ○○와 함께".
- 새 상태 변수: `S.bond.together = { fi, k: 0|1|2, idea, age }`, `S.rt.goal2.with`(사람 id 또는 'none'), `S.rt.goal2.withEnd`(함께 마친 사람 이름), `S.rt.bwBack`(잠깐 쓰는 화면 복귀용).
- 새 함수: `bondLastNews(pid, since)` `btWho()` `btIdea()` `bwPeople()` `bwOf()` `ACTIONS.bondWith`, 상수 `BT_IDEA` `BW_TALK`.
- 기존 시스템 영향: `wkEventDef` `wkChoose` `ACTIONS.rgPick` `ACTIONS.rgStep` `PHASES.rtGoal` `endingCard`를 감쌈.
- 테스트 결과: 45판 오류 0, `tests/tales.cjs` 255 통과. 30판 중 함께 하는 일 29판, 인생 2막을 누군가와 함께 24판, 75살 모임 30판. 끝 행복 약 82, 누름 약 462번(변화 거의 없음).

## 2026-12-17 · Claude · 플레이 측정 140판×2 · 이야기 감독 · 인연 수첩
- 기준 커밋: `b1ec092`
- 추가·수정 기능:
  - 자동 플레이 봇 `tests/autoplay.cjs`(실제 화면 버튼을 누름, `--job` `--mode focus` `--par` `--out` `--shot`)와 분석 `tests/analyze.cjs`. 보고서 `docs/PLAYTEST_2026-12-17.md`.
  - 이야기 감독 `js/pace.js`(+ `js/pace-base.js`): 직업 생활에서 큰 장면 다음 턴은 평범한 해로(가족·집·옛 친구 연락 먼저). 전에는 큰 장면이 몰려 결혼·아이·집 고민이 거의 안 나왔음.
  - 인연 수첩 `js/bond.js` + `css/bond.css`: 어릴 적 친구 3명(첫 짝꿍 표시)·라이벌·첫 사수·내가 가르친 신입. 사람마다 스무 살 무렵 자기 인생(직업·이사·가족·상·가게·은퇴·손주 …)이 정해지고 그 나이에 "📮 ○○ 소식"이 피드에 옴. 어른이 되면 우정이 조금씩 멀어지고 "오랜만에 ○○ 생각이 났어요"(`wk_bondCall`, 2번까지)로 다시 연락. 은퇴 75살 무렵 "내 인생의 사람들" 모임(`rt_bondMeet`). 오른쪽 패널 "📒 인연 수첩" 버튼, 엔딩 요약 카드 아래 한 줄.
- 변경 파일: `index.html` `artifact-page.html`(스크립트 3개·CSS 1개 추가), 새 파일 `js/pace-base.js` `js/pace.js` `js/bond.js` `css/bond.css` `tests/autoplay.cjs` `tests/analyze.cjs` `docs/PLAYTEST_2026-12-17.md` `docs/playtest/*`
- 새 상태 변수: `S.wk.pace`(big·quiet), `S.bond`(GAME_STATE 3장), 친구 `S.friends[i].job`이 스무 살 무렵 정해짐.
- 새 함수: `bondView()` `bondPortrait(v)` `bondBookHtml()` `bondSync()` `bondMakeLives()` `bondNews(msgs)` `ACTIONS.bondOpen/bondClose`, `paceQuiet()` `paceLifeFirst()`, 상수 `PACE_LIFE` `WK_PICK_ORDINARY`.
- 기존 시스템 영향: `wkPickEvent`(pace가 바깥에서 감쌈), `wkChoose` `wkEndTurn` `yaEndYear` `rtEndTurn` `rtChoose` `rtPlanGo` `startWork` `sidePanel` `lifeSummaryCard`(bond가 감쌈). 저장 키는 그대로, 예전 판도 이어 하기 됨(없는 상태는 처음 쓸 때 만듦).
- 테스트 결과: 고치기 전 140판·고친 뒤 140판 오류 0, 인연 수첩 넣은 뒤 24판 오류 0(모든 판 수첩 5~6명, 소식 16~27개, 다시 연락 2번, 모임 1번).
- 다음 개발자가 알 것: 수첩 디자인은 `bondView()`가 주는 자료와 `bondPortrait()`·`.bond-*` 클래스만 바꾸면 된다(GPT_INTEGRATION 8-1). 수첩 창은 `#app` 바깥(`body`)에 붙는다.

## 2026-12-17 · Claude · 공동 개발 공유 문서 5개
- 기준 커밋: `83b54ec`
- 추가·수정 기능: 게임 코드는 바꾸지 않음. `docs/`에 공유 문서 추가.
- 변경 파일: `docs/GAME_ARCHITECTURE.md` `docs/GAME_STATE.md` `docs/GPT_INTEGRATION.md` `docs/DEV_LOG.md` `docs/ROADMAP.md` (모두 새 파일)
- 새 상태 변수: 없음
- 기존 시스템 영향: 없음
- 테스트 결과: 코드 변경 없음. 문서 속 함수·상태 이름은 커밋 `83b54ec` 코드에서 grep으로 확인함.
- 다음 개발자가 알 것:
  - GPT 개발 순서의 2~6단계(초희귀 사건·라이벌·장기 영향·도감·요약 카드)와 255개 특별 엔딩은 **이미 게임에 있다**(ROADMAP 1장). 새로 만들지 말고 연출을 입힌다.
  - 여러 모듈이 화면 HTML을 문자열로 찾아 고친다. 클래스 이름·표시를 바꾸기 전에 GPT_INTEGRATION 3장 표를 본다.

## 2026-12-17 · Claude · GPT 추가 개발 요청 8가지
- 기준 커밋: `ce359f7` (커밋 8개: `a9b334e` ~ `83b54ec`)
- 추가 기능: ① 일터(workplace.js) ② 경험 재활용(xpback.js) ③ 뒤늦은 꿈(latedream.js) ④ 슬럼프·두 번째 전성기(slump.js) ⑤ 대표작·남긴 것들 앨범(works.js) ⑥ 시대 변화(era.js) ⑦ 중반 갈림길(crossroads.js) ⑧ 밸런스 손보기(balance.js)
- 새 상태 변수: `S.wp` `S.xp` `S.late` `S.works` `S.era` `S.cross` `S.peak2`, `S.wk.slump` `S.wk.lastUpT`, `B.lates`
- 기존 시스템 영향: `wkPickEvent`·`wkEventDef`·`wkChoose`·`wkEndTurn`·`wkApply` 감쌈. 📌 준비 보너스 한 번 도전에 +2까지, 은퇴 뒤 행복 줄어듦 2.
- 테스트 결과: 4가지 방식 봇 190판 + 120판 오류 0. 끝 행복 약 81, 꿈 이룸 집중 ~100%·고르게 73%·무작위 77%·무관 70%.
- 다음 개발자가 알 것: ①②⑤는 대표 직업 5개(축구·요리·교사·게임 개발자·웹툰)만 따로 쓴 글. 전체로 넓힐지 선생님 결정 기다림.

## 2026-12-15 ~ 12-16 · Claude · GPT 재미 평가 반영과 장면 추가
- GPT 시험판 `career-v1.zip`의 특별 엔딩 255개 합침(epilogue.js) + 두 번째 선택 직업마다 새로 씀(tale-next.js, tale-play.js) — 커밋 `cc47b70`
- 초희귀 사건·인생 요약 카드(rare.js), 역전 엔딩·어릴 적 선택 귀환·라이벌·미니게임·인생 2막(comeback/echo/rival/mini/retire2.js) — `680a95f`, `8100888`
- 올해 계획 문장화(jobplan.js), 꿈 이야기 50개 직업(dream2.js), 진로 준비 장면 다수(yadream/examday/examfail/yafirst/yaintern/yastory/yagrad/values/sasu.js), 직업 생활 큰 순간(peak/firstpay/jobtalk/lastday.js), 성장기 행사(gradday/sportsday/election/festa/deskmate.js), 돌아온 순간 모음(backlog.js)
- 자세한 것은 `CLAUDE.md` 해당 날짜 절.

## 2026-11-23 ~ 12-14 · Claude · 기본 게임
- 성장기 → 유년기 → 진로 준비·직업 생활·은퇴(전 생애), 직업 21 → 50개, 실제 지역·학교, 능력치 숨기기, 직업 체험 깊게(축구·웹툰·요리), 타고난 재능, 지역 구단·회사, 칭호 알림 등.
- 2026-11-30 GPT 수정본 합침(표지 그림·미션 추천·선택 결과 알림·11살 다른 꿈 카드). "내 수첩" 팝업 화면은 선생님 결정으로 빼고 화면 방식 유지.
- 자세한 것은 `CLAUDE.md`.
