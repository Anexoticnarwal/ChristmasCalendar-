// Keep every daily puzzle grounded in Christmas or winter themes.
// This runs after app.js (which defines PUZZLES) and before calendar-repair.js.
const winterReplacements = {
  3: {
    title: 'A Snowflake’s Secret',
    prompt: 'I drift down from winter clouds, and no two of my delicate crystal patterns are exactly alike. What am I?',
    answer: 'snowflake',
    hint: 'Look closely at the flakes on your mittens.'
  },
  6: {
    type: 'trivia',
    title: 'A One-Horse Open Sleigh',
    prompt: 'In the song “Jingle Bells,” what kind of sleigh carries the singer through the snow?',
    answer: 'one horse open sleigh',
    hint: 'The answer is in the song’s chorus.',
    options: ['One-horse open sleigh', 'Reindeer-powered sleigh', 'A moonlit snowcat', 'A frosty carriage']
  },
  20: {
    title: 'Warm Hands on a Winter Walk',
    prompt: 'I keep your hands cozy on a snowy walk. I come as a pair, and each one has a place for your thumb. What am I?',
    answer: 'mitten',
    hint: 'You wear one on each hand; the plural is often used.'
  },
  23: {
    title: 'Santa’s Present Count',
    prompt: 'Santa has 8 presents on his sleigh. He delivers 3 at a snowy cabin and 2 at a village home. How many presents are left?',
    answer: '3',
    hint: 'Subtract both deliveries from the starting number.'
  },
  26: {
    title: 'The Advent Candle',
    prompt: 'An Advent candle is 20 cm long. After 4 cm of wax has burned away, how long is the candle?',
    answer: '16',
    hint: 'Subtract the burned length from the starting length.'
  },
  28: {
    type: 'trivia',
    title: 'A Snowy Christmas Friend',
    prompt: 'What cheerful winter figure is traditionally made by stacking snowballs and adding a carrot nose?',
    answer: 'snowman',
    hint: 'This snow-made friend might wear a scarf and a hat.',
    options: ['Snowman', 'Snow angel', 'Ice castle', 'Yule goat']
  },
  30: {
    title: 'The Christmas Bell',
    prompt: 'A Christmas bell rings six times in five seconds at an even pace. How many seconds does it take to ring twelve times?',
    answer: '11',
    hint: 'Count the gaps between rings, not the rings.'
  },
  34: {
    title: 'A Word on the Christmas Card',
    prompt: 'Unscramble the traditional Christmas greeting often printed on festive cards: E O N L.',
    answer: 'NOEL',
    hint: 'It is a four-letter word for a Christmas celebration or song.'
  }
};

for (const [day, replacement] of Object.entries(winterReplacements)) {
  Object.assign(PUZZLES[Number(day) - 1], replacement);
}
