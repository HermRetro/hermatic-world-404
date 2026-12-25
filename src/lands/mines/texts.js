// What is said and written in the Echo Mines.

export const people = {
  // Lamp Room, c50. Let her finish the tick before she looks up.
  una: {
    first: ['Mind the grating. It looks back.', 'I keep forty lamps. I count forty-one.'],
    // Before puzzle 6.
    again: ['I count from both ends.', 'Then once more for fear.'],
    // Looking along the hooks before puzzle 6.
    hooks: 'Nobody goes out without a lamp. So nobody is out.',
    // A bell interrupts her walk along the bench.
    interrupted: 'One.',
    // Puzzle 6, the needle lights her head lamp. Before sent:una.
    flare: ['Oh. That one is mine.', 'Forty-one.'],
    // If her own lamp is already on hook 42.
    flareAfterLetter: 'Mine on the hook. Still forty-one.',
    // Puzzle 6, she numbers the beetle 41 and hands over item:fork.
    beetle: [
      "You're no lamp. You're a liar with a nice face.",
      'Take the fork. I used it to see who answers.',
    ],
    // After puzzle 6, before secret 20.
    fork: 'Forty-one. And I know which one.',
    // Puzzle 9, before the Canon opens.
    aunt: ['My aunt sang duets down here.', 'Never brought anyone.'],
    // The girl has tried the folding chair in Shift Change.
    toma: 'Toma? He was here. It was lunch.',
    // Carrying the hand bell from the Fifth Cup, then setting it down here.
    bell: 'Put that down.',
    bellDown: 'No. Not like that.',
    // Singing stone from the lower hall.
    singingStone: 'Three little cuts. Mind my lamps.',
    // A felt cushion taken from her bunk.
    cushion: 'I sleep on my good ear.',
    // The board goes back to 00. She coughs, then says this only if asked.
    bump: 'It was going so well.',
    // Secret 17, the board reaches 11.
    eleven: 'Baked this at ten. Let it cool for one.',
    // mines/heart.
    heart: ['They did ask me to hold the last note.', 'I stopped counting.'],
    // home:mines-2, the lamp below her grating.
    sun: "I do the Miner's Sun on my fingers. Takes two goes.",
    // Secret 20, the fifth lamp has joined the walk.
    fifthCup: "Forty-two. Don't tell me. I like it.",
    // letter:una. She counts up one side of the paper, turns it over and gives tag 42.
    letter: 'Ninety-one words. One of them twice.',
    // Next E after sent:una.
    letterAgain: "It was 'come'.",
    afterLetter: 'I read it again. Slower on that word.',
    dawn: 'First shift. Sharpened both ends.',
    night: 'Night shift. Count the wicks before you trim them.',
    rain: "Raining. That's the nail above my bunk dripping.",
    later: [
      'Three more shifts in this pencil.',
      'Moths go on a different sheet.',
      'I can tell which hook by the squeak.',
      'Two mice in the shawl. One each end.',
    ],
  },
}

// End of shift, canteen queue at the Points. Young Toma raises his cap.
export const talks = {
  canteen: [
    ['miner', 'Room for one?'],
    ['toma', 'Going in. Mind the soup.'],
  ],
}

export const murmurs = {
  // Una on the bench in the Lamp Room, before the beetle has a tag.
  counting: ['Thirty-nine. Forty.', 'Stand still.'],
  // After puzzle 6, to the beetle on the desk.
  desk: ['Six feet. Hold still.'],
}

export const signs = {
  // Shift Change, on the chair beside the cage. Secret 1.
  lift: 'LIFT. ONE UP. TWO DOWN.\nTHREE FOR PEOPLE.\nBACK AFTER LUNCH.',
  // West Adit, slate at the Old Mouth. Puzzle 15.
  oldMouth: "PLEASE DON'T SHOUT.\nSTILL ANSWERING TUESDAY.",
  // Lamp Room, over the two number flaps.
  bumpBoard: 'DAYS WITHOUT A BUMP',
  // Puzzle 11, brass plate beside the wire stone at the Points.
  wire: 'ALWAYS A TOUCH LATE.\nNOT YOUR FAULT.\nASK LIFT MAN FOR WIRE.',
  // Puzzles 13 and 14, over the ledger in the Fifth Cup.
  ledger: 'RUNG ONCE.\nHEARD FOUR TIMES.\nWHO STOOD WHERE?',
  // The Deaf Room, chalk, 3 px high.
  moss: 'ssh',
}

export const labels = {
  // Ear trumpet, odd:mines.
  odd: ['TUBA, FOR ANTS', 'It works the other way round.'],
  // End of shift in the Long Quiet, on the bucket at c14.
  bucket: 'NOT A WORM.\nNAME LATER.',
}

export const papers = {
  // Three for People, third time she looks in the lunch tin.
  sandwiches: {
    title: 'Inside the lid',
    text: "Whoever is eating these, the egg ones are Thursday's.",
    by: 'Toma',
    shows: 'A thumbprint in butter where the paper was folded.',
  },
  // On the desk in the Lamp Room, before puzzle 6.
  tally: {
    title: 'Lamps',
    text: '40. 41. 40, 41. Asked them to stand still. 41.',
    by: 'Una',
    shows: 'Four rows of ten ticks. One more in the margin.',
  },
}

export const prints = {
  // Puzzle 12, carved on the west balcony. Halves two letters apart until viewed whole.
  verse: [
    'Far man strikes and lets it go.',
    'Next man waits till it comes by.',
    'Nobody strikes when he is told.',
    'All of us are home on time.',
  ],
  // End of shift, the fixed number on the old Lamp Room board.
  oldBoard: '211',
  // Brass number on the beetle after puzzle 6.
  beetleTag: '41',
  // sent:una, for the hook that holds her lamp.
  tag: '42',
  // In the coat pocket at Night Watch, tape:nightwatch.
  tape: 'NIGHT WATCH',
}
