// Apply the requested calendar content and mini-game corrections after the
// original puzzle data and game enhancements have loaded.
(() => {
  const puzzle = (day) => PUZZLES[day - 1];

  // Day 3: keep the answer out of the title and make the riddle festive.
  Object.assign(puzzle(3), {
    title: 'By the Fireplace',
    prompt: 'I hang near the hearth, ready to be filled with small surprises during the holiday. What am I?',
    answer: 'stocking',
    hint: 'Think of something that might be hung up as a decoration.',
    fact: 'The tradition of hanging Christmas stockings is often linked to stories of gifts left for a family in need.'
  });

  // Day 5: use choices that correspond exactly to the answer, so selecting
  // the correct choice passes the same check as the displayed answer.
  Object.assign(puzzle(5), {
    title: 'The Evergreen in Winter',
    prompt: 'Why do many evergreen trees keep their needles through the cold season?',
    answer: 'Their narrow, waxy needles lose less water',
    options: [
      'Their narrow, waxy needles lose less water',
      'Their needles produce heat from sunlight',
      'Their roots stop taking in water',
      'They replace every needle each week'
    ],
    hint: 'Consider how a small leaf surface helps a plant conserve water.',
    fact: 'Many conifer needles have a waxy outer layer that helps reduce water loss.'
  });

  // Day 6: replace the confusing switch riddle with a clear seasonal puzzle.
  Object.assign(puzzle(6), {
    type: 'logic',
    title: 'Counting the Christmas Lights',
    prompt: 'A string has 5 red bulbs, twice as many green bulbs as red, and 3 blue bulbs. How many bulbs are on the string altogether?',
    answer: '18',
    hint: 'Work out the green bulbs first, then add all three colors.',
    fact: 'LED holiday lights use much less electricity than traditional incandescent bulbs.'
  });

  // Day 9: a completely new, self-contained holiday logic question.
  Object.assign(puzzle(9), {
    type: 'trivia',
    title: 'The Holiday Gift Exchange',
    prompt: 'At a holiday gathering, 5 guests each give one gift to every other guest. How many gifts are given altogether?',
    answer: '20',
    options: ['10', '15', '20', '25'],
    hint: 'Each guest gives to everyone except themselves.',
    fact: 'A group of five people creates twenty directed gift-giving moments when each person gives to the other four.'
  });

  // Day 10: make the scramble longer and less immediately guessable.
  Object.assign(puzzle(10), {
    title: 'A Gift from a Distant Journey',
    prompt: 'Unscramble one of the three gifts traditionally brought by the visitors in the Nativity story.',
    answer: 'FRANKINCENSE',
    hint: 'Look for familiar letter pairs; the answer is a single word.',
    fact: 'Frankincense is an aromatic resin obtained from trees in the genus Boswellia.'
  });

  // Keep scramble hints from spelling out the answer or its defining feature.
  for (const item of PUZZLES) {
    if (item.type === 'scramble') {
      item.hint = 'Every letter is used once. Try grouping letters that commonly appear together.';
    }
  }
  puzzle(10).hint = 'Every letter is used once. Try grouping familiar letter pairs before guessing.';

  const shuffleWord = (word) => {
    const letters = word.replace(/[^a-z]/gi, '').toUpperCase().split('');
    if (letters.length < 2) return letters.join(' ');
    let mixed;
    do {
      mixed = letters.slice();
      for (let i = mixed.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
      }
    } while (mixed.join('') === letters.join(''));
    return mixed.join(' ');
  };
  puzzle(10).scramble = shuffleWord(puzzle(10).answer);

  // Day 24: use a known-valid 4x4 Sudoku solution and matching givens.
  // Its completed rows, columns, and 2x2 boxes all contain 1–4 exactly once.
  const originalRenderSudoku = renderSudoku;
  renderSudoku = function () {
    if (customGame.day !== 24) {
      customGame = {
        day: 24,
        sudoku: [
          [1, 0, 0, 4],
          [0, 4, 1, 0],
          [2, 0, 0, 3],
          [4, 0, 0, 1]
        ],
        traffic: null,
        selectedBlock: 'A'
      };
    }
    const fixed = [
      [true, false, false, true],
      [false, true, true, false],
      [true, false, false, true],
      [true, false, false, true]
    ];
    const grid = document.createElement('div');
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', '4 by 4 Sudoku grid');
    grid.className = 'sudoku-grid';
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(4,minmax(42px,64px));justify-content:center;gap:4px;margin:14px auto;';
    customGame.sudoku.forEach((row, r) => row.forEach((value, c) => {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.textContent = value || '·';
      cell.setAttribute('aria-label', `Row ${r + 1}, column ${c + 1}: ${value || 'empty'}`);
      cell.style.cssText = `aspect-ratio:1;border:1px solid #b8c8bc;border-radius:7px;background:${fixed[r][c] ? '#e5eee7' : '#fff'};color:#143627;font-size:1.2rem;font-weight:700;${c === 1 ? 'border-right:3px solid #55745f;' : ''}${r === 1 ? 'border-bottom:3px solid #55745f;' : ''}`;
      cell.disabled = fixed[r][c];
      cell.addEventListener('click', () => {
        customGame.sudoku[r][c] = (customGame.sudoku[r][c] + 1) % 5;
        renderSudoku();
      });
      grid.appendChild(cell);
    }));
    gameArea.appendChild(grid);
    const note = document.createElement('p');
    note.className = 'puzzle-prompt';
    note.textContent = 'Tap an empty square to cycle through 1–4; tap again after 4 to clear it.';
    gameArea.appendChild(note);
  };
  // Retain a reference for clarity/debugging; the replacement above is used
  // for day 24 by the existing renderGame wrapper.
  void originalRenderSudoku;

  // Make the unblocking game's destination unmistakable beside the target row.
  const originalRenderGame = renderGame;
  renderGame = function () {
    originalRenderGame();
    if (activePuzzle?.day !== 26) return;
    const board = gameArea.querySelector('[aria-label="Six by six sliding sleigh puzzle"]');
    if (!board) return;
    board.classList.add('traffic-board');
    board.style.position = 'relative';
    const exit = document.createElement('div');
    exit.className = 'traffic-exit';
    exit.setAttribute('aria-label', 'Sleigh exit on the right, aligned with the sleigh');
    exit.textContent = 'EXIT →';
    board.appendChild(exit);
  };

  const responsiveStyles = document.createElement('style');
  responsiveStyles.textContent = `
    .modal-backdrop:not([hidden]) {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: grid;
      place-items: center;
      overflow-y: auto;
      padding: max(12px, env(safe-area-inset-top)) 12px max(12px, env(safe-area-inset-bottom));
    }
    .puzzle-modal {
      position: relative;
      width: min(100%, 620px);
      max-height: calc(100dvh - 24px);
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: clamp(20px, 5vw, 34px);
      padding-top: clamp(54px, 12vw, 68px);
    }
    .modal-close {
      position: absolute;
      z-index: 2;
      top: 12px;
      right: 12px;
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      min-width: 44px;
      min-height: 44px;
      font-size: 1.8rem;
      line-height: 1;
      background: #fff;
      box-shadow: 0 2px 10px #14362733;
    }
    .traffic-board { overflow: visible !important; }
    .traffic-exit {
      position: absolute;
      left: calc(100% + 6px);
      top: calc(5px + 2 * (42px + 3px));
      display: flex;
      align-items: center;
      justify-content: center;
      width: 58px;
      height: 42px;
      border: 2px dashed #b81d24;
      border-left: 0;
      border-radius: 0 7px 7px 0;
      color: #8f151a;
      background: #fff0ef;
      font-size: .68rem;
      font-weight: 800;
      letter-spacing: .02em;
    }
    @media (max-width: 420px) {
      .modal-backdrop:not([hidden]) { padding-left: 8px; padding-right: 8px; }
      .puzzle-modal { max-height: calc(100dvh - 16px); padding-left: 16px; padding-right: 16px; }
      .traffic-board { width: min(100%, 286px) !important; grid-template-rows: repeat(6, minmax(30px, 1fr)) !important; }
      .traffic-exit { top: calc(5px + 2 * (42px + 3px)); width: 48px; font-size: .6rem; }
    }
  `;
  document.head.appendChild(responsiveStyles);
})();
