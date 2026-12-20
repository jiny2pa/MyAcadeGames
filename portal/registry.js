window.ARCHIVE_VERSION = "v0.27";
window.GENRE_REGISTRY = [
  {
    id: 'detective',
    badge: 'GENRE 01 · DETECTIVE MYSTERY',
    title: '미스터리 사건 수첩',
    subtitle: '아가사 크리스티 오마주 · 현장 단서 탐색 및 시차 추리',
    description: '사건 현장 일러스트 속에서 단서를 찾아내고, 용의자 알리바이와 시차 트릭을 계산해 진범과 결정적 물증을 밝혀내는 추리 게임입니다.',
    baseDir: 'games/detective',
    cssFile: 'games/detective/css/style.css',
    appFile: 'games/detective/js/app.js',
    coverImage: 'games/detective/assets/case15_luxor_tomb.png',
    icon: '🕵️‍♀️',
    totalCount: 15,
    releaseLabel: '총 15개 에피소드 출시 (EP.01 ~ EP.15)',
    unitLabel: '사건',
    actionLabel: '수사 수첩 열기 →',
    themeAccent: '#b8860b',
    getRank(count) {
      if (count >= 6) return '👑 전설의 명탐정';
      if (count >= 4) return '🏆 명탐정 (Master)';
      if (count >= 2) return '🎖️ 수석 수사관';
      if (count >= 1) return '🔍 공인 탐정';
      return '🔰 견습 탐정';
    }
  },
  {
    id: 'ciphermaze',
    badge: 'GENRE 02 · CIPHER & SUDOKU LABYRINTH',
    title: '비밀 금고의 미로',
    subtitle: '셜록 홈즈 치환 암호 · 미니 수도쿠 & 킬러 수도쿠 미궁',
    description: '어둠에 가려진 미로를 탐색해 해독표와 수도쿠 석판 조각을 수집하고, 논리 계산으로 다중 자물쇠를 풀어 탈출하는 암호 퍼즐 게임입니다.',
    baseDir: 'games/ciphermaze',
    cssFile: 'games/ciphermaze/css/style.css',
    appFile: 'games/ciphermaze/js/app.js',
    coverImage: 'games/detective/assets/case01_study.png',
    icon: '🔐',
    totalCount: 7,
    releaseLabel: '총 7개 스테이지 출시 (1층 ~ 7층)',
    unitLabel: '층',
    actionLabel: '미궁 진입하기 →',
    themeAccent: '#38bdf8',
    getRank(count) {
      if (count >= 6) return '👑 전설의 미궁 정복자';
      if (count >= 4) return '🏆 마스터 암호해독가';
      if (count >= 2) return '🎖️ 수석 미로 탐색가';
      if (count >= 1) return '🧭 공인 탐색가';
      return '🔰 견습 탐색가';
    }
  },
  {
    id: 'prince',
    badge: 'GENRE 03 · 2D ACTION PLATFORMER',
    title: '시간의 성채 (2D 플랫포머)',
    subtitle: '페르시아의 왕자 스타일 · 자유 조작(A안) · 검술 & 함정 탈출',
    description: '코요테 타임·선입력 버퍼·자동 턱 잡기 보정이 적용된 2D 시네마틱 플랫포머입니다. 함정을 피하고 스위치를 열어 경비병을 돌파하며 성채를 탈출하세요.',
    baseDir: 'games/prince',
    cssFile: 'games/prince/css/style.css',
    appFile: 'games/prince/js/app.js',
    coverImage: '',
    icon: '⚔️',
    totalCount: 2,
    releaseLabel: '총 2개 스테이지 출시 (1층 ~ 2층)',
    unitLabel: '층',
    actionLabel: '성채 진입하기 →',
    themeAccent: '#f59e0b',
    getRank(count) {
      if (count >= 2) return '👑 시간의 지배자';
      if (count >= 1) return '🗡️ 탈출한 왕자';
      return '🔰 견습 모험가';
    }
  }
];