// What is said and written in the Clockwork.

export const people = {
  // At the bench on Mott's Landing. Min answers only on paper.
  mott: {
    first: "Mind the beat. You're half a step out.",
    again: 'I know that step. Two to the tick.',
    // Counting the strokes on his fingers.
    onTheHour: 'Forty clocks. One opinion.',
    // At the edge of the Case, comparing his watch with the bob.
    watch: 'Watch is wrong again. Good job I brought it down to check.',
    night: "I haven't slept since Tuesday. Kept excellent time.",
    dawn: 'Sun up? I make it half a minute early.',
    snow: 'Snow on the scales upstairs. Nobody breathe on it.',
    // When she sits by his fire and he turns the lamp.
    sharingLight: 'How much of this do you want? There. Half.',
    // Before sent:mott, on his way to the tube.
    stopped: 'Min stopped his. All of them! On purpose!',
    // With the long reply about the two hats on the spike.
    counted: 'Min used a whole sheet for "No". Ruled, too.',
    withCog: 'Suits you. Which way do you turn?',
    withIceCog: 'Sixteen teeth. Fifteen, if you keep it near the fire.',
    withJack: 'Ask him where my teaspoon is.',
    withStick: 'That end goes out in the wet. I tried the other end.',
    withSparrow: 'That sparrow used to wake me up. Wound him last thing every night.',
    // square:still-2, before it goes behind VI.
    withSecondHand: 'There you are. I had to do the seconds in my head.',
    // She lands on the mattress from the Parlour.
    parlour: 'There are stairs. There were stairs.',
    // Puzzle 6, Jack lands on the mattress.
    jack: 'It rains toys on Thursdays. Usually.',
    // Puzzle 3, the drummer has sat down.
    drummer: "He's sitting? Good. He never asked.",
    // clockwork/cold, before the boiler is lit.
    cold: 'Seven mice on the ice. Six can skate.',
    // clockwork/heat
    heat: "Warm! Who's paying for that?",
    // Boiler lit and shutter shut again.
    baths: 'Seven in the bath. All seven can do that.',
    // clockwork/hour. Leave him a moment between questions.
    hour: ['It goes. What did you put in?', 'Took out?', 'Took OUT?'],
    // The treadwheel has moved the hour.
    hourJump: 'Was that lunch?',
    // Back at the bench after she checks the bowler on the pin of M.
    file: 'I put my hat on it so I would know where it was.',
    // home:still-2
    minute: 'On the minute. Now I can have lunch at twelve past.',
    // Puzzle 8, the soldiers are asleep on their feet.
    soldiers: 'Counted the hats. Best I can do with their backs to me.',
    // Puzzle 10, after winding the dancers.
    ballroom: 'Two of them now. I used to have to sing the other bit.',
    // clockwork/beat
    beat: "Something's quiet. Don't tell me what.",
    // clockwork/four
    four: 'At four? The girl. Always has been.',
    // clockwork/thirteen, after the lamp has been turned down.
    thirteen: 'Wet paint on the new one. I checked. See?',
    // On receiving his letter. He reads it standing, then seated, then draws the curtain.
    letter: 'Eleven minutes! It was nine.',
    // sent:mott, by the open curtain. Never mention the held beat.
    bench: "That's Min's end. Mind the pencil, he's got it where he wants it.",
    afterLetter: 'I dust his bench first. He always did mine first.',
    // The great tooth has been replaced in the distance.
    woodenTooth: 'Hear the wooden one? Fits better than the one they had.',
    later: [
      'I file both sides of a tooth. Min does the other side first.',
      'My kettle sings all the way down to the Mines. I get requests.',
      'Had to teach the little one to strike twelve. It used to do six twice.',
      'Had the bear in here for oil. Left his head on the good chair.',
    ],
  },
}

// The notes are on the spike below. Nobody speaks down the tube.
export const talks = {}

export const murmurs = {
  // At his file. One stroke per tick.
  filing: ['Tick, yes. Tick, yes. Tick, yes.'],
  // After he sends a note, ear to the mouth of the tube.
  listening: ['Hah.'],
  // Alone at the bench after sent:mott.
  minutes: ['Eleven minutes. As if.'],
}

export const signs = {
  // Turntable, one per arm. Swap the upper and lower halves and slide them one place apart.
  turntable: ['East', 'East', 'Also East', 'Tea'],
  parlourCord: 'Please hold your cup.',
  cuckooHouse: 'No cord.\nLook at the time.',
  // The Face, in order round the dial from the top. Four is written as on the shop grating.
  dial: ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'],
  // Puzzle 7. The grating in the Toy Shop shows only the hours with a way right.
  shopGrating: 'XII  IIII  VIII',
  cuckooTop: 'XII III IIII\nVII VIII XI',
  cuckooRight: 'XII I IIII\nV VIII IX',
  cuckooBottom: 'I II V\nVI IX X',
  cuckooLeft: 'II III VI\nVII X XI',
  paintCupboard: 'No red. No green.\nAll gone except the two\nnobody asks for.',
  jackBox: 'THIS SIDE UP',
}

