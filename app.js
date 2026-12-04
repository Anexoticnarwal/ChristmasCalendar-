const STORAGE_KEY = 'winter-advent-calendar-v1';
const $ = id => document.getElementById(id);
const calendar = $('calendar');
const backdrop = $('modal-backdrop');
const gameArea = $('game-area');
let puzzles = [];
let state = loadState();
let activePuzzle = null;
let chosenLetters = [];
let previousFocus = null;
let toastTimer;

function isDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && dateKey(date) === value;
}
function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      completed: Array.isArray(saved.completed) ? [...new Set(saved.completed.filter(n => Number.isInteger(n) && n >= 1 && n <= 31))] : [],
      opened: Array.isArray(saved.opened) ? [...new Set(saved.opened.filter(n => Number.isInteger(n) && n >= 1 && n <= 31))] : [],
      preview: saved.preview === true,
      streak: Number.isInteger(saved.streak) && saved.streak >= 0 && saved.streak <= 31 ? saved.streak : 0,
      lastCompletion: isDateKey(saved.lastCompletion) ? saved.lastCompletion : ''
    };
  } catch {
    return { completed: [], opened: [], preview: false, streak: 0, lastCompletion: '' };
  }
}
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch { showToast('Progress could not be saved in this browser.'); }
}
function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
function unlocked(day) {
  const now = new Date();
  return state.preview || (now.getMonth() === 11 && day <= now.getDate());
}
function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 3200);
}
function setFeedback(message, kind) {
  $('feedback').textContent = message;
  $('feedback').className = `feedback ${kind}`;
}
function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function renderCalendar() {
  calendar.replaceChildren();
  for (const puzzle of puzzles) {
    const open = unlocked(puzzle.day);
    const done = state.completed.includes(puzzle.day);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `door ${open ? 'unlocked' : 'locked'}${done ? ' completed' : ''}`;
    button.setAttribute('aria-label', `Day ${puzzle.day}${done ? ', completed' : open ? ', open puzzle' : ', locked'}`);
    button.innerHTML = `<span class="door-number">${puzzle.day}</span>${!open ? '<span class="door-lock" aria-hidden="true">🔒</span>' : ''}${done ? '<span class="door-badge" aria-hidden="true">✓</span>' : ''}`;
    button.addEventListener('click', () => open ? openPuzzle(puzzle.day) : showToast(state.preview ? `Day ${puzzle.day} is unavailable.` : `This door unlocks on December ${puzzle.day}. Turn on Preview to open it now.`));
    calendar.appendChild(button);
  }
  $('progress-count').textContent = state.completed.length;
  $('streak-count').textContent = state.streak;
  $('preview-toggle').checked = state.preview;
  const now = new Date();
  $('date-note').textContent = state.preview ? 'Preview mode: all doors are open' : now.getMonth() === 11 ? `Today: ${new Intl.DateTimeFormat(undefined, { month: 'long', day: 'numeric' }).format(now)}` : 'Preview mode to open the calendar outside December';
}
function openPuzzle(day) {
  activePuzzle = puzzles.find(item => item.day === day);
  if (!activePuzzle || !unlocked(day)) return;
  previousFocus = document.activeElement;
  chosenLetters = [];
  state.opened = [...new Set([...state.opened, day])];
  saveState();
  $('day-pill').textContent = `DAY ${day}`;
  $('game-label').textContent = activePuzzle.type === 'unscramble' ? 'WORD SCRAMBLE' : activePuzzle.type === 'multiple_choice' ? 'HOLIDAY TRIVIA' : activePuzzle.type === 'message' ? 'A CHRISTMAS GREETING' : 'BRAIN TEASER';
  $('modal-title').textContent = activePuzzle.type === 'message' ? 'Christmas greeting' : `Day ${day} puzzle`;
  $('puzzle-prompt').textContent = activePuzzle.question || '';
  $('puzzle-prompt').hidden = activePuzzle.type === 'message';
  $('modal-dialog').setAttribute('aria-describedby', activePuzzle.type === 'message' ? 'game-area' : 'puzzle-prompt');
  $('feedback').textContent = '';
  $('feedback').className = 'feedback';
  $('hint-text').hidden = true;
  $('fact-card').hidden = true;
  const completed = state.completed.includes(day);
  $('hint-button').hidden = activePuzzle.type === 'message';
  $('submit-button').disabled = completed;
  $('submit-button').textContent = completed ? 'Already completed' : activePuzzle.type === 'message' ? 'Celebrate!' : 'Check answer';
  $('hint-button').disabled = completed;
  renderGame();
  backdrop.hidden = false;
  document.body.classList.add('modal-open');
  $('modal-close').focus();
}
function renderGame() {
  gameArea.replaceChildren();
  if (activePuzzle.type === 'message') {
    const card = document.createElement('div');
    card.className = 'fact-card greeting-card';
    card.setAttribute('role', 'status');
    card.textContent = activePuzzle.message;
    gameArea.appendChild(card);
    return;
  }
  if (activePuzzle.type === 'multiple_choice') {
    const group = document.createElement('div');
    group.className = 'answer-options';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Answer choices');
    for (const choice of shuffle(activePuzzle.choices)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'option-button';
      button.textContent = choice;
      button.disabled = state.completed.includes(activePuzzle.day);
      button.addEventListener('click', () => {
        group.querySelectorAll('button').forEach(item => item.classList.remove('selected'));
        button.classList.add('selected');
        group.dataset.answer = choice;
      });
      group.appendChild(button);
    }
    gameArea.appendChild(group);
    return;
  }
  if (activePuzzle.type === 'unscramble') {
    const selected = document.createElement('div');
    selected.className = 'selected-word';
    selected.id = 'selected-word';
    selected.setAttribute('aria-label', 'Your answer');
    gameArea.appendChild(selected);
    const tiles = document.createElement('div');
    tiles.className = 'letter-tiles';
    tiles.id = 'letter-tiles';
    const completed = state.completed.includes(activePuzzle.day);
    const letters = activePuzzle.scrambled.replace(/\s/g, '').split('').map((letter, id) => ({ letter, id }));
    for (const item of letters) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'letter-tile';
      button.textContent = item.letter;
      button.dataset.id = item.id;
      button.disabled = completed;
      button.addEventListener('click', () => {
        if (button.disabled) return;
        chosenLetters.push(item);
        button.disabled = true;
        button.classList.add('used');
        renderSelected();
      });
      tiles.appendChild(button);
    }
    gameArea.appendChild(tiles);
    const tools = document.createElement('div');
    tools.className = 'word-tools';
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'button button-quiet';
    clear.textContent = 'Clear letters';
    clear.disabled = completed;
    clear.addEventListener('click', clearLetters);
    tools.appendChild(clear);
    gameArea.appendChild(tools);
    renderSelected();
    return;
  }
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
  input.disabled = state.completed.includes(activePuzzle.day);
  input.addEventListener('keydown', event => { if (event.key === 'Enter') checkAnswer(); });
  gameArea.append(label, input);
}
function renderSelected() {
  const box = $('selected-word');
  if (!box) return;
  box.replaceChildren();
  if (!chosenLetters.length) {
    const placeholder = document.createElement('span');
    placeholder.className = 'placeholder';
    placeholder.textContent = 'Tap letters to build your answer';
    box.appendChild(placeholder);
  }
  chosenLetters.forEach((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'selected-letter selected-letter-button';
    button.textContent = item.letter;
    button.setAttribute('aria-label', `Remove letter ${item.letter}`);
    button.addEventListener('click', () => {
      chosenLetters.splice(index, 1);
      const tile = document.querySelector(`.letter-tile[data-id="${item.id}"]`);
      if (tile) { tile.disabled = false; tile.classList.remove('used'); }
      renderSelected();
    });
    box.appendChild(button);
  });
}
function clearLetters() {
  chosenLetters = [];
  document.querySelectorAll('.letter-tile').forEach(button => { button.disabled = false; button.classList.remove('used'); });
  renderSelected();
}
function normalizeAnswer(value) {
  return String(value ?? '').trim().toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^[\s.,!?;:'"()[\]{}-]+|[\s.,!?;:'"()[\]{}-]+$/g, '').replace(/^(?:a|an|the)\b\s*/, '').replace(/\s+/g, ' ');
}
function letterSignature(value) {
  return normalizeAnswer(value).replace(/[^a-z0-9]/g, '').split('').sort().join('');
}
function checkAnswer() {
  if (!activePuzzle || state.completed.includes(activePuzzle.day)) return;
  if (activePuzzle.type === 'message') { completePuzzle('Merry Christmas!'); return; }
  const guess = activePuzzle.type === 'multiple_choice' ? gameArea.querySelector('.answer-options')?.dataset.answer || '' : activePuzzle.type === 'unscramble' ? chosenLetters.map(item => item.letter).join('') : $('typed-answer').value;
  if (!guess.trim()) { setFeedback('Choose or enter an answer to give it a try!', 'gentle'); return; }
  const accepted = [activePuzzle.answer, ...(activePuzzle.acceptableAnswers || [])];
  if (accepted.some(answer => normalizeAnswer(answer) === normalizeAnswer(guess))) completePuzzle();
  else setFeedback('Not quite—but you’re getting closer. Give it another try!', 'try-again');
}
function completePuzzle(message = 'Wonderful work—you got it!') {
  if (!activePuzzle || state.completed.includes(activePuzzle.day)) return;
  const today = dateKey(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  state.completed.push(activePuzzle.day);
  if (state.lastCompletion !== today) {
    state.streak = state.lastCompletion === dateKey(yesterday) ? Math.min(state.streak + 1, 31) : 1;
    state.lastCompletion = today;
  }
  saveState();
  renderCalendar();
  setFeedback(message, 'correct');
  $('submit-button').disabled = true;
  $('submit-button').textContent = 'Solved!';
  $('hint-button').disabled = true;
  if (activePuzzle.type !== 'message') { $('fact-card').textContent = 'Keep your Christmas curiosity glowing!'; $('fact-card').hidden = false; }
}
function closePuzzle() {
  backdrop.hidden = true;
  document.body.classList.remove('modal-open');
  if (previousFocus?.isConnected) previousFocus.focus();
}
function trapModalFocus(event) {
  if (backdrop.hidden || event.key !== 'Tab') return;
  const focusable = [...backdrop.querySelectorAll('button:not([disabled]):not([hidden]), input:not([disabled]):not([hidden]), [href], [tabindex]:not([tabindex="-1"])')].filter(el => !el.hidden && el.offsetParent !== null);
  if (!focusable.length) { event.preventDefault(); $('modal-dialog').focus(); return; }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && (document.activeElement === first || !backdrop.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && (document.activeElement === last || !backdrop.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
}
$('hint-button').addEventListener('click', () => { if (!activePuzzle) return; $('hint-text').textContent = `Hint: ${activePuzzle.hint || 'Read the clue carefully.'}`; $('hint-text').hidden = false; });
$('submit-button').addEventListener('click', checkAnswer);
$('modal-close').addEventListener('click', closePuzzle);
backdrop.addEventListener('click', event => { if (event.target === backdrop) closePuzzle(); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !backdrop.hidden) closePuzzle();
  else trapModalFocus(event);
});
$('preview-toggle').addEventListener('change', () => {
  state.preview = $('preview-toggle').checked;
  saveState();
  renderCalendar();
  showToast(state.preview ? 'Preview mode on—every day is unlocked!' : 'Preview mode off. Doors follow the December calendar.');
});
async function initialize() {
  try {
    const response = await fetch('puzzles.json?v=20261204-34');
    if (!response.ok) throw new Error(`Puzzle data request failed: ${response.status}`);
    puzzles = await response.json();
    const types = new Set(['unscramble', 'multiple_choice', 'riddle', 'message']);
    if (!Array.isArray(puzzles) || puzzles.length !== 31 || puzzles.some((puzzle, index) => !puzzle || puzzle.day !== index + 1 || !types.has(puzzle.type))) throw new Error('Puzzle data must contain exactly 31 consecutively numbered supported puzzle days.');
    for (const puzzle of puzzles) {
      if (!puzzle.answer && puzzle.type !== 'message') throw new Error(`Missing answer for day ${puzzle.day}.`);
      if (puzzle.type === 'multiple_choice' && (!Array.isArray(puzzle.choices) || puzzle.choices.length !== 4 || new Set(puzzle.choices).size !== 4 || !puzzle.choices.includes(puzzle.answer))) throw new Error(`Invalid choices for day ${puzzle.day}.`);
      if (puzzle.type === 'unscramble' && (!puzzle.scrambled || letterSignature(puzzle.scrambled) !== letterSignature(puzzle.answer) || normalizeAnswer(puzzle.scrambled) === normalizeAnswer(puzzle.answer))) throw new Error(`Invalid scramble for day ${puzzle.day}.`);
      if (puzzle.type === 'message' && (puzzle.day !== 25 || puzzle.question !== null || puzzle.answer !== null || !puzzle.message)) throw new Error('Invalid greeting card entry.');
    }
    renderCalendar();
  } catch (error) {
    console.error(error);
    showToast('The calendar could not load its puzzle data. Please refresh the page.');
  }
}
initialize();
