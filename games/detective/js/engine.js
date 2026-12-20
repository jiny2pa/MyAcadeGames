window.DetectiveEngine = {
  checkHit(clickXPercent, clickYPercent, clues, foundIds) {
    for (const clue of clues) {
      if (foundIds.includes(clue.id)) continue;
      const dx = clickXPercent - clue.x;
      const dy = clickYPercent - clue.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= (clue.radius || 10.5)) {
        return clue;
      }
    }
    return null;
  },

  getNextHint(clues, foundIds) {
    const remaining = clues.filter(c => !foundIds.includes(c.id));
    if (remaining.length === 0) return null;
    return remaining[0];
  },

  gradeQuizzes(quizzes, userAnswers) {
    let allCorrect = true;
    const results = quizzes.map((q, idx) => {
      const ans = userAnswers[idx];
      let correct = false;
      if (q.type === 'text') {
        const normalizedUser = String(ans || '').replace(/[:\s-]/g, '').toUpperCase();
        const normalizedTarget = String(q.answerText || '').replace(/[:\s-]/g, '').toUpperCase();
        correct = normalizedUser === normalizedTarget && normalizedTarget.length > 0;
      } else if (q.type === 'matrix') {
        const pairs = q.answerPairs || {};
        const rowKeys = Object.keys(pairs);
        if (ans && typeof ans === 'object' && rowKeys.length > 0) {
          correct = rowKeys.every(r => {
            const targetCol = pairs[r];
            const oCols = (q.cols || []).filter(c => ans[`${r}__${c}`] === 'O');
            return oCols.length === 1 && oCols[0] === targetCol;
          });
        } else {
          correct = false;
        }
      } else {
        correct = ans === q.answerIndex;
      }
      if (!correct) allCorrect = false;
      return { correct, explanation: q.explanation };
    });
    return { allCorrect, results };
  },

  getDetectiveRank(solvedCount) {
    if (solvedCount >= 6) return '👑 전설의 명탐정';
    if (solvedCount >= 4) return '🏆 명탐정 (Master)';
    if (solvedCount >= 2) return '🎖️ 수석 수사관';
    if (solvedCount >= 1) return '🔍 공인 탐정';
    return '🔰 견습 탐정';
  }
};
