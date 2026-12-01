// Extra interactive mini-games and answer handling for selected calendar days.
let customGame = { day: null, sudoku: null, traffic: null, selectedBlock: 'A' };
const originalRenderGame = renderGame;

function renderSudoku() {
  if (customGame.day !== 24) {
    customGame = {
      day: 24,
      sudoku: [
        [1, 0, 0, 4],
        [0, 4, 1, 0],
        [0, 1, 4, 0],
        [4, 0, 0, 1]
      ],
      traffic: null,
      selectedBlock: 'A'
    };
  }
  const fixed = [
    [true, false, false, true],
    [false, true, true, false],
    [false, true, true, false],
    [true, false, false, true]
  ];
  const grid = document.createElement('div');
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', '4 by 4 Sudoku grid');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(4,minmax(44px,64px));justify-content:center;gap:5px;margin:16px auto;';
  customGame.sudoku.forEach((row, r) => row.forEach((value, c) => {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.textContent = value || '·';
    cell.setAttribute('aria-label', `Row ${r + 1}, column ${c + 1}: ${value || 'empty'}`);
    cell.style.cssText = `aspect-ratio:1;border:1px solid #b8c8bc;border-radius:8px;background:${fixed[r][c] ? '#e5eee7' : '#fff'};color:#143627;font-size:1.25rem;font-weight:700;${c === 1 ? 'border-right:3px solid #55745f;' : ''}${r === 1 ? 'border-bottom:3px solid #55745f;' : ''}`;
    cell.disabled = fixed[r][c];
    cell.addEventListener('click', () => {
      customGame.sudoku[r][c] = value ? value % 4 + 1 : 1;
      renderSudoku();
    });
    grid.appendChild(cell);
  }));
  gameArea.appendChild(grid);
  const note = document.createElement('p');
  note.className = 'puzzle-prompt';
  note.textContent = 'Tap an empty square to cycle through its number.';
  gameArea.appendChild(note);
}

function createTrafficPuzzle() {
  return [
    { id: 'target', label: 'Sleigh', row: 2, col: 0, length: 2, axis: 'h', target: true },
    { id: 'A', label: 'A', row: 0, col: 2, length: 3, axis: 'v' },
    { id: 'B', label: 'B', row: 0, col: 4, length: 3, axis: 'v' },
    { id: 'C', label: 'C', row: 4, col: 2, length: 3, axis: 'h' },
    { id: 'D', label: 'D', row: 0, col: 0, length: 2, axis: 'h' }
  ];
}

function renderTraffic() {
  if (customGame.day !== 26) {
    customGame = { day: 26, sudoku: null, traffic: createTrafficPuzzle(), selectedBlock: 'A' };
  }
  const board = document.createElement('div');
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', 'Six by six sliding sleigh puzzle');
  board.style.cssText = 'display:grid;grid-template-columns:repeat(6, minmax(0, 1fr));grid-template-rows:repeat(6, 42px);gap:3px;padding:5px;background:#dce7df;border-radius:12px;max-width:330px;margin:14px auto;';
  for (let i = 0; i < 36; i++) {
    const square = document.createElement('span');
    square.style.cssText = 'background:#f8faf8;border-radius:4px;';
    board.appendChild(square);
  }
  for (const block of customGame.traffic) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.textContent = block.target ? '🛷' : block.label;
    tile.setAttribute('aria-label', block.target ? 'Santa’s sleigh' : `Sled ${block.id}`);
    tile.setAttribute('aria-pressed', String(customGame.selectedBlock === block.id));
    tile.style.cssText = `grid-row:${block.row + 1} / span ${block.axis === 'v' ? block.length : 1};grid-column:${block.col + 1} / span ${block.axis === 'h' ? block.length : 1};z-index:1;border:2px solid ${block.target ? '#b81d24' : '#55745f'};border-radius:8px;background:${block.target ? '#f5d6d3' : '#d7e5d9'};color:#143627;font-size:1.1rem;font-weight:700;cursor:pointer;`;
    tile.addEventListener('click', () => { customGame.selectedBlock = block.id; renderTraffic(); });
    board.appendChild(tile);
  }
  gameArea.appendChild(board);
  const controls = document.createElement('div');
  controls.style.cssText = 'display:flex;justify-content:center;gap:10px;align-items:center;margin:10px 0;';
  const selected = customGame.traffic.find((item) => item.id === customGame.selectedBlock) || customGame.traffic[0];
  const directions = selected.axis === 'h' ? [['←', 0, -1], ['→', 0, 1]] : [['↑', -1, 0], ['↓', 1, 0]];
  for (const [label, dr, dc] of directions) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'button button-quiet'; button.textContent = label;
    button.setAttribute('aria-label', `Move selected sled ${label}`);
    button.addEventListener('click', () => moveTraffic(selected.id, dr, dc));
    controls.appendChild(button);
  }
  const status = document.createElement('p');
  status.className = 'puzzle-prompt';
  status.textContent = selected.target ? 'The sleigh needs a clear path to the right edge.' : `Selected sled ${selected.id}.`;
  gameArea.append(controls, status);
}

