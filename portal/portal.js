(function () {
  const DEFAULT_GENRES = [
    { id: 'detective',  code: 'GENRE 01', shortTitle: '사건수첩',   title: '미스터리 사건 수첩', total: 15, unit: 'EP',   baseDir: 'games/detective',  cover: 'assets/cover_detective.png',  desc: '단서와 알리바이를 조합해 사건의 진실을 밝히는 추리 아카이브.' },
    { id: 'ciphermaze', code: 'GENRE 02', shortTitle: '금고미로',   title: '비밀 금고의 미로',   total: 7,  unit: '층',   baseDir: 'games/ciphermaze', cover: 'assets/cover_ciphermaze.png', desc: '층별 암호 해독과 경로 설계로 금고의 봉인을 해제하는 퍼즐.' },
    { id: 'prince',     code: 'GENRE 03', shortTitle: '시간성채',   title: '시간의 성채',       total: 2,  unit: '층',   baseDir: 'games/prince',     cover: 'assets/cover_prince.png',     desc: '함정과 검술 액션을 돌파하며 성채를 오르는 2D 플랫포머.' },
    { id: 'crossword',  code: 'GENRE 04', shortTitle: '크로스워드', title: '크로스워드',        total: 23, unit: '문항', baseDir: 'games/crossword',  cover: 'assets/cover_crossword.png',  desc: '교양·사자성어·역사 단서를 연결해 10×10 격자를 완성하는 퍼즐.' }
  ];

  let activeFilter = 'all';
  let activeGenreId = null;

  function getRegistry() {
    if (Array.isArray(window.GENRE_REGISTRY) && window.GENRE_REGISTRY.length > 0) {
      return window.GENRE_REGISTRY.map((item) => {
        const fallback = DEFAULT_GENRES.find((d) => d.id === item.id) || {};
        return { ...fallback, ...item };
      });
    }
    return DEFAULT_GENRES;
  }

  function getGenreProgress(genreId) {
    if (!window.ArchiveStorage || typeof window.ArchiveStorage.getProgress !== 'function') return [];
    const raw = window.ArchiveStorage.getProgress(genreId);
    return Array.isArray(raw) ? raw : [];
  }

  function refreshSummary() {
    const genres = getRegistry();
    const totalCount = genres.reduce((sum, g) => sum + Number(g.total || 0), 0);
    const solvedCount = genres.reduce((sum, g) => sum + getGenreProgress(g.id).length, 0);
    const summaryEl = document.getElementById('portalSummary');
    if (summaryEl) {
      summaryEl.textContent = `통합 정복: ${solvedCount} / ${totalCount}`;
    }
  }

  function unmountGenre(genreId) {
    if (!genreId) return;
    const mod = window.GameModules && window.GameModules[genreId];
    if (mod && typeof mod.unmount === 'function') {
      try { mod.unmount(); } catch (_) {}
    }
  }

  function renderQuickBar(genres) {
    const bar = document.getElementById('portalQuickBar');
    if (!bar) return;

    const chips = [
      { id: 'all', label: '전체' },
      ...genres.map((g) => ({ id: g.id, label: g.shortTitle || g.title }))
    ];

    bar.innerHTML = chips.map((c) => `
      <button type="button" class="portal-chip ${activeFilter === c.id ? 'active' : ''}" data-filter="${c.id}">
        ${c.label}
      </button>
    `).join('');

    bar.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.filter;
        if (target !== 'all') {
          openGenre(target);
        } else {
          showLobby();
        }
      });
    });
  }

  function renderLobby() {
    const lobbyEl = document.getElementById('portalLobby');
    const stageEl = document.getElementById('portalStage');
    if (!lobbyEl || !stageEl) return;

    const genres = getRegistry();
    renderQuickBar(genres);

    lobbyEl.style.display = 'grid';
    stageEl.style.display = 'none';

    lobbyEl.innerHTML = genres.map((g) => {
      const done = getGenreProgress(g.id).length;
      const coverSrc = g.cover || '';
      return `
        <article class="genre-card" data-genre-id="${g.id}">
          <div class="genre-cover">
            ${coverSrc
              ? `<img src="${coverSrc}" alt="${g.title} 대표 이미지" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />`
              : ''}
            <div class="genre-cover-fallback" style="${coverSrc ? 'display:none;' : 'display:flex;'}">${g.code || 'GENRE'}</div>
          </div>
          <div class="genre-card-body">
            <div>
              <div class="genre-card-top">
                <span>${g.code || 'GENRE'} · ${done} / ${g.total}</span>
              </div>
              <h2>${g.title}</h2>
              <p class="genre-desc">${g.desc || ''}</p>
            </div>
            <div class="genre-card-footer">
              <span class="genre-meta">진행: ${done} / ${g.total}${g.unit ? ` ${g.unit}` : ''}</span>
              <button type="button" class="portal-btn primary" data-open="${g.id}">바로 시작</button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    lobbyEl.querySelectorAll('[data-open]').forEach((btn) => {
      btn.addEventListener('click', () => openGenre(btn.dataset.open));
    });

    refreshSummary();
  }

  async function openGenre(genreId) {
    const genres = getRegistry();
    const genre = genres.find((g) => g.id === genreId);
    if (!genre) return;

    if (activeGenreId && activeGenreId !== genre.id) {
      unmountGenre(activeGenreId);
    }

    activeGenreId = genre.id;
    activeFilter = genre.id;
    renderQuickBar(genres);

    const lobbyEl = document.getElementById('portalLobby');
    const stageEl = document.getElementById('portalStage');
    const backBtn = document.getElementById('backToLobbyBtn');
    if (lobbyEl) lobbyEl.style.display = 'none';
    if (stageEl) stageEl.style.display = 'block';
    if (backBtn) backBtn.style.display = 'inline-flex';

    const mod = window.GameModules && window.GameModules[genre.id];
    if (mod && typeof mod.mount === 'function') {
      await mod.mount(stageEl, genre.baseDir || `games/${genre.id}`);
    } else if (stageEl) {
      stageEl.innerHTML = `<p>${genre.title} 모듈을 찾지 못했습니다.</p>`;
    }
    refreshSummary();
  }

  function showLobby() {
    unmountGenre(activeGenreId);
    activeGenreId = null;
    activeFilter = 'all';

    const stageEl = document.getElementById('portalStage');
    if (stageEl) {
      stageEl.innerHTML = '';
      stageEl.style.display = 'none';
    }

    const backBtn = document.getElementById('backToLobbyBtn');
    if (backBtn) backBtn.style.display = 'none';

    document.body.classList.remove('prince-active', 'prince-show-chrome');
    renderLobby();
  }

  function init() {
    const backBtn = document.getElementById('backToLobbyBtn');
    if (backBtn && !backBtn.dataset.bound) {
      backBtn.dataset.bound = '1';
      backBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showLobby();
      });
    }
    renderLobby();
  }

  window.ArchivePortal = { init, openGenre, showLobby, refreshSummary };
  document.addEventListener('DOMContentLoaded', init);
})();