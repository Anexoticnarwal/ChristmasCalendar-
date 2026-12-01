// Final interaction fixes loaded after all legacy puzzle overrides.
(() => {
  const modalTitle = document.getElementById('modal-title');
  const prompt = document.getElementById('puzzle-prompt');
  const hintButton = document.getElementById('hint-button');
  const submitButton = document.getElementById('submit-button');
  let selectedSudokuCell = null;

  // Keep the heading available to assistive technology while removing puzzle
  // titles visually, as requested.
  modalTitle.classList.add('visually-hidden');

  const styles = document.createElement('style');
  styles.textContent = `
    .visually-hidden { position:absolute!important; width:1px!important; height:1px!important; padding:0!important; margin:-1px!important; overflow:hidden!important; clip:rect(0,0,0,0)!important; white-space:nowrap!important; border:0!important; }
    .sudoku-grid-9 { width:min(100%, 396px); aspect-ratio:1; display:grid; grid-template-columns:repeat(9,minmax(0,1fr)); grid-template-rows:repeat(9,minmax(0,1fr)); gap:1px; margin:14px auto; border:2px solid #55745f; background:#55745f; touch-action:manipulation; }
    .sudoku-cell { min-width:0; min-height:0; padding:0; border:0; border-radius:0; background:#fff; color:#143627; font-size:clamp(.72rem,4vw,1.12rem); font-weight:700; touch-action:manipulation; }
    .sudoku-cell.given { background:#e5eee7; }
    .sudoku-cell.selected { outline:3px solid #b81d24; outline-offset:-3px; background:#fff3d4; }
    .sudoku-cell:nth-child(3n) { border-right:2px solid #55745f; }
    .sudoku-cell:nth-child(n+19):nth-child(-n+27),.sudoku-cell:nth-child(n+46):nth-child(-n+54) { border-bottom:2px solid #55745f; }
    .sudoku-cell:disabled { opacity:1; color:#143627; }
    .sudoku-pad { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:7px; width:min(100%,396px); margin:10px auto; }
    .sudoku-pad button { min-height:44px; padding:6px; touch-action:manipulation; }
    .sudoku-pad button[aria-pressed="true"] { outline:2px solid #b81d24; }
    .sudoku-instructions,.traffic-instructions { text-align:center; }
    .traffic-board { width:min(100%,360px); aspect-ratio:1; display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); grid-template-rows:repeat(6,minmax(0,1fr)); gap:clamp(2px,1vw,4px); padding:clamp(3px,1vw,6px); margin:12px auto; background:#dce7df; border-radius:12px; touch-action:manipulation; }
    .traffic-cell { min-width:0; min-height:0; background:#f8faf8; border-radius:4px; }
    .traffic-piece { z-index:1; min-width:0; min-height:0; padding:2px; border:2px solid #9c2528; border-radius:8px; background:#c83c3c; color:white; font-size:clamp(.75rem,4vw,1.1rem); font-weight:800; touch-action:manipulation; }
    .traffic-piece.target { background:#143627; border-color:#d4af37; font-size:clamp(1rem,6vw,1.5rem); }
    .traffic-piece[aria-pressed="true"] { outline:3px solid #d4af37; outline-offset:1px; }
    .traffic-controls { display:flex; justify-content:center; gap:12px; margin:10px auto; }
    .traffic-controls button { min-width:54px; min-height:48px; font-size:1.35rem; touch-action:manipulation; }
    @media(max-width:420px) { .sudoku-grid-9 { width:min(100%,360px); } .traffic-board { width:min(100%,320px); } }
  `;
  document.head.appendChild(styles);

  const puzzleForDay = (day) => PUZZLES[day - 1];
  const sudokuPuzzle = [
    [5,3,0,0,7,0,0,0,0], [6,0,0,1,9,5,0,0,0], [0,9,8,0,0,0,0,6,0],
    [8,0,0,0,6,0,0,0,3], [4,0,0,8,0,3,0,0,1], [7,0,0,0,2,0,0,0,6],
    [0,6,0,0,0,0,2,8,0], [0,0,0,4,1,9,0,0,5], [0,0,0,0,8,0,0,7,9]
  ];
  const sudokuGivens = sudokuPuzzle.map((row) => row.map((value) => value !== 0));

  function renderSudokuBoard() {
    if (customGame.day !== 24 || !customGame.sudoku || customGame.sudoku.length !== 9) {
      customGame = { day:24, sudoku:sudokuPuzzle.map((row) => row.slice()), traffic:null, selectedBlock:null };
    }
    selectedSudokuCell = null;
    gameArea.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'sudoku-grid-9';
    grid.setAttribute('role','group');
    grid.setAttribute('aria-label','9 by 9 Sudoku grid. Tap an empty square, then choose a number.');
    customGame.sudoku.forEach((row,r) => row.forEach((value,c) => {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = `sudoku-cell${sudokuGivens[r][c] ? ' given' : ''}`;
      cell.textContent = value || '·';
      cell.setAttribute('aria-label',`Row ${r+1}, column ${c+1}: ${value || 'empty'}${sudokuGivens[r][c] ? ', fixed clue' : ''}`);
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.disabled = sudokuGivens[r][c];
      cell.addEventListener('click',() => {
        selectedSudokuCell = { r, c };
        grid.querySelectorAll('.sudoku-cell').forEach((item) => item.classList.remove('selected'));
        cell.classList.add('selected');
        grid.setAttribute('aria-label',`Selected row ${r+1}, column ${c+1}. Choose a number below.`);
      });
      grid.appendChild(cell);
    }));
    gameArea.appendChild(grid);
    const pad = document.createElement('div');
    pad.className = 'sudoku-pad';
    pad.setAttribute('role','group');
    pad.setAttribute('aria-label','Choose a Sudoku number');
    for (let value=1; value<=9; value++) {
      const button = document.createElement('button');
      button.type='button'; button.className='button button-quiet'; button.textContent=String(value);
      button.setAttribute('aria-label',`Enter ${value}`);
      button.addEventListener('click',() => setSudokuValue(value));
      pad.appendChild(button);
    }
    const erase = document.createElement('button');
    erase.type='button'; erase.className='button button-quiet'; erase.textContent='⌫'; erase.setAttribute('aria-label','Clear selected square');
    erase.addEventListener('click',() => setSudokuValue(0));
    pad.appendChild(erase);
    gameArea.appendChild(pad);
    const note = document.createElement('p');
    note.className='puzzle-prompt sudoku-instructions';
    note.textContent='Tap an empty square, then tap a number. Use ⌫ to clear your selection.';
    gameArea.appendChild(note);
  }

  function setSudokuValue(value) {
    if (!selectedSudokuCell) {
      feedback.textContent='Choose an empty square first.';
      feedback.className='feedback gentle';
      return;
    }
    const {r,c}=selectedSudokuCell;
    if (sudokuGivens[r][c]) return;
    customGame.sudoku[r][c]=value;
    renderSudokuBoard();
  }

  function validSudoku(grid) {
    const isSet = (values) => values.length===9 && values.every((value)=>Number.isInteger(value)&&value>=1&&value<=9) && new Set(values).size===9;
    if (!grid || grid.length!==9 || !grid.every((row)=>row.length===9)) return false;
    for (let r=0;r<9;r++) if (!isSet(grid[r])) return false;
    for (let c=0;c<9;c++) if (!isSet(grid.map((row)=>row[c]))) return false;
    for (let br=0;br<9;br+=3) for (let bc=0;bc<9;bc+=3) {
      const values=[];
      for (let r=br;r<br+3;r++) for (let c=bc;c<bc+3;c++) values.push(grid[r][c]);
      if (!isSet(values)) return false;
    }
    return sudokuPuzzle.every((row,r)=>row.every((value,c)=>!value||grid[r][c]===value));
  }

  const initialTraffic = () => [
    {id:'target',label:'🛷',row:2,col:0,length:2,axis:'h',target:true},
    {id:'A',label:'A',row:1,col:2,length:2,axis:'v'},
    {id:'B',label:'B',row:0,col:5,length:2,axis:'v'},
    {id:'C',label:'C',row:4,col:2,length:2,axis:'h'}
  ];

  function trafficCells(block,row=block.row,col=block.col) {
    return Array.from({length:block.length},(_,i)=>`${row+(block.axis==='v'?i:0)},${col+(block.axis==='h'?i:0)}`);
  }

  function renderTrafficBoard() {
    if (customGame.day!==activePuzzle.day || !Array.isArray(customGame.traffic)) {
      customGame={day:activePuzzle.day,sudoku:null,traffic:initialTraffic(),selectedBlock:null};
    }
    gameArea.innerHTML='';
    const board=document.createElement('div');
    board.className='traffic-board';
    board.setAttribute('role','group');
    board.setAttribute('aria-label','Six by six sleigh sliding puzzle');
    for(let i=0;i<36;i++) { const cell=document.createElement('span'); cell.className='traffic-cell'; board.appendChild(cell); }
    for(const block of customGame.traffic) {
      const piece=document.createElement('button');
      piece.type='button'; piece.className=`traffic-piece${block.target?' target':''}`;
      piece.textContent=block.label;
      piece.style.gridRow=`${block.row+1} / span ${block.axis==='v'?block.length:1}`;
      piece.style.gridColumn=`${block.col+1} / span ${block.axis==='h'?block.length:1}`;
      piece.setAttribute('aria-label',block.target?'Santa’s sleigh':`Vehicle ${block.id}`);
      piece.setAttribute('aria-pressed',String(customGame.selectedBlock===block.id));
      piece.addEventListener('click',()=>{
        customGame.selectedBlock=customGame.selectedBlock===block.id?null:block.id;
        renderTrafficBoard();
      });
      board.appendChild(piece);
    }
    gameArea.appendChild(board);
    const controls=document.createElement('div');
    controls.className='traffic-controls';
    const selected=customGame.traffic.find((block)=>block.id===customGame.selectedBlock);
    if(selected) {
      const directions=selected.axis==='h'?[['←',0,-1],['→',0,1]]:[['↑',-1,0],['↓',1,0]];
      for(const [label,dr,dc] of directions) {
        const button=document.createElement('button'); button.type='button'; button.className='button button-quiet'; button.textContent=label;
        button.setAttribute('aria-label',`Move selected piece ${label}`);
        button.addEventListener('click',()=>moveTrafficPiece(selected.id,dr,dc));
        controls.appendChild(button);
      }
      gameArea.appendChild(controls);
    }
    const note=document.createElement('p'); note.className='puzzle-prompt traffic-instructions';
    note.textContent=selected?'Use the arrows to move the selected piece. Tap it again to unselect.':'Tap a vehicle to select it; tap another vehicle to switch selection.';
    gameArea.appendChild(note);
  }

  function moveTrafficPiece(id,dr,dc) {
    const block=customGame.traffic.find((item)=>item.id===id);
    if(!block || (block.axis==='h'&&dr!==0) || (block.axis==='v'&&dc!==0)) return;
    const row=block.row+dr,col=block.col+dc;
    if(row<0||col<0||row+(block.axis==='v'?block.length:1)>6||col+(block.axis==='h'?block.length:1)>6) return;
    const occupied=new Set(trafficCells(block,row,col));
    for(const other of customGame.traffic) {
      if(other===block) continue;
      if(trafficCells(other).some((cell)=>occupied.has(cell))) return;
    }
    block.row=row; block.col=col;
    renderTrafficBoard();
    if(block.target&&block.col===4) {
      feedback.textContent='The sleigh made it to the exit! Tap Check answer to finish.';
      feedback.className='feedback correct';
    }
  }

  const previousRenderGame=renderGame;
  renderGame=function() {
    hintButton.hidden=false;
    submitButton.hidden=false;
    modalTitle.textContent=`Day ${activePuzzle.day} puzzle`;
    if(activePuzzle.day===24) { renderSudokuBoard(); return; }
    if(activePuzzle.day===6||activePuzzle.day===26) { renderTrafficBoard(); return; }
    if(activePuzzle.day===25) {
      gameArea.innerHTML='';
      prompt.textContent='A little holiday surprise, just for you.';
      const greeting=document.createElement('div');
      greeting.className='christmas-greeting'; greeting.setAttribute('role','status');
      greeting.textContent='🎄 Merry Christmas, Donny! 🎄';
      gameArea.appendChild(greeting);
      hintButton.hidden=true; submitButton.hidden=true;
      return;
    }
    if(activePuzzle.day===28) {
      Object.assign(puzzleForDay(28),{
        type:'logic', title:'', prompt:'What do people often say to one another at midnight on January 1?',
        answer:'Happy New Year', acceptedAnswers:['Happy New Year!'],
        hint:'It is a cheerful greeting for the start of a new year.',
        fact:'“Happy New Year” is a common greeting shared at the start of January.'
      });
    }
    previousRenderGame();
  };

  const previousValidate=validateCustomPuzzle;
  validateCustomPuzzle=function() {
    if(activePuzzle?.day===24) {
      if(validSudoku(customGame.sudoku)) completePuzzle();
      else { feedback.textContent='Check every row, column, and 3×3 box: each must contain 1–9 once.'; feedback.className='feedback try-again'; }
      return true;
    }
    if(activePuzzle?.day===6||activePuzzle?.day===26) {
      const sleigh=customGame.traffic?.find((item)=>item.target);
      if(sleigh?.col===4) completePuzzle();
      else { feedback.textContent='Move the sleigh to the right edge after clearing its row.'; feedback.className='feedback try-again'; }
      return true;
    }
    return previousValidate();
  };

  // Ensure the alternate New Year greeting is accepted with standard answer
  // normalization, while preserving the previous custom checker.
  const previousCheck=checkAnswer;
  checkAnswer=function() {
    if(activePuzzle?.day===28) {
      const guess=document.getElementById('typed-answer')?.value.trim()||'';
      const accepted=[activePuzzle.answer,...(activePuzzle.acceptedAnswers||[])];
      if(guess&&accepted.some((answer)=>normalize(guess)===normalize(answer))) { completePuzzle(); return; }
    }
    previousCheck();
  };
})();
