(function () {
  window.ARCHIVE_VERSION = 'v0.30';

  window.GENRE_REGISTRY = [
    {
      id: 'detective',
      code: 'GENRE 01',
      shortTitle: '사건수첩',
      title: '미스터리 사건 수첩',
      total: 15,
      unit: 'EP',
      baseDir: 'games/detective',
      cover: 'assets/cover_detective.png',
      desc: '단서와 알리바이를 조합해 사건의 진실을 밝히는 추리 아카이브.'
    },
    {
      id: 'ciphermaze',
      code: 'GENRE 02',
      shortTitle: '금고미로',
      title: '비밀 금고의 미로',
      total: 7,
      unit: '층',
      baseDir: 'games/ciphermaze',
      cover: 'assets/cover_ciphermaze.png',
      desc: '층별 암호 해독과 경로 설계로 금고의 봉인을 해제하는 퍼즐.'
    },
    {
      id: 'prince',
      code: 'GENRE 03',
      shortTitle: '시간성채',
      title: '시간의 성채',
      total: 2,
      unit: '층',
      baseDir: 'games/prince',
      cover: 'assets/cover_prince.png',
      desc: '함정과 검술 액션을 돌파하며 성채를 오르는 2D 플랫포머.'
    },
    {
      id: 'crossword',
      code: 'GENRE 04',
      shortTitle: '크로스워드',
      title: '크로스워드',
      total: 23,
      unit: '문항',
      baseDir: 'games/crossword',
      cover: 'assets/cover_crossword.png',
      desc: '교양·사자성어·역사 단서를 연결해 10×10 격자를 완성하는 퍼즐.'
    }
  ];
})();