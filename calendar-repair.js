// Repair the bundled calendar after the legacy puzzle overrides were consolidated.
(() => {
  // The bundled list accidentally retained Boxing Day as an extra door. Remove
  // it, then restore stable 1–31 day numbers before the calendar is rendered.
  const staleBoxingDay = PUZZLES.findIndex((puzzle) => /Boxing Day/i.test(puzzle.title || ''));
  if (staleBoxingDay !== -1) PUZZLES.splice(staleBoxingDay, 1);
  PUZZLES.length = Math.min(PUZZLES.length, 31);
  PUZZLES.forEach((puzzle, index) => { puzzle.day = index + 1; });

  // Keep the intended New Year’s translation puzzle rather than the old tundra
  // question that was brought back in the bundled list.
  Object.assign(PUZZLES[27], {
    type: 'logic',
    title: 'Auld Lang Syne',
    prompt: 'What does the traditional New Year’s Scottish phrase “Auld Lang Syne” mean in English?',
    answer: 'Old long since',
    hint: 'The phrase refers to times long ago and memories of the past.',
    fact: '“Auld Lang Syne” is commonly rendered as “old long since,” or more naturally, “days gone by.”'
  });

  // Restore the personal Christmas message as the 25th door.
  Object.assign(PUZZLES[24], {
    type: 'greeting',
    title: 'Merry Christmas!',
    prompt: '🎄 Merry Christmas, Donny! 🎄',
    answer: 'solved',
    hint: '',
    fact: 'Wishing you a joyful Christmas!'
  });

  // Use one genuinely solvable Unblock Me board for both sleigh doors. The
  // three vertical blockers can each slide upward, opening the target’s lane.
  const solvableTrafficLayout = () => [
    { id: 'target', label: '🛷', row: 2, col: 0, len: 2, axis: 'h', target: true },
    { id: 'A', label: 'A', row: 1, col: 2, len: 2, axis: 'v' },
    { id: 'B', label: 'B', row: 1, col: 3, len: 2, axis: 'v' },
    { id: 'C', label: 'C', row: 1, col: 4, len: 2, axis: 'v' }
  ];
  TRAFFIC_LAYOUTS[6] = solvableTrafficLayout();
  TRAFFIC_LAYOUTS[26] = solvableTrafficLayout();
  for (const day of [6, 26]) {
    Object.assign(PUZZLES[day - 1], {
      type: 'traffic',
      title: 'Santa’s Sleigh Traffic Jam',
      prompt: 'Slide the blockers out of the way, then guide Santa’s sleigh through the exit on the right.',
      answer: 'solved',
      hint: 'The three vertical vehicles can slide up to clear the sleigh’s row.',
      fact: 'In an Unblock Me puzzle, every vehicle moves only along its own row or column.'
    });
  }

  const previousRenderCalendar = renderCalendar;
  renderCalendar = function () {
    previousRenderCalendar();
    // Guard against accidental extra doors in stale browser/script caches.
    while (calendar.children.length > 31) calendar.lastElementChild.remove();
  };

  const previousRenderGame = renderGame;
  renderGame = function () {
    if (activePuzzle?.type === 'greeting') {
      gameArea.replaceChildren();
      const message = document.createElement('p');
      message.className = 'christmas-greeting';
      message.setAttribute('role', 'status');
      message.textContent = activePuzzle.prompt;
      gameArea.appendChild(message);
      $('hint-button').hidden = true;
      const submit = $('submit-button');
      submit.hidden = false;
      submit.textContent = 'Continue';
      return;
    }
    $('hint-button').hidden = false;
    $('submit-button').hidden = false;
    $('submit-button').textContent = 'Check answer';
    previousRenderGame();
  };

  const previousCheckAnswer = checkAnswer;
  checkAnswer = function () {
    if (activePuzzle?.type === 'greeting') {
      completePuzzle('Merry Christmas!');
      return;
    }
    previousCheckAnswer();
  };

  // Re-render now that the repaired 31-day puzzle list is in place.
  renderCalendar();
})();
