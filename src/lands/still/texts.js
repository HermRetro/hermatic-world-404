// What is said and written in the Still.

export const people = {
  // At Supper and on the way down, add one word per third of a second of T.
  // On the way up take the same words back, last first, including their punctuation.
  otis: {
    first: "Good evening. Don't get up.",
    again: 'Back so soon? I was on the same line.',
    // At Supper as the others leave, T -4 to 0. The toast itself is silent.
    staying: "I'll finish this column, if you don't mind.",
    // T 0 to 10.5 at the head of the table.
    tuesday: "It's Tuesday, isn't it? It feels like one.",
    // From T 10.5, as the sheet goes up past him. Leave the last word bare.
    column: 'Column three ends in the middle of a',
    // On the way down the Stump, before she has caught the sheet.
    missing: 'I had the rest of that here a moment ago.',
    // As she goes past in the other direction.
    passing: 'You after me? Me after you?',
    // First time she moves forward again after winding his speech back.
    interrupted: 'You keep taking the words out of my mouth.',
    // T 26 to 40, while it rains outside.
    rain: 'Rain before supper. Supper before rain.',
    // Close to the floor, with time left to say it.
    nearGround: "I'm told the ground is very nice.",
    // Any letter before column four. There is no delivery for Otis.
    withLetter: "No post today. It's only Tuesday.",
    // While he is falling, below the Supper floor.
    withChair: 'Do take a seat. I appear to have left mine upstairs.',
    withHatbox: 'My hat? How good of you. Those are my feet.',
    withSheet: 'Is that column four? I recognise the tear.',
    // Puzzle 8. At the stop against his shoes (T 12.9) hold the whole courtesy up.
    stairs: 'Would you mind? You are on my stairs.',
    // Puzzle 5 or 8. He steps aside and out of T. From here on he speaks in ordinary time.
    sheet: ['Much obliged.', 'It says Wednesday.'],
    // He hands over the slip with the cellar times.
    slip: "This is my brother-in-law's. It was keeping my place.",
    // By the Porch fire on her next visit.
    fire: 'Wednesday. Who would have thought.',
    // road/home-still, the empty square in place of the mountain.
    mountain: 'It still falls? Habit, I suppose.',
    // Secret 7, the cup has landed safely.
    cup: 'Ah. I had given up on that.',
    // The sixth chair is back at Supper.
    chair: 'That was your place. We left room for your elbows.',
    // Puzzle 9, the carillon restored.
    regulator: 'There was a verse to that. I knew it better coming down.',
    // Puzzle 7, the tram has begun to run.
    tram: 'I used to walk home in that car, if it was wet.',
    // Puzzle 11, after the wine door has been opened from inside.
    wine: 'Did he bring two bottles? He went down for one.',
    // T 35.5 to 40, the cat by the Porch fire.
    cat: 'She came in backwards. I took it she was leaving.',
    // Any letter by the fire, after the date has changed for him.
    post: 'Wednesday. There may be something for me tomorrow.',
    night: 'Do you need the light? I know this bit by heart.',
    later: [
      'The soup was good. It was always about to be.',
      'The two from the bridge share a pair of glasses. They sit very close.',
      'Mrs D. had a bone in her bag. She was going straight home.',
      'I have read the paper right through. Even the price.',
    ],
  },
}

// No conversation over the toast, and nothing through the Watch Room flap.
export const talks = {}
export const murmurs = {}

export const signs = {
  // Stone over the Porch arch. Slide the lower halves of all the letters 4 px right.
  porch: 'PLEASE SIT',
  // Half buried in the breach on the east side of the Stump.
  breach: 'DO NOT RUN ON THE STAIRS',
  // Beside the tram queue as seen through the handheld.
  queue: 'PLEASE DO NOT RUN',
  inn: 'THE LONG TABLE',
}

export const labels = {
  // The red egg timer on the Workshop shelf.
  odd: ['BEETLE, WOUND UP. DO NOT HATCH INDOORS', 'Rings when it is ready. So can you.'],
  catTag: 'M.',
}

export const papers = {
  // Puzzle 11, folded into the paper Otis gives her after column four.
  steward: {
    title: 'Wine for six',
    text:
      'Down at eight to. Up at two to. Mind the cellar door. It shuts itself behind you.\n' +
      'Seconds, not minutes. We were quick in those days.',
  },
  // Secret 11, inside the door in the air above the sunken Supper.
  guests: {
    title: 'Table for six',
    text:
      'Mr O. by the window. The two from the bridge. The clockmaker, if he can stop.\n' +
      'The lady with the dog, without the dog.\nOne more. She will be late. Keep the chair.',
    shows: 'In place of the sixth name, a pair of headphones.',
  },
  // The two parts of the newspaper, puzzle 5. The first stays in his hands.
  columnThree: {
    title: 'Column three',
    text: 'TOWER TO STAY OPEN LATE\nThe owners see no reason for',
  },
  // The loose sheet under the ceiling.
  columnFour: {
    title: 'Column four',
    text: 'WEDNESDAY\nFair, later evening.\nLeft behind: one umbrella.\nFound: one umbrella.',
  },
  // Card under the ticking cushion in the Watch Room.
  cushion: { title: 'Permission', text: 'One may tick.', by: 'M.' },
  // Secret 3, beneath the hooks in the hollow foot of the Needle. No writing.
  sixthPlace: {
    title: 'Place card',
    shows: 'A pair of headphones drawn on a folded card.',
  },
}

export const prints = {
  // The five written cards on the Supper table. The two from the bridge have one each.
  placeCards: ['MR O.', 'THE TWO', 'THE TWO', 'M.', 'MRS D.'],
  // Scratched in the wood of the model in the Attic.
  attic: 'It was like this when I found it.',
  // The cab at the Stop, also when the hour strikes 4:04.
  tram: '4:04',
  // E on the empty bucket at the Lip and on the fallen bell from T 30.
  bucket: 'ting',
  fallenBell: 'tock',
  // Wine room, left to right. Pictures only, including the toast bottle.
  bottles: [
    { shows: 'Rain in a bed of reeds.' },
    { shows: 'Snow at a high window in a cog wheel.' },
    { shows: 'Wind in the top of a tree.' },
    { shows: 'A hare in fog.' },
    { shows: 'Lightning above a kite.' },
    { shows: 'Stars falling past a cliff.' },
    { shows: 'An empty bottle with no label.' },
    { shows: 'A pair of headphones.' },
  ],
}
