window.MazeEngine = {
  getVisibilityState(r, c, pr, pc, radius, visitedSet, persistentFog) {
    const dist = Math.abs(r - pr) + Math.abs(c - pc);
    if (dist <= radius) return 'visible';
    if (visitedSet.has(`${r},${c}`)) {
      return persistentFog ? 'dim' : 'visible';
    }
    return 'fog';
  },

  findLockAt(locks, r, c) {
    return (locks || []).find(l => l.r === r && l.c === c) || null;
  },

  canStepInto(grid, nr, nc, locks, unlockedIds) {
    if (nr < 0 || nc < 0 || nr >= grid.length || nc >= grid[0].length) {
      return { ok: false };
    }
    const cell = grid[nr][nc];
    if (cell === 1) return { ok: false };

    const lockObj = this.findLockAt(locks, nr, nc);
    if (lockObj && !unlockedIds.includes(lockObj.id)) {
      return { ok: false, blockedByLock: lockObj };
    }
    return { ok: true, lockObj };
  },

  getExplorerRank(clearedCount) {
    if (clearedCount >= 6) return '👑 전설의 미궁 정복자';
    if (clearedCount >= 4) return '🏆 마스터 암호해독가';
    if (clearedCount >= 2) return '🎖️ 수석 미로 탐색가';
    if (clearedCount >= 1) return '🧭 공인 탐색가';
    return '🔰 견습 탐색가';
  }
};
