window.GameModules = window.GameModules || {};
window.GameModules['detective'] = (function () {
  let rootEl = null;
  let baseDir = 'games/detective';
  let loadedCases = {};
  let titleClickCount = 0;

  let state = {
    currentCaseId: null,
    step: 1,
    foundClues: [],
    quizAnswers: {},
    selectedCulprit: null,
    selectedKeyClue: null,
    solvedCases: [],
    debugMode: false,
    hintText: '',
    autoCrossMatrix: true,
    accusationChecked: false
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
    window.ArchiveStorage.saveProgress('detective', state.solvedCases);
    updateHeaderStatus();
    if (window.ArchivePortal) window.ArchivePortal.refreshSummary();
  }

  function updateHeaderStatus() {
    if (!rootEl) return;
    const total = (window.CASE_MANIFEST || []).length;
    const count = state.solvedCases.length;
    const rankEl = rootEl.querySelector('#rank-badge');
    const progEl = rootEl.querySelector('#progress-summary');
    if (rankEl) rankEl.textContent = window.DetectiveEngine.getDetectiveRank(count);
    if (progEl) progEl.textContent = `해결: ${count} / ${total}`;
  }

  function toggleCaseSolvedStamp(caseId) {
    if (state.solvedCases.includes(caseId)) {
      state.solvedCases = state.solvedCases.filter(id => id !== caseId);
    } else {
      state.solvedCases.push(caseId);
    }
    saveProgress();
    renderTabs();
    if (loadedCases[caseId]) renderCurrentStep(loadedCases[caseId]);
  }

  async function loadCaseScript(caseMeta) {
    if (loadedCases[caseMeta.id]) return loadedCases[caseMeta.id];
    await loadScriptOnce(`${baseDir}/${caseMeta.file}`);
    loadedCases[caseMeta.id] = window.CASE_DATA[caseMeta.id];
    return loadedCases[caseMeta.id];
  }

  function renderTabs() {
    if (!rootEl) return;
    const tabsEl = rootEl.querySelector('#case-tabs');
    tabsEl.innerHTML = '';
    (window.CASE_MANIFEST || []).forEach(meta => {
      const btn = document.createElement('button');
      btn.className = 'case-tab' +
        (meta.id === state.currentCaseId ? ' active' : '') +
        (state.solvedCases.includes(meta.id) ? ' solved' : '');
      btn.textContent = `${meta.episode}. ${meta.shortTitle}`;
      btn.onclick = () => selectCase(meta.id);
      tabsEl.appendChild(btn);
    });
  }

  async function selectCase(caseId) {
    const meta = window.CASE_MANIFEST.find(m => m.id === caseId) || window.CASE_MANIFEST[0];
    state.currentCaseId = meta.id;
    state.step = 1;
    state.foundClues = [];
    state.quizAnswers = {};
    state.selectedCulprit = null;
    state.selectedKeyClue = null;
    state.accusationChecked = false;
    state.hintText = '';
    renderTabs();

    const container = rootEl.querySelector('#game-container');
    container.innerHTML = '<div class="loading-box">사건 파일을 불러오는 중입니다...</div>';
    const caseData = await loadCaseScript(meta);
    renderCurrentStep(caseData);
  }

  function renderStepBar(caseData) {
    const steps = ['1. 사건 브리핑', '2. 현장 단서 찾기', '3. 심층 추리 검증', '4. 진범·증거 지목'];
    const totalClues = caseData ? caseData.clues.length : 0;
    const allCluesFound = state.foundClues.length >= totalClues;
    const isAlreadySolved = caseData && state.solvedCases.includes(caseData.id);

    return `<div class="step-bar">
      ${steps.map((label, i) => {
        const num = i + 1;
        const cls = num === state.step ? 'active' : (num < state.step ? 'done' : '');
        // Allow immediate click to Step 1 or Step 2; allow Step 3/4 once clues are found (or case already solved)
        const unlocked = (num <= 2) || allCluesFound || isAlreadySolved;
        return `<button type="button" class="step-pill ${cls} ${unlocked ? 'clickable' : 'locked'}" data-step-nav="${num}" ${unlocked ? '' : 'disabled title="현장 단서를 모두 찾은 뒤 이동할 수 있습니다"'}>${label}</button>`;
      }).join('')}
    </div>`;
  }

  function renderCurrentStep(caseData) {
    if (!rootEl) return;
    const container = rootEl.querySelector('#game-container');
    const isAlreadySolved = state.solvedCases.includes(caseData.id);
    const imgSrc = caseData.image.startsWith('http') ? caseData.image : `${baseDir}/${caseData.image}`;

    if (state.step === 1) {
      container.innerHTML = `
        ${renderStepBar(caseData)}
        <div class="case-header-card">
          <div class="header-top-flex">
            <div>
              <div class="case-meta">${caseData.episodeLabel} · 난이도 ${caseData.difficulty}</div>
              <h2 class="case-title">${caseData.title}</h2>
            </div>
            <button class="stamp-toggle-btn ${isAlreadySolved ? 'stamped' : ''}" id="btn-toggle-stamp">
              ${isAlreadySolved ? '✓ 해결 완료됨 (해제)' : '📌 이미 푼 사건 완료 도장 찍기'}
            </button>
          </div>
          <p class="case-story">${caseData.briefing}</p>
        </div>
        <h3>용의자 (${caseData.suspects.length}명) 및 알리바이 진술</h3>
        <div class="suspects-grid">
          ${caseData.suspects.map(s => `
            <div class="suspect-card">
              <div class="suspect-name">${s.name}</div>
              <div class="suspect-role">${s.role}</div>
              <div class="suspect-alibi">"${s.alibi}"</div>
            </div>
          `).join('')}
        </div>
        <div class="action-row">
          <span></span>
          <button class="btn btn-primary" id="btn-to-step2">현장 검증 시작하기 →</button>
        </div>
      `;
      container.querySelector('#btn-toggle-stamp').onclick = () => toggleCaseSolvedStamp(caseData.id);
      container.querySelector('#btn-to-step2').onclick = () => { state.step = 2; renderCurrentStep(caseData); };
    } else if (state.step === 2) {
      const totalClues = caseData.clues.length;
      const foundCount = state.foundClues.length;
      const allFound = foundCount >= totalClues;

      container.innerHTML = `
        ${renderStepBar(caseData)}
        <div class="scene-toolbar">
          <div class="clue-counter">발견한 현장 단서: ${foundCount} / ${totalClues} ${caseData.hasDecoys ? '(※ 무관한 미끼 단서 포함)' : ''}</div>
          <div><button class="btn btn-secondary" id="btn-hint">🔍 돋보기 힌트</button></div>
        </div>
        ${state.hintText ? `<div class="feedback-banner success" style="margin-bottom:12px;">💡 <strong>힌트:</strong> ${state.hintText}</div>` : ''}
        <div class="scene-wrapper" id="scene-wrapper">
          <img src="${imgSrc}" alt="${caseData.title}" id="scene-img" />
          ${caseData.clues.filter(c => state.foundClues.includes(c.id)).map(c => `
            <div class="clue-marker" style="left:${c.x}%; top:${c.y}%;" title="${c.name}"></div>
          `).join('')}
        </div>
        <div class="clue-list">
          ${caseData.clues.map(c => {
            const isFound = state.foundClues.includes(c.id);
            return `<div class="clue-item ${isFound ? 'found' : ''}">
              <div class="clue-item-title">${isFound ? '✓ ' + c.name : '❓ 미발견 흔적'}</div>
              <div>${isFound ? c.description : '현장 그림에서 의심스러운 흔적을 클릭하세요.'}</div>
            </div>`;
          }).join('')}
        </div>
        <div class="action-row">
          <button class="btn btn-secondary" id="btn-back-1">← 브리핑 다시 보기</button>
          <button class="btn btn-primary" id="btn-to-step3" ${allFound ? '' : 'disabled style="opacity:0.5;cursor:not-allowed;"'}>
            ${allFound ? '수사 수첩(추리 검증)으로 →' : `모든 흔적을 확보하세요 (${foundCount}/${totalClues})`}
          </button>
        </div>
      `;

      const wrapper = container.querySelector('#scene-wrapper');
      wrapper.onclick = (e) => {
        const rect = wrapper.getBoundingClientRect();
        const xPct = Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(1));
        const yPct = Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(1));
        if (state.debugMode) showDebugToast(`x: ${xPct}, y: ${yPct}`);

        const hit = window.DetectiveEngine.checkHit(xPct, yPct, caseData.clues, state.foundClues);
        if (hit) {
          state.foundClues.push(hit.id);
          state.hintText = '';
          renderCurrentStep(caseData);
        } else {
          const ripple = document.createElement('div');
          ripple.className = 'miss-ripple';
          ripple.style.left = xPct + '%';
          ripple.style.top = yPct + '%';
          wrapper.appendChild(ripple);
          setTimeout(() => ripple.remove(), 500);
        }
      };

      container.querySelector('#btn-hint').onclick = () => {
        const next = window.DetectiveEngine.getNextHint(caseData.clues, state.foundClues);
        state.hintText = next ? next.hint : '모든 흔적을 이미 찾았습니다!';
        renderCurrentStep(caseData);
      };
      container.querySelector('#btn-back-1').onclick = () => { state.step = 1; renderCurrentStep(caseData); };
      if (allFound) {
        container.querySelector('#btn-to-step3').onclick = () => { state.step = 3; renderCurrentStep(caseData); };
      }
    } else if (state.step === 3) {
      container.innerHTML = `
        ${renderStepBar(caseData)}
        <h2 style="margin-bottom:14px;">수사 수첩: 단서 분석 및 시간차 추리</h2>
        ${caseData.quizzes.map((q, qIdx) => `
          <div class="quiz-card">
            <div class="quiz-q">Q${qIdx + 1}. ${q.question}</div>
            ${q.type === 'text' ? `
              <input type="text" class="text-answer-input" data-q="${qIdx}" value="${state.quizAnswers[qIdx] || ''}" placeholder="${q.placeholder || '정답을 직접 입력하세요'}" />
            ` : q.type === 'matrix' ? `
              <div class="matrix-clues">
                ${(q.clues || []).map(cl => `<div class="matrix-clue-line">• ${cl}</div>`).join('')}
              </div>
              <div class="matrix-toolbar">
                <label class="matrix-auto-label">
                  <input type="checkbox" class="matrix-auto-toggle" ${state.autoCrossMatrix ? 'checked' : ''} />
                  <strong>O 선택 시 같은 가로·세로줄 자동 X 소거</strong>
                </label>
                <button type="button" class="btn-mini matrix-reset-btn" data-q="${qIdx}">표 초기화</button>
              </div>
              <div class="matrix-scroll">
                <table class="logic-matrix">
                  <thead>
                    <tr>
                      <th class="matrix-corner">인물 \\ 물품</th>
                      ${(q.cols || []).map(col => `<th>${col}</th>`).join('')}
                    </tr>
                  </thead>
                  <tbody>
                    ${(q.rows || []).map(row => `
                      <tr>
                        <th class="matrix-row-head">${row}</th>
                        ${(q.cols || []).map(col => {
                          const grid = state.quizAnswers[qIdx] || {};
                          const val = grid[`${row}__${col}`] || '';
                          const cls = val === 'O' ? 'mark-o' : (val === 'X' ? 'mark-x' : '');
                          return `<td><button type="button" class="matrix-cell ${cls}" data-q="${qIdx}" data-r="${row}" data-c="${col}">${val || '·'}</button></td>`;
                        }).join('')}
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
              <div class="matrix-hint-small">※ 칸을 터치할 때마다 빈칸 → <strong>O</strong> → <strong>X</strong> → 빈칸 순서로 바뀝니다.</div>
            ` : `
              <div class="options-list">
                ${q.options.map((opt, oIdx) => `
                  <button class="option-btn ${state.quizAnswers[qIdx] === oIdx ? 'selected' : ''}" data-q="${qIdx}" data-o="${oIdx}">
                    ${opt}
                  </button>
                `).join('')}
              </div>
            `}
          </div>
        `).join('')}
        <div id="quiz-feedback"></div>
        <div class="action-row">
          <button class="btn btn-secondary" id="btn-back-2">← 현장 그림 다시 보기</button>
          <button class="btn btn-primary" id="btn-check-quiz">추리 검증하기 →</button>
        </div>
      `;

      container.querySelectorAll('.option-btn').forEach(btn => {
        btn.onclick = () => {
          state.quizAnswers[Number(btn.dataset.q)] = Number(btn.dataset.o);
          renderCurrentStep(caseData);
        };
      });
      container.querySelectorAll('.text-answer-input').forEach(inp => {
        inp.oninput = (e) => { state.quizAnswers[Number(inp.dataset.q)] = e.target.value; };
      });
      container.querySelectorAll('.matrix-auto-toggle').forEach(chk => {
        chk.onchange = (e) => { state.autoCrossMatrix = Boolean(e.target.checked); };
      });
      container.querySelectorAll('.matrix-reset-btn').forEach(btn => {
        btn.onclick = () => {
          state.quizAnswers[Number(btn.dataset.q)] = {};
          renderCurrentStep(caseData);
        };
      });
      container.querySelectorAll('.matrix-cell').forEach(cell => {
        cell.onclick = () => {
          const qIdx = Number(cell.dataset.q);
          const qObj = caseData.quizzes[qIdx];
          const r = cell.dataset.r;
          const c = cell.dataset.c;
          if (!state.quizAnswers[qIdx] || typeof state.quizAnswers[qIdx] !== 'object') {
            state.quizAnswers[qIdx] = {};
          }
          const grid = state.quizAnswers[qIdx];
          const key = `${r}__${c}`;
          const cur = grid[key] || '';
          const next = cur === '' ? 'O' : (cur === 'O' ? 'X' : '');
          grid[key] = next;
          if (next === 'O' && state.autoCrossMatrix) {
            (qObj.cols || []).forEach(cc => { if (cc !== c && !grid[`${r}__${cc}`]) grid[`${r}__${cc}`] = 'X'; });
            (qObj.rows || []).forEach(rr => { if (rr !== r && !grid[`${rr}__${c}`]) grid[`${rr}__${c}`] = 'X'; });
          }
          renderCurrentStep(caseData);
        };
      });
      container.querySelector('#btn-back-2').onclick = () => { state.step = 2; renderCurrentStep(caseData); };
      container.querySelector('#btn-check-quiz').onclick = () => {
        const { allCorrect, results } = window.DetectiveEngine.gradeQuizzes(caseData.quizzes, state.quizAnswers);
        const fb = container.querySelector('#quiz-feedback');
        if (allCorrect) {
          state.step = 4;
          renderCurrentStep(caseData);
        } else {
          fb.innerHTML = `<div class="feedback-banner error">
            <strong>추리에 빈틈이 있습니다. 다시 계산·검토해 보세요.</strong><br/>
            ${results.map((r, i) => `• Q${i + 1}: ${r.correct ? '정답입니다.' : r.explanation}`).join('<br/>')}
          </div>`;
        }
      };
    } else if (state.step === 4) {
      const requireKeyClue = Boolean(caseData.keyClueId);
      const culpritMatch = state.selectedCulprit === caseData.culpritId;
      const clueMatch = !requireKeyClue || (state.selectedKeyClue === caseData.keyClueId);
      const isSolved = state.accusationChecked && culpritMatch && clueMatch;

      const manifest = window.CASE_MANIFEST || [];
      const curIdx = manifest.findIndex(m => m.id === caseData.id);
      const nextCase = manifest[curIdx + 1];

      container.innerHTML = `
        ${renderStepBar(caseData)}
        <div class="case-header-card">
          <h2 class="case-title">최종 고발: 진범과 결정적 증거 지목</h2>
          <p class="case-story">${requireKeyClue
            ? '미끼(함정) 단서에 속지 말고, <strong>진범</strong>과 범행을 입증하는 <strong>결정적 핵심 증거 1개</strong>를 동시에 지목하십시오.'
            : '수집한 단서와 알리바이를 종합하여 이 사건의 진범을 지목하십시오.'}</p>
        </div>
        <div class="${requireKeyClue ? 'accusation-panel' : ''}">
          <div class="acc-box">
            <h4>1. 진범 지목</h4>
            ${caseData.suspects.map(s => `
              <div class="acc-choice ${state.selectedCulprit === s.id ? 'selected' : ''}" data-culprit="${s.id}">
                <strong>${s.name}</strong> (${s.role})
              </div>
            `).join('')}
          </div>
          ${requireKeyClue ? `
            <div class="acc-box">
              <h4>2. 결정적 핵심 증거 (미끼 단서 제외)</h4>
              ${caseData.clues.map(c => `
                <div class="acc-choice ${state.selectedKeyClue === c.id ? 'selected' : ''}" data-clue="${c.id}">
                  <strong>${c.name}</strong>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
        <div class="action-row">
          <button class="btn btn-secondary" id="btn-back-3">← 이전 단계</button>
          <button class="btn btn-primary" id="btn-submit-accusation">최종 추리 제출하기</button>
        </div>
        <div id="accusation-feedback">
          ${state.accusationChecked ? (isSolved ? `
            <div class="feedback-banner success">
              <h3>🎉 사건 완전 해결! 명탐정의 추리력입니다.</h3>
              <p style="margin-top:8px;">${caseData.resolution}</p>
              ${nextCase ? `<div style="margin-top:14px;"><button class="btn btn-primary" id="btn-next-case">다음 사건으로: ${nextCase.shortTitle} →</button></div>` : ''}
            </div>
          ` : `
            <div class="feedback-banner error">
              <strong>추리가 빗나갔습니다!</strong> ${!culpritMatch ? '지목한 용의자의 알리바이를 다시 확인하세요.' : '범인은 맞았지만 선택한 증거가 미끼(함정)이거나 결정적이지 않습니다.'}
            </div>
          `) : ''}
        </div>
      `;

      container.querySelectorAll('[data-culprit]').forEach(el => {
        el.onclick = () => { state.selectedCulprit = el.dataset.culprit; state.accusationChecked = false; renderCurrentStep(caseData); };
      });
      container.querySelectorAll('[data-clue]').forEach(el => {
        el.onclick = () => { state.selectedKeyClue = el.dataset.clue; state.accusationChecked = false; renderCurrentStep(caseData); };
      });
      container.querySelector('#btn-back-3').onclick = () => { state.step = 3; renderCurrentStep(caseData); };
      container.querySelector('#btn-submit-accusation').onclick = () => {
        if (!state.selectedCulprit || (requireKeyClue && !state.selectedKeyClue)) {
          alert('진범과 결정적 증거를 모두 선택해 주세요.');
          return;
        }
        state.accusationChecked = true;
        if (state.selectedCulprit === caseData.culpritId && (!requireKeyClue || state.selectedKeyClue === caseData.keyClueId)) {
          if (!state.solvedCases.includes(caseData.id)) {
            state.solvedCases.push(caseData.id);
            saveProgress();
            renderTabs();
          }
        }
        renderCurrentStep(caseData);
      };
      const nextBtn = container.querySelector('#btn-next-case');
      if (nextBtn && nextCase) nextBtn.onclick = () => selectCase(nextCase.id);
    }

    container.querySelectorAll('[data-step-nav]').forEach(btn => {
      btn.onclick = () => {
        const targetStep = Number(btn.dataset.stepNav);
        if (targetStep && targetStep !== state.step) {
          state.step = targetStep;
          renderCurrentStep(caseData);
        }
      };
    });
  }

  function showDebugToast(text) {
    let toast = document.querySelector('.debug-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'debug-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = `[좌표 모드] ${text}`;
  }

  async function mount(hostEl, moduleBaseDir) {
    baseDir = moduleBaseDir || 'games/detective';
    rootEl = document.createElement('div');
    rootEl.className = 'detective-scope';
    rootEl.innerHTML = `
      <div class="notebook-shell">
        <header class="top-header">
          <div class="brand-area">
            <span class="badge">DETECTIVE CASEBOOK · MASTER EDITION</span>
            <h1 id="app-title" title="5번 연속 클릭 시 좌표 확인 모드 전환">미스터리 사건 수첩</h1>
          </div>
          <div class="header-status">
            <div class="rank-badge" id="rank-badge">🏅 견습 탐정</div>
            <div class="progress-summary" id="progress-summary">해결: 0 / 0</div>
          </div>
        </header>
        <nav class="case-tabs" id="case-tabs" aria-label="사건 목록"></nav>
        <main id="game-container" class="game-container">
          <div class="loading-box">사건 파일을 불러오는 중입니다...</div>
        </main>
      </div>
    `;
    hostEl.innerHTML = '';
    hostEl.appendChild(rootEl);

    await loadScriptOnce(`${baseDir}/data/manifest.js`);
    await loadScriptOnce(`${baseDir}/js/engine.js`);

    state.solvedCases = window.ArchiveStorage.getProgress('detective');
    updateHeaderStatus();

    rootEl.querySelector('#app-title').onclick = () => {
      titleClickCount++;
      if (titleClickCount >= 5) {
        state.debugMode = !state.debugMode;
        titleClickCount = 0;
        showDebugToast(state.debugMode ? 'ON (그림 클릭 시 좌표 표시)' : 'OFF');
      }
    };

    if (window.CASE_MANIFEST && window.CASE_MANIFEST.length > 0) {
      await selectCase(window.CASE_MANIFEST[0].id);
    }
  }

  function unmount() {
    if (rootEl) {
      rootEl.remove();
      rootEl = null;
    }
  }

  return { mount, unmount };
})();
