# 개발 기록 (DEV_LOG)

> GPT와 Claude가 함께 쓰는 변경 기록. **새 기록은 맨 위에** 쌓는다.
> 2026-12-17 이전의 자세한 결정은 `CLAUDE.md`(기능별 결정·숫자)와 `git log`에 있다. 여기에는 요약만 둔다.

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

## 협업 방식 (2026-12-17 제안, 선생님 확인 전)

- **기준은 GitHub `main`**: 선생님이 플레이하는 게시 버전과 같다. 작업 시작 전 최신 `main`과 이 문서·ROADMAP을 읽는다.
- **브랜치는 둘로 시작**: `main`(배포) + 각자 작업 브랜치(Claude는 세션마다 `claude/…`, GPT는 `gpt/…`). `develop`은 두 쪽이 같은 주에 큰 기능을 동시에 할 때만 만든다. 1인 선생님이 관리하기에 다섯 개는 많다.
- **GPT가 GitHub에 직접 올릴 수 없으면**: zip + `BASE.txt`(기준 커밋) → 선생님이 이 프로젝트에 올림 → Claude가 기준 커밋과 비교해 새 브랜치에 합치고, 자동 플레이로 확인한 뒤 `main`에 넣고 게시한다. 이번처럼 zip 전체를 다시 만들면 Claude가 고친 것과 섞이기 쉬우니, **바뀐 파일만** 담아도 된다.
- **같은 파일을 동시에 고치지 않는다.** GPT는 `g-`로 시작하는 새 파일과 `css/g-ui.css`, `assets/` 위주로, Claude는 엔진·상태·밸런스 위주로. 공통 파일(GPT_INTEGRATION 10장)을 고칠 땐 미리 이 기록에 적는다.
- **합치기 전 확인**: `index.html`·`artifact-page.html` 스크립트 목록이 같은지, `node tests/tales.cjs`, 자동 플레이 몇 판(오류 0), 저장해 둔 예전 판 이어 하기.

---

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
