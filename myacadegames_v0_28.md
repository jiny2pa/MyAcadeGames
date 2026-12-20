# MyAcadeGames 요구사양서 (`myacadegames_v0_28.md`)

- **현재 버전:** `v0.28`
- **프로젝트 폴더명:** `MyAcadegames-app_v0.28`
- **GitHub 저장소:** `https://github.com/jiny2pa/MyAcadeGames.git`
- **기본 브랜치:** `main`
- **버전 관리 규칙:** 마이너 업데이트마다 `+0.01` 단위로 버전을 증가시키며, 폴더명·ZIP 파일명·요구사양서(`.md`) 이름을 동일하게 맞춘다.

---

## 1. 포털 및 모듈 구조

| 모듈 ID | 장르명 | 기본 경로 (`baseDir`) | 스타일 (`cssFile`) | 앱 스크립트 (`appFile`) | 총 개수 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `detective` | 미스터리 사건 수첩 | `games/detective` | `games/detective/css/style.css` | `games/detective/js/app.js` | 15 (EP.01 ~ EP.15) |
| `ciphermaze` | 비밀 금고의 미로 | `games/ciphermaze` | `games/ciphermaze/css/style.css` | `games/ciphermaze/js/app.js` | 7 (1층 ~ 7층) |
| `prince` | 시간의 성채 (2D 플랫포머) | `games/prince` | `games/prince/css/style.css` | `games/prince/js/app.js` | 2 (1층 ~ 2층) |
| `crossword` | 십자말풀이 아카이브 (GENRE 04) | `games/crossword` | `games/crossword/css/style.css` | `games/crossword/js/app.js` | 1 (CHAPTER 01) |

- 포털 로비 및 공통 파일:
  - `index.html` (`통합 정복: 0 / 25`, 버전 배지 `v0.28`)
  - `portal/registry.js` (`window.ARCHIVE_VERSION`, `window.GENRE_REGISTRY`)
  - `portal/portal.js` (`window.ArchivePortal`)
  - `portal/portal.css`
  - `shared/storage.js` (`window.ArchiveStorage`)

---

## 2. EP.15 업데이트 명세 (이집트 3부작 · 2부)

- **제목:** 룩소르 왕가의 계곡: 석실의 마지막 숨결
- **사건 데이터:** `games/detective/data/case15.js`
- **현장 일러스트:** `games/detective/assets/case15_luxor_tomb.png`
- **매니페스트 등록:** `games/detective/data/manifest.js` (`window.CASE_MANIFEST` 배열에 `case15`, `file: 'data/case15.js'` 추가)
- **핵심 기믹:**
  - 바닥에 엎어진 피해자 후두부 혈흔 및 석조 작업대 모서리 흔적
  - 용의자 4명 × 행적 4가지 O/X 논리 그리드 (`matrix`)
  - 물시계·등잔 소모량 기반 습격 시각 역산 (`0545`)
  - 진범 지목: `mason` (호렘헤브, 수석 석공)

---

## 3. 크로스워드 배포 전 사전 검증 및 시각화 승인 절차 (Mandatory Gate)

모든 크로스워드 챕터 데이터(`chapter-*.js`)는 코드 반영·Git 커밋·Cloudflare Pages 배포 전에 반드시 아래 순서를 통과해야 한다.

1. **전체 문항 리스트 사전 제출**
   - 번호(`A`/`D`), 방향, 시작 좌표 `(r, c)`, 글자 수, 정답, 카테고리, 단서를 표 형태로 전체 나열한다.
   - 사자성어·역사·인물·지리·과학·자연·사회·경제·대중문화·일반상식 등 지정된 카테고리를 균형 있게 활용하며, 실제 쓰이는 표준어·고유명사·성어만 채택한다.

2. **10×10 격자 시각화 미리보기 제공**
   - Python 등으로 10×10 배치도를 **이미지(그림)**로 렌더링해 사전에 보여준다.
   - 시각화 필수 표시 요소:
     - 교차 칸(가로·세로 2개 이상 겹침) / 단일 단어 칸 / 블록(빈칸) 색상 구분
     - 각 시작 칸의 번호 라벨(`A1/D1` 등 다중 번호 모두 표기)
     - 전체 채움률(`채움 칸 / 100`), 교차 칸 수, 충돌 건수, 고립 문항 수, 연결 그래프 결과(`연결/전체`)

3. **정량 무결성 검증 (로컬 통과 필수)**
   - 범위 초과: 0건
   - 교차 음절 충돌: 0건
   - 고립 단어 및 연결 끊김: 0건 (전체 문항이 하나의 연결 그래프로 구성)
   - 의도치 않은 비정상 인접(유령 2글자 연쇄): 0건

4. **UI 및 상태 무결성 기준**
   - 오답·미확정 입력은 왼쪽 메인 격자에 표시하지 않는다.
   - 교차 칸 클릭 시 가로(`A`)/세로(`D`) 방향이 정상 전환되어야 하며, 겹치는 시작 번호(`A1/D1`)를 모두 렌더링한다.
   - 이전 테스트 기록이 새 퍼즐을 오염시키지 않도록 `localStorage` 키/버전 분리를 확인한다.

5. **사용자 확인(Go / No-Go) 후 반영**
   - 위 리스트와 시각화 이미지를 사용자가 확인하고 승인한 경우에만 `games/crossword/data/chapter-*.js` 코드를 생성·수정한다.
   - 승인 전에는 코드 작성, Git 커밋, 배포를 진행하지 않는다.

---

## 4. GitHub 저장소 생성 및 업로드 가이드

- **대상 저장소:** `https://github.com/jiny2pa/MyAcadeGames.git`
- **기본 브랜치:** `main`
- **기준 버전/스냅샷:** `v0.27 EP14/EP15 baseline backup`

### 4.1 최초 업로드 (로컬 → GitHub)

프로젝트 루트 폴더에서 아래 순서대로 실행합니다.

```powershell
git init
git add .
git commit -m "v0.27 EP14/EP15 baseline backup"
git branch -M main
git remote add origin https://github.com/jiny2pa/MyAcadeGames.git
git push -u origin main
```