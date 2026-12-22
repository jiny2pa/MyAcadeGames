# MYSTERY ARCHIVE 요구사양서 (v0.30 통합본 — 4개 장르 반영)

## 1. 시스템 개요 및 실행 모델
- 빌드 단계 없는 정적 웹(SPA 형태) 아카이브 포털로, 루트 `index.html`에서 공용 저장소·레지스트리·장르 모듈·포털 스크립트를 순서대로 로드해 전역 네임스페이스(`ArchiveStorage`, `GENRE_REGISTRY`, `GameModules`, `ArchivePortal`)로 연결한다.
- PWA 설정(`manifest.json`): `display: "fullscreen"`, `orientation: "landscape"`, `start_url: "./index.html"`.
- 포털 셸 구조(`index.html`):
  - 헤더 영역: `.portal-header`, 버전(`.portal-ver`), 로비 복귀 버튼(`#backToLobbyBtn`), 통합 정복 요약(`#portalSummary`), 백업 버튼(`#backupBtn`).
  - 콘텐츠 영역: `#portalQuickBar`, `#portalLobby`, `#portalStage`.

## 2. 장르 레지스트리 및 영속성 계층
- 등록 장르(총 47단위 기준): `detective`(15 EP), `ciphermaze`(7층), `prince`(2층), `crossword`(23문항).
- 영속성(`shared/storage.js`): 장르별 `localStorage` 마스터 키를 기준으로 레거시 키(`completedIds`, `solvedCases`, `clearedStages`)를 병합·정규화하며, `exportAll` / `importAll` Base64 스냅샷 인터페이스를 제공한다.
- 현행 주의사항:
  - `portal/registry.js`와 `portal/portal.js`의 `DEFAULT_GENRES`에 장르 메타데이터가 중복 정의되어 있다.
  - `#backupBtn`은 마크업만 존재하며 `portal/portal.js`에 이벤트 바인딩이 아직 없다.

## 3. 포털 라이프사이클 및 모듈 계약
- `ArchivePortal.init()`: `DOMContentLoaded`에서 `#backToLobbyBtn` 클릭을 `showLobby()`에 1회 바인딩하고 `renderLobby()`를 호출한다.
- `openGenre(genreId)`: 이전 `activeGenreId`가 다르면 `unmountGenre()`를 호출한 뒤 `#portalStage`를 표시하고 `window.GameModules[genreId].mount(stageEl, baseDir)`를 실행한다.
- `showLobby()`: `unmountGenre(activeGenreId)` → `#portalStage` 비움/숨김 → `#backToLobbyBtn` 숨김 → `prince-active`, `prince-show-chrome` 클래스 제거 → `renderLobby()`.
- 각 게임 모듈은 `mount(hostEl, baseDir)` / `unmount()` 계약을 구현하고, 진행도 저장 후 `window.ArchivePortal.refreshSummary()`를 호출해 헤더 카운트를 갱신한다.

## 4. 시간의 성채 (`games/prince`) 모듈 사양
### 4.1 구조 및 동적 로드
- 폴더 구성: `css/`, `data/`, `js/` (`audio.js`, `engine.js`, `app.js`). 단독 `index.html` 없음.
- `data/` 폴더 실제 파일(확인 완료): `manifest.js`, `stage01.js`, `stage02.js`.
- `mount()` 시 `data/manifest.js`, `js/audio.js`, `js/engine.js` 및 층별 스테이지 파일을 `loadScriptOnce()`로 동적 로드한다.
- 사운드(`window.PrinceAudio`): Web Audio API 기반 `jump`, `slash`, `hit`, `switchOn`, `clear`.

### 4.2 엔진 및 조작 규약 (`engine.js`)
- 수평 이동: 걷기(`115`) / 달리기(`245`) 및 즉시 제동(A안 기준), 구르기 시 달리기 `1.15`배 속도.
- 조작 보정: 코요테 타임(`0.12s`), 점프 선입력 버퍼(`0.12s`), 공중 턱 걸림 보정.
- 액션/전투: 구르기(`invulnTimer: 0.32s`, `actionTimer: 0.30s`)와 검격(`actionTimer: 0.24s`) 분리, 경비병 순찰·추적·선딜레이 공격.
- 타일/기믹: 고정 가시(`2`), 부서지는 발판(`3`), 스위치(`4`), 게이트(`5`), 출구(`6`), 단두대(`7`), 주기적 팝업 가시(`8`), 낙사 판정.
- 렌더링: 수평 카메라 추종 및 `ctx.translate(-Math.round(sess.camX), -86)` 월드 오프셋 고정.

