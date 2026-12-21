# 게임 상태 (GAME_STATE)

> 전역 상태 `S`·`B`·`UI`와 주요 데이터 구조. 2026-12-17 기준(커밋 `83b54ec`).
> 새 상태를 만들면 이 문서와 `DEV_LOG.md`에 함께 적는다.

## 1. 저장과 불러오기

| 이름 | localStorage 키 | 내용 | 함수 (game.js) |
|---|---|---|---|
| `S` | `jlg_save_v3` (`SAVE_KEY`) | 지금 하는 한 판 전체 | `save()` `loadSave()` `clearSave()` |
| `B` | `jlg_book_v1` (`BOOK_KEY`) | 여러 판에 걸친 도감·기록 | `loadBook()` `saveBook()` |
| 11살 기록 | `jlg_age11` (`AGE11_KEY`, story.js) | 엔딩의 "11살의 나로 다른 꿈 도전" | story.js |
| 안내 | `B.tut` `B.tutOff` | 첫 판 안내 말풍선 | tutorial.js |

- `save()`는 `JSON.stringify(S)` 통째 저장이다. **그래서 `S`에는 함수·DOM·순환 참조를 넣지 않는다.** 화면에만 필요한 값은 `UI`에 둔다.
- **`SAVE_KEY`를 바꾸면 모든 학생의 이어 하기가 사라진다.** 바꿔야 하면 선생님께 먼저 알린다.
- **저장 호환 원칙(가장 중요)**: 예전 저장에는 새 상태가 없다. 새 상태는 `newGame()`에 넣지 말고, 처음 쓸 때 만든다.

```js
function myS() { return S.my || (S.my = { done: [], pend: null }); } // 예전 저장에서도 안전
```
  모든 최근 모듈(`S.peak`, `S.cross`, `S.late`, `S.echo`, `S.pro` …)이 이 방식을 쓴다.
- `B`도 같다: `B.tales = B.tales || {}` 처럼 쓰기 전에 만든다. `loadBook()`은 `jobs` `titles` `quiz` `plays`만 기본값을 준다.

## 2. `S` 이번 판 상태

### 2-1. 기본 정보 (`newGame`, game.js)

| 필드 | 뜻 |
|---|---|
| `v` | 상태 판 번호(지금 2) |
| `name` `gender` | 이름, 성별(`'여자'`/`'남자'` — **군 복무 이벤트에만** 쓴다) |
| `childDream` | 시작할 때 고른 어릴 적 꿈(직업 id 또는 `'none'`) |
| `dream` `dreamChanges` `dreamTurn` `prevDream` `dreamHist` | 지금 꿈(직업 id), 바꾼 횟수, 정한 턴, 예전 꿈 |
| `phase` | 지금 화면 이름 → `PHASES[phase]` (GAME_ARCHITECTURE 2장) |
| `turn` | 성장기 턴 0~23 (유년기·탄생은 -1 이하). 나이는 `ageOf(turn)` = 8 + turn/2 |
| `region` `place` `school` | 동네 모습(`city`·`farm`·`sea`·`mountain`), 태어난 시·군·구 `{ sido, name, … }`, 학교 이름 `{ e: 초, m: 중, h: 고 }` |
| `family` `econ` `parentHope` | 가족 종류, 용돈 사정(넉넉·보통·아껴 씀), 부모님의 바람 |
| `cards` `startCards` | 성격 카드 id 목록(강점만. 단점 카드는 만들지 않는다) |
| `talent` `genius` `talentFound` `talentSleep` | 숨은 재능 능력치(×1.25), 천재 0.5%(×1.6) |
| `gift` `giftSleep` | 타고난 직업 재능(약 2%, 직업 id) — gift.js |
| `stats` | 능력치 6개 `{ body, inquiry, creative, care, lead, detail }` 0~100 |
| `life` | 삶의 지표 `{ health, happy, social }` 0~100 (돈은 `wallet`) |
| `friends` `bf` | 친구 3명 배열, 단짝 번호 (3장) |
| `wallet` | 돈 (5장) |
| `flags` | 이야기 기억용 참/거짓 모음(예: `captain`, `hwTeach`, `sportSoccer`) |
| `flagAt` `flagFriend` | flag가 생긴 턴, 그때 함께한 친구 번호 → "돌아오는 선택"이 씀 |
| `counts` `consec` `lastActs` `maxStreak` | 활동 카드를 낸 횟수(활동 id별), 연속 횟수 |
| `seen` `recent` `lastEvent` | 이미 본 이벤트(반복 막기) |
| `hand` `kept` `lastHand` `mission` `missionOpts` | 이번 학기 손패, 📌 남긴 카드, 학기 미션 |
| `cur` | 지금 보여 주는 성장기 이벤트 |
| `rep` | 이번 턴 보고서 `{ stories, msgs, notes, st, life }` → 턴이 끝나면 `feed`로 |
| `lastRep` | 지난 턴에 자란 힘 요약("🌱 지난 학기에 키운 힘") |

