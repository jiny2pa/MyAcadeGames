window.ArchiveStorage = (function () {
  const KEYS = {
    detective: 'mystery_notebook_master_v1',
    ciphermaze: 'cipher_maze_master_v1',
    prince: 'prince_platformer_master_v1',
    crossword: 'crossword_master_v1'
  };
  const LEGACY = {
    detective: ['mystery_notebook_progress_v1', 'detective_game_progress_v1'],
    ciphermaze: ['cipher_maze_v2_progress', 'cipher_maze_progress_v1']
  };

  function getProgress(genreId) {
    const key = KEYS[genreId] || `archive_${genreId}_v1`;
    const merged = new Set();
    try {
      const main = JSON.parse(localStorage.getItem(key));
      if (main && Array.isArray(main.completedIds)) {
        main.completedIds.forEach(id => merged.add(id));
      }
      // Backward-compatible field names
      if (main && Array.isArray(main.solvedCases)) {
        main.solvedCases.forEach(id => merged.add(id));
      }
      if (main && Array.isArray(main.clearedStages)) {
        main.clearedStages.forEach(id => merged.add(id));
      }
    } catch (e) {}

    (LEGACY[genreId] || []).forEach(lk => {
      try {
        const old = JSON.parse(localStorage.getItem(lk));
        const arr = old && (old.completedIds || old.solvedCases || old.clearedStages);
        if (Array.isArray(arr)) arr.forEach(id => merged.add(id));
      } catch (e) {}
    });

    const list = Array.from(merged);
    saveProgress(genreId, list);
    return list;
  }

  function saveProgress(genreId, completedIds) {
    const key = KEYS[genreId] || `archive_${genreId}_v1`;
    const payload = {
      completedIds: completedIds,
      solvedCases: completedIds,
      clearedStages: completedIds,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(key, JSON.stringify(payload));
  }

  function exportAll(registry) {
    const snapshot = {};
    (registry || []).forEach(g => {
      snapshot[g.id] = getProgress(g.id);
    });
    return btoa(unescape(encodeURIComponent(JSON.stringify(snapshot))));
  }

  function importAll(code, registry) {
    const decoded = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
    if (typeof decoded !== 'object' || decoded === null) throw new Error('Invalid format');
    (registry || []).forEach(g => {
      if (Array.isArray(decoded[g.id])) {
        const merged = Array.from(new Set([...getProgress(g.id), ...decoded[g.id]]));
        saveProgress(g.id, merged);
      }
    });
  }

  return { getProgress, saveProgress, exportAll, importAll };
})();