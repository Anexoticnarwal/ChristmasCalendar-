// Apply puzzle content corrections before the calendar renders.
const day = (number) => PUZZLES[number - 1];

// Replace overly obvious or easy challenges and make open-ended answers concise.
day(1).title = 'The Alpine Holiday Loaf';
day(1).prompt = 'This German holiday bread hides a sweet center of dried fruit and often gets a snowy dusting. What is it called?';
day(1).answer = 'STOLLEN';
day(6).title = 'The Three Switches';
day(6).prompt = 'Three switches are outside a closed room, and one controls a bulb inside. You may enter only once. Use the bulb’s warmth as well as its light to identify the switch. What clue tells you which switch was on earlier?';
day(6).answer = 'bulb temperature';
day(8).type = 'logic';
day(8).title = 'The Upside-Down Lake';
day(8).prompt = 'A lake freezes from the surface downward, leaving liquid water below. Which property of water makes this unusual layering possible?';
day(8).answer = 'density';
day(8).hint = 'Think about how water’s density changes as it cools and freezes.';
day(9).title = 'Family by the Fireside';
day(9).prompt = 'A grandfather, his son, and his grandson share three mugs of cocoa. There are two fathers and two sons, but only three people. Which three generations are present?';
day(9).answer = 'grandfather father grandson';
day(18).title = 'The Helpful Bathroom Essential';
day(19).title = 'A Drift in the Wind';
day(22).title = 'Beneath the Mistletoe';
day(22).prompt = 'Unscramble the parasitic evergreen whose name joins two words: the first means “mist,” and the second is an old word for a twig.';
day(22).answer = 'MISTLETOE';
day(24).type = 'sudoku';
day(24).title = 'The Snowflake Sudoku';
day(24).prompt = 'Complete the 4×4 winter Sudoku: place 1–4 so each row, column, and 2×2 square contains every number once.';
day(24).answer = 'solved';
day(24).hint = 'Tap an empty cell to cycle through 1, 2, 3, 4, then blank.';
day(24).fact = 'A tiny logic grid can make a wonderfully cozy winter challenge.';
day(25).title = 'A Sweet Seasonal Drink';
day(25).prompt = 'Unscramble the warm, spiced drink traditionally made by heating wine with fruit and spices.';
day(25).answer = 'MULLED WINE';
day(25).fact = 'Merry Christmas Donny!';
day(26).type = 'unblock';
day(26).title = 'Santa’s Sleigh Traffic Jam';
day(26).prompt = 'Slide the red sleigh along its row and move the other sleds out of the way so it can reach the exit on the right.';
day(26).answer = 'solved';
day(26).hint = 'Select a sled, then use the arrow buttons to slide it one square at a time.';
day(26).fact = 'You cleared the way for Santa’s sleigh!';

// Scrambles are shuffled, never shown in their answer order. Keep the exact letter inventory.
for (const puzzle of PUZZLES) {
  if (puzzle.type !== 'scramble') continue;
  const letters = puzzle.answer.replace(/[^a-z]/gi, '').toUpperCase().split('');
  if (letters.length > 1) {
    let candidate = letters.slice();
    do {
      candidate = letters.slice();
      for (let i = candidate.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [candidate[i], candidate[j]] = [candidate[j], candidate[i]];
      }
    } while (candidate.join('') === letters.join(''));
    puzzle.scramble = candidate.join(' ');
  } else {
    puzzle.scramble = letters.join(' ');
  }
}