### 2-2. 기록 (엔딩·요약 카드가 읽음)

| 필드 | 모양 | 쓰는 곳 |
|---|---|---|
| `log` | `[{ age, t }]` | 엔딩 연표. 큰 일마다 `S.log.push({ age, t: '🏅 …' })` |
| `feed` | `[{ age, sem, label, lines: [] }]` 최근 60개 | 왼쪽 인생 피드 |
| `moments` | `[{ icon, title, sub, chapter }]` | 축하 카드 `moment()` |
| `shine` | `[{ age, icon, t, rare? }]` | 요약 카드 "가장 빛났던 순간" |
| `backs` | `[{ k, age, tag, now }]` 최대 40 | 📌 돌아온 장면 (backlog.js가 화면의 `.back-tag`에서 모음) |
| `titleGot` | 칭호 id 배열 | 플레이 중 얻은 칭호 (titlepop.js) |
| `titles` `newTitles` `ending` | 엔딩에서 확정 | `finish()` |
| `portfolio` | 진로 포트폴리오 | career.js |
| `capsule` | `{ job, text }` | 10살 타임캡슐 |

### 2-3. 생애 단계별 상태

**진로 준비 `S.ya`** (young.js `startYoung`): `t`(0~), `path`(대학·전문대·훈련·취업·프로), `values`(가치 2개), `job`(합격한 직업), `examJob` `examT` `tries` `roll`, `mil`(군 복무), `major`, `done`(본 이야기), `log`, 그리고 모듈별 `edc`(그해 사정) `efFix` `ydBy` `story`.

**직업 생활 `S.wk`** (life.js `startWork`):

| 필드 | 뜻 |
|---|---|
| `t` | 직업 생활 턴(0~21). 나이 `wkAge()` = t<10 ? 26+t : 36+(t-10)*2 |
| `job` `jobs` `changes` | 지금 직업 id, 거쳐 온 직업, 바꾼 횟수 |
| `level` `perf` | 단계 0~3(`WK_LEVELS[job]`), 성과(다음 단계 기준 `WK_PERF`) |
| `ev` | 이번 턴 이벤트 키 (4장) |
| `done` `jobEvDone` | 본 이벤트 |
| `partner` `single` `kids` `kidOut` `paused` `house` | 가족·육아·집 (모두 플레이어가 고름) |
| `slump` `lastUpT` `era` `proj` `payBonus` `secondName` | 슬럼프, 마지막 승진 턴, 시대, 큰 프로젝트, 이직 보너스, 두 번째 진로 |
| `rec` `years` | 커리어 기록 |

**은퇴 `S.rt`** (life.js `startRetire`): `t`(0~7, 나이 `rtAge()` = 60 + t*3), `done`, `give` `vol` `learn` `second` `hometown` `goal2`(인생 2막) `lastDay`(마지막 출근 날), `lastAge`(마지막 나이 85~100).

