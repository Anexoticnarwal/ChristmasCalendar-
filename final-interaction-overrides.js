// Final UI and gameplay corrections. Loaded after every legacy override.
(() => {
  const title = document.getElementById('modal-title');
  const prompt = document.getElementById('puzzle-prompt');
  const hintButton = document.getElementById('hint-button');
  const submitButton = document.getElementById('submit-button');
  title.classList.add('visually-hidden');

  const style = document.createElement('style');
  style.textContent = `
    .visually-hidden { position:absolute!important; width:1px!important; height:1px!important; padding:0!important; margin:-1px!important; overflow:hidden!important; clip:rect(0,0,0,0)!important; white-space:nowrap!important; border:0!important; }
    .sudoku-grid-9 { width:min(100%,396px); aspect-ratio:1; display:grid; grid-template-columns:repeat(9,minmax(0,1fr)); grid-template-rows:repeat(9,minmax(0,1fr)); gap:1px; margin:14px auto; border:2px solid #55745f; background:#55745f; }
    .sudoku-cell { min-width:0; min-height:0; padding:0; border:0; border-radius:0; background:#fff; color:#143627; font-size:clamp(.72rem,4vw,1.12rem); font-weight:700; touch-action:manipulation; }
    .sudoku-cell.given { background:#e5eee7; }
    .sudoku-cell.selected { outline:3px solid #b81d24; outline-offset:-3px; background:#fff3d4; }
    .sudoku-cell:nth-child(3n) { border-right:2px solid #55745f; }
    .sudoku-cell:nth-child(n+19):nth-child(-n+27),.sudoku-cell:nth-child(n+46):nth-child(-n+54) { border-bottom:2px solid #55745f; }
    .sudoku-pad { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:7px; width:min(100%,396px); margin:10px auto; }
    .sudoku-pad button { min-height:44px; padding:6px; touch-action:manipulation; }
    .traffic-board { position:relative; width:min(100%,360px); aspect-ratio:1; display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); grid-template-rows:repeat(6,minmax(0,1fr)); gap:clamp(2px,1vw,4px); padding:clamp(3px,1vw,6px); margin:14px auto; background:#dce7df; border:2px solid #55745f; border-radius:12px; overflow:visible; }
    .traffic-cell { min-width:0; min-height:0; background:#f8faf8; border-radius:4px; }
    .traffic-cell.exit-lane { background:#fff0d2; outline:1px solid #d4af37; }
    .traffic-piece { z-index:1; min-width:0; min-height:0; padding:2px; border:2px solid #9c2528; border-radius:8px; background:#c83c3c; color:white; font-size:clamp(.75rem,4vw,1.1rem); font-weight:800; touch-action:manipulation; }
    .traffic-piece.target { background:#143627; border-color:#d4af37; font-size:clamp(1rem,6vw,1.5rem); }
    .traffic-piece[aria-pressed="true"] { outline:3px solid #d4af37; outline-offset:1px; }
    .traffic-exit { position:absolute; left:calc(100% + 3px); top:calc(6px + (100% - 12px) * 2 / 6); width:clamp(42px,14vw,58px); height:calc((100% - 12px) / 6); display:flex; align-items:center; justify-content:center; border:2px dashed #b81d24; border-left:0; border-radius:0 8px 8px 0; background:#fff0ef; color:#8f151a; font-size:clamp(.55rem,2.5vw,.72rem); font-weight:900; white-space:nowrap; }
    .traffic-controls { display:flex; justify-content:center; gap:12px; margin:10px auto; }
    .traffic-controls button { min-width:54px; min-height:48px; font-size:1.35rem; touch-action:manipulation; }
    .game-instructions { text-align:center; }
    @media(max-width:420px) { .sudoku-grid-9 { width:min(100%,360px); } .traffic-board { width:min(calc(100% - 48px),320px); margin-left:0; margin-right:48px; } .traffic-exit { left:calc(100% + 2px); width:44px; } }
  `;
  document.head.appendChild(style);

  const baseSudoku = [
    [5,3,0,0,7,0,0,0,0], [6,0,0,1,9,5,0,0,0], [0,9,8,0,0,0,0,6,0],
    [8,0,0,0,6,0,0,0,3], [4,0,0,8,0,3,0,0,1], [7,0,0,0,2,0,0,0,6],
    [0,6,0,0,0,0,2,8,0], [0,0,0,4,1,9,0,0,5], [0,0,0,0,8,0,0,7,9]
  ];
  const givens = baseSudoku.map((row) => row.map((value) => value !== 0));
  let selectedCell = null;

  function renderSudoku() {
    if (customGame.day !== 24 || !customGame.sudoku || customGame.sudoku.length !== 9) {
      customGame = { day:24, sudoku:baseSudoku.map((row) => row.slice()), traffic:null, selectedBlock:null };
    }
    selectedCell = null;
    const grid = document.createElement('div');
    grid.className = 'sudoku-grid-9';
    grid.setAttribute('role','group');
    grid.setAttribute('aria-label','Sudoku: tap an empty cell, then choose a number.');
    customGame.sudoku.forEach((row,r) => row.forEach((value,c) => {
      const cell = document.createElement('button');
      cell.type='button'; cell.className=`sudoku-cell${givens[r][c]?' given':''}`;
      cell.textContent=value||'·';
      cell.disabled=givens[r][c];
      cell.setAttribute('aria-label',`Row ${r+1}, column ${c+1}: ${value||'empty'}${givens[r][c]?', fixed clue':''}`);
      cell.addEventListener('click',() => {
        selectedCell={r,c};
        grid.querySelectorAll('.sudoku-cell').forEach((button)=>button.classList.remove('selected'));
        cell.classList.add('selected');
      });
      grid.appendChild(cell);
    }));
    gameArea.innerHTML=''; gameArea.appendChild(grid);
    const pad=document.createElement('div'); pad.className='sudoku-pad'; pad.setAttribute('role','group'); pad.setAttribute('aria-label','Number choices');
    for(let n=1;n<=9;n++) {
      const button=document.createElement('button'); button.type='button'; button.className='button button-quiet'; button.textContent=String(n); button.setAttribute('aria-label',`Enter ${n}`);
      button.addEventListener('click',()=>setSudokuCell(n)); pad.appendChild(button);
    }
    const clear=document.createElement('button'); clear.type='button'; clear.className='button button-quiet'; clear.textContent='⌫'; clear.setAttribute('aria-label','Clear selected cell');
    clear.addEventListener('click',()=>setSudokuCell(0)); pad.appendChild(clear); gameArea.appendChild(pad);
    const note=document.createElement('p'); note.className='puzzle-prompt game-instructions'; note.textContent='Tap an empty square, then tap a number below. Use ⌫ to clear it.'; gameArea.appendChild(note);
  }

  function setSudokuCell(value) {
    if(!selectedCell) { feedback.textContent='Tap an empty square first.'; feedback.className='feedback gentle'; return; }
    const {r,c}=selectedCell;
    if(givens[r][c]) return;
    customGame.sudoku[r][c]=value;
    renderSudoku();
  }

  function sudokuIsSolved(grid) {
    const valid=(values)=>values.length===9&&values.every((v)=>Number.isInteger(v)&&v>=1&&v<=9)&&new Set(values).size===9;
    if(!grid||grid.length!==9||!grid.every((row)=>row.length===9&&valid(row))) return false;
    for(let c=0;c<9;c++) if(!valid(grid.map((row)=>row[c]))) return false;
    for(let br=0;br<9;br+=3) for(let bc=0;bc<9;bc+=3) {
      const box=[]; for(let r=br;r<br+3;r++) for(let c=bc;c<bc+3;c++) box.push(grid[r][c]);
      if(!valid(box)) return false;
    }
    return baseSudoku.every((row,r)=>row.every((value,c)=>!value||grid[r][c]===value));
  }

  // This is a valid, solvable sliding-block layout. The highlighted exit is
  // on the target row; move D right, A and B down, and C up to open the lane.
  const newTrafficLayout=()=>[
    {id:'target',label:'🛷',row:2,col:0,length:2,axis:'h',target:true},
    {id:'A',label:'A',row:1,col:2,length:2,axis:'v'},
    {id:'B',label:'B',row:1,col:3,length:2,axis:'v'},
    {id:'C',label:'C',row:1,col:4,length:2,axis:'v'},
    {id:'D',label:'D',row:4,col:2,length:2,axis:'h'}
  ];
  const cellsFor=(piece,row=piece.row,col=piece.col)=>Array.from({length:piece.length},(_,i)=>`${row+(piece.axis==='v'?i:0)},${col+(piece.axis==='h'?i:0)}`);

  function renderTraffic() {
    if(customGame.day!==activePuzzle.day||!Array.isArray(customGame.traffic)) customGame={day:activePuzzle.day,sudoku:null,traffic:newTrafficLayout(),selectedBlock:null};
    const board=document.createElement('div'); board.className='traffic-board'; board.setAttribute('role','group'); board.setAttribute('aria-label','Six by six sleigh puzzle. Clear the highlighted row and move the sleigh to the EXIT on the right.');
    for(let i=0;i<36;i++) { const cell=document.createElement('span'); cell.className=`traffic-cell${i>=12&&i<18?' exit-lane':''}`; board.appendChild(cell); }
    for(const piece of customGame.traffic) {
      const button=document.createElement('button'); button.type='button'; button.className=`traffic-piece${piece.target?' target':''}`; button.textContent=piece.label;
      button.style.gridRow=`${piece.row+1} / span ${piece.axis==='v'?piece.length:1}`; button.style.gridColumn=`${piece.col+1} / span ${piece.axis==='h'?piece.length:1}`;
      button.setAttribute('aria-label',piece.target?'Santa’s sleigh':`Vehicle ${piece.id}`); button.setAttribute('aria-pressed',String(customGame.selectedBlock===piece.id));
      button.addEventListener('click',()=>{customGame.selectedBlock=customGame.selectedBlock===piece.id?null:piece.id;renderTraffic();}); board.appendChild(button);
    }
    const exit=document.createElement('div'); exit.className='traffic-exit'; exit.textContent='EXIT →'; exit.setAttribute('aria-label','Exit, aligned with the highlighted sleigh row'); board.appendChild(exit);
    gameArea.innerHTML=''; gameArea.appendChild(board);
    const selected=customGame.traffic.find((piece)=>piece.id===customGame.selectedBlock);
    if(selected) {
      const controls=document.createElement('div'); controls.className='traffic-controls';
      const dirs=selected.axis==='h'?[['←',0,-1],['→',0,1]]:[['↑',-1,0],['↓',1,0]];
      for(const [label,dr,dc] of dirs) { const button=document.createElement('button'); button.type='button'; button.className='button button-quiet'; button.textContent=label; button.setAttribute('aria-label',`Move selected piece ${label}`); button.addEventListener('click',()=>moveTraffic(selected.id,dr,dc)); controls.appendChild(button); }
      gameArea.appendChild(controls);
    }
    const note=document.createElement('p'); note.className='puzzle-prompt game-instructions';
    note.textContent=selected?'Tap the selected piece again to unselect it. Use the arrows to slide it; pieces cannot pass through each other.':'Tap a piece to select it. Clear all pieces from the gold-highlighted row, then move the sleigh to EXIT.';
    gameArea.appendChild(note);
  }

  function moveTraffic(id,dr,dc) {
    const piece=customGame.traffic.find((item)=>item.id===id);
    if(!piece||(piece.axis==='h'&&dr!==0)||(piece.axis==='v'&&dc!==0)) return;
    const row=piece.row+dr,col=piece.col+dc;
    if(row<0||col<0||row+(piece.axis==='v'?piece.length:1)>6||col+(piece.axis==='h'?piece.length:1)>6) return;
    const wanted=new Set(cellsFor(piece,row,col));
    for(const other of customGame.traffic) if(other!==piece&&cellsFor(other).some((cell)=>wanted.has(cell))) return;
    piece.row=row; piece.col=col; renderTraffic();
    if(piece.target&&piece.col===4) { feedback.textContent='The sleigh reached the exit! Tap Check answer to complete the puzzle.'; feedback.className='feedback correct'; }
  }

  const previousRender=renderGame;
  renderGame=function() {
    hintButton.hidden=false; submitButton.hidden=false;
    title.textContent=`Day ${activePuzzle.day} puzzle`;
    title.classList.add('visually-hidden');
    if(activePuzzle.day===24) { renderSudoku(); return; }
    if(activePuzzle.day===6||activePuzzle.day===26) { renderTraffic(); return; }
    if(activePuzzle.day===25) {
      gameArea.innerHTML=''; prompt.textContent='A little holiday surprise, just for you.';
      const card=document.createElement('div'); card.className='christmas-greeting'; card.setAttribute('role','status'); card.textContent='🎄 Merry Christmas, Donny! 🎄'; gameArea.appendChild(card);
      hintButton.hidden=true; submitButton.hidden=true; return;
    }
    if(activePuzzle.day===30) Object.assign(PUZZLES[29],{type:'logic',title:'',prompt:'I travel the world in one night, ride in a sleigh pulled by reindeer, and leave gifts under decorated trees. Who am I?',answer:'Santa',acceptedAnswers:['Santa Claus'],hint:'Children often leave me cookies and milk.',fact:'Santa Claus is a legendary Christmas gift-bringer inspired in part by Saint Nicholas.'});
    if(activePuzzle.day===31) Object.assign(PUZZLES[30],{title:'',prompt:'Unscramble the letters to name a joyful gathering or festive occasion.',hint:'It is something people may have on New Year’s Eve.'});
    previousRender();
    title.classList.add('visually-hidden');
  };

  const previousValidate=validateCustomPuzzle;
  validateCustomPuzzle=function() {
    if(activePuzzle?.day===24) {
      if(sudokuIsSolved(customGame.sudoku)) completePuzzle();
      else { feedback.textContent='Check each row, column, and 3×3 box: it must contain 1–9 exactly once.'; feedback.className='feedback try-again'; }
      return true;
    }
    if(activePuzzle?.day===6||activePuzzle?.day===26) {
      const sleigh=customGame.traffic?.find((piece)=>piece.target);
      if(sleigh?.col===4) completePuzzle();
      else { feedback.textContent='Clear the highlighted row and move the sleigh to the EXIT on the right.'; feedback.className='feedback try-again'; }
      return true;
    }
    return previousValidate();
  };

  const oldCheck=checkAnswer;
  checkAnswer=function() {
    if(activePuzzle?.day===30) {
      const guess=document.getElementById('typed-answer')?.value.trim()||'';
      if(['santa','santa claus'].includes(normalize(guess))) { completePuzzle(); return; }
    }
    oldCheck();
  };
})();
