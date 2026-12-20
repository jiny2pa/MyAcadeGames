window.ArchivePortal = (function () {
  let activeGenreId = null;

  function loadCssOnce(href) {
    if (!href) return;
    if (document.querySelector(`link[data-genre-css="${href}"]`)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset.genreCss = href;
    document.head.appendChild(link);
  }

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      if (!src) {
        reject(new Error('appFile 경로가 비어 있습니다.'));
        return;
      }
      const existing = document.querySelector(`script[data-genre-app="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === '1') {
          resolve();
          return;
        }
        if (existing.dataset.failed === '1') {
          reject(new Error(`스크립트 로드 실패: ${src}`));
          return;
        }
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error(`스크립트 로드 실패: ${src}`)), { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.dataset.genreApp = src;
      s.onload = () => {
        s.dataset.loaded = '1';
        resolve();
      };
      s.onerror = () => {
        s.dataset.failed = '1';
        reject(new Error(`스크립트 로드 실패: ${src}`));
      };
      document.body.appendChild(s);
    });
  }

  function refreshSummary() {
    const registry = window.GENRE_REGISTRY || [];
    let totalDone = 0;
    let totalAll = 0;
    registry.forEach(g => {
      const done = window.ArchiveStorage.getProgress(g.id).length;
      totalDone += done;
      totalAll += g.totalCount;
    });
    const statEl = document.getElementById('global-stat-pill');
    if (statEl) {
      statEl.textContent = `통합 정복: ${totalDone} / ${totalAll}`;
    }
  }

  function renderLobby() {
    if (activeGenreId && window.GameModules && window.GameModules[activeGenreId] && typeof window.GameModules[activeGenreId].unmount === 'function') {
      window.GameModules[activeGenreId].unmount();
    }
    activeGenreId = null;

    document.getElementById('btn-back-lobby').style.display = 'none';
    const host = document.getElementById('portal-host');
    const registry = window.GENRE_REGISTRY || [];

    const cardsHtml = registry.map(g => {
      const completed = window.ArchiveStorage.getProgress(g.id);
      const count = completed.length;
      const pct = Math.min(100, Math.round((count / g.totalCount) * 100));
      const rank = g.getRank ? g.getRank(count) : '';

      const coverHtml = g.id === 'ciphermaze'
        ? `<div class="genre-cover maze-pattern">🧭🔐🧩<div class="genre-cover-overlay"><span class="genre-badge">${g.badge}</span><span class="genre-rank-tag">${rank}</span></div></div>`
        : g.id === 'prince'
        ? `<div class="genre-cover prince-pattern">⚔️🔥🏰<div class="genre-cover-overlay"><span class="genre-badge">${g.badge}</span><span class="genre-rank-tag">${rank}</span></div></div>`
        : `<div class="genre-cover" style="background-image:url('${g.coverImage}')"><div class="genre-cover-overlay"><span class="genre-badge">${g.badge}</span><span class="genre-rank-tag">${rank}</span></div></div>`;

      return `
        <article class="genre-card" style="--card-accent:${g.themeAccent};">
          ${coverHtml}
          <div class="genre-body">
            <h2 class="genre-title">${g.icon} ${g.title}</h2>
            <div class="genre-subtitle">${g.subtitle}</div>
            <div class="genre-release-pill">📢 ${g.releaseLabel || `총 ${g.totalCount}개 출시`}</div>
            <p class="genre-desc">${g.description}</p>
            <div class="genre-progress-wrap">
              <div class="genre-progress-labels">
                <span>진행률: ${count} / ${g.totalCount} ${g.unitLabel} 완료</span>
                <span>${pct}%</span>
              </div>
              <div class="genre-progress-bar">
                <div class="genre-progress-fill" style="width:${pct}%;"></div>
              </div>
            </div>
            <button class="btn-launch-genre" data-launch="${g.id}">${g.actionLabel}</button>
          </div>
        </article>
      `;
    }).join('');

    host.innerHTML = `
      <div class="lobby-container">
        <section class="lobby-hero">
          <span class="hero-kicker">MYSTERY &amp; PUZZLE ARCHIVE</span>
          <h1>미스터리 &amp; 암호 퍼즐 아카이브</h1>
          <p>클래식 추리 수사부터 셜록 홈즈 치환 암호·변형 수도쿠 미궁까지, 장르별 독립 모듈로 구성된 전용 두뇌 추리 컬렉션입니다.</p>
        </section>
        <section class="genre-grid">
          ${cardsHtml}
        </section>
      </div>
    `;

    host.querySelectorAll('[data-launch]').forEach(btn => {
      btn.onclick = () => launchGenre(btn.dataset.launch);
    });

    refreshSummary();
  }

  async function launchGenre(genreId) {
    const meta = (window.GENRE_REGISTRY || []).find(g => g.id === genreId);
    if (!meta) return;

    const host = document.getElementById('portal-host');

    try {
      if (activeGenreId && window.GameModules && window.GameModules[activeGenreId] && typeof window.GameModules[activeGenreId].unmount === 'function') {
        window.GameModules[activeGenreId].unmount();
      }

      loadCssOnce(meta.cssFile);
      await loadScriptOnce(meta.appFile);

      const mod = window.GameModules && window.GameModules[genreId];
      if (!mod || typeof mod.mount !== 'function') {
        throw new Error(`모듈 mount 누락: window.GameModules.${genreId}`);
      }

      activeGenreId = genreId;
      document.getElementById('btn-back-lobby').style.display = 'inline-block';

      await mod.mount(host, meta.baseDir);
      window.scrollTo(0, 0);
    } catch (err) {
      console.error(err);
      document.getElementById('btn-back-lobby').style.display = 'inline-block';
      const resolvedUrl = meta.appFile ? new URL(meta.appFile, window.location.href).href : '(없음)';
      host.innerHTML = `
        <div class="lobby-container" style="padding:32px;">
          <h2>모듈을 열지 못했습니다</h2>
          <p>${err && err.message ? err.message : '알 수 없는 오류'}</p>
          <p>확인 경로: <code>${meta.appFile || '(없음)'}</code> / <code>${meta.cssFile || '(없음)'}</code></p>
          <p>요청 URL: <code>${resolvedUrl}</code></p>
          <button class="btn-launch-genre" id="btn-retry-lobby">로비로 돌아가기</button>
        </div>
      `;
      document.getElementById('btn-retry-lobby').onclick = renderLobby;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('portal-brand').onclick = renderLobby;
    document.getElementById('btn-back-lobby').onclick = renderLobby;

    const modal = document.getElementById('portal-backup-modal');
    document.getElementById('btn-global-backup').onclick = () => {
      document.getElementById('portal-export-code').value = window.ArchiveStorage.exportAll(window.GENRE_REGISTRY);
      document.getElementById('portal-import-code').value = '';
      modal.style.display = 'flex';
    };
    document.getElementById('btn-portal-close').onclick = () => { modal.style.display = 'none'; };
    document.getElementById('btn-portal-import').onclick = () => {
      try {
        const raw = document.getElementById('portal-import-code').value;
        window.ArchiveStorage.importAll(raw, window.GENRE_REGISTRY);
        modal.style.display = 'none';
        if (activeGenreId) launchGenre(activeGenreId);
        else renderLobby();
        alert('모든 장르의 플레이 기록이 성공적으로 복원되었습니다!');
      } catch (e) {
        alert('올바르지 않은 통합 백업 코드입니다.');
      }
    };

    renderLobby();
  });

  return { renderLobby, launchGenre, refreshSummary };
})();