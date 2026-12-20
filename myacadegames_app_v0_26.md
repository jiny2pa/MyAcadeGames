# 미스터리 & 암호 퍼즐 아카이브 (MyAcadeGames) 통합 마스터 요구사양서

* **문서 / 배포 명칭**: `MyAcadeGames-app_v0.26` (2026-12-19 기준 통합본)

* **패키징 및 명명 통일 규칙**:

  * **배포 폴더명**: `MyAcadeGames-app_v0.26/`

  * **배포 ZIP 파일명**: `MyAcadeGames-app_v0.26.zip`

  * **요구사양서 파일명**: `MyAcadeGames-app_v0.26.md` (`MyAcadeGames-app_v0.26/` 폴더 내부에 직접 포함)

* **핵심 운영 원칙**:

  1. **요구사항 선확인 후 구현**: 모든 기능 추가·수정·신규 에피소드 제작 전 요구사항과 설계안을 먼저 확인받고, 사용자 승인 후 코드를 작성한다.

  2. **불변 에피소드(Append-Only)**: 기존 출시된 에피소드(`caseXX.js`, `stageXX.js`) 및 일러스트 파일은 수정하지 않고, 신규 파일 추가 및 `manifest.js` 하단 1줄 추가 방식으로 확장한다.

  3. **버전 및 이름 동기화 체계**: `v0.10` 기준 이후 `0.01`씩 증분하며, 배포 폴더·ZIP·요구사양서(`MyAcadeGames-app_v0.26`)와 상단 헤더 배지(`index.html`), `portal/registry.js`를 항상 동일하게 일치시킨다.

  4. **단일 통합 ZIP 배포 (코드 + 요구사양서 포함)**: 매 업데이트 시 코드와 최신 마스터 요구사양서(`MyAcadeGames-app_v0.26.md`)를 **반드시 하나의 통합 ZIP 파일(`MyAcadeGames-app_v0.26.zip`)로 묶어** 제공한다.

  5. **모바일/태블릿 반응형 유지**: 터치 반경(`radius: 10.5~11.0`) 및 상단 네비게이션/카드 그리드 반응형 레이아웃을 유지한다.

## 1. 통합 아키텍처 및 배포·플랫폼 요구사양

* **대상 플랫폼**: 모바일 우선 웹 + PC 지원 (Cloudflare Pages 배포 기준)

* **실배포 URL**: `https://mydetectivegame.pages.dev/`

* **루트 정합성**: 배포 폴더(`MyAcadeGames-app_v0.26/`) 내부 최상위에 `index.html`, `manifest.json`, `MyAcadeGames-app_v0.26.md`, `portal/`, `shared/`, `games/`가 바로 위치해야 하며, 불필요한 이중 중첩 폴더는 제거한다.

* **기술 스택**: HTML5 Canvas, Vanilla JS, JS/JSON 맵 및 케이스 데이터 구조, 로컬 진행도 저장 (`shared/storage.js`)

* **공통 및 포털 구성**:

  * `index.html`, `manifest.json`, `MyAcadeGames-app_v0.26.md`

  * `portal/registry.js`, `portal/portal.js`, `portal/portal.css`

  * `shared/storage.js` (장르별 `localStorage` 통합 백업/복원 코드 지원, `통합 정복: 0 / 22`)

## 2. 현재 출시 현황 (`v0.26`)

### 2.1 장르 1: 미스터리 사건 수첩 (`games/detective/`)

* **출시 규모**: `총 13개 에피소드 출시 (EP.01 ~ EP.13)` (`totalCount: 13`)

* **데이터 경로**: `games/detective/data/manifest.js`, `games/detective/data/case01.js` \~ `case13.js`

* **일러스트 경로**: `games/detective/assets/case01_study.png` \~ `case13_antarctica.png`

* **난이도 기준**: `EP.01 ~ EP.06` 초급 / `EP.07 ~ EP.12` 중급 / `EP.13` 상급

* **에피소드 목록**:

  * `EP.01`: 자정의 서재: 사라진 유언장 (`case01_study.png`)

  * `EP.02`: 설원 특급 식당칸의 독약 소동 (`case02_train.png`)

  * `EP.03`: VIP 경매장의 가짜 명화 (`case03_gallery.png`)

  * `EP.04`: 안개 낀 항구 등대의 사라진 항해일지 (`case04_lighthouse.png`)

  * `EP.05`: 설산 산장의 사라진 다이아몬드 (`case05_chalet.png`)

  * `EP.06`: 오페라 극장 분장실의 독살 미수 (`case06_opera.png`)

  * `EP.07`: 설원 특급의 13번째 승객 (`case07_train_express.png`)

  * `EP.08`: 열두 개의 은잔: 절벽 저택의 만찬 (`case08_cliff_manor.png`)

  * `EP.09`: 바그다드 향료 상단의 사라진 황금 램프 (`case09_arabian.png`, 시차: `21:30 - 45분 = 20:45`)

  * `EP.10`: 자정의 규장각: 찢어진 어명의 비밀 (`case10_joseon.png`, 시차: `23:15 - 15분 = 23:00`)

  * `EP.11`: 독사과를 바꾼 난쟁이는 누구인가? (`case11_snowwhite.png`, 용의자 7명, `type: 'matrix'` O/X 논리 그리드 적용)

  * `EP.12`: 붉은 등롱의 찻집: 부러진 카타나와 사라진 밀서 (`case12_edo_teahouse.png`, 선향 시차 `21:55`)

  * `EP.13`: 영하 40도의 정전: 남극 기지 중앙 통제실의 비극 (`case13_antarctica.png`, `상급`, 핵심 단서 4 + 함정 단서 2 + `type: 'matrix'` + UTC 시각 단답형 `02:10`)