### 2-4. 모듈별 상태 (모두 처음 쓸 때 만들어짐)

| 필드 | 파일 | 뜻 |
|---|---|---|
| `deep` `pro` | deep3.js, deep3pro.js | 꿈 이야기 장면, 축구 프로 생활 |
| `rocket` `limUsed` | again.js | 물로켓 기록, 다시 뽑힌 행사 |
| `rare` `lateGenius` | rare.js | 초희귀 사건 |
| `careerTale` | tale-play.js | 직업 특별 엔딩 진행 |
| `cb` `echo` `rival` | comeback.js, echo.js, rival.js | 역전 엔딩, 어릴 적 선택 귀환, 라이벌 `{ name, job, sp, stage, picks }` |
| `miniFor` | mini.js | 미니게임 한 턴 |
| `peak` `peak2` `firstPay` `jobTalk` `sasu` | peak.js, slump.js, firstpay.js, jobtalk.js, sasu.js | 직업 생활 큰 순간 |
| `grad` `sports` `elect` `festa` `desk` | gradday.js 등 | 성장기 꼭 나오는 행사 |
| `yaFirst` `yaIntern` `yaGrad` `vals` | yafirst.js 등 | 진로 준비 장면 |
| `wp` `xp` `late` `works` `era` `cross` | workplace.js ~ crossroads.js | 일터, 경험 재활용, 뒤늦은 꿈, 대표작, 시대, 갈림길 |
| `hireAge` | jobreal.js | 처음 일을 시작한 나이 |
| `wk.rtAt` `wk.rtLuck` `wk.rtStart` `wk.rtTopLv` `wk.rtCurveSaid` `wk.rtPauseAge` | retire.js | 선수 은퇴 나이 계산(운 0~1·처음 뛴 나이·가장 높은 단계)과 은퇴한 나이 |
| `wk.jrMore` `wk.jrStop` `wk.jrSaid` | jobretire.js | 60살 뒤 더 일한 턴 수, 스스로 은퇴함, 정년 안내 한 번 |
| `rt.base` `rt.step` | life.js `startRetire` | 은퇴한 나이와 은퇴 뒤 한 턴의 햇수(은퇴 나이~81살을 8턴으로, 60살이면 3) · `rtAgeAt(t)` |
| `wk.gDuty` | g-roles.js | 현재 계획을 배부한 직업 `id`, 단계 `level`. 직급별 선택을 처음 제안한 턴에만 `ask === wk.t`. 교직은 기존 규칙을 쓴다 |
| `wk.gResults[job]` | g-roles.js | 그 직업에서 선택을 확정한 `t`와 `age`, 보기 번호 `pick`(0 또는 1), 다음 계획을 실행하거나 마지막 출근을 마쳤을 때 `shown` 턴. 새 장면을 아직 고르지 않았다면 없음 |
| `rt.lastDay.gDuty` | g-roles.js | 직급별 마지막 날 물건으로 은퇴했을 때만 true. 이전 저장은 원래 물건을 회상한다 |
| `wk.gSchoolRank` | g-teacher.js | 마지막으로 계획을 시작한 교직 직급. 승진 직후 이어 하기를 해제한다 |
| `wk.gDeputyYears` `wk.gSchoolYears` | g-teacher.js | 교감으로 근무한 해와 교감·교장으로 학교를 운영한 해. 이전 저장의 교감 경력은 발령 기록이 있으면 복원한다 |
| `wp.teacher.nextSchool` `wp.teacher.schoolEvents` | g-teacher.js | 2년 턴의 둘째 해에 갈 학교 번호와 학교별 일터 사건 이력. 전근 선택 화면의 phase와 동작은 `gSchoolMove` |
| `lx.due.study` | g-teacher.js | 교감·교장 자격연수에서 고른 과제 번호 0 또는 1. `wkEvent`의 `lx` 안에서 `gTeacherStudy`로 저장 |
| `fork.j.teacher.m.gSchool` `fork.j.teacher.v.gSchool` | g-teacher.js | 41차부터 고른 갈림길에만 true. 필드가 없는 이전 선택은 원래 이야기로 회상 |
| `wp[직업].bigDone` | workplace.js | 해외 빅리그 제안을 이미 받음(옮겼든 남았든) |
| `works[직업].rec.n` | works.js | 대표 5개 밖 직업의 쌓인 기록(`WO[직업].rec` 단위, 2026-12-19) |

