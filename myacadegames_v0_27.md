# MyAcadeGames 요구사양서 (`myacadegames_v0_27.md`)

- **현재 버전:** `v0.27`
- **프로젝트 폴더명:** `MyAcadegames-app_v0.27`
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

- 포털 로비 및 공통 파일:
  - `index.html` (`통합 정복: 0 / 24`, 버전 배지 `v0.27`)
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

## 3. GitHub 저장소 생성 및 업로드 가이드

- **대상 저장소:** `https://github.com/jiny2pa/MyAcadeGames.git`
- **기본 브랜치:** `main`
- **기준 버전/스냅샷:** `v0.27 EP14/EP15 baseline backup`

### 3.1 최초 업로드 (로컬 → GitHub)

프로젝트 루트 폴더에서 아래 순서대로 실행합니다.

```powershell
git init
git add .
git commit -m "v0.27 EP14/EP15 baseline backup"
git branch -M main
git remote add origin [https://github.com/jiny2pa/MyAcadeGames.git](https://github.com/jiny2pa/MyAcadeGames.git)
git push -u origin main