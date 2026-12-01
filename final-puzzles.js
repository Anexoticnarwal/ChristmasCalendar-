// Final thematic puzzle overrides. Loaded after every legacy correction script so
// these definitions are the active content in the rendered calendar.
(() => {
  const puzzle = (day) => PUZZLES[day - 1];
  const setPuzzle = (day, content) => Object.assign(puzzle(day), content);

  // Keep the remaining scrambles distinct and tied to their specific themes.
  const scrambles = {
    1: ['The German Fruit Bread', 'Unscramble the name of this traditional German Christmas fruit bread.', 'STOLLEN', 'It is often dusted with powdered sugar.'],
    7: ['Deep Freeze', 'Unscramble the word for ground that stays frozen for at least two consecutive years.', 'PERMAFROST', 'The word begins with “perma-,” meaning lasting.'],
    9: ['Spiced & Steaming', 'Unscramble the name of a warm drink made with wine, fruit, and spices.', 'MULLED WINE', 'It is gently heated with seasonal spices.'],
    10: ['A Wise Gift', 'Unscramble the name of an aromatic resin brought as a gift in the Nativity story.', 'FRANKINCENSE', 'It is one of the three gifts traditionally brought by the visitors.'],
    16: ['Ballet Hero', 'Unscramble the name of the wooden toy soldier in a famous Christmas ballet.', 'NUTCRACKER', 'His story is often performed during the holiday season.'],
    22: ['Holiday Greenery', 'Unscramble the name of a plant often hung as holiday greenery.', 'MISTLETOE', 'The word combines “mist” with an old word for a twig.'],
    31: ['Ring in the New Year', 'Unscramble a word for a joyful event or observance, such as a New Year celebration.', 'CELEBRATION', 'It is a festive gathering or occasion.']
  };
  for (const [day, [title, prompt, answer, hint]] of Object.entries(scrambles)) {
    const item = puzzle(Number(day));
    Object.assign(item, { type: 'scramble', title, prompt, answer, hint });
    const letters = answer.replace(/[^a-z]/gi, '').toUpperCase().split('');
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }
    if (letters.join('') === answer.replace(/[^a-z]/gi, '').toUpperCase()) {
      letters.push(letters.shift());
    }
    item.scramble = letters.join(' ');
    item.fact = `The answer is ${answer}, a word connected with winter or the holiday season.`;
  }

  setPuzzle(4, {
    type: 'logic', title: 'The Silent Guest',
    prompt: 'I fall without making a sound, wear a white coat, and disappear when the sun comes out. What am I?',
    answer: 'Snow', acceptedAnswers: ['Snowflake'],
    hint: 'Think of what can blanket the ground in winter.',
    fact: 'A snowflake forms when water vapor freezes into an ice crystal in a cloud.'
  });

  setPuzzle(13, {
    type: 'logic', title: 'Jingle All the Way',
    prompt: 'What holiday was the song “Jingle Bells” originally written to celebrate?',
    answer: 'Thanksgiving',
    hint: 'It is a U.S. holiday celebrated in November, before Christmas.',
    fact: '“Jingle Bells” was published in 1857 as “The One Horse Open Sleigh” and is widely associated with Thanksgiving origins.'
  });

  setPuzzle(15, {
    type: 'logic', title: 'Santa’s Mislabeled Sacks',
    prompt: 'Santa has three toy sacks labeled “Candy”, “Coal”, and “Mixed”, and every label is wrong. You can reach into just one sack without looking to pull out one item. Which sack do you pick to correctly relabel all three?',
    answer: 'Mixed', acceptedAnswers: ['The mixed sack'],
    hint: 'Choose the sack whose incorrect label gives you the most information about what it can contain.',
    fact: 'Because every label is wrong, one item from the sack labeled “Mixed” identifies its contents; the other two sacks can then be determined by elimination.'
  });

  setPuzzle(18, {
    type: 'logic', title: 'The Frosty Paradox',
    prompt: 'What can you catch in the middle of winter without ever throwing anything?',
    answer: 'A cold', acceptedAnswers: ['Cold'],
    hint: 'It is an illness people commonly associate with chilly seasons.',
    fact: 'The phrase “catch a cold” means to become ill; it does not involve catching a thrown object.'
  });

  setPuzzle(19, {
    type: 'logic', title: 'Odd Ornament Out',
    prompt: 'Which of Santa’s reindeer shares a name with another holiday mascot?',
    answer: 'Cupid',
    hint: 'This reindeer shares a name with the winged figure associated with Valentine’s Day.',
    fact: 'Cupid is one of the reindeer named in the poem “A Visit from St. Nicholas.”'
  });

  setPuzzle(21, {
    type: 'logic', title: 'Countdown to Christmas',
    prompt: 'If the day before yesterday was three days before Christmas Eve (December 24), what date is today?',
    answer: 'December 23', acceptedAnswers: ['Dec 23', '23'],
    hint: 'Three days before December 24 is December 21. That date was the day before yesterday.',
    fact: 'If December 21 was the day before yesterday, yesterday was December 22 and today is December 23.'
  });

  setPuzzle(27, {
    type: 'logic', title: 'The Midnight Chimes',
    prompt: 'If a New Year’s Eve clock takes 11 seconds to chime 12 times at midnight, how many seconds does it take to chime 6 times?',
    answer: '5', acceptedAnswers: ['5 seconds'],
    hint: 'Twelve chimes have eleven gaps between them. Six chimes have how many gaps?',
    fact: 'The time is measured between chimes: 12 chimes make 11 intervals, so 6 chimes make 5 intervals.'
  });

  setPuzzle(28, {
    type: 'logic', title: 'Auld Lang Syne',
    prompt: 'What does the traditional New Year’s Scottish phrase “Auld Lang Syne” translate to in English?',
    answer: 'Old long since', acceptedAnswers: ['Days gone by', 'Times long past'],
    hint: 'The phrase refers to times long ago and memories of the past.',
    fact: '“Auld Lang Syne” is commonly rendered as “old long since,” or more naturally, “days gone by.”'
  });

  setPuzzle(30, {
    type: 'logic', title: 'The Three Santa Hats',
    prompt: 'Three people wear festive Santa or elf hats, chosen from exactly two red hats and one green hat. The person at the back sees the two hats ahead and says, “I do not know my color.” The middle person sees the front person’s hat and also says, “I do not know.” What color is the front person’s hat?',
    answer: 'red',
    hint: 'If the front person wore green, the middle person could work out their own hat color immediately.',
    fact: 'The back person’s uncertainty means the two hats ahead are not both red. The middle person’s uncertainty then shows the front hat is red.'
  });

  // Preserve app.js normalization and completion behavior while accepting the
  // explicitly listed alternate text answers for the new puzzles.
  const originalCheckAnswer = checkAnswer;
  checkAnswer = function () {
    if (activePuzzle && !state.completed.includes(activePuzzle.day)) {
      let guess = '';
      if (activePuzzle.type === 'trivia') {
        guess = gameArea.querySelector('.answer-options')?.dataset.answer || '';
      } else if (activePuzzle.type === 'scramble') {
        guess = document.getElementById('typed-answer')?.value.trim() || selectedLetters.map((item) => item.letter).join('');
      } else {
        guess = document.getElementById('typed-answer')?.value.trim() || '';
      }
      const accepted = [activePuzzle.answer, ...(activePuzzle.acceptedAnswers || [])];
      if (guess && accepted.some((answer) => normalize(guess) === normalize(answer))) {
        completePuzzle();
        return;
      }
    }
    originalCheckAnswer();
  };
})();
