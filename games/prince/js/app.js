window.GameModules = window.GameModules || {};
window.GameModules['prince'] = (function () {
  let rootEl = null;
  let baseDir = 'games/prince';
  let loadedStages = {};
  let rafId = null;
  let lastTs = 0;
  let session = null;
  let clearedStages = [];
  let currentStageId = null;

  let keyDownFn = null;
  let keyUpFn = null;

  const input = {
    moveDir: 0,
    running: false,
    jumpPressed: false,
    rollPressed: false,
    slashPressed: false
  };

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[data-mod-src="${src}"]`)) { resolve(); return; }
      const s = document.createElement('script');
      s.src = src;
      s.dataset.modSrc = src;
      s.onload = resolve;
      s.onerror = reject;
      document.body.appendChild(s);
    });
  }

  function saveProgress() {
    window.ArchiveStorage.saveProgress('prince', clearedStages);
    updateHud();
    if (window.ArchivePortal) window.ArchivePortal.refreshSummary();
  }

  function updateHud() {
    if (!rootEl) return;
    const total = (window.PRINCE_MANIFEST || []).length;
    const hpEl = rootEl.querySelector('#p-hp');
    const progEl = rootEl.querySelector('#p-progress');
    if (hpEl && session) hpEl.textContent = `❤️ ${session.player.hp}/${session.player.maxHp}`;
    if (progEl) progEl.textContent = `${clearedStages.length}/${total}`;
  }

  function renderTabs() {
    if (!rootEl) return;
    const nav = rootEl.querySelector('#prince-tabs');
    nav.innerHTML = '';
    (window.PRINCE_MANIFEST || []).forEach(meta => {
      const btn = document.createElement('button');
      btn.className = 'p-tab' +
        (meta.id === currentStageId ? ' active' : '') +
        (clearedStages.includes(meta.id) ? ' cleared' : '');
      btn.textContent = meta.label;
      btn.title = meta.title;
      btn.onclick = () => selectStage(meta.id);
      nav.appendChild(btn);
    });
  }

  async function selectStage(id) {
    const meta = window.PRINCE_MANIFEST.find(m => m.id === id) || window.PRINCE_MANIFEST[0];
    currentStageId = meta.id;
    renderTabs();
    if (!loadedStages[meta.id]) {
      await loadScriptOnce(`${baseDir}/${meta.file}`);
      loadedStages[meta.id] = window.PRINCE_STAGES[meta.id];
    }
    const stageData = loadedStages[meta.id];
    session = window.PrinceEngine.createSession(stageData);
    const ov = rootEl.querySelector('#prince-overlay');
    if (ov) ov.style.display = 'none';
    updateHud();
  }

  function showOverlay(title, desc, btnLabel, onClick) {
    const ov = rootEl.querySelector('#prince-overlay');
    if (!ov) return;
    ov.innerHTML = `<h2>${title}</h2><p>${desc}</p><button class="btn-p-primary" id="btn-ov-go">${btnLabel}</button>`;
    ov.style.display = 'flex';
    ov.querySelector('#btn-ov-go').onclick = onClick;
  }

  function loop(ts) {
    if (!rootEl || !session) return;
    if (!lastTs) lastTs = ts;
    const dt = (ts - lastTs) / 1000;
    lastTs = ts;

    const prevStatus = session.status;
    window.PrinceEngine.step(session, input, dt);
    input.jumpPressed = false;
    input.rollPressed = false;
    input.slashPressed = false;

    const canvas = rootEl.querySelector('#prince-canvas');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      window.PrinceEngine.render(session, ctx, canvas.width, canvas.height);
    }
    updateHud();

    if (prevStatus === 'playing' && session.status === 'dead') {
      showOverlay('💀 함정에 쓰러졌습니다', '체력이 모두 소진되었습니다. 다시 도전해 보세요!', '↺ 다시 시작', () => selectStage(currentStageId));
    } else if (prevStatus === 'playing' && session.status === 'clear') {
      if (!clearedStages.includes(currentStageId)) {
        clearedStages.push(currentStageId);
        saveProgress();
        renderTabs();
      }
      const man = window.PRINCE_MANIFEST || [];
      const next = man[man.findIndex(m => m.id === currentStageId) + 1];
      if (next) {
        showOverlay('🎉 스테이지 탈출 성공!', `${next.label}: ${next.title} 단계로 이동할 수 있습니다.`, `다음 층: ${next.label} →`, () => selectStage(next.id));
      } else {
        showOverlay('👑 성채 완전 정복!', '모든 스테이지를 탈출했습니다!', '↺ 1층 다시 플레이', () => selectStage(man[0].id));
      }
    }

    rafId = requestAnimationFrame(loop);
  }

  function bindTouchControls() {
    const zone = rootEl.querySelector('#move-pad-zone');
    const ind = rootEl.querySelector('#move-dir-indicator');
    let startX = null;

    const handleMove = (clientX) => {
      if (startX === null) return;
      const dx = clientX - startX;
      if (Math.abs(dx) < 8) {
        input.moveDir = 0;
        input.running = false;
        ind.textContent = '◀ · ▶';
      } else {
        input.moveDir = dx > 0 ? 1 : -1;
        input.running = Math.abs(dx) >= 34;
        ind.textContent = input.moveDir > 0
          ? (input.running ? '▶▶ 달리기' : '▶ 걷기')
          : (input.running ? '◀◀ 달리기' : '◀ 걷기');
      }
    };

    zone.addEventListener('pointerdown', (e) => {
      startX = e.clientX;
      zone.classList.add('dragging');
      zone.setPointerCapture(e.pointerId);
      handleMove(e.clientX);
    });
    zone.addEventListener('pointermove', (e) => handleMove(e.clientX));
    const endDrag = () => {
      startX = null;
      input.moveDir = 0;
      input.running = false;
      zone.classList.remove('dragging');
      ind.textContent = '◀ · ▶';
    };
    zone.addEventListener('pointerup', endDrag);
    zone.addEventListener('pointercancel', endDrag);

    rootEl.querySelector('#btn-p-jump').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      input.jumpPressed = true;
    });
    rootEl.querySelector('#btn-p-roll').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      input.rollPressed = true;
    });
    rootEl.querySelector('#btn-p-slash').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      input.slashPressed = true;
    });
  }

  async function mount(hostEl, moduleBaseDir) {
    baseDir = moduleBaseDir || 'games/prince';
    document.body.classList.add('prince-fullscreen-active');
    rootEl = document.createElement('div');
    rootEl.className = 'prince-scope';
    rootEl.innerHTML = `
      <div class="prince-shell">
        <div class="prince-stage-wrap">
          <canvas id="prince-canvas" width="960" height="528"></canvas>

          <div class="prince-hud-bar">
            <div class="hud-left">
              <button type="button" class="p-hud-btn" id="btn-p-lobby">← 로비</button>
              <nav class="prince-tabs" id="prince-tabs"></nav>
            </div>
            <div class="hud-right">
              <div class="p-pill hp" id="p-hp">❤️ 3/3</div>
              <div class="p-pill" id="p-progress">0/2</div>
              <button type="button" class="p-hud-btn" id="btn-p-restart">↺</button>
              <button type="button" class="p-hud-btn" id="btn-p-full" title="전체화면 전환">⛶</button>
            </div>
          </div>

          <div class="prince-controls">
            <div class="move-pad-zone" id="move-pad-zone">
              <div class="move-dir-indicator" id="move-dir-indicator">◀ · ▶</div>
              <div class="move-pad-sub">드래그: 걷기 · 길게: 달리기</div>
            </div>
            <div class="action-pad-zone">
              <div class="action-sub-row">
                <button type="button" class="btn-p-action btn-p-roll" id="btn-p-roll">🤸 구르기</button>
                <button type="button" class="btn-p-action btn-p-slash" id="btn-p-slash">⚔️ 베기</button>
              </div>
              <button type="button" class="btn-p-action btn-p-jump" id="btn-p-jump">⬆ 점프</button>
            </div>
          </div>

          <div class="prince-overlay-msg" id="prince-overlay" style="display:none;"></div>
        </div>
      </div>
    `;
    hostEl.innerHTML = '';
    hostEl.appendChild(rootEl);

    await loadScriptOnce(`${baseDir}/data/manifest.js`);
    await loadScriptOnce(`${baseDir}/js/audio.js`);
    await loadScriptOnce(`${baseDir}/js/engine.js`);

    clearedStages = window.ArchiveStorage.getProgress('prince');

    keyDownFn = (e) => {
      if (['ArrowLeft','ArrowRight','ArrowUp',' ','w','W'].includes(e.key)) e.preventDefault();
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { input.moveDir = -1; input.running = !e.altKey; }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { input.moveDir = 1; input.running = !e.altKey; }
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') input.jumpPressed = true;
      if (e.key === 'Shift' || e.key === 'z' || e.key === 'Z') input.rollPressed = true;
      if (e.key === 'x' || e.key === 'X' || e.key === 'Enter') input.slashPressed = true;
    };
    keyUpFn = (e) => {
      if ((e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') && input.moveDir < 0) input.moveDir = 0;
      if ((e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') && input.moveDir > 0) input.moveDir = 0;
    };
    document.addEventListener('keydown', keyDownFn);
    document.addEventListener('keyup', keyUpFn);

    bindTouchControls();
    rootEl.querySelector('#btn-p-restart').onclick = () => selectStage(currentStageId);
    const fullBtn = rootEl.querySelector('#btn-p-full');
    if (fullBtn) {
      fullBtn.onclick = () => {
        const el = document.documentElement;
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
          if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
          else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        } else {
          if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        }
      };
    }
    rootEl.querySelector('#btn-p-lobby').onclick = () => {
      if (window.ArchivePortal) window.ArchivePortal.renderLobby();
    };

    if (window.PRINCE_MANIFEST && window.PRINCE_MANIFEST.length > 0) {
      await selectStage(window.PRINCE_MANIFEST[0].id);
    }
    lastTs = 0;
    rafId = requestAnimationFrame(loop);
  }

  function unmount() {
    document.body.classList.remove('prince-fullscreen-active');
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (keyDownFn) { document.removeEventListener('keydown', keyDownFn); keyDownFn = null; }
    if (keyUpFn) { document.removeEventListener('keyup', keyUpFn); keyUpFn = null; }
    if (rootEl) { rootEl.remove(); rootEl = null; }
  }

  return { mount, unmount };
})();