## 2-1. 빠른 진행 (fastplay.js, 2026-12-18)

- 기기 설정 `OPT = { fast: true, speed: 1 }` — localStorage `jlg_opt_v1`(저장 파일 `S`와 따로). `fast`를 끄면 예전과 같은 진행.
- `S.fp = { sem: ['career'|'dream'|'rest'|'st:힘', …], ya: [카드 id], rt: [카드 id], seen: { 안내키: 본 턴 수 }, seenAt: { 안내키: 마지막 턴 표시 }, lsAt }` — 처음 쓸 때 만든다(예전 저장 그대로 이어 하기 됨).
- `S.fp.cal = { n: { 달력 항목: 본 학기 수 }, at: { 달력 항목: 마지막으로 센 S.turn } }` (readease.js, 2026-12-21) — 3번째 학기부터 그 항목은 달력에서 뺀다. `S.fp.seen`에 새 안내키 `missionHint`(3) `holdHint`(2) `chapterHint`(1).
- 진행률 자료 `lifeProgress()`:
  ```js
  { stage: 'school', age: 13, total: 64, done: 14, pct: 22,
    parts: [ { key: 'child', name: '유년기', turns: 4, done: 4, now: false, pct: 100 },
             { key: 'school', name: '성장기', turns: 24, done: 10, now: true, pct: 42 }, … ] }
  ```
  진로 준비는 꿈 도전이 길어지면(33살까지) `turns`가 늘어난다.

## 2-2. 반복 활동 이어 하기·갈림길 (hold.js·forks.js, 2026-12-18)

- 기기 설정 `OPT.hold`(기본 켜짐, `OPT.fast`도 켜져 있어야 작동).
- `S.hold = { kind: 'sem'|'ya'|'wk'|'rt', left: 남은 저절로 턴(처음 2), names: [이어 하는 활동 이름], tag: 저절로 이어 간 턴 표시(fpTurnTag), n: 저절로 간 횟수, gi?: 올해 계획 칸 번호, job?: 그때 직업, ty?: 진로 준비 해 종류 }` — 없으면 매번 직접. `holdStop`이 null로.
- `S.deep.youth` 'wing'|'fb' (유소년 갈림길), `S.deep.wingShow`
- `S.pro.rookie` 'learn'|'play', `S.pro.rkMode` 'big'|'small'(고른 때 팀 사정), `S.pro.posPro` '윙어'|'풀백', `S.pro.vet` 'yield'|'move', `S.pro.retire = 9`이면 다음 턴 은퇴 경기
- `S.fork = { log: [{age, t}], t: { k, t, age, job, kid, back, end }, g: { k, t, age, job, back, end, role: 'live'|'quality' }, b: { k, age, t, kind: 'p'|'h', back, end, role: 'start'|'bullpen' }, v: { k, t, age, back, end } }` (교사 t · 게임 개발자 g · 야구 프로 첫해 b · 야구 베테랑 v)
- `S.deep.byouth` 'p'|'h'(야구 고교 갈림길), `S.deep.bAce`
- `S.wk.jersey` 등번호, `S.wk.rdHint` 은퇴 암시 문구를 연표에 남긴 나이(retireday.js)
- `S.fork.j[직업] = { p: 함께하는 사람 이름, q: 두 번째 사람 이름(2026-12-19, 고르지 않은 길로 간 동기 등, 없으면 처음 쓸 때 정함), jid, e|m|v: { k: 고른 보기 0|1, t: 고른 턴, age, back: 돌아온 장면 봄, end: 그때 고른 보기, gone: 고르지 않은 길 장면 봄, gEnd } }` (forks2~7.js, 의사·아이돌·요리사·과학수사관·소방관·웹툰 작가·창업가와 크리에이터·경찰·수의사·간호사·제빵사·배우·디자이너·생명과학자, 조종사·승무원·작곡가·애니메이터·작가·약사·변호사·아나운서, 메이크업·헤어·반려동물 훈련사·사육사·성우·건축가·로봇 공학자·AI 개발자, 우주비행사·기자·상담사·기상 캐스터·마술사·드론·사서·공무원, 스마트팜·사회복지사·여행 기획자·정치인·군인·기후·매장 매니저의 초년 e·중년 m·베테랑 v). 직업 생활 이벤트 `w.ev = 'f2:' + e|eb|eg|m|mb|v|vb`
- `S.fork.gr = { k: 0 강팀 후보|1 작은 팀 주전, t, age, back, end }`, `S.fork.gx = { k: 0 연습생 코치|1 해설, t, age, back, end }`, `S.fork.gm = { p, q }` 프로게이머 첫해·은퇴 전 갈림길(forks8.js, 진로 준비 `ya` 이벤트 `fg_r`·`fg_rb`, 직업 생활 `w.ev = 'fg:' + r|rb|x|xb`). 교사·게임 개발자 중년·베테랑은 `S.fork.j.teacher|gamedev.m|v`(F2 틀, 초년 e 없음)
- `S.wp[직업].fk = { name, age, from }` 초년 갈림길로 일터를 옮겼거나 내 회사를 세운 뒤의 일터 이름(forklink.js). `S.fork.j[직업].e`에 `wv`(드론: 그때 일터 번호), `tx`(화면에 보인 보기 글), `stay`(지금 일터에 남기), `skip`(일터와 맞지 않아 건너뜀). `S.fork.biz[직업] = { from: 'm'|'wp', t, age, closed?, grow?, b1, b1t, b1age, ok, b2 }` 가게·회사 사장과 흥망 이야기(`w.ev = 'fl:b1'|'fl:b2'`)
- (prolink.js, 2026-12-19) 축구선수: `S.wp.athlete.fk`에 `kind`('big'|'small'|'abroad')·`abroad`(true면 해외), `S.pro.stay`(남기로 한 나이), `S.pro.moved`(옮긴 나이), `S.pro.vet`에 `'stay'` 더함(베테랑 갈림길 k=2), `S.pro.vetHome`(해외에서 고향 팀으로), `S.pro.homeClub`(고향 팀으로 옮긴 구단 이름). `S.wk.projAsk`·`projAskT`(큰 프로젝트를 물은 수·턴)
- (gamermil.js, 2026-12-19) `S.flags.milLater`(프로게이머라 군 복무를 은퇴 뒤로 미룸)·`S.flags.milDone`(은퇴 뒤 복무를 마침), `S.wk.gmilChain`(두 번째 진로를 고른 같은 해의 군 복무 장면), 직업 생활 장면 키 `w.ev = 'gmil'`
- `S.woEcho = ['w.ev|w.t', …]` 대표작 이름이 다시 나온 직업 생활 장면(wonames.js, 3개까지). 갈림길 글 표시 `{wo:없을 때 말}` = 지은 대표작 이름
- `S.forkHist = [{ id: 'fork.직업.시기', job, stage: youth|rookie|early|mid|vet, kind: fork|back|gone, age, pick, t, gain, lose, result }]` 고른 갈림길 기록(forkinfo.js, 40개까지). 읽기는 `forkNow()`·`FORK_LIST`(GPT_INTEGRATION 8-3)

## 3. 친구·라이벌·사람

