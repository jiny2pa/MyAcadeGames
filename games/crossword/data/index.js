(function () {
  const chapters = [window.CROSSWORD_CHAPTER_01].filter(Boolean);

  function getChapterById(id) {
    return chapters.find((ch) => ch.id === id) || chapters[0] || null;
  }

  function listChapters() {
    return chapters.map((ch) => ({
      id: ch.id,
      title: ch.title,
      totalClues: Array.isArray(ch.clues) ? ch.clues.length : 0
    }));
  }

  window.CrosswordChapters = {
    chapters,
    getChapterById,
    listChapters
  };
})();