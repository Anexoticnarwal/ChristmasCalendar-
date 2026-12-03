// Focused fixes for the calendar puzzles and the sliding sleigh game.
(() => {
  const answerKey = (value) => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const setPuzzle = (day, values) => Object.assign(PUZZLES[day - 1], values);

  // Day 8 is now an explicitly wintry question, rather than a holiday-only one.
  setPuzzle(8, {
    type: 'trivia',
    title: 'The Mountain’s White Wave',
    prompt: 'What is a fast-moving flow of snow down a mountain called?',
    answer: 'Avalanche',
    options: ['Avalanche', 'Blizzard', 'Glacier', 'Frost'],
    hint: 'It is a sudden mass of snow that slides downhill.',
    fact: 'An avalanche happens when a mass of snow breaks loose and moves rapidly down a slope.'
  });

  // Day 28 is intentionally short and approachable.
  setPuzzle(28, {
    type: 'logic',
    title: 'A Fresh New Year',
    prompt: 'Which month begins the new year?',
    answer: 'January',
    acceptedAnswers: ['Jan'],
    hint: 'It is the month immediately after December.',
    fact: 'January is named after Janus, the Roman god associated with beginnings and transitions.'
  });

  // Give day 30 a clear, unambiguous answer rather than a multi-step hat riddle.
  setPuzzle(30, {
    type: 'logic',
    title: 'Rudolph’s Bright Nose',
    prompt: 'What color is Rudolph’s nose?',
    answer: 'Red',
    acceptedAnswers: ['Bright red'],
    hint: 'It is the color of holly berries.',
    fact: 'Rudolph first appeared in a 1939 story created for the Montgomery Ward department store.'
  });

  const originalRenderGame = renderGame;
  const originalValidateCustomPuzzle = validateCustomPuzzle;
  let trafficDay = null;
  let trafficPieces = null;
  let trafficEscaping = false;

  const trafficLayout = () => [
    { id: 'target', label: '🛷', row: 2, col: 0, length: 2, axis: 'h', target: true },
    { id: 'A', label: 'A', row: 0, col: 2, length: 2, axis: 'v' },
    { id: 'B', label: 'B', row: 0, col: 3, length: 2, axis: 'v' },
    { id: 'C', label: 'C', row: 0, col: 4, length: 2, axis: 'v' },
    { id: 'D', label: 'D', row: 4, col: 0, length: 2, axis: 'h' },
    { id: 'E', label: 'E', row: 5, col: 2, length: 3, axis: 'h' },
    { id: 'F', label: 'F', row: 0, col: 0, length: 2, axis: 'h' }
  ];

  function cellsFor(piece, row = piece.row, col = piece.col) {
    return Array.from({ length: piece.length }, (_, i) =>
      `${row + (piece.axis === 'v' ? i : 0)},${col + (piece.axis === 'h' ? i : 0)}`);
  }

  function renderTraffic() {
    if (trafficDay !== activePuzzle.day || !Array.isArray(trafficPieces)) {
      trafficDay = activePuzzle.day;
      trafficPieces = trafficLayout();
      trafficEscaping = false;
      customGame = { day: activePuzzle.day, sudoku: null, traffic: trafficPieces, selectedBlock: null, escaped: false };
    }

    gameArea.replaceChildren();
    const board = document.createElement('div');
    board.className = 'traffic-board';
    board.setAttribute('role', 'group');
    board.setAttribute('aria-label', 'Six by six sleigh puzzle. Move the blockers, then slide the sleigh through the exit.');
    for (let i = 0; i < 36; i++) {
      const cell = document.createElement('span');
      cell.className = `traffic-cell${i >= 12 && i < 18 ? ' exit-lane' : ''}`;
      board.appendChild(cell);
    }

    for (const piece of trafficPieces) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `traffic-piece${piece.target ? ' target' : ''}`;
      button.textContent = piece.label;
      button.style.gridRow = `${piece.row + 1} / span ${piece.axis === 'v' ? piece.length : 1}`;
      button.style.gridColumn = `${piece.col + 1} / span ${piece.axis === 'h' ? piece.length : 1}`;
      button.setAttribute('aria-label', piece.target ? 'Santa’s sleigh' : `Vehicle ${piece.id}`);
      button.setAttribute('aria-pressed', String(customGame.selectedBlock === piece.id));
      if (piece.target && trafficEscaping) button.classList.add('exiting');
      button.addEventListener('click', () => {
        if (trafficEscaping) return;
        customGame.selectedBlock = customGame.selectedBlock === piece.id ? null : piece.id;
        renderTraffic();
      });
      board.appendChild(button);
    }

    const exit = document.createElement('div');
    exit.className = 'traffic-exit';
    exit.textContent = 'EXIT →';
    exit.setAttribute('aria-label', 'Sleigh exit on the right, aligned with the highlighted row');
    board.appendChild(exit);
    gameArea.appendChild(board);

    const selected = trafficPieces.find((piece) => piece.id === customGame.selectedBlock);
    if (selected) {
      const controls = document.createElement('div');
      controls.className = 'traffic-controls';
      const directions = selected.axis === 'h'
        ? [['←', 0, -1], ['→', 0, 1]]
        : [['↑', -1, 0], ['↓', 1, 0]];
      for (const [label, dr, dc] of directions) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button button-quiet';
        button.textContent = label;
        button.setAttribute('aria-label', `Move selected ${selected.target ? 'sleigh' : `vehicle ${selected.id}`} ${label}`);
        button.addEventListener('click', () => moveTraffic(selected.id, dr, dc));
        controls.appendChild(button);
      }
      gameArea.appendChild(controls);
    }

    const note = document.createElement('p');
    note.className = 'puzzle-prompt game-instructions';
    note.textContent = selected
      ? 'Use the arrows to slide the selected piece. Clear the full highlighted lane, then move the sleigh through the exit.'
      : 'Select a vehicle, then use the arrows. The sleigh must travel all the way out through the exit.';
    gameArea.appendChild(note);
  }

  function moveTraffic(id, dr, dc) {
    if (trafficEscaping) return;
    const piece = trafficPieces.find((item) => item.id === id);
    if (!piece || (piece.axis === 'h' && dr !== 0) || (piece.axis === 'v' && dc !== 0)) return;

    // At the rightmost board position, the sleigh must make a separate final
    // move through the exit. Keep it visible while it animates off the board.
    if (piece.target && dc === 1 && piece.col === 4) {
      trafficEscaping = true;
      customGame.escaped = true;
      feedback.textContent = 'The sleigh is heading through the exit!';
      feedback.className = 'feedback correct';
      const sleigh = gameArea.querySelector('.traffic-piece.target');
      if (sleigh) sleigh.classList.add('exiting');
      window.setTimeout(() => {
        if (activePuzzle?.day === trafficDay && trafficEscaping) completePuzzle();
      }, 500);
      return;
    }

    const row = piece.row + dr;
    const col = piece.col + dc;
    if (row < 0 || col < 0 || row + (piece.axis === 'v' ? piece.length : 1) > 6 || col + (piece.axis === 'h' ? piece.length : 1) > 6) return;
    const wanted = new Set(cellsFor(piece, row, col));
    if (trafficPieces.some((other) => other !== piece && cellsFor(other).some((cell) => wanted.has(cell)))) return;
    piece.row = row;
    piece.col = col;
    customGame.selectedBlock = id;
    renderTraffic();
  }

  const trafficStyles = document.createElement('style');
  trafficStyles.textContent = `
    .traffic-piece { transition: transform 450ms ease, opacity 450ms ease; }
    .traffic-piece.exiting { transform: translateX(135%); opacity: 0; pointer-events: none; }
    @media (prefers-reduced-motion: reduce) { .traffic-piece { transition-duration: 1ms; } }
  `;
  document.head.appendChild(trafficStyles);

  renderGame = function () {
    if (activePuzzle?.day === 6 || activePuzzle?.day === 26) {
      hintButton.hidden = false;
      submitButton.hidden = false;
      renderTraffic();
      return;
    }
    if (activePuzzle?.day === 28 || activePuzzle?.day === 30) {
      const puzzle = PUZZLES[activePuzzle.day - 1];
      document.getElementById('modal-title').textContent = puzzle.title;
      document.getElementById('puzzle-prompt').textContent = puzzle.prompt;
      gameArea.replaceChildren();
      const label = document.createElement('label');
      label.className = 'text-answer-label';
      label.htmlFor = 'typed-answer';
      label.textContent = 'Your answer';
      const input = document.createElement('input');
      input.className = 'answer-input';
      input.id = 'typed-answer';
      input.type = 'text';
      input.autocomplete = 'off';
      input.setAttribute('aria-label', 'Enter your answer');
      input.addEventListener('keydown', (event) => { if (event.key === 'Enter') checkAnswer(); });
      label.appendChild(input);
      gameArea.appendChild(label);
      hintButton.hidden = false;
      submitButton.hidden = false;
      return;
    }
    originalRenderGame();
  };

  validateCustomPuzzle = function () {
    if (activePuzzle?.day === 6 || activePuzzle?.day === 26) {
      if (trafficEscaping) return true;
      feedback.textContent = 'The sleigh still needs to slide completely through the exit.';
      feedback.className = 'feedback try-again';
      return true;
    }
    return originalValidateCustomPuzzle();
  };

  // The Sudoku hint reveals one correct, previously empty number each time.
  const sudokuSolution = [
    [5,3,4,6,7,8,9,1,2], [6,7,2,1,9,5,3,4,8], [1,9,8,3,4,2,5,6,7],
    [8,5,9,7,6,1,4,2,3], [4,2,6,8,5,3,7,9,1], [7,1,3,9,2,4,8,5,6],
    [9,6,1,5,3,7,2,8,4], [2,8,7,4,1,9,6,3,5], [3,4,5,2,8,6,1,7,9]
  ];
  document.getElementById('hint-button').addEventListener('click', () => {
    if (activePuzzle?.day !== 24 || !Array.isArray(customGame.sudoku)) return;
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (!customGame.sudoku[row][col]) {
          customGame.sudoku[row][col] = sudokuSolution[row][col];
          hintText.textContent = `Hint: Row ${row + 1}, column ${col + 1} is ${sudokuSolution[row][col]}. I filled it in for you.`;
          hintText.hidden = false;
          renderGame();
          return;
        }
      }
    }
    hintText.textContent = 'Hint: The Sudoku is already filled in. Check your answer!';
    hintText.hidden = false;
  });

  // Accept the configured alternate spellings using the app’s same normalizer.
  const priorCheckAnswer = checkAnswer;
  checkAnswer = function () {
    if ((activePuzzle?.day === 28 || activePuzzle?.day === 30) && !state.completed.includes(activePuzzle.day)) {
      const guess = document.getElementById('typed-answer')?.value.trim() || '';
      const accepted = [activePuzzle.answer, ...(activePuzzle.acceptedAnswers || [])];
      if (guess && accepted.some((answer) => answerKey(guess) === answerKey(answer))) {
        completePuzzle();
        return;
      }
    }
    priorCheckAnswer();
  };
})();
