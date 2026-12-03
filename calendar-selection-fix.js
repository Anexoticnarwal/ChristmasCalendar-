// Compatibility fix for calendar puzzle selection and custom puzzle submission.
// This file must remain the final script in index.html.
(() => {
  const $ = (id) => document.getElementById(id);

  const style = document.createElement('style');
  style.textContent = `
    #game-area button, #game-area input { touch-action: manipulation; }
    .letter-tile:not(:disabled), .selected-letter-button,
    .option-button, .traffic-piece, .traffic-controls button,
    .sudoku-cell:not(:disabled), .sudoku-pad button { cursor: pointer; }
  `;
  document.head.appendChild(style);

  const originalHintHandler = () => {
    if (!activePuzzle) return;
    hintText.textContent = `Hint: ${activePuzzle.hint || 'Try looking at the clue again.'}`;
    hintText.hidden = false;
  };

  // Rebind the submit action once, after every earlier override, so only one
  // checker runs and custom puzzle results cannot be swallowed by a legacy wrapper.
  const submit = $('submit-button');
  const freshSubmit = submit.cloneNode(true);
  submit.replaceWith(freshSubmit);
  freshSubmit.addEventListener('click', () => {
    if (!activePuzzle || state.completed.includes(activePuzzle.day)) return;

    // Custom puzzles are responsible for completing themselves.
    if (typeof validateCustomPuzzle === 'function' &&
        ['sudoku', 'unblock'].includes(activePuzzle.type)) {
      validateCustomPuzzle();
      return;
    }

    checkAnswer();
  });

  const hint = $('hint-button');
  const freshHint = hint.cloneNode(true);
  hint.replaceWith(freshHint);
  freshHint.addEventListener('click', originalHintHandler);

  // Scramble selections: make every selected letter a real button that can be
  // removed, and keep exact tile IDs synchronized after removal/shuffle.
  const originalMakeTiles = makeTiles;
  makeTiles = function (items, container) {
    originalMakeTiles(items, container);
  };

  renderSelected = function () {
    const box = $('selected-word');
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
      chip.addEventListener('click', () => {
        selectedLetters.splice(index, 1);
        const tile = document.querySelector(`.letter-tile[data-id="${item.id}"]`);
        if (tile) {
          tile.disabled = false;
          tile.classList.remove('used');
        }
        renderSelected();
      });
      box.appendChild(chip);
    });
  };

  // Normalize alternative answers for every text puzzle. This replaces fragile
  // checker wrappers from earlier scripts with one consistent answer check.
  const priorCheckAnswer = checkAnswer;
  checkAnswer = function () {
    if (!activePuzzle || state.completed.includes(activePuzzle.day)) return;

    let guess = '';
    if (activePuzzle.type === 'trivia') {
      guess = $('game-area').querySelector('.answer-options')?.dataset.answer || '';
    } else if (activePuzzle.type === 'scramble') {
      guess = $('typed-answer')?.value.trim() || selectedLetters.map((item) => item.letter).join('');
    } else {
      guess = $('typed-answer')?.value.trim() || '';
    }

    if (!guess) {
      feedback.textContent = 'Choose or enter an answer to give it a try!';
      feedback.className = 'feedback gentle';
      return;
    }

    const accepted = [activePuzzle.answer, ...(activePuzzle.acceptedAnswers || [])];
    if (accepted.some((answer) => normalize(guess) === normalize(answer))) {
      completePuzzle();
      return;
    }

    priorCheckAnswer();
  };
})();