### 2.2 장르 2: 비밀 금고의 미로 (`games/ciphermaze/`)

* **출시 규모**: `총 7개 스테이지 출시 (1층 ~ 7층)` (`totalCount: 7`)

* **난이도 기준**: `5층` 상급 / 나머지 층 중급

* **구성 파일**: `manifest.js`, `stage01.js`\~`stage07.js`, `mazeEngine.js`, `app.js`, `style.css`, `index.html`

* **스테이지 목록**:

  * 1층: 그림자 기록보관소 (3중 자물쇠)

  * 2층: 연금술사의 시계탑 (시야 재암전)

  * 3층: 춤추는 인형과 6×6 수도쿠 서고

  * 4층: 머스그레이브 의식문과 킬러 수도쿠

  * 5층: 피라미드 지하 보물창고 (삼각함수·이차방정식·피타고라스·로그 + 2단계 힌트)

  * 6층: 성전기사단의 지하 성배실 (라틴 시프트 `KEY` · 6×6 킬러 수도쿠 `453` · 등차·등비수열 및 모듈로 `451` + 2단계 힌트)

  * 7층: 스핑크스의 석문 — 테베의 미궁 (`type: 'riddle'` 고난도 수수께끼 2종 + `type: 'nonogram'` 5×5 네모로직 석판 + 2단계 힌트)

### 2.3 장르 3: 시간의 성채 (`games/prince/`)

* **출시 규모**: `총 2개 스테이지 출시 (1층 ~ 2층)` (`totalCount: 2`)

* **구성 파일**: `manifest.js`, `stage01.js`, `stage02.js`, `audio.js`, `engine.js`, `app.js`, `style.css`

* **핵심 사양**:

  * A안 자유 조작 (자유 이동·제동·점프·상황별 액션)

  * 조작 보정: 코요테 타임, 선입력 버퍼링, 자동 턱 잡기

  * 함정/전투 판정 및 전체 화면 UI 연동

## 3. 실배포 사이트(`https://mydetectivegame.pages.dev/`) 점검 현황

* **정상 확인 항목**:

  * 상단 헤더 배지: `🏛️ MYSTERY ARCHIVE v0.25` (→ `v0.26` 배포 시 동기화 필요)

  * 통합 진행도 표시: `통합 정복: 0 / 21` (→ `v0.26` 배포 시 `0 / 22` 동기화 필요)

  * 백업/복원 모달(`💾 통합 기록 백업/복원`) UI

* **발견된 불일치 및 추가 점검 필요 항목**:

  * **백업 모달 문구 누락**: 모달 설명에 `〈미스터리 사건 수첩〉과 〈비밀 금고의 미로〉`만 기재되어 있어 **〈시간의 성채〉** 문구 및 백업 로직 포함 여부 확인 필요

  * **에셋·데이터 검증**: `case01`/`case08`, `case07`/`case09` 중복 여부, `case10` 용량 차이 원인, `games/detective/assets/` 404 여부 확인 필요

## 4. EP.13 (`case13.js`) 상세 사양

* **신규 파일 경로**:

  * `games/detective/data/case13.js` (전역 `window.CASE_DATA.case13` 등록 방식)

  * `games/detective/data/manifest.js` (`window.CASE_MANIFEST` 하단 1줄 추가)

  * `games/detective/assets/case13_antarctica.png`

* **단서 좌표 (`radius: 10.8` 기준)**:

  * 핵심 1(`c1` 냉동고 온도 그래프): `x: 14, y: 33`

  * 핵심 2(`c2` UPS 방전 로그): `x: 28, y: 63`

  * 핵심 3(`c3` 출입문 성에 패턴): `x: 81, y: 56`

  * 핵심 4(`c4` 위성 패킷 타임스탬프): `x: 87, y: 79`

  * 함정 1(`h1` 깨진 머그컵 파편): `x: 61, y: 88`

  * 함정 2(`h2` 젖은 방한장갑): `x: 60, y: 50`

## 5. 버전 변경 이력 (Changelog)

| 버전 | 주요 변경 내용 |
| ----- | ----- |
| `v0.24` | 장르 1(EP.05\~12) 주관식 입력창 `placeholder` 정답 예시 스포일러 제거 패치, 포털·명세서 `v0.24` 동기화 |
| `v0.25` | 전체 난이도 표기 재정비, 폴더·ZIP·요구사양서(`MyAcadeGames-app_v0.25`) 명칭 통일 |
| `v0.26` | **EP.13(남극 연구소: 영하 40도의 정전)** 신규 출시 반영 (`상급`, 핵심 단서 4 + 함정 단서 2 + `matrix` + UTC 시각 단답형), `totalCount: 13`, 통합 정복 `0 / 22`, 명세서 `MyAcadeGames-app_v0.26.md` 동기화 |