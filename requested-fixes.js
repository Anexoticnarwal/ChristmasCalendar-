// Final pass for the requested calendar and mini-game corrections.
(() => {
  const puzzle = (day) => PUZZLES[day - 1];
  const shuffle = (items) => {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  };

  GAME_LABELS.unblock = 'UNBLOCK THE SLEIGH';
  GAME_LABELS.greeting = 'A CHRISTMAS MESSAGE';

  // Keep every scramble title and clue broad enough that neither gives away
  // the answer. The letter tiles themselves provide the challenge.
  const scrambleCopy = {
    GINGERBREAD: ['A Festive Word Mix-up', 'Unscramble a word connected with seasonal baking.'],
    STOLLEN: ['A Winter Word Mix-up', 'Unscramble a word associated with a traditional winter treat.'],
    HIBERNATION: ['A Cold-Weather Word Mix-up', 'Unscramble a word about how some animals spend the colder season.'],
    PERMAFROST: ['A Cold-Weather Word Mix-up', 'Unscramble a term connected with persistently frozen ground.'],
    ANTARCTICA: ['A World Word Mix-up', 'Unscramble the name of a remote place on Earth.'],
    FRANKINCENSE: ['A Festive Word Mix-up', 'Unscramble the name of something associated with an old seasonal story.'],
    'SLEIGH BELLS': ['A Winter Sound Mix-up', 'Unscramble two words connected with a familiar seasonal sound.'],
    NUTCRACKER: ['A Stage Word Mix-up', 'Unscramble a word associated with a well-known seasonal performance.'],
    SNOWDRIFT: ['A Winter Word Mix-up', 'Unscramble a term connected with winter weather.'],
    MISTLETOE: ['A Seasonal Word Mix-up', 'Unscramble this seasonal word using each letter tile once.'],
    'MULLED WINE': ['A Seasonal Word Mix-up', 'Unscramble the name of a traditional winter drink.'],
    TUNDRA: ['A Cold-Weather Word Mix-up', 'Unscramble a word associated with a cold, open landscape.'],
    CELEBRATION: ['A Festive Word Mix-up', 'Unscramble a word for a joyful event.']
  };
  for (const item of PUZZLES) {
    if (item.type !== 'scramble') continue;
    const copy = scrambleCopy[item.answer.toUpperCase()];
    item.title = copy?.[0] || 'A Seasonal Word Mix-up';
    item.prompt = copy?.[1] || 'Unscramble the letters to reveal a seasonal word.';
    item.hint = 'Try rearranging the letters into familiar patterns.';
    const letters = item.answer.replace(/[^a-z]/gi, '').toUpperCase().split('');
    let mixed = letters.slice();
    if (letters.length > 1) {
      do { mixed = shuffle(letters.slice()); }
      while (mixed.join('') === letters.join(''));
    }
    item.scramble = mixed.join(' ');
  }

  // Day 6 gets a new sliding-block game. Day 26 remains a working version too.
  Object.assign(puzzle(6), {
    type: 'unblock',
    title: 'Santa’s Sleigh Traffic Jam',
    prompt: 'Slide the other winter vehicles out of the way, then guide Santa’s sleigh to the exit on the right.',
    answer: 'solved',
    hint: 'Select a vehicle, then use the arrows to move it along its row or column.',
    fact: 'The sleigh can leave once it reaches the right edge of the board.'
  });
  Object.assign(puzzle(26), {
    type: 'unblock',
    title: 'The Reindeer Roadblock',
    prompt: 'Clear a route through the winter traffic so Santa’s sleigh can reach the exit on the right.',
    answer: 'solved',
    hint: 'Select a vehicle, then use the arrows to move it along its row or column.',
    fact: 'Sliding-block puzzles are solved by making space for the target vehicle, one move at a time.'
  });

  // Move the seasonal drink scramble from day 25 to day 9.
  Object.assign(puzzle(9), {
    type: 'scramble',
    title: 'A Seasonal Word Mix-up',
    prompt: 'Unscramble the name of a traditional winter drink.',
    answer: 'MULLED WINE',
    hint: 'Try rearranging the letters into familiar patterns.',
    fact: 'Warm spiced drinks have been enjoyed during cold-weather celebrations for centuries.'
  });
  const drinkLetters = puzzle(9).answer.replace(/[^a-z]/gi, '').toUpperCase().split('');
  let drinkMix = drinkLetters.slice();
  do { drinkMix = shuffle(drinkLetters.slice()); }
  while (drinkMix.join('') === drinkLetters.join(''));
  puzzle(9).scramble = drinkMix.join(' ');

  // Day 25 is a personal greeting rather than another puzzle.
  Object.assign(puzzle(25), {
    type: 'greeting',
    title: 'Merry Christmas, Donny!',
    prompt: 'Merry Christmas Donny!',
    answer: 'solved',
    hint: '',
    fact: 'Wishing you a joyful Christmas!'
  });

  // A standard 9x9 Sudoku with a known valid solution and a consistent set
  // of givens. Editable cells cycle through 1–9 and back to empty.
  Object.assign(puzzle(24), {
    type: 'sudoku',
    title: 'The Snowflake Sudoku',
    prompt: 'Complete the 9×9 Sudoku: each row, column, and 3×3 box must contain 1–9 exactly once.',
    answer: 'solved',
    hint: 'Tap an empty cell to cycle through 1–9, then back to blank.',
    fact: 'Every row, column, and 3×3 box in a completed Sudoku contains each digit exactly once.'
  });
  const sudokuPuzzle = [
    [5,3,0,0,7,0,0,0,0], [6,0,0,1,9,5,0,0,0], [0,9,8,0,0,0,0,6,0],
    [8,0,0,0,6,0,0,0,3], [4,0,0,8,0,3,0,0,1], [7,0,0,0,2,0,0,0,6],
    [0,6,0,0,0,0,2,8,0], [0,0,0,4,1,9,0,0,5], [0,0,0,0,8,0,0,7,9]
  ];
  const sudokuSolution = [
    [5,3,4,6,7,8,9,1,2], [6,7,2,1,9,5,3,4,8], [1,9,8,3,4,2,5,6,7],
    [8,5,9,7,6,1,4,2,3], [4,2,6,8,5,3,7,9,1], [7,1,3,9,2,4,8,5,6],
    [9,6,1,5,3,7,2,8,4], [2,8,7,4,1,9,6,3,5], [3,4,5,2,8,6,1,7,9]
  ];
  const sudokuGivens = sudokuPuzzle.map((row) => row.map((value) => value !== 0));

  // Explain both logic puzzles instead of leaving their intended reasoning implicit.
  Object.assign(puzzle(27), {
    title: 'The Bell’s Even Rhythm',
    prompt: 'A bell rings 6 times over 5 seconds, with equal time between rings. At the same pace, how many seconds pass between the first and twelfth rings?',
    answer: '11',
    hint: 'Six rings make five intervals. Count the intervals—not the rings—then do the same for twelve rings.',
    fact: 'There is one interval between each pair of rings: 6 rings create 5 intervals, so 12 rings create 11. At one second per interval, the answer is 11 seconds.'
  });
  Object.assign(puzzle(30), {
    title: 'The Three Winter Hats',
    prompt: 'Three people wear hats chosen from exactly two red hats and one green hat. The person at the back sees the other two and says, “I do not know my color.” The middle person sees the front person and also says, “I do not know.” What color is the front person’s hat?',
    answer: 'red',
    hint: 'If the front hat were green, the middle person would immediately know their own hat had to be red.',
    fact: 'The back person’s uncertainty means the two hats ahead are not both red. The middle person sees the front hat; if it were green, the middle person would know theirs was red. Since the middle person is still unsure, the front hat must be red.'
  });

  // Use one solvable 6x6 sliding-block board, with a different blocker
  // placement for day 6 and day 26. Move the horizontal blocker right twice,
  // then slide the sleigh through the now-clear exit lane.
  createTrafficPuzzle = function (dayNumber = activePuzzle?.day || 26) {
    return [
      { id: 'target', label: 'Sleigh', row: 2, col: 0, length: 2, axis: 'h', target: true },
      { id: 'A', label: 'A', row: 1, col: 2, length: 2, axis: 'v' },
      { id: 'B', label: 'B', row: 0, col: 5, length: 2, axis: 'v' },
      { id: 'C', label: 'C', row: dayNumber === 6 ? 4 : 3, col: 2, length: 2, axis: 'h' }
    ];
  };
  const baseRenderTraffic = renderTraffic;
  renderTraffic = function () {
    baseRenderTraffic();
    const board = gameArea.querySelector('[aria-label="Six by six sliding sleigh puzzle"]');
    if (!board) return;
    board.style.width = 'min(100%, 360px)';
    board.style.aspectRatio = '1';
    board.style.gridTemplateRows = 'repeat(6, minmax(0, 1fr))';
    board.style.gridAutoRows = 'minmax(0, 1fr)';
    board.style.gap = 'clamp(2px, 1vw, 4px)';
    board.style.padding = 'clamp(3px, 1vw, 6px)';
    board.style.overflow = 'visible';
    if (!board.querySelector('.traffic-exit')) {
      const exit = document.createElement('div');
      exit.className = 'traffic-exit';
      exit.setAttribute('aria-label', 'Sleigh exit on the right, aligned with the sleigh');
      exit.textContent = 'EXIT →';
      board.appendChild(exit);
    }
  };

  function renderNineByNineSudoku() {
    if (customGame.day !== 24 || !customGame.sudoku || customGame.sudoku.length !== 9) {
      customGame = { day: 24, sudoku: sudokuPuzzle.map((row) => row.slice()), traffic: null, selectedBlock: 'A' };
    }
    const grid = document.createElement('div');
    grid.className = 'sudoku-grid sudoku-grid-9';
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', '9 by 9 Sudoku grid');
    customGame.sudoku.forEach((row, r) => row.forEach((value, c) => {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = `sudoku-cell${sudokuGivens[r][c] ? ' given' : ''}`;
      cell.textContent = value || '·';
      cell.setAttribute('aria-label', `Row ${r + 1}, column ${c + 1}: ${value || 'empty'}${sudokuGivens[r][c] ? ', given' : ''}`);
      cell.disabled = sudokuGivens[r][c];
      cell.addEventListener('click', () => {
        customGame.sudoku[r][c] = (customGame.sudoku[r][c] + 1) % 10;
        renderNineByNineSudoku();
      });
      grid.appendChild(cell);
    }));
    gameArea.appendChild(grid);
    const note = document.createElement('p');
    note.className = 'puzzle-prompt sudoku-instructions';
    note.textContent = 'Tap a blank square to enter a digit. Tap again to cycle; after 9 it clears.';
    gameArea.appendChild(note);
  }

  const previousRenderGame = renderGame;
  renderGame = function () {
    if (activePuzzle?.day === 24) {
      gameArea.innerHTML = '';
      renderNineByNineSudoku();
      return;
    }
    if (activePuzzle?.day === 6) {
      gameArea.innerHTML = '';
      renderTraffic();
      return;
    }
    if (activePuzzle?.day === 25) {
      gameArea.innerHTML = '';
      const greeting = document.createElement('div');
      greeting.className = 'christmas-greeting';
      greeting.setAttribute('role', 'status');
      greeting.textContent = '🎄 Merry Christmas Donny! 🎄';
      gameArea.appendChild(greeting);
      document.getElementById('hint-button').hidden = true;
      document.getElementById('submit-button').hidden = true;
      return;
    }
    previousRenderGame();
    if (activePuzzle?.type === 'trivia') {
      const options = gameArea.querySelector('.answer-options');
      if (options) {
        const buttons = shuffle(Array.from(options.children));
        if (buttons.length > 1 && normalize(buttons[0].textContent) === normalize(activePuzzle.answer)) {
          [buttons[0], buttons[1]] = [buttons[1], buttons[0]];
        }
        buttons.forEach((button) => options.appendChild(button));
      }
    }
  };

  // Selected scramble letters are removable: tap a chosen letter to return
  // that exact tile to the available-letter tray.
  renderSelected = function () {
    const box = document.getElementById('selected-word');
    if (!box) return;
    box.innerHTML = '';
    if (!selectedLetters.length) {
      const placeholder = document.createElement('span');
      placeholder.className = 'placeholder';
      placeholder.textContent = 'Tap letters to build your answer';
      box.appendChild(placeholder);
      return;
    }
    selectedLetters.forEach((item, index) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'selected-letter selected-letter-button';
      chip.textContent = item.letter;
      chip.setAttribute('aria-label', `Remove letter ${item.letter}`);
      chip.title = 'Tap to remove this letter';
      chip.addEventListener('click', () => {
        selectedLetters.splice(index, 1);
        const tile = document.querySelector(`.letter-tile[data-id="${item.id}"]`);
        if (tile) { tile.disabled = false; tile.classList.remove('used'); }
        renderSelected();
      });
      box.appendChild(chip);
    });
  };

  function isSolvedSudoku(grid) {
    const validSet = (values) => values.length === 9 && new Set(values).size === 9 && values.every((value) => Number.isInteger(value) && value >= 1 && value <= 9);
    if (!grid || grid.length !== 9 || !grid.every(validSet)) return false;
    for (let c = 0; c < 9; c++) if (!validSet(grid.map((row) => row[c]))) return false;
    for (let boxRow = 0; boxRow < 9; boxRow += 3) {
      for (let boxCol = 0; boxCol < 9; boxCol += 3) {
        const values = [];
        for (let r = boxRow; r < boxRow + 3; r++) for (let c = boxCol; c < boxCol + 3; c++) values.push(grid[r][c]);
        if (!validSet(values)) return false;
      }
    }
    return sudokuPuzzle.every((row, r) => row.every((value, c) => value === 0 || grid[r][c] === value));
  }

  const previousValidate = validateCustomPuzzle;
  validateCustomPuzzle = function () {
    if (activePuzzle?.day === 24) {
      if (isSolvedSudoku(customGame.sudoku)) completePuzzle();
      else {
        feedback.textContent = 'Keep going: each row, column, and 3×3 box needs 1–9 exactly once.';
        feedback.className = 'feedback try-again';
      }
      return true;
    }
    if (activePuzzle?.day === 6 || activePuzzle?.day === 26) {
      const sleigh = customGame.traffic?.find((item) => item.target);
      if (sleigh?.col === 4) completePuzzle();
      else {
        feedback.textContent = 'The sleigh still needs a clear route to the exit on the right.';
        feedback.className = 'feedback try-again';
      }
      return true;
    }
    return previousValidate();
  };

  const styles = document.createElement('style');
  styles.textContent = `
    .selected-letter-button { cursor: pointer; font: inherit; }
    .selected-letter-button:hover, .selected-letter-button:focus-visible { background: #fce8e7; outline: 2px solid #b81d24; }
    .sudoku-grid-9 { width: min(100%, 396px); aspect-ratio: 1; display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); grid-template-rows: repeat(9, minmax(0, 1fr)); gap: 1px; margin: 14px auto; padding: 2px; background: #55745f; border: 2px solid #55745f; border-radius: 8px; }
    .sudoku-cell { min-width: 0; min-height: 0; padding: 0; border: 0; border-radius: 0; background: #fff; color: #143627; font-size: clamp(.72rem, 4vw, 1.12rem); font-weight: 700; touch-action: manipulation; }
    .sudoku-cell.given { background: #e5eee7; }
    .sudoku-cell:nth-child(3n) { border-right: 2px solid #55745f; }
    .sudoku-cell:nth-child(n+19):nth-child(-n+27), .sudoku-cell:nth-child(n+46):nth-child(-n+54) { border-bottom: 2px solid #55745f; }
    .sudoku-cell:disabled { opacity: 1; color: #143627; }
    .sudoku-cell:not(:disabled):active { background: #eaf3ec; }
    .sudoku-instructions { text-align: center; }
    .christmas-greeting { margin: 18px 0; padding: clamp(24px, 8vw, 48px) 12px; border: 2px solid #d4af37; border-radius: 16px; background: linear-gradient(135deg, #fff8df, #f8e9e9); color: #8f151a; font-family: Georgia, serif; font-size: clamp(1.45rem, 7vw, 2.5rem); font-weight: 700; text-align: center; }
    .traffic-exit { position: absolute; left: calc(100% + 3px); top: calc(5px + 2 * (100% / 6)); width: clamp(38px, 12vw, 54px); height: calc((100% - 10px) / 6); display: grid; place-items: center; border: 2px dashed #b81d24; border-left: 0; border-radius: 0 6px 6px 0; background: #fff0ef; color: #8f151a; font-size: clamp(.52rem, 2.5vw, .68rem); font-weight: 800; }
    @media (max-width: 420px) { .puzzle-modal { width: 100%; } .sudoku-grid-9 { width: min(100%, 360px); } }
  `;
  document.head.appendChild(styles);
})();
