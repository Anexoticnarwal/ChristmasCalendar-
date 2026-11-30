// Small data and interaction fixes layered over the calendar without replacing its UI.
// Derive every scramble from its canonical answer so no letter can be missing or duplicated incorrectly.
for (const puzzle of PUZZLES) {
  if (puzzle.type === 'scramble') {
    puzzle.scramble = puzzle.answer.replace(/[^a-z]/gi, '').toUpperCase().split('').join(' ');
  }
}

// Keep the answer out of the map riddle's heading; the prompt itself still presents the riddle.
PUZZLES[2].title = 'The Paper Guide';

// Make selected scramble letters reversible: clicking a placed letter returns it to the tile bank.
document.addEventListener('click', (event) => {
  const chip = event.target.closest('#selected-word .selected-letter');
  if (!chip || typeof clearTiles !== 'function') return;
  event.preventDefault();
  const selected = [...document.querySelectorAll('#selected-word .selected-letter')];
  const removeAt = selected.indexOf(chip);
  const remaining = selected.map((item) => item.textContent);
  remaining.splice(removeAt, 1);
  clearTiles();
  for (const letter of remaining) {
    const tile = [...document.querySelectorAll('#letter-tiles .letter-tile')]
      .find((item) => !item.disabled && item.textContent === letter);
    if (tile) tile.click();
  }
});

// Trivia choices are full sentences, while the stored answer is often only the key phrase.
// Accept a selected choice containing that phrase (e.g. the longer correct wording on day 5).
document.addEventListener('click', (event) => {
  const submit = event.target.closest('#submit-button');
  if (!submit || !activePuzzle || activePuzzle.type !== 'trivia') return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (state.completed.includes(activePuzzle.day)) return;
  const choice = document.querySelector('.answer-options')?.dataset.answer || '';
  if (!choice) {
    feedback.textContent = 'Choose an answer to give it a try!';
    feedback.className = 'feedback gentle';
    return;
  }
  if (normalize(choice).includes(normalize(activePuzzle.answer))) {
    completePuzzle();
  } else {
    feedback.textContent = 'Not quite—but you’re getting closer. Give it another try!';
    feedback.className = 'feedback try-again';
  }
}, true);