- `S.friends[i] = { name, dream, score, moved?, job? }`
  - `score` 우정 0~100 → `friendStage(score)`: 아는 사이·친구·친한 친구·단짝.
  - `moved: true`면 전학 간 친구(편지만). 살아 있는 친구는 `activeFriends()`.
  - `job`은 어른이 된 뒤 직업(동료·라이벌·동창회 장면에 씀).
- 우정 바꾸기: `addFriend(i, v)`. 이벤트 선택의 `e.friend`도 같다.
- 라이벌 `S.rival`(rival.js): 12~13살에 같은 꿈 친구로 등장, 6번 다시 만남. `picks`(겨루기·배우기·함께하기)로 엔딩.
- 사수 선배 `S.sasu`, 롤모델·선배는 장면 글에만 나온다.
- **인연 수첩 `S.bond`** (bond.js, 2026-12-17):
  ```js
  S.bond = {
    p: { f0: 사람, f1, f2, rv: 라이벌, ss: 첫 사수, jr: 내가 가르친 신입 },
    order: ['f0', 'f1', 'f2', 'rv', 'ss', 'jr'],   // 수첩 순서
    made: true,      // 스무 살 무렵 사람들의 앞날을 정했는지
    calls: 0~2,      // "오랜만에 ○○ 생각이 났어요" 장면을 본 수, asked: [친구 번호]
    meet: { age, k: 'talk'|'photo'|'far'|'next', n: 모인 사람 수, who: [pid] } | null,
  };
  사람 = { pid, kind: 'friend'|'desk'|'rival'|'sasu'|'junior', name, since: 만난 나이, how: 만난 사연,
          fi: 친구 번호(친구만, 우정은 S.friends[fi].score), close: 가까움(친구가 아닐 때),
          job, dream, older: 나와 나이 차, look: { face, hair, color, acc } (초상화용 0~7 숫자),
          life: [{ age, t, k, me? }],   // 이미 일어난 일(me: 1이면 나와 함께한 일)
          plan: [{ age, k, t, done }] } // 앞으로 일어날 일(그 나이가 되면 life로 옮기며 📮 소식)
  ```
  화면용 자료는 `bondView()`(사람마다 role·icon·age·close·stage·far·moved·bf·job·dream·look·life)를 쓴다.
- 함께 하는 일 `S.bond.together = { fi: 친구 번호, k: 0 응원·1 일부·2 처음부터 함께, idea: 'class'|'fest'|'make'|'help', age }` (bond2.js).
- 인생 2막 함께할 사람 `S.rt.goal2.with` = 수첩 사람 id(`f0`·`rv`·`ss`·`jr` …) 또는 `'none'`, 마치면 `S.rt.goal2.withEnd` = 그 사람 이름.
- 이야기 감독 `S.wk.pace = { big: 마지막 큰 장면 턴, quiet: 평범한 해로 바꾼 수 }` (pace.js).
- 가족: `S.wk.partner` `kids` `kidOut`, 부모님 `S.parentHope`. 결혼·아이는 **언제나 선택**이다.

## 4. 직업 생활 이벤트 키 `S.wk.ev`

| 키 | 파일 | 장면 |
|---|---|---|
| `wk_…` | life.js, lifemore.js 등 | 공통·나이대 이벤트(`WK_EVENTS`의 id) |
| `wk_job` `wk_hard` | life.js | 직업별 장면·고충 |
| `second` | life.js | 선수 은퇴 후 두 번째 진로 |
| `cb:…` `echo:…` `rv:…` | comeback.js, echo.js, rival.js | 역전·어릴 적 선택·라이벌 |
| `pk` `pkb` | peak.js | 가장 높은 곳 / 📌 돌아옴 |
| `fp` `fpb` | firstpay.js | 첫 월급 |
| `tk` `tkb` | jobtalk.js | 모교 진로 수업 |
| `ss` `ssb` | sasu.js | 첫 사수 |
| `gdb` `vl` `kp` | gradday.js, values.js, examfail.js | 졸업 앨범, 스무 살 가치, 퇴근 뒤 꿈 준비 |
| `wp:0` `wp:1` `wpm` `wpb` | workplace.js | 일터 장면, 일터 옮기기, 해외 빅리그 이적 제안(운동선수) |
| `xp` `lt` `sl` `wo` `er` `cr` | xpback ~ crossroads | 경험·뒤늦은 꿈·슬럼프·이름 짓기·시대·갈림길 |
| `wk_bondCall` | bond.js | 오랜만에 옛 친구 생각(평소 장면으로 침) |
| `wk_bondTogether` | bond2.js | 옛 친구와 두 직업을 합친 일 |