function moveTraffic(id, dr, dc) {
  const block = customGame.traffic.find((item) => item.id === id);
  const row = block.row + dr; const col = block.col + dc;
  if (row < 0 || col < 0 || row + (block.axis === 'v' ? block.length : 1) > 6 || col + (block.axis === 'h' ? block.length : 1) > 6) return;
  const nextCells = new Set();
  for (let i = 0; i < block.length; i++) nextCells.add(`${row + (block.axis === 'v' ? i : 0)},${col + (block.axis === 'h' ? i : 0)}`);
  for (const other of customGame.traffic) {
    if (other === block) continue;
    for (let i = 0; i < other.length; i++) {
      const cell = `${other.row + (other.axis === 'v' ? i : 0)},${other.col + (other.axis === 'h' ? i : 0)}`;
      if (nextCells.has(cell)) return;
    }
  }
  block.row = row; block.col = col;
  renderTraffic();
}

renderGame = function () {
  if (activePuzzle?.day === 24) { gameArea.innerHTML = ''; renderSudoku(); return; }
  if (activePuzzle?.day === 26) { gameArea.innerHTML = ''; renderTraffic(); return; }
  originalRenderGame();
};

function validateCustomPuzzle() {
  if (activePuzzle?.day === 9) {
    const answer = normalize(document.getElementById('typed-answer')?.value || '');
    if (!answer) {
      feedback.textContent = 'Name the three generations to give it a try!';
      feedback.className = 'feedback gentle';
      return;
    }
    const hasGrandparent = /grandfather|grandpa|granddad|grandparent/.test(answer);
    const hasParent = /father|dad|son/.test(answer);
    const hasGrandchild = /grandson|grandchild|grandkid/.test(answer);
    if (hasGrandparent && hasParent && hasGrandchild) completePuzzle();
    else {
      feedback.textContent = 'Think of three generations: a grandparent, their child, and that child’s child.';
      feedback.className = 'feedback try-again';
    }
    return true;
  }
  if (activePuzzle?.day === 24) {
    const grid = customGame.sudoku;
    const valid = grid.every((row, r) => new Set(row).size === 4 && row.every((value) => value >= 1 && value <= 4)) &&
      grid.every((_, c) => new Set(grid.map((row) => row[c])).size === 4) &&
      [0, 2].every((r) => [0, 2].every((c) => {
        const values = [grid[r][c], grid[r][c + 1], grid[r + 1][c], grid[r + 1][c + 1]];
        return new Set(values).size === 4;
      }));
    if (valid) completePuzzle();
    else {
      feedback.textContent = 'A row, column, or 2×2 square still needs a different number.';
      feedback.className = 'feedback try-again';
    }
    return true;
  }
  if (activePuzzle?.day === 26) {
    const sleigh = customGame.traffic.find((item) => item.target);
    if (sleigh.col === 4) completePuzzle();
    else {
      feedback.textContent = 'The sleigh still needs a clear route to the exit on the right.';
      feedback.className = 'feedback try-again';
    }
    return true;
  }
  return false;
}

document.addEventListener('click', (event) => {
  if (event.target.closest('#submit-button') && validateCustomPuzzle()) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && activePuzzle?.day === 9 && !backdrop.hidden) {
    event.preventDefault();
    validateCustomPuzzle();
  }
}, true);

const originalCompletePuzzle = completePuzzle;
completePuzzle = function () {
  originalCompletePuzzle();
  if (activePuzzle?.day === 25) {
    feedback.textContent = 'A little Christmas surprise for you!';
    factCard.textContent = '🎄 Merry Christmas Donny! 🎄';
  }
};
