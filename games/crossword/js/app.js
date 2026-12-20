(function () {
  const ZOOM_STEPS = [0.8, 1, 1.25, 1.5];
  let currentRoot = null;

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[data-cw-src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === '1') return resolve();
        if (existing.dataset.failed === '1') return reject(new Error(`스크립트 로드 실패: ${src}`));
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error(`스크립트 로드 실패: ${src}`)), { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.dataset.cwSrc = src;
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

  function syncStorage(solvedSet) {
    if (!window.ArchiveStorage) return;
    const prev = window.ArchiveStorage.getProgress('crossword') || [];
    const merged = Array.from(new Set([...prev, ...Array.from(solvedSet)]));
    window.ArchiveStorage.saveProgress('crossword', merged);
    if (window.ArchivePortal && typeof window.ArchivePortal.refreshSummary === 'function') {
      window.ArchivePortal.refreshSummary();
    }
  }

  async function mount(rootEl, baseDir = 'games/crossword', initialChapterId = 'chapter-01') {
    unmount();
    currentRoot = rootEl;

    await loadScriptOnce(`${baseDir}/data/chapter-01.js`);
    await loadScriptOnce(`${baseDir}/data/validator.js`);
    await loadScriptOnce(`${baseDir}/data/index.js`);

    const puzzle = window.CrosswordChapters?.getChapterById?.(initialChapterId) || window.CROSSWORD_CHAPTER_01;
    if (!puzzle || !window.CrosswordValidator?.buildAndValidatePuzzle) {
      rootEl.innerHTML = `<div class="cw-error">크로스워드 데이터 또는 검증기를 불러오지 못했습니다.</div>`;
      return;
    }

    const { grid, errors } = window.CrosswordValidator.buildAndValidatePuzzle(puzzle);
    if (errors.length > 0) {
      rootEl.innerHTML = `<div class="cw-error">교차 검증 실패:<br>${errors.join('<br>')}</div>`;
      return;
    }

    const validIds = new Set(puzzle.clues.map((c) => c.id));
    const savedRaw = (window.ArchiveStorage && window.ArchiveStorage.getProgress('crossword')) || [];
    const saved = new Set(savedRaw.filter((id) => validIds.has(id)));

    const state = {
      selectedClueId: puzzle.clues[0].id,
      drafts: {},
      boardChars: {},
      solvedClues: saved,
      zoom: 1,
      shouldScrollClue: false,
      tmi: '단어를 선택하고 정답을 입력해 보세요. (오답은 판에 표시되지 않습니다.)'
    };

    puzzle.clues.forEach((clue) => {
      if (!state.solvedClues.has(clue.id)) return;
      [...clue.answer].forEach((ch, idx) => {
        const r = clue.dir === 'across' ? clue.row : clue.row + idx;
        const c = clue.dir === 'across' ? clue.col + idx : clue.col;
        state.boardChars[`${r},${c}`] = ch;
      });
    });

    function keyOf(r, c) {
      return `${r},${c}`;
    }

    function getClue(id) {
      return puzzle.clues.find((item) => item.id === id) || puzzle.clues[0];
    }

    function getClueCells(clue) {
      return [...clue.answer].map((_, i) => ({
        r: clue.dir === 'across' ? clue.row : clue.row + i,
        c: clue.dir === 'across' ? clue.col + i : clue.col
      }));
    }

    function scrollClueListToActive() {
      const listEl = currentRoot?.querySelector('.cw-clues');
      const activeEl = listEl?.querySelector('li.active');
      if (!listEl || !activeEl) return;

      const listRect = listEl.getBoundingClientRect();
      const itemRect = activeEl.getBoundingClientRect();
      const topDelta = itemRect.top - listRect.top;
      const bottomDelta = itemRect.bottom - listRect.bottom;

      if (topDelta < 0) {
        listEl.scrollTop += topDelta - 6;
      } else if (bottomDelta > 0) {
        listEl.scrollTop += bottomDelta + 6;
      }
    }

    function checkCurrentClue() {
      const clue = getClue(state.selectedClueId);
      const typed = (state.drafts[clue.id] || '').trim();
      if (typed === clue.answer) {
        state.solvedClues.add(clue.id);
        delete state.drafts[clue.id];
        getClueCells(clue).forEach(({ r, c }, idx) => {
          state.boardChars[keyOf(r, c)] = [...clue.answer][idx];
        });
        state.tmi = `[정답 · ${clue.answer}] ${clue.tmi}`;
        syncStorage(state.solvedClues);
      } else {
        state.tmi = `오답입니다. 왼쪽 판에는 반영되지 않습니다. (${[...clue.answer].length}글자 다시 시도)`;
      }
      render();
    }

    function clearCurrentClue() {
      const clue = getClue(state.selectedClueId);
      delete state.drafts[clue.id];
      state.tmi = `${clue.id} 입력칸을 비웠습니다.`;
      render();
    }

    function render() {
      if (!currentRoot) return;
      const prevListEl = currentRoot.querySelector('.cw-clues');
      const prevScrollTop = prevListEl ? prevListEl.scrollTop : 0;

      const activeClue = getClue(state.selectedClueId);
      const activeCoords = new Set(getClueCells(activeClue).map(({ r, c }) => keyOf(r, c)));
      const currentDraft = state.solvedClues.has(activeClue.id)
        ? activeClue.answer
        : (state.drafts[activeClue.id] || '');

      const scaleStyle = state.zoom === 'fit'
        ? 'width:100%;transform:none;'
        : `transform:scale(${state.zoom});transform-origin:top left;`;

      currentRoot.innerHTML = `
        <section class="cw-wrap">
          <header class="cw-top">
            <div>
              <strong>${puzzle.title}</strong>
              <span>정답 ${state.solvedClues.size} / ${puzzle.clues.length}</span>
            </div>
            <div class="cw-zoom">
              ${ZOOM_STEPS.map((z) => `<button type="button" data-zoom="${z}" class="${state.zoom === z ? 'active' : ''}">${Math.round(z * 100)}%</button>`).join('')}
              <button type="button" data-zoom="fit" class="${state.zoom === 'fit' ? 'active' : ''}">FIT</button>
            </div>
          </header>

          <div class="cw-focus">
            <span class="cw-badge">${activeClue.id} · ${activeClue.category} (${[...activeClue.answer].length}자)</span>
            <p>${activeClue.clue}</p>
          </div>

          <div class="cw-main">
            <div class="cw-viewport">
              <div class="cw-grid" style="${scaleStyle}">
                ${grid.flat().map((cell) => {
                  if (cell.blocked) return `<div class="cw-cell blocked"></div>`;
                  const k = keyOf(cell.row, cell.col);
                  const val = state.boardChars[k] || '';
                  const isActive = activeCoords.has(k);
                  const isSolved =
                    (cell.acrossId && state.solvedClues.has(cell.acrossId)) ||
                    (cell.downId && state.solvedClues.has(cell.downId));
                  const label = cell.numbers.length ? cell.numbers.join('/') : '';
                  return `
                    <button type="button" class="cw-cell ${isActive ? 'active' : ''} ${isSolved ? 'solved' : ''}" data-r="${cell.row}" data-c="${cell.col}">
                      ${label ? `<small>${label}</small>` : ''}
                      <span>${val}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <aside class="cw-panel">
              <div class="cw-input-row">
                <input id="cwWordInput" type="text" maxlength="${[...activeClue.answer].length}" value="${currentDraft}" placeholder="${[...activeClue.answer].length}글자 입력" />
                <button type="button" id="cwSubmit">확인</button>
              </div>
              <div class="cw-actions">
                <button type="button" id="cwClear">지우기</button>
              </div>
              <div class="cw-tmi">${state.tmi}</div>
              <ul class="cw-clues">
                ${puzzle.clues.map((c) => `
                  <li data-clue="${c.id}" class="${c.id === activeClue.id ? 'active' : ''} ${state.solvedClues.has(c.id) ? 'solved' : ''}">
                    <strong>${c.id}</strong> [${c.category}] ${c.clue}
                  </li>
                `).join('')}
              </ul>
            </aside>
          </div>
        </section>
      `;

      const newListEl = currentRoot.querySelector('.cw-clues');
      if (newListEl) {
        newListEl.scrollTop = prevScrollTop;
      }
      if (state.shouldScrollClue) {
        scrollClueListToActive();
        state.shouldScrollClue = false;
      }

      currentRoot.querySelectorAll('[data-zoom]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.zoom;
          state.zoom = val === 'fit' ? 'fit' : Number(val);
          render();
        });
      });

      currentRoot.querySelectorAll('.cw-cell:not(.blocked)').forEach((cellEl) => {
        cellEl.addEventListener('click', () => {
          const r = Number(cellEl.dataset.r);
          const c = Number(cellEl.dataset.c);
          const cell = grid[r][c];
          const current = getClue(state.selectedClueId);
          if (cell.acrossId && cell.downId && current.id === cell.acrossId) {
            state.selectedClueId = cell.downId;
          } else {
            state.selectedClueId = cell.acrossId || cell.downId || state.selectedClueId;
          }
          state.shouldScrollClue = true;
          render();
        });
      });

      currentRoot.querySelectorAll('[data-clue]').forEach((li) => {
        li.addEventListener('click', () => {
          state.selectedClueId = li.dataset.clue;
          state.shouldScrollClue = false;
          render();
        });
      });

      const inputEl = currentRoot.querySelector('#cwWordInput');
      inputEl?.addEventListener('input', (e) => {
        state.drafts[activeClue.id] = e.target.value;
      });
      inputEl?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          checkCurrentClue();
        }
      });

      currentRoot.querySelector('#cwSubmit')?.addEventListener('click', checkCurrentClue);
      currentRoot.querySelector('#cwClear')?.addEventListener('click', clearCurrentClue);
    }

    render();
  }

  function unmount() {
    if (currentRoot) {
      currentRoot.innerHTML = '';
      currentRoot = null;
    }
  }

  window.GameModules = window.GameModules || {};
  window.GameModules.crossword = { mount, unmount };
})();