- 이야기 감독(pace.js)은 `wk_`·`ws`로 시작하는 키를 "평소 장면", 나머지를 "큰 장면"으로 본다. 새 큰 장면은 다른 접두어를 쓰면 저절로 간격이 생긴다.
- 은퇴 이야기 `S.rt.ev`: `RT_EVENTS`의 id(예: `rt_bondMeet` 인연 수첩 모임, 75살 무렵 꼭).

새 키를 만들 때는 **다른 모듈과 겹치지 않는 접두어**를 쓴다(예: GPT는 `g_…`).

## 5. 돈 `S.wallet`

```js
{ cash, savings, debt, house, received, spent, donated, interest, gifts }
```
- 단위는 **원**. 화면에는 `won(n)`으로(예: "1억 2,000만 원").
- 넣고 빼기: `addCash(v)`, 모자라면 `canPay(c)`·`payFrom(c)`(현금 → 통장 순). 순자산 `netWorth()`.
- 월급 `WK_PAY[job]`(만 원/년) × `LEVEL_PAY[level]`, 생활비·빚 갚기는 `wkEndTurn()`.
- 원칙: 돈은 순위·점수가 아니다. 투자 상품엔 실제 회사 이름을 쓰지 않고 확률을 화면에 공개한다.

## 6. 직업 데이터

- 직업 id 50개: `JOBS`(data.js 21개) + `JOBS2`(jobs2.js 28개) + `store`(매장 매니저). 회사원은 `office`(`OFFICE`), 두 번째 진로 8개는 `SIDE_JOBS`(lifejobs.js), 숨은 직업 `HIDDEN_JOBS`.
- 찾기: 성장기 `job(id)`, 어른이 된 뒤 `wjob(id)`(office·두 번째 진로 포함).
- 직업 하나의 모양(data.js):

```js
{ id: 'athlete', name: '운동선수', icon: '⚽', type: '현실형',
  main: 'body', sub: 'lead',            // 주·보조 능력치
  desc, good, hard,                     // 설명
  road: ['…', '…', '…', '…', '프로 입단 테스트'],  // 꿈 로드맵 5단계
  quiz: { q, a } }
```
- 같은 id로 여러 표가 이어진다: `WK_LEVELS`(직급 4단계), `WK_PAY`, `WK_TASKS`(일 3장), `WK_HARD`, `WK_JOB_EV`, `JOB_STAT`(직업다운 능력치 이름), `REAL_ENTRY`(취업 나이·어려움), `CAREER_CARDS`, `JOB_DAY`, `PK`·`LD`·`CR` 등. **새 직업을 넣으면 이 표들을 모두 채워야 한다**(jobs2.js `registerJobs2` 참고).
- 직업 무리 `WF_GROUP`(workfit.js): 선수·무대·창작·교대 근무·가게 → 말투를 맞출 때 쓴다.

## 7. 능력치와 재능

- 6개: `body`💪 체력·손재주, `inquiry`🔬 탐구력, `creative`🎨 창의력, `care`🤝 배려심, `lead`📣 리더십, `detail`📋 꼼꼼함.
- 올리기는 반드시 `addStat(id, v)`(재능·성격 배율 `mult()`, 높을수록 천천히 `slow()`). 지표는 `addLife(k, v)`(`lifeSlow()`).
- 한꺼번에: `applyEff({ st: { body: 2 }, life: { happy: 3 }, dream: 1 })`(성장기), `wkApply({ st, life, perf }, msgs)`(직업 생활).
- **고르기 전에 오를 능력치를 보여 주지 않는다**(선생님 결정). 고른 뒤에만 "🌱 자란 힘" 팝업.