export const labels = {
  // Under the pillow in the hollow behind the Case.
  odd: ['PLATE, WITH BELT', 'Tells time outdoors only.'],
  // Toy Shop price cards. Each little clock reads ten past ten.
  drummer: 'Not for sale.\nNot even stopping.',
  drummerThen: 'Rests when he likes.',
  soldiers: 'Eight for the price\nof seven. Please count.',
  rockingHorse: 'Goes nowhere. Well made.',
  tinMouse: 'ONE BUTTON SHORT.\nWill not discuss it.',
  emptyShelf: 'Reserved.',
  musicalBox: 'Has heard everything\nforwards.',
  // Puzzle 5, ribbon on wheel M.
  ribbon: 'First Prize, Wheels',
}

export const papers = {
  // Mott's Landing, the spike. Read down in pairs, one leaf at a time.
  stopped: {
    title: 'To Min',
    text: 'MIN. YOURS ARE STILL STOPPED. I CAN HEAR IT FROM HERE. MOTT.',
  },
  stoppedReply: { title: '9:14', text: 'No.', by: 'Min' },
  // Puzzle 5, while the setting train sticks.
  settingTrain: {
    title: 'To Min',
    text: 'MIN. SETTING TRAIN STUCK. I ADDED ONE. STILL NOTHING. ADDING ANOTHER.',
  },
  settingReply: { title: '9:15', text: 'Still no.', by: 'Min' },
  goodFile: {
    title: 'To Min',
    text: 'MIN. YOU HAVE MY GOOD FILE. YOU HAVE HAD IT SINCE THE BEAR.',
  },
  fileReply: { title: '11:02', text: 'The file is under your hat.', by: 'Min' },
  // The two bowlers on the one hook on Mott's shelf.
  bowlers: { title: 'To Min', text: 'MIN. WHICH HAT GOES ON THE HOOK FIRST? IT MATTERS.' },
  bowlersReply: {
    title: '11:03',
    text: 'The wide brim goes underneath or the narrow one gets dusty.',
    by: 'Min',
  },
  // Puzzle 11, before clockwork/four.
  empty: { title: 'To Min', text: 'MIN. AT FOUR IT IS EMPTY AGAIN. YOU SAID YOU WOULD DRAW ONE.' },
  emptyReply: { title: '4:00', text: 'I am looking for somebody to draw.', by: 'Min' },
  // sent:mott. New leaves on the spike from here on are in lower case.
  toys: { title: 'To Min', text: 'Min. It rained toys. You would have laughed at 4:10.' },
  toysReply: { title: '4:11', text: 'I did. Was that the teapot?', by: 'Min' },
  pencil: {
    title: 'To Min',
    text: 'Min. I sharpened your pencil. It comes up short of the mark now.',
  },
  pencilReply: { title: '6:22', text: 'Move the mark, please. Leave the pencil.', by: 'Min' },
  // Puzzle 12, slips out of the tube in the bell loft after an ordinary extra ring.
  bell: { title: 'Bell loft', text: 'ONE TOO MANY. OR ELEVEN TOO FEW.', by: 'M.' },
  // Secret 10, the album leaf on the sill of the Toy Shop window.
  soldiers: {
    title: 'From the town',
    text: 'To whoever moved the soldiers, thank you. They have wanted to face this way for years.',
    shows: 'Eight small faces at the glass, seen from inside the train.',
  },
  // Behind the curtain on the bench, sent:mott. No name under the fourth figure.
  sketches: {
    title: 'Hours',
    shows: 'Twelve figures in pencil. The fourth is only an outline.',
  },
  // Behind the Snow Window shutter.
  snow: {
    title: 'Snow',
    shows: 'A woman shaking a very fine sieve over the mountain.',
  },
}

export const prints = {
  // E at the Turntable suitcase and the sleeping cat in the Parlour.
  suitcase: 'Locked. It hums.',
  parlourCat: 'It turns over. Once.',
  // Puzzle 3, the offer on the plate when the drummer sits. The drummer never speaks.
  key: 'Take key',
  // Backs of the eight soldiers. Turn the last 5 round.
  soldierNumbers: ['1', '2', '3', '4', '5', '6', '7', '5'],
  // Shop before, including the hour of thirteen. Paste a slip beneath each price.
  prices: {
    mouse: '2 pennies',
    horse: '8 pennies',
    soldiers: '7 pennies',
    musicalBox: '12 pennies',
    drummer: '4 pennies',
    train: '9 pennies',
    dollsHouse: '15 pennies',
    chair: '1 penny',
  },
  // The last four slips are on the shelf with no toys yet.
  keptFor: [
    'Kept for Una',
    'Kept for Hob',
    'Kept for Pim',
    'Kept for Wyn',
    'Kept for Min',
    'Kept for Cal',
    'Kept for Nell',
    'Kept for Mott',
    'Kept for Ash',
    'Kept for Luz',
    'Kept for Sol',
    'Kept for Ori',
  ],
}
