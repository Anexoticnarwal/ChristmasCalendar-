const calendar = document.getElementById('calendar');
const backdrop = document.getElementById('modal-backdrop');
const gameArea = document.getElementById('game-area');
const feedback = document.getElementById('feedback');
const hintText = document.getElementById('hint-text');
const factCard = document.getElementById('fact-card');
const previewToggle = document.getElementById('preview-toggle');
const STORAGE_KEY = 'winter-advent-calendar-v1';
const GAME_LABELS = { scramble: 'WORD SCRAMBLE', trivia: 'WINTER TRIVIA', logic: 'MATH & LOGIC' };
let state = loadState();
let activePuzzle = null;
let selectedLetters = [];
let toastTimer;
let lastFocused = null;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return { completed: Array.isArray(saved.completed) ? saved.completed : [], opened: Array.isArray(saved.opened) ? saved.opened : [], preview: Boolean(saved.preview), streak: Number(saved.streak) || 0, lastCompletion: saved.lastCompletion || '' };
  } catch (_) {
    return { completed: [], opened: [], preview: false, streak: 0, lastCompletion: '' };
  }
}
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function localDateKey(date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
function getUnlockedDay() {
  const now = new Date();
  return now.getMonth() === 11 ? now.getDate() : 1;
}
function isUnlocked(day) { return state.preview || day <= getUnlockedDay(); }
function renderCalendar() {
  calendar.innerHTML = '';
  PUZZLES.forEach((puzzle) => {
    const unlocked = isUnlocked(puzzle.day);
    const completed = state.completed.includes(puzzle.day);
    const door = document.createElement('button');
    door.type = 'button';
    door.className = `door${unlocked ? ' unlocked' : ' locked'}${completed ? ' completed' : ''}${!state.preview && new Date().getMonth() === 11 && new Date().getDate() === puzzle.day ? ' today' : ''}`;
    door.setAttribute('aria-label', `Day ${puzzle.day}${completed ? ', completed' : unlocked ? ', open puzzle' : ', locked'}`);
    door.innerHTML = `<span class="door-number">${puzzle.day}</span>${!unlocked ? '<span class="door-lock" aria-hidden="true">⌑</span>' : ''}${completed ? '<span class="door-badge" aria-hidden="true">★</span>' : ''}`;
    door.addEventListener('click', () => unlocked ? openPuzzle(puzzle.day) : showToast(`Wait until December ${puzzle.day} to open this door!`));
    calendar.appendChild(door);
  });
  document.getElementById('progress-count').textContent = state.completed.length;
  document.getElementById('streak-count').textContent = state.streak;
  previewToggle.checked = state.preview;
  const note = document.getElementById('date-note');
  note.textContent = state.preview ? 'Preview mode: all doors are open' : `Today: ${new Intl.DateTimeFormat(undefined, { month: 'long', day: 'numeric' }).format(new Date())}`;
}
function openPuzzle(day) {
  activePuzzle = PUZZLES[day - 1];
  lastFocused = document.activeElement;
  state.opened = [...new Set([...state.opened, day])];
  saveState();
  document.getElementById('day-pill').textContent = `DAY ${day}`;
  document.getElementById('game-label').textContent = GAME_LABELS[activePuzzle.type];
  document.getElementById('modal-title').textContent = activePuzzle.title;
  document.getElementById('puzzle-prompt').textContent = activePuzzle.prompt;
  feedback.textContent = '';
  feedback.className = 'feedback';
  hintText.hidden = true;
  hintText.textContent = '';
  factCard.hidden = true;
  document.getElementById('next-puzzle-button').hidden = true;
  document.getElementById('hint-button').disabled = state.completed.includes(day);
  document.getElementById('submit-button').textContent = state.completed.includes(day) ? 'Already completed' : 'Check answer';
  document.getElementById('submit-button').disabled = state.completed.includes(day);
  renderGame();
  backdrop.hidden = false;
  document.body.classList.add('modal-open');
  document.getElementById('modal-close').focus();
}
function renderGame() {
  gameArea.innerHTML = '';
  if (activePuzzle.type === 'trivia') {
    const options = document.createElement('div');
    options.className = 'answer-options';
    options.setAttribute('role', 'group');
    options.setAttribute('aria-label', 'Answer choices');
    activePuzzle.options.forEach((option) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'option-button'; button.textContent = option;
      button.addEventListener('click', () => {
        options.querySelectorAll('.option-button').forEach((item) => item.classList.remove('selected'));
        button.classList.add('selected'); options.dataset.answer = option;
      });
      options.appendChild(button);
    });
    gameArea.appendChild(options);
    return;
  }
  if (activePuzzle.type === 'scramble') {
    selectedLetters = [];
    const selected = document.createElement('div');
    selected.className = 'selected-word'; selected.id = 'selected-word'; selected.setAttribute('aria-label', 'Your answer');
    selected.innerHTML = '<span class="placeholder">Arrange the letters to build your answer</span>';
    const tiles = document.createElement('div');
    tiles.className = 'letter-tiles'; tiles.id = 'letter-tiles';
    makeTiles(activePuzzle.scramble.split(/\s+/).map((letter, id) => ({ letter, id })), tiles);
    const tools = document.createElement('div'); tools.className = 'word-tools';
    const shuffle = document.createElement('button'); shuffle.type = 'button'; shuffle.className = 'button button-quiet'; shuffle.textContent = 'Shuffle'; shuffle.addEventListener('click', shuffleTiles);
    const clear = document.createElement('button'); clear.type = 'button'; clear.className = 'button button-quiet'; clear.textContent = 'Clear'; clear.addEventListener('click', clearTiles);
    tools.append(shuffle, clear);
    gameArea.append(selected, tiles, tools);
    return;
  }
  const label = document.createElement('label'); label.className = 'text-answer-label'; label.textContent = 'Your answer'; label.htmlFor = 'typed-answer';
  const field = document.createElement('input'); field.className = 'answer-input numeric-input'; field.id = 'typed-answer'; field.type = 'text'; field.inputMode = 'numeric'; field.autocomplete = 'off'; field.setAttribute('aria-label', 'Enter your answer');
  field.addEventListener('keydown', (event) => { if (event.key === 'Enter') checkAnswer(); });
  label.appendChild(field); gameArea.appendChild(label);
}
function makeTiles(items, container) {
  container.innerHTML = '';
  items.forEach(({ letter, id }) => {
    const tile = document.createElement('button'); tile.type = 'button'; tile.className = 'letter-tile'; tile.textContent = letter; tile.dataset.id = id;
    tile.setAttribute('aria-label', `Letter ${letter}`);
    tile.addEventListener('click', () => {
      selectedLetters.push({ letter, id }); tile.disabled = true; tile.classList.add('used'); renderSelected();
    });
    container.appendChild(tile);
  });
}
function renderSelected() {
  const box = document.getElementById('selected-word');
  if (!box) return;
  box.innerHTML = selectedLetters.length ? '' : '<span class="placeholder">Arrange the letters to build your answer</span>';
  selectedLetters.forEach((item) => { const chip = document.createElement('span'); chip.className = 'selected-letter'; chip.textContent = item.letter; box.appendChild(chip); });
}
function clearTiles() {
  selectedLetters = [];
  document.querySelectorAll('.letter-tile').forEach((tile) => { tile.disabled = false; tile.classList.remove('used'); });
  renderSelected();
}
function shuffleTiles() {
  const items = activePuzzle.scramble.split(/\s+/).map((letter, id) => ({ letter, id }));
  for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
  clearTiles(); makeTiles(items, document.getElementById('letter-tiles'));
}
function normalize(value) { return value.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, ''); }
function checkAnswer() {
  if (!activePuzzle || state.completed.includes(activePuzzle.day)) return;
  let guess = '';
  if (activePuzzle.type === 'trivia') guess = gameArea.querySelector('.answer-options').dataset.answer || '';
  else if (activePuzzle.type === 'scramble') guess = selectedLetters.map((item) => item.letter).join('');
  else guess = document.getElementById('typed-answer').value.trim();
  if (!guess) { feedback.textContent = 'Choose or enter an answer to give it a try!'; feedback.className = 'feedback gentle'; return; }
  if (normalize(guess) === normalize(activePuzzle.answer)) completePuzzle();
  else { feedback.textContent = 'Not quite—but you’re getting closer. Give it another try!'; feedback.className = 'feedback try-again'; }
}
function getNextPuzzle() {
  const available = PUZZLES.filter((puzzle) => isUnlocked(puzzle.day) && !state.completed.includes(puzzle.day));
  if (!available.length) return null;
  const later = available.find((puzzle) => puzzle.day > activePuzzle.day);
  return later || available[0];
}
function completePuzzle() {
  const today = localDateKey(new Date());
  if (!state.completed.includes(activePuzzle.day)) state.completed.push(activePuzzle.day);
  if (state.lastCompletion !== today) {
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    state.streak = state.lastCompletion === localDateKey(yesterday) ? state.streak + 1 : 1;
    state.lastCompletion = today;
  }
  saveState(); renderCalendar();
  feedback.textContent = 'Wonderful work—you got it!'; feedback.className = 'feedback correct';
  document.getElementById('submit-button').disabled = true;
  document.getElementById('submit-button').textContent = 'Solved!';
  document.getElementById('hint-button').disabled = true;
  factCard.textContent = `Did you know? ${activePuzzle.fact}`; factCard.hidden = false;
  const nextPuzzle = getNextPuzzle();
  const nextButton = document.getElementById('next-puzzle-button');
  nextButton.hidden = !nextPuzzle;
  nextButton.textContent = nextPuzzle ? `Try Day ${nextPuzzle.day} next` : 'All available puzzles complete!';
  nextButton.dataset.nextDay = nextPuzzle ? String(nextPuzzle.day) : '';
  launchBurst();
}
function launchBurst() {
  const burst = document.getElementById('burst'); burst.innerHTML = '';
  const symbols = ['✦', '❄', '✧', '•'];
  for (let i = 0; i < 24; i++) {
    const piece = document.createElement('span'); piece.textContent = symbols[i % symbols.length];
    piece.style.setProperty('--x', `${Math.random() * 100 - 50}px`); piece.style.setProperty('--y', `${Math.random() * -150 - 30}px`); piece.style.setProperty('--delay', `${Math.random() * 0.25}s`);
    burst.appendChild(piece);
  }
  burst.classList.remove('active'); void burst.offsetWidth; burst.classList.add('active');
}
document.getElementById('hint-button').addEventListener('click', () => { hintText.textContent = `Hint: ${activePuzzle.hint}`; hintText.hidden = false; });
document.getElementById('submit-button').addEventListener('click', checkAnswer);
document.getElementById('next-puzzle-button').addEventListener('click', () => {
  const nextDay = Number(document.getElementById('next-puzzle-button').dataset.nextDay);
  if (nextDay) openPuzzle(nextDay);
});
document.getElementById('modal-close').addEventListener('click', closePuzzle);
backdrop.addEventListener('click', (event) => { if (event.target === backdrop) closePuzzle(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !backdrop.hidden) closePuzzle(); });
function closePuzzle() { backdrop.hidden = true; document.body.classList.remove('modal-open'); if (lastFocused) lastFocused.focus(); }
previewToggle.addEventListener('change', () => { state.preview = previewToggle.checked; saveState(); renderCalendar(); showToast(state.preview ? 'Preview mode on—every day is unlocked!' : 'Preview mode off. Enjoy your calendar!'); });
function showToast(message) {
  const toast = document.getElementById('toast'); toast.textContent = message; toast.classList.add('visible');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('visible'), 3200);
}
renderCalendar();