## 8. `B` 도감·영구 기록

| 필드 | 뜻 |
|---|---|
| `plays` `done` | 시작한 판, 끝낸 판 |
| `jobs` | 발견한 직업 `{ id: true }` (`discover(id)`) |
| `titles` | 얻은 칭호 `{ id: true }` |
| `endings` | 숨은 엔딩 |
| `tales` | 직업 특별 엔딩 255갈래 |
| `comebacks` | 역전 엔딩 150 |
| `lates` | 뒤늦게 이룬 꿈 200 |
| `quiz` | 맞힌 직업 퀴즈 수 |
| `tut` `tutOff` | 안내 |

다회차 해금 `UNLOCKS`(growth.js)는 `B`를 읽어 판단한다(시작 용돈·태어날 곳 고르기·행운 2번·성격 카드 1장).

## 9. `UI` 화면 상태 (저장 안 됨)

| 필드 | 뜻 |
|---|---|
| `screen` | `'title'` `'setup'` `'game'` `'book'` |
| `plan` `keep` | 고른 카드, 📌 남길 카드 |
| `flash` | 넘김 화면 |
| `choiceReply` `growLine` `growTalk` | 결과 팝업 글 |
| `mini` | 미니게임 진행 |
| `bookTab` `bookSel` | 도감 탭 |
| `…Cache` (`pkCache`, `slCache` …) | 고른 순간 장면을 잠깐 붙잡아 두는 값 |

새로고침하면 `UI`는 사라진다. 그래도 게임이 이어지도록, **꼭 기억해야 하는 진행은 `S`에** 둔다.

## 2026-12-20 추가
- `S.kfGrade` (kidfix.js): 예전 저장의 학년 글(운동회 4·5학년 → 3·4학년, 회장 선거 5학년 → 4학년)을 한 번 고쳤다는 표시. 고교 진학 선택 보완은 새 상태 없이 `S.seen.highSchoolPick`·`S.schoolIn.h`만 본다.
- (lifefix.js) 새 저장 값은 없다. 자료만 더함: `WP[직업][i].need`(이 단계 이상이어야 옮겨 갈 수 있음)·`needWhy`(안내 글) — 의사 내 동네 의원·섬마을 보건지소, 건축가 내 사무소. 가게 주인이 중년 갈림길에서 가게 아닌 보기를 고르면 `S.fork.biz[직업].closed = true`.
- (workroute.js) `S.ya.wr` = `{ jid, k }`(꿈과 이어진 일터 `WP[jid][k]`에 보조로) 또는 `{ off: 번호 }`(`WR_OFFICE`), 정식 채용되면 `done: true`. 없으면(예전 저장) 예전 글 그대로.
- (lvexam.js) `S.lx` = `{ due: { job, lv, t } | null, tries: { '직업:단계': 떨어진 수 }, passed: { '직업:단계': true } }`. 직업 생활 이벤트 `w.ev = 'lx'`.
- (careerfix.js) `S.cf` = `{ vet: { [직업]: { k: 고른 보기, age, t: 보기 글 } }, last: 베테랑 장면을 먼저 낸 마지막 턴 }`, 직업 생활 이벤트 `w.ev = 'cfv'`. 일터 첫 장면 고른 것 `S.wp[직업].pk0` = `{ age, t, gc: 얻는 것 종류 s·p·j·h·r·m }`. 자료: 일터 장면 보기 효과에 `gl`(얻는 것/포기하는 것)·`gc`, 은퇴 앞 21개 직업 `F2[..].vet` 54(조종사 58·군인 50). 예전 저장은 그대로 이어짐(없으면 만듦).
