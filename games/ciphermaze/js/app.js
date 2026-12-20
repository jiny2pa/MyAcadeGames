window.GameModules = window.GameModules || {};
window.GameModules['ciphermaze'] = (function () {
  let rootEl = null;
  let baseDir = 'games/ciphermaze';
  let loadedStages = {};
  let keydownHandler = null;

  let state = {
    stageId: null,
    stageData: null,
    player: { r: 1, c: 1 },
    visited: new Set(),
    collectedClues: [],
    unlockedLocks: [],
    activeLock: null,
    wrongAttempts: 0,
    hintStep: 0,
    nonoMode: 'fill',
    nonoGrids: {},
    clearedStages: []
  };

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[data-mod-src="${src}"]`)) {
        resolve();
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.dataset.modSrc = src;
      s.onload = resolve;
      s.onerror = reject;
      document.body.appendChild(s);
    });
  }

  function saveProgress() {
    window.ArchiveStorage.saveProgress('ciphermaze', state.clearedStages);
    updateHeader();
    if (window.ArchivePortal) window.ArchivePortal.refreshSummary();
  }

  function updateHeader() {
    if (!rootEl) return;
    const total = (window.MAZE_MANIFEST || []).length;
    const count = state.clearedStages.length;
    const rankEl = rootEl.querySelector('#explorer-rank');
    const progEl = rootEl.querySelector('#maze-progress');
    if (rankEl) rankEl.textContent = window.MazeEngine.getExplorerRank(count);
    if (progEl) progEl.textContent = `탈출: ${count} / ${total}`;
  }

  function toggleStageClearStamp(stageId) {
    if (state.clearedStages.includes(stageId)) {
      state.clearedStages = state.clearedStages.filter(id => id !== stageId);
    } else {
      state.clearedStages.push(stageId);
    }
    saveProgress();
    renderTabs();
    renderBanner();
  }

  async function loadStageScript(meta) {
    if (loadedStages[meta.id]) return loadedStages[meta.id];
    await loadScriptOnce(`${baseDir}/${meta.file}`);
    loadedStages[meta.id] = window.MAZE_STAGES[meta.id];
    return loadedStages[meta.id];
  }

  function renderTabs() {
    if (!rootEl) return;
    const nav = rootEl.querySelector('#stage-tabs');
    nav.innerHTML = '';
    (window.MAZE_MANIFEST || []).forEach(meta => {
      const btn = document.createElement('button');
      btn.className = 'stage-tab' +
        (meta.id === state.stageId ? ' active' : '') +
        (state.clearedStages.includes(meta.id) ? ' cleared' : '');
      btn.textContent = `${meta.label}: ${meta.title}`;
      btn.onclick = () => selectStage(meta.id);
      nav.appendChild(btn);
    });
  }

  async function selectStage(id) {
    const meta = window.MAZE_MANIFEST.find(m => m.id === id) || window.MAZE_MANIFEST[0];
    state.stageId = meta.id;
    renderTabs();

    const data = await loadStageScript(meta);
    state.stageData = data;
    state.collectedClues = [];
    state.unlockedLocks = [];
    state.activeLock = null;
    state.wrongAttempts = 0;
    state.nonoGrids = {};
    state.nonoMode = 'fill';
    state.visited = new Set();

    for (let r = 0; r < data.grid.length; r++) {
      for (let c = 0; c < data.grid[0].length; c++) {
        if (data.grid[r][c] === 2) state.player = { r, c };
      }
    }
    revealAround(state.player.r, state.player.c);
    renderAll();
  }

  function getEffectiveRadius() {
    const base = state.stageData.visionRadius || 2;
    return state.wrongAttempts >= 3 ? 1 : base;
  }

  function revealAround(pr, pc) {
    const rad = getEffectiveRadius();
    for (let r = pr - rad; r <= pr + rad; r++) {
      for (let c = pc - rad; c <= pc + rad; c++) {
        if (Math.abs(r - pr) + Math.abs(c - pc) <= rad) {
          state.visited.add(`${r},${c}`);
        }
      }
    }
  }

  function activateLock(lockObj) {
    if (!state.activeLock || state.activeLock.id !== lockObj.id) {
      state.hintStep = 0;
    }
    state.activeLock = lockObj;
    renderLockConsole();
  }

  function move(dir) {
    if (!state.stageData || !rootEl) return;
    const delta = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }[dir];
    if (!delta) return;
    const nr = state.player.r + delta[0];
    const nc = state.player.c + delta[1];

    const step = window.MazeEngine.canStepInto(
      state.stageData.grid, nr, nc, state.stageData.locks, state.unlockedLocks
    );

    if (!step.ok) {
      if (step.blockedByLock) {
        state.visited.add(`${nr},${nc}`);
        activateLock(step.blockedByLock);
        renderBoard();
      }
      return;
    }

    state.player = { r: nr, c: nc };
    revealAround(nr, nc);

    const clueObj = state.stageData.clues.find(cl => cl.r === nr && cl.c === nc);
    if (clueObj && !state.collectedClues.includes(clueObj.id)) {
      state.collectedClues.push(clueObj.id);
    }

    const dirs = [[-1,0],[1,0],[0,-1],[0,1]];
    for (const [dr, dc] of dirs) {
      const adjLock = window.MazeEngine.findLockAt(state.stageData.locks, nr + dr, nc + dc);
      if (adjLock && !state.unlockedLocks.includes(adjLock.id)) {
        state.visited.add(`${nr + dr},${nc + dc}`);
        activateLock(adjLock);
        break;
      }
    }

    if (state.stageData.grid[nr][nc] === 3) {
      const totalLocks = (state.stageData.locks || []).length;
      const unlockedCount = state.unlockedLocks.length;
      const fb = rootEl.querySelector('#lock-feedback');
      if (unlockedCount < totalLocks) {
        fb.className = 'lock-feedback err';
        fb.innerHTML = `⚠️ <strong>탈출 불가!</strong> 이 층의 모든 자물쇠와 비밀 금고를 해독해야 탈출할 수 있습니다. (현재 해독: ${unlockedCount} / ${totalLocks}개)`;
      } else {
        if (!state.clearedStages.includes(state.stageId)) {
          state.clearedStages.push(state.stageId);
          saveProgress();
          renderTabs();
          renderBanner();
        }
        fb.className = 'lock-feedback ok';
        fb.innerHTML = `🎉 <strong>스테이지 탈출 완료!</strong> ${state.stageData.clearMessage}`;
      }
    }

    renderBoard();
    renderClueBag();
  }

  function renderBanner() {
    if (!rootEl) return;
    const d = state.stageData;
    const isCleared = state.clearedStages.includes(d.id);
    rootEl.querySelector('#stage-banner').innerHTML = `
      <div class="banner-top">
        <h2>${d.title} (${d.difficulty})</h2>
        <button class="stamp-btn ${isCleared ? 'stamped' : ''}" id="btn-stage-stamp">
          ${isCleared ? '✓ 탈출 완료됨 (해제)' : '📌 이미 탈출한 층 완료 도장 찍기'}
        </button>
      </div>
      <p>${d.description}</p>
    `;
    rootEl.querySelector('#btn-stage-stamp').onclick = () => toggleStageClearStamp(d.id);
  }

  function renderAll() {
    renderBanner();
    updateAlertPill();
    renderBoard();
    renderLockConsole();
    renderClueBag();
  }

  function updateAlertPill() {
    if (!rootEl) return;
    const pill = rootEl.querySelector('#alert-pill');
    pill.textContent = `경보: ${state.wrongAttempts} / 3${state.wrongAttempts >= 3 ? ' (시야 축소!)' : ''}`;
    pill.className = state.wrongAttempts >= 3 ? 'alert-pill danger' : 'alert-pill';
  }

  function renderLockConsole() {
    if (!rootEl) return;
    const box = rootEl.querySelector('#lock-box');
    const titleEl = rootEl.querySelector('#lock-title');
    const tagEl = rootEl.querySelector('#lock-tag');
    const descEl = rootEl.querySelector('#lock-desc');
    const inputsEl = rootEl.querySelector('#lock-inputs');
    const btnEl = rootEl.querySelector('#btn-unlock');
    const fbEl = rootEl.querySelector('#lock-feedback');

    fbEl.textContent = '';
    inputsEl.innerHTML = '';

    const lock = state.activeLock;
    const hintArea = rootEl.querySelector('#lock-hint-area');
    const hintBtn = rootEl.querySelector('#btn-hint-step');
    const hintTextEl = rootEl.querySelector('#lock-hint-text');

    if (!lock) {
      box.classList.remove('active-lock');
      titleEl.textContent = '🔐 활성 자물쇠 없음';
      tagEl.textContent = '미로 탐색 중';
      descEl.textContent = '미로 속 잠긴 문(🔐)이나 비밀 금고(🧰)에 다가가면 해당 자물쇠의 문제와 입력 칸이 여기에 표시됩니다.';
      btnEl.disabled = true;
      if (hintArea) hintArea.style.display = 'none';
      return;
    }

    if (hintArea && hintBtn && hintTextEl) {
      const hints = Array.isArray(lock.hints) ? lock.hints : [];
      if (hints.length > 0 && !state.unlockedLocks.includes(lock.id)) {
        hintArea.style.display = 'block';
        if (state.hintStep >= hints.length) {
          hintBtn.disabled = true;
          hintBtn.textContent = `💡 힌트 모두 열람 (${hints.length}/${hints.length})`;
        } else {
          hintBtn.disabled = false;
          hintBtn.textContent = `💡 힌트 보기 (${state.hintStep + 1}/${hints.length})`;
        }
        if (state.hintStep > 0) {
          hintTextEl.innerHTML = hints.slice(0, state.hintStep).map((h, i) => `<div><strong>[힌트 ${i + 1}]</strong> ${h}</div>`).join('');
          hintTextEl.style.display = 'block';
        } else {
          hintTextEl.innerHTML = '';
          hintTextEl.style.display = 'none';
        }
      } else {
        hintArea.style.display = 'none';
      }
    }

    const isUnlocked = state.unlockedLocks.includes(lock.id);
    box.classList.add('active-lock');
    const icon = lock.type === 'vault' ? '🧰' : (lock.type === 'nonogram' ? '🧩' : (lock.type === 'riddle' ? '🗿' : '🔐'));
    titleEl.textContent = `${icon} ${lock.name}`;
    tagEl.textContent = isUnlocked ? '해독 완료'
      : lock.type === 'riddle' ? '고난도 수수께끼'
      : lock.type === 'nonogram' ? `${lock.rows}×${lock.cols} 네모로직`
      : `${lock.codeLength}자리 암호`;
    descEl.textContent = lock.prompt;

    if (lock.type === 'riddle') {
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'riddle-input';
      inp.placeholder = lock.placeholder || '정답 단어를 입력하세요';
      inp.disabled = isUnlocked;
      if (isUnlocked) inp.value = (lock.answers && lock.answers[0]) || lock.answer || '';
      inp.onkeydown = (e) => {
        if (e.key === 'Enter' && !isUnlocked) btnEl.click();
      };
      inputsEl.appendChild(inp);
    } else if (lock.type === 'nonogram') {
      if (!state.nonoGrids[lock.id]) {
        state.nonoGrids[lock.id] = Array.from({ length: lock.rows }, () => Array(lock.cols).fill(0));
      }
      const grid = state.nonoGrids[lock.id];

      const wrap = document.createElement('div');
      wrap.className = 'nono-wrap';

      const toolbar = document.createElement('div');
      toolbar.className = 'nono-toolbar';
      toolbar.innerHTML = `
        <button type="button" class="nono-mode-btn ${state.nonoMode === 'fill' ? 'active' : ''}" data-nmode="fill">⬛ 칠하기</button>
        <button type="button" class="nono-mode-btn ${state.nonoMode === 'cross' ? 'active' : ''}" data-nmode="cross">❌ X 표시</button>
        <button type="button" class="nono-mode-btn reset" data-nmode="reset">↺ 초기화</button>
      `;
      toolbar.querySelectorAll('.nono-mode-btn').forEach(b => {
        b.disabled = isUnlocked;
        b.onclick = () => {
          const m = b.dataset.nmode;
          if (m === 'reset') {
            state.nonoGrids[lock.id] = Array.from({ length: lock.rows }, () => Array(lock.cols).fill(0));
          } else {
            state.nonoMode = m;
          }
          renderLockConsole();
        };
      });
      wrap.appendChild(toolbar);

      const table = document.createElement('table');
      table.className = 'nono-table';
      const thead = document.createElement('thead');
      const htr = document.createElement('tr');
      htr.innerHTML = '<th class="nono-corner"></th>' + (lock.colClues || []).map(cl => `<th class="nono-col-clue">${cl.join('<br/>')}</th>`).join('');
      thead.appendChild(htr);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      for (let r = 0; r < lock.rows; r++) {
        const tr = document.createElement('tr');
        const rth = document.createElement('th');
        rth.className = 'nono-row-clue';
        rth.textContent = (lock.rowClues && lock.rowClues[r] || []).join(' ');
        tr.appendChild(rth);
        for (let c = 0; c < lock.cols; c++) {
          const td = document.createElement('td');
          const cellBtn = document.createElement('button');
          cellBtn.type = 'button';
          const v = isUnlocked ? (lock.solution[r][c] === 1 ? 1 : 0) : grid[r][c];
          cellBtn.className = 'nono-cell' + (v === 1 ? ' filled' : (v === 2 ? ' crossed' : ''));
          cellBtn.textContent = v === 2 ? '×' : '';
          cellBtn.disabled = isUnlocked;
          cellBtn.onclick = () => {
            if (state.nonoMode === 'fill') {
              grid[r][c] = grid[r][c] === 1 ? 0 : 1;
            } else {
              grid[r][c] = grid[r][c] === 2 ? 0 : 2;
            }
            renderLockConsole();
          };
          td.appendChild(cellBtn);
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);
      wrap.appendChild(table);
      inputsEl.appendChild(wrap);
    } else {
      for (let i = 0; i < lock.codeLength; i++) {
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.maxLength = 1;
        inp.className = 'code-input';
        inp.disabled = isUnlocked;
        if (isUnlocked) inp.value = lock.answer[i];
        inp.oninput = (e) => {
          if (e.target.value && inputsEl.children[i + 1]) inputsEl.children[i + 1].focus();
        };
        inp.onkeydown = (e) => {
          if (e.key === 'Backspace' && !e.target.value && inputsEl.children[i - 1]) inputsEl.children[i - 1].focus();
          else if (e.key === 'Enter' && !isUnlocked) btnEl.click();
        };
        inputsEl.appendChild(inp);
      }
    }

    btnEl.disabled = isUnlocked;
    if (isUnlocked) {
      fbEl.className = 'lock-feedback ok';
      fbEl.textContent = '🔓 이미 해제된 자물쇠입니다. 통로를 지나 계속 진행하세요.';
    } else if (inputsEl.children[0]) {
      inputsEl.children[0].focus();
    }
  }

  function renderBoard() {
    if (!rootEl) return;
    const d = state.stageData;
    const gridEl = rootEl.querySelector('#maze-grid');
    const rows = d.grid.length;
    const cols = d.grid[0].length;
    gridEl.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    gridEl.innerHTML = '';

    const rad = getEffectiveRadius();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        const isCurrent = (r === state.player.r && c === state.player.c);
        const vis = window.MazeEngine.getVisibilityState(r, c, state.player.r, state.player.c, rad, state.visited, d.persistentFog);

        if (vis === 'fog') {
          cell.classList.add('fog');
        } else if (isCurrent) {
          cell.classList.add('player');
          cell.textContent = '🧭';
        } else {
          if (vis === 'dim') cell.classList.add('dim');
          const val = d.grid[r][c];
          const lockObj = window.MazeEngine.findLockAt(d.locks, r, c);

          if (val === 1) {
            cell.classList.add('wall');
          } else if (lockObj) {
            const isOpen = state.unlockedLocks.includes(lockObj.id);
            cell.classList.add('lock');
            if (lockObj.type === 'vault') cell.classList.add('vault');
            if (isOpen) cell.classList.add('unlocked');
            cell.textContent = isOpen ? '🔓' : (lockObj.type === 'vault' ? '🧰' : '🔐');
            cell.title = lockObj.name;
            cell.onclick = () => activateLock(lockObj);
          } else if (val === 4) {
            const cl = d.clues.find(x => x.r === r && x.c === c);
            const got = cl && state.collectedClues.includes(cl.id);
            cell.classList.add('clue', got ? 'collected' : 'active');
            cell.textContent = got ? '✓' : '📜';
          } else if (val === 3) {
            const allOpen = state.unlockedLocks.length >= (d.locks || []).length;
            cell.classList.add('exit');
            if (allOpen) cell.classList.add('unlocked');
            cell.textContent = '🚪';
          } else {
            cell.classList.add('visited');
          }
        }
        gridEl.appendChild(cell);
      }
    }
  }

  function renderClueBag() {
    if (!rootEl) return;
    const d = state.stageData;
    const bagEl = rootEl.querySelector('#clue-bag');
    rootEl.querySelector('#ref-count').textContent = `${state.collectedClues.length} / ${d.clues.length} 수집`;

    bagEl.innerHTML = d.clues.map((cl, idx) => {
      const got = state.collectedClues.includes(cl.id);
      if (!got) {
        return `<div class="clue-card locked">❓ 미수집 자료 #${idx + 1} — 미로 속 두루마리(📜)를 찾아 획득하세요.</div>`;
      }
      return `<div class="clue-card">
        <div class="clue-card-title">📑 [자료 ${idx + 1}] ${cl.title}</div>
        <div>${cl.htmlContent}</div>
      </div>`;
    }).join('');
  }

  async function mount(hostEl, moduleBaseDir) {
    baseDir = moduleBaseDir || 'games/ciphermaze';
    rootEl = document.createElement('div');
    rootEl.className = 'maze-scope';
    rootEl.innerHTML = `
      <div class="maze-shell">
        <header class="maze-header">
          <div>
            <span class="sub-tag">CIPHER LABYRINTH · MASTER EDITION</span>
            <h1>비밀 금고의 미로</h1>
          </div>
          <div class="header-badges">
            <div class="rank-pill" id="explorer-rank">🔰 견습 탐색가</div>
            <div class="alert-pill" id="alert-pill">경보: 0 / 3</div>
            <div class="status-pill" id="maze-progress">탈출: 0 / 0</div>
          </div>
        </header>
        <nav class="stage-tabs" id="stage-tabs"></nav>
        <main class="maze-main">
          <section class="stage-banner" id="stage-banner"></section>
          <div class="play-layout">
            <div class="board-area">
              <div class="maze-legend">
                <span>🧭 탐험가</span>
                <span>📜 자료/해독표</span>
                <span>🔐 중간 자물쇠</span>
                <span>🚪 최종 출구</span>
              </div>
              <div class="maze-grid" id="maze-grid"></div>
              <div class="dpad" aria-label="방향 조작 패드">
                <div></div>
                <button class="pad-btn" data-dir="up">▲</button>
                <div></div>
                <button class="pad-btn" data-dir="left">◀</button>
                <button class="pad-btn" data-dir="down">▼</button>
                <button class="pad-btn" data-dir="right">▶</button>
              </div>
              <div class="control-hint">PC: 방향키(↑↓←→) 또는 WASD · 모바일/태블릿: 화면 방향 버튼 (자물쇠 앞칸 이동 시 자동 활성화)</div>
            </div>
            <aside class="cipher-panel">
              <div class="lock-box" id="lock-box">
                <div class="lock-header-row">
                  <h3 id="lock-title">🔐 활성 자물쇠 없음</h3>
                  <span class="lock-tag" id="lock-tag">탐색 중</span>
                </div>
                <p id="lock-desc" class="lock-desc">미로를 탐색하여 잠긴 문(🔐)이나 비밀 금고(🧰) 앞에 다가가면 해당 자물쇠의 암호 해독 장치가 열립니다.</p>
                <div id="lock-inputs" class="lock-inputs"></div>
                <div id="lock-hint-area" class="lock-hint-area" style="display:none;">
                  <button type="button" class="btn-hint-step" id="btn-hint-step">💡 힌트 보기 (1/2)</button>
                  <div id="lock-hint-text" class="lock-hint-text"></div>
                </div>
                <button class="btn-unlock" id="btn-unlock" disabled>암호 해독 시도</button>
                <div id="lock-feedback" class="lock-feedback"></div>
              </div>
              <div class="reference-section">
                <div class="ref-header">
                  <h3>📑 수집한 암호 해독표 &amp; 단서 자료</h3>
                  <span class="ref-count" id="ref-count">0 / 0</span>
                </div>
                <div id="clue-bag" class="clue-bag"></div>
              </div>
            </aside>
          </div>
        </main>
      </div>
    `;
    hostEl.innerHTML = '';
    hostEl.appendChild(rootEl);

    await loadScriptOnce(`${baseDir}/data/manifest.js`);
    await loadScriptOnce(`${baseDir}/js/mazeEngine.js`);

    state.clearedStages = window.ArchiveStorage.getProgress('ciphermaze');
    updateHeader();

    keydownHandler = (e) => {
      if (!rootEl) return;
      if (document.activeElement && (document.activeElement.classList.contains('code-input') || document.activeElement.classList.contains('riddle-input'))) return;
      const map = {
        ArrowUp: 'up', w: 'up', W: 'up',
        ArrowDown: 'down', s: 'down', S: 'down',
        ArrowLeft: 'left', a: 'left', A: 'left',
        ArrowRight: 'right', d: 'right', D: 'right'
      };
      if (map[e.key]) {
        e.preventDefault();
        move(map[e.key]);
      }
    };
    document.addEventListener('keydown', keydownHandler);

    rootEl.querySelectorAll('.pad-btn').forEach(btn => {
      btn.onclick = () => move(btn.dataset.dir);
    });

    rootEl.querySelector('#btn-hint-step').onclick = () => {
      const lock = state.activeLock;
      if (!lock || !Array.isArray(lock.hints)) return;
      if (state.hintStep < lock.hints.length) {
        state.hintStep++;
        renderLockConsole();
      }
    };

    rootEl.querySelector('#btn-unlock').onclick = () => {
      const lock = state.activeLock;
      if (!lock || state.unlockedLocks.includes(lock.id)) return;

      const fb = rootEl.querySelector('#lock-feedback');
      let isCorrect = false;
      const normalize = (s) => String(s || '').replace(/[\s,.-]/g, '').toUpperCase();

      if (lock.type === 'riddle') {
        const inp = rootEl.querySelector('.riddle-input');
        const userVal = normalize(inp ? inp.value : '');
        const validList = (lock.answers || [lock.answer]).map(normalize);
        isCorrect = userVal.length > 0 && validList.includes(userVal);
      } else if (lock.type === 'nonogram') {
        const grid = state.nonoGrids[lock.id] || [];
        const sol = lock.solution || [];
        isCorrect = sol.length === lock.rows && sol.every((row, r) =>
          row.every((target, c) => ((grid[r] && grid[r][c] === 1) ? 1 : 0) === target)
        );
      } else {
        const inputs = Array.from(rootEl.querySelectorAll('.code-input'));
        const entered = inputs.map(i => i.value.trim().toUpperCase()).join('');
        isCorrect = entered === lock.answer.toUpperCase();
      }

      if (isCorrect) {
        state.unlockedLocks.push(lock.id);
        fb.className = 'lock-feedback ok';
        fb.innerHTML = `🔓 <strong>해독 성공!</strong> ${lock.unlockMessage}`;
        if (lock.rewardClueId && !state.collectedClues.includes(lock.rewardClueId)) {
          state.collectedClues.push(lock.rewardClueId);
        }
        renderBoard();
        renderClueBag();
        renderLockConsole();
      } else {
        state.wrongAttempts++;
        updateAlertPill();
        fb.className = 'lock-feedback err';
        fb.textContent = lock.type === 'nonogram'
          ? `❌ 문양이 일치하지 않습니다. 가로·세로 숫자 힌트를 다시 확인해 보세요. (경보 ${state.wrongAttempts}/3)`
          : `❌ 정답이 틀렸습니다. 수집한 자료와 힌트를 다시 확인해 보세요. (경보 ${state.wrongAttempts}/3)`;
        renderBoard();
      }
    };

    if (window.MAZE_MANIFEST && window.MAZE_MANIFEST.length > 0) {
      await selectStage(window.MAZE_MANIFEST[0].id);
    }
  }

  function unmount() {
    if (keydownHandler) {
      document.removeEventListener('keydown', keydownHandler);
      keydownHandler = null;
    }
    if (rootEl) {
      rootEl.remove();
      rootEl = null;
    }
  }

  return { mount, unmount };
})();