### 4.3 UI·입력·로비 복귀
- `.prince-scope`를 `position: fixed; inset: 0; z-index: 950; touch-action: none` 풀스크린 오버레이로 마운트한다.
- 터치 입력: `#move-pad-zone` 수평 드래그(걷기/달리기 전환) + 구르기/베기/점프 버튼.
- 키보드 입력: 방향키/WASD 이동·점프, Shift/Z 구르기, X/Enter 베기.
- 로비 복귀: 내부 `#btn-p-lobby` 클릭 시 `window.ArchivePortal.showLobby()`를 호출해 정상 해제 및 로비 복귀를 수행한다. (기존 `renderLobby()` 직접 호출 버그 수정 완료)

### 4.4 스테이지 데이터 사양 (`data/`)
- 공통 스키마: `tileSize: 48`, `playerHp: 3`, `spawn: { x: 1.5, y: 7 }`, `map` 2차원 배열, `torches`, `enemies` 순찰/체력 정의.
- `pstage01` (1층: 지하 감옥의 탈출, `100×11` 회랑): 주기 가시(`8`), 단두대(`7`), 무너지는 발판(`3`), 스위치(`4`), 게이트(`5`), 출구(`6`), 횃불 11개, 경비병 4명(`hp` 2~3).
- `pstage02` (2층: 무너지는 회랑, `110×11` 회랑): 2연속 단두대 구간 포함, 횃불 12개, 경비병 5명(`hp` 3~4).

## 5. 비밀 금고의 미로 (`games/ciphermaze`) 모듈 사양
### 5.1 구조 및 동적 로드
- 폴더 구성: `css/`, `data/`, `js/` (`mazeEngine.js`, `app.js`), 단독 실행 잔재 `index.html`, `SPEC.md`.
- `mount()` 시 `data/manifest.js`, `js/mazeEngine.js` 및 층별 스테이지 데이터를 `loadScriptOnce()`로 동적 로드한다.
- 포털 내장형 레이아웃으로 `#portalStage` 안에 그리드·자물쇠·단서 패널을 배치하며, 별도 내부 로비 버튼 없이 포털 헤더의 `#backToLobbyBtn`을 사용한다.

### 5.2 엔진 및 게임 메커니즘 (`mazeEngine.js`, `app.js`)
- 시야/안개: 맨해튼 거리 기반 `visible` / `dim` / `fog` 가시성 판정, `persistentFog` 지원.
- 이동/충돌: 벽(`1`) 및 미해제 자물쇠 차단, 자물쇠 앞 도달 또는 클릭 시 해독 콘솔 활성화.
- 탐색가 계급(Rank): 클리어 층 수에 따라 `🔰 견습 탐색가` → `🧭 공인 탐색가`(1) → `🎖️ 수석 미로 탐색가`(2) → `🏆 마스터 암호해독가`(4) → `👑 전설의 미궁 정복자`(6).
- 자물쇠 유형: 기본 코드 입력, 수수께끼(`riddle`, 정규화 비교), 네모로직(`nonogram`, 칠하기/X 표시/초기화 및 행·열 단서 검증).
- 경보 및 힌트: 오답 3회 시 시야 반경을 `1`로 축소, 자물쇠별 단계형 힌트 열람 지원.
- 진행 편의: 원클릭 층 완료 도장(`toggleStageClearStamp`), 출구 도달 시 전체 자물쇠 해제 여부 이중 검증.

### 5.3 스테이지 데이터 사양 (`data/`)
- `manifest.js`: `stage01`~`stage07` 총 7개 층 등록, `window.MAZE_STAGES[id]`로 로드.
- 공통 맵 규격: `stage01`은 `15×15`, `stage02`~`stage07`은 `17×17` 동일 골격 공유.
- 층별 퍼즐: `stage01`(기호·출납장부·시프트), `stage02`(시차·역순·원소·논리), `stage03`(춤추는 인형·6×6 수도쿠·마방진), `stage04`(좌표·4×4 킬러 수도쿠·압력계), `stage05`(삼각비·마방진·이차방정식·로그+힌트), `stage06`(라틴 시프트·6×6 킬러 수도쿠·수열/모듈로+힌트), `stage07`(`riddle`+5×5 `nonogram`+힌트).

## 6. 크로스워드 (`games/crossword`) 모듈 사양
### 6.1 구조 및 동적 로드
- 폴더 구성: `css/`, `data/`, `js/` (`app.js`, `style.css`, `index.js`, `validator.js`, `chapter-01.js`). 단독 `index.html` 없음.
- `mount()` 진입 시 `unmount()`를 먼저 호출한 뒤 `data/chapter-01.js`, `data/validator.js`, `data/index.js`를 `loadScriptOnce()`로 로드한다.

### 6.2 검증기 및 데이터 사양
- 교차 검증기(`validator.js`): `10×10` 격자 기준 중복 ID, 범위 초과, 교차 문자 충돌, 고립 문항, 연결 끊김을 검증해 `{ grid, errors }` 반환.
- 퍼즐 데이터(`chapter-01.js`, `index.js`): `CHAPTER 01` 1개 챕터, 가로 11문항(`A1`~`A11`)·세로 12문항(`D1`~`D12`) 총 23문항.

### 6.3 UI·판정·저장소
- 줌 배율(`80%`, `100%`, `125%`, `150%`, `FIT`), 오답 미반영 정책, 정답 시 `tmi` 노출 및 `ArchiveStorage` 병합 저장(`syncStorage`).
- 정답 판정은 `typed === clue.answer` 완전 일치(공백·대소문자 정규화 없음).

## 7. 미스터리 사건 수첩 (`games/detective`) 모듈 사양
### 7.1 구조 및 동적 로드
- 폴더 구성: `assets/`, `css/`, `data/`, `js/` (`engine.js`, `app.js`, `style.css`), 단독 실행 잔재 `index.html`, `SPEC.md`.
- `mount()` 시 `data/manifest.js`, `js/engine.js`를 동적 로드하고 사건별로 `data/caseXX.js`를 로드한다.

### 7.2 추리 엔진 및 4단계 플로우
- 추리 엔진(`engine.js`): 좌표 히트 판정(`checkHit`), 힌트 조회(`getNextHint`), `text`/`matrix`/객관식 채점(`gradeQuizzes`), 탐정 계급(`getDetectiveRank`).
- 4단계 진행: 1) 브리핑 및 용의자 알리바이 → 2) 현장 그림 클릭 단서 탐색(`isTrap` 미끼 포함, 제목 5회 클릭 시 좌표 디버그 토스트) → 3) 퀴즈 및 O/X 논리 그리드(자동 X 소거 옵션) → 4) 진범·핵심 증거(`keyClueId`) 고발 및 `ArchiveStorage` 저장.
- 확인된 사건 데이터: `case05`~`case11` 7개 에피소드(`case11`에 `matrix` 퀴즈 포함).

## 8. 확인된 불일치 및 추후 점검 항목
- `games/prince/css/style.css`의 `body.prince-fullscreen-active .global-topbar`와 `index.html`의 `.portal-header` 클래스명 불일치; `app.js` 토글 클래스와 `portal.js` `showLobby()` 정리 클래스 불일치.
- `games/prince/js/app.js` `unmount()`의 `session` 참조 초기화 및 전체화면 해제 누락.
- `games/ciphermaze/index.html` 단독판의 백업 모달(`#btn-backup-modal`, `#backup-modal`)이 포털 `app.js`에 미연동; `style.css` 중복 선언 및 스코프 밖 `.modal-backdrop`.
- `games/crossword/js/app.js`의 다중 챕터 전환 UI 미구현 및 `unmount()` 내 `<script>` 태그 미정리.
- `games/detective/css/style.css` 스코프 밖 `.modal-backdrop`/중복 선언 및 `unmount()` 시 `.debug-toast` 미정리.
- 미확인 범위: `games/detective/data/manifest.js`, `case01`~`case04`, `assets/*`, 루트 `.md` 문서들.