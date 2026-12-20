(function () {
  function buildAndValidatePuzzle(puzzle) {
    const size = Number(puzzle.size || 10);
    const clues = Array.isArray(puzzle.clues) ? puzzle.clues : [];
    const errors = [];

    const grid = Array.from({ length: size }, (_, r) =>
      Array.from({ length: size }, (_, c) => ({
        row: r,
        col: c,
        blocked: true,
        answer: '',
        acrossId: null,
        downId: null,
        owners: [],
        numbers: []
      }))
    );

    const clueMap = new Map();
    for (const clue of clues) {
      if (clueMap.has(clue.id)) {
        errors.push(`중복 문항 ID: ${clue.id}`);
        continue;
      }
      clueMap.set(clue.id, clue);

      const chars = [...clue.answer];
      for (let i = 0; i < chars.length; i++) {
        const r = clue.dir === 'across' ? clue.row : clue.row + i;
        const c = clue.dir === 'across' ? clue.col + i : clue.col;
        if (r < 0 || c < 0 || r >= size || c >= size) {
          errors.push(`${clue.id} 범위 초과 (${r}, ${c})`);
          continue;
        }
        const cell = grid[r][c];
        if (!cell.blocked && cell.answer !== chars[i]) {
          errors.push(`${clue.id} 교차 충돌 (${r}, ${c}): 기존 '${cell.answer}' vs 신규 '${chars[i]}'`);
          continue;
        }
        cell.blocked = false;
        cell.answer = chars[i];
        cell.owners.push(clue.id);
        if (clue.dir === 'across') cell.acrossId = clue.id;
        if (clue.dir === 'down') cell.downId = clue.id;
        if (i === 0 && !cell.numbers.includes(clue.id)) {
          cell.numbers.push(clue.id);
        }
      }
    }

    const adj = new Map();
    clues.forEach((c) => adj.set(c.id, new Set()));
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const ids = grid[r][c].owners;
        if (ids.length >= 2) {
          for (const a of ids) {
            for (const b of ids) {
              if (a !== b) adj.get(a).add(b);
            }
          }
        }
      }
    }

    const isolated = clues.filter((c) => (adj.get(c.id)?.size || 0) === 0).map((c) => c.id);
    if (isolated.length > 0) {
      errors.push(`고립 문항 감지: ${isolated.join(', ')}`);
    }

    if (clues.length > 0) {
      const visited = new Set();
      const queue = [clues[0].id];
      while (queue.length) {
        const cur = queue.shift();
        if (visited.has(cur)) continue;
        visited.add(cur);
        for (const nxt of adj.get(cur) || []) {
          if (!visited.has(nxt)) queue.push(nxt);
        }
      }
      if (visited.size !== clues.length) {
        errors.push(`연결 끊김: ${visited.size}/${clues.length} 연결됨`);
      }
    }

    return { grid, errors };
  }

  window.CrosswordValidator = { buildAndValidatePuzzle };
})();