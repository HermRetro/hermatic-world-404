// What is said and written in the Burrows.

export const people = {
  curator: {
    first: 'One odd thing, please.',
    // Booth, puzzle 2. She has come back empty-handed.
    empty: 'Our collection of earth ends an inch short of that shovel.',
    // She brings a load to the bar.
    ticket: 'Marvellous. No idea.',
    // She takes it out of the loan case.
    takeBack: 'On loan. To its owner.',
    // 14:00 to 15:00, still asleep, accepting a loan.
    asleep: 'Put it by the other one.',
    odd: 'Give. I mean, welcome.',
    // Puzzle 7, after the trip under glass.
    return: 'It came back. They do.',
    // Puzzle 7, she changed the contents without lowering the glass.
    swap: 'I clean that window every day. I should know it anywhere.',
    handheld: 'You are holding it at yourself.',
    // Puzzle 12, on inspecting a case with him.
    label: 'The name I guess. The rest I tried.',
    archive: 'We file by name.',
    // After a wrong turn of the dials.
    archiveMiss: 'We used to file by size. Then the onion grew.',
    // Secret 21, dusting her on the plinth.
    plinth: 'Chin up, please. Dust under it.',
    // Six odd things. At nineteen he holds the bar for her in silence.
    roomTwo: 'Room Two is open. Mind the nails.',
    // Twelve odd things.
    windowRoom: 'The Window Room. The view is ours as far as the glass.',
    // canopy/mole, the mole on the Hill has shut the lid.
    canopyMole: 'We sent a man up for the view. He says it will not fit.',
    // burrows/giant
    giant: 'The hill has a back. I shall need a longer label.',
    // The Great Root in flower.
    bloom: 'Petals. I have asked for one of each. They keep coming.',
    later: [
      'Please touch it. Then please stop.',
      'Fen says it is a coin. Fen eats bark.',
      'I put the beetle under glass. In the morning there were two.',
      'That rope is plum velvet. I put it back thirty times on a good day.',
    ],
  },
  // Mole Works, puzzle 3.
  foreman: {
    first: 'Down is work. Up is lunch.',
    return: ['We dig here so we have earth there.', 'Now they want it back.'],
    // She steps in beside him.
    bucket: 'Foot there. Tea here.',
    // Fourth lump, the bucket starts up.
    rise: 'Already?',
    hatch: 'Daylight through the hatch. Who ordered it?',
    stone: 'Good stone. Whose is it?',
    night: 'Night shift. Same earth, other side.',
    giant: 'Hill moved. Nobody told me.',
    // waterworks/main
    bath: 'Whole shift on the dam in bathing caps.',
    later: [
      'That lump went round with my lunch on it.',
      'I eat here so I know when the bucket goes up.',
      'We dug a place to put the belt. Best earth we ever had.',
      'New man on the far side. Can tell by the lumps.',
    ],
  },
  // Blanket. Very low, even when the cork flies.
  nurse: {
    first: 'One bed is free. It is always free.',
    return: 'Leave your shoes pointing out. Easier in the dark.',
    sock: ['Size? We stopped measuring.', 'My mother did the left one. I helped with the toe.'],
    // Before he turns, after she has been down to him.
    hill: "It is not a hill. Hills don't say mm.",
    cork: "Don't pull the cork. It pulls back.",
    feather: 'One feather out of that pillow and the whole ward is up.',
    sneeze: 'Bless you.',
    // Six seconds sitting by the beds. tape:lullaby
    lullaby: 'I know it by heart. You take the tape.',
    // Bed four, after the big pot goes to the kitchen.
    pot: 'He turns over on the third drop. I dry the other side.',
    // home:burrows-2
    bed: 'There. You can put your knees down now.',
    // burrows/giant
    giant: 'He likes that side. I can get at the heel.',
    // Secret 19, the sixth figure is up.
    mobile: 'I put her where she could see the stove.',
    dawn: 'Morning. Turn the cold side of the pillow up.',
    later: [
      'I count stitches for them. It sends them off.',
      'The little one kicks in his sleep. His father dug like that.',
      'The wool comes along the hall. A little at a time.',
      'His toes are warm. I went down and felt.',
    ],
  },
  // Glow Cellar. Fen writes at the bench, facing the caps.
  fen: {
    first: 'Hush. That one is about to do nothing.',
    // Before puzzle 8.
    return: 'He did it again. To the minute.',
    morning: 'Good morning, sir. May I count your spots again?',
    evening: 'Good evening. No, not you, him.',
    // At 23:00 Fen goes to bed before finishing.
    bedtime: 'I have proved beyond a doubt that at eleven precisely I',
    // First talk on waking after bedtime.
    waking: '... fall asleep. There, that sentence took all night.',
    spore: "Don't thank me. Thank him.",
    // She tries to put out Fen's lamp.
    relight: 'Reading.',
    // One moth on the lamp, before puzzle 8.
    shadow: 'He moved! Would the gentleman with the wings do that again?',
    // She carries the spare lantern.
    lantern: 'Two lamps. I ought to see twice as much.',
    // Moths have covered the lamp but her light still reaches the wall.
    dim: 'I wrote down "dark". Then I couldn\'t read it.',
    // Puzzle 8, first cap opens.
    caps: "Oh. That's what you look like.",
    // Secret 8, she is carrying the shy cap.
    shyCap: 'Going out, sir? May I put you down as a traveller?',
    // Before sent:fen.
    rumble: 'Something rumbles above my bed at midnight. Six wheels.',
    // Standing to read, then seated, reading it again to the caps. Gives burrows/fenlamp.
    letter: 'It was a train. I had it down as weather.',
    // Same handover after 23:00, from bed.
    letterAsleep: 'Train. Kindly cross out thunder.',
    // sent:fen, with the shaded brass lamp.
    fenlamp: 'The shade keeps it on your feet. He likes your feet.',
    afterLetter: 'I filed the thunder under Trains. Now I have to ask about the rain.',
    giant: 'They all bowed. I wish I knew who came in.',
    bloom: 'The whole root is in flower. How shall I introduce myself to so many?',
    later: [
      'My hat? It joined me.',
      'The curator wants a specimen. I gave him a drawing.',
      'An extra spot since breakfast. Excuse me, sir, that one was tea.',
      'He has my pencil. I can wait.',
    ],
  },
  // Rabbit Row, puzzle 4. The other rabbits never speak.
  stout: {
    first: 'Occupied.',
    return: 'Is it a nice tunnel, from there?',
    push: 'Excuse me. I was only looking.',
    loaf: 'Thank you. There was room for that.',
    // From Hare's Door, before he pops out.
    tickle: 'No, that foot tickles.',
    freed: "And that is how it's done.",
    // In Hare's Door from here on.
    fog: 'You can see as far as I could in there.',
    later: [
      'It suited me better before dinner.',
      'I could hear them sweeping the mat.',
      'There was a very nice view of some grass.',
    ],
  },
  // Secret 24, Mole End shelf.
  shelfMole: { first: 'Oh.' },
  // Seed Store R7C5.
  mouse: { drawer: 'Occupied.' },
  // Third crate in the back rooms.
  crate: { knock: 'Occupied.' },
  // His nose, and once at the turn.
  sleeper: { nose: 'Mm.', giant: 'Mm.' },
}

export const talks = {
  // Puzzle 7, fitting the wheels under the glass.
  glass: [
    ['curator', 'How do you make her walk?'],
    ['porter', 'Look away.'],
    ['curator', 'Underline that.'],
  ],
  // Puzzle 7, on the way to the back rooms.
  curtain: [
    ['curator', 'Draw the curtain. She can see us.'],
    ['otherPorter', 'She can see me.'],
    ['curator', 'Come out of there.'],
  ],
  // Great Root, the plank comes back the other way.
  plank: [
    ['digger', 'Is your end through?'],
    ['mate', 'My end is back.'],
  ],
}

export const murmurs = {
  // Mole Works, behind the belt.
  diggers: ['Send a bit of the soft down.', 'Who put a bite in this one?'],
  // Glow Cellar, Fen addressing a mole at the flap.
  flap: ['Feet off him, mole.'],
  // Drip, the pinched root at c74.
  flat: ['Pff.'],
}

export const signs = {
  moleEnd: 'MUZEUM\nTHIS WAY. NO. THIS.',
  rabbitRow: ['1', '2', '3', '3', '5', '1 AGAIN'],
  taproot: 'HALFWAY',
  booth: 'ONE ODD THING, PLEASE.',
  waterworks: 'WET.\nWE ASKED.',
  moleWorks: '0 DAYS WITHOUT EARTH',
  drop: 'MIND THE',
  dropThen: 'MIND THE STEP',
  archiveWrong: 'NO SUCH THING.',
  // Seed Store plinth. Swap top and bottom of every letter, one square aside.
  cabinet: 'HEEL AT THE BOTTOM',
  patternDrawer: 'PATTERN',
  // Lintel. Swap top and bottom of every letter, one square aside.
  bootRoom: 'PLEASE TAKE THEM OFF',
  // Museum, then.
  counter: 'CHILDREN COLLECTED HERE',
}

export const labels = {
  // The twelve cases in order. Puzzle 12 uses both lines of cases 2, 4, 11 and 5.
  coin: ['MOON, POCKET SIZE.', 'Rolls under things.'],
  anchor: ['KEY, FOR A LARGE DOOR.', 'Keeps things where they are.'],
  fork: ['TREE, WINTER.', 'Bears one potato.'],
  spectacles: ['BOAT, FOR TWO FLIES.', 'Makes small things large.'],
  clock: ['MOUSE, ROUND.', 'Screams once a day.'],
  comb: ['FISH, EATEN.', 'Parts moss down the middle.'],
  teapot: ['BELL, WET.', 'Pours if you bow it.'],
  boot: ['HOUSE, ONE ROOM.', 'Lets rain out at the toe.'],
  bulb: ['STAR, UNRIPE.', 'Shines if fed.'],
  mirror: ['EYE, LARGE.', 'Looks back. Never first.'],
  corkscrew: ['WAVE, DRIED.', 'Comes out with a pop.'],
  button: ['SUN, FOUR HOLES.', 'Holds two halves of a coat.'],
  // Dais, puzzle 7.
  handheld: ['WINDOW, GREY.', 'Somebody is in.'],
  swap: ['SAME AS BEFORE.', 'Quieter.'],
  girl: ['GIRL, UNFINISHED.', 'Walks if left alone.'],
  girlAgain: ['GIRL.', 'We have one.'],
  backRoomBricks: ['WALL, TIDY.', 'Goes down.'],
  whiteDoor: ['DOOR, WHITE.', 'Not yet.'],
  plinth: ['EMPTY.', 'Do not add to it.'],
  // Nineteen odd things, the figure on the last plinth.
  visitor: ['VISITOR.', 'Came back.'],
  // Booth loans, c26.
  loaf: ['HILL, SOFT.', 'Gone by Friday.'],
  toast: ['ROOF TILE, WARM.', 'Not for long.'],
  stone: ['LOAF, OLD.', 'Do not.'],
  loanBoot: ['HOUSE, SECOND.', 'Has a view.'],
  lantern: ['JAR OF NOON.', 'Bites.'],
  gnome: ['MAYOR.', 'Listens.'],
  seed: ['COMMA.', 'Goes on for a while.'],
  stick: ['SUN, SMALL.', 'Goes out.'],
  earth: ['FLOOR, SPARE.', 'Fits under anything.'],
  other: ['THING.', 'It is here.'],
  // Drawer faces and the paper tabs on planted beds.
  bean: ['STRING, DRIED.', 'Fourteen long. Always.'],
  cap: ['BED, FOR JUMPING.', 'Throws you out.'],
  moonpea: ['MOON, SMALL.', 'Wakes at night.'],
  // Two-line case cards for the nineteen finds, by land of origin.
  oddWaterworks: ['CAGE, FOR ONE PEA', 'Blown daily. All got out.'],
  oddUndercroft: ['EGG, OF A DOOR', 'Turned on coming home.'],
  oddMines: ['TUBA, FOR ANTS', 'Works the other way round.'],
  oddClockwork: ['PLATE, WITH BELT', 'Tells time outdoors only.'],
  oddCanopy: ['HAT STAND, LYING DOWN', 'Turns a much larger thing.'],
  oddMarsh: ['BIRD, COOKED, SLIGHTLY EARLY', 'You were meant to miss it.'],
  oddHarbour: ['DOUGHNUT. DO NOT ASK AGAIN', "For one who can't swim yet."],
  oddEdge: ['AQUARIUM. BUBBLE STILL ALIVE', 'Nothing here sat straight.'],
  oddSleeper: ['CRAB. DO NOT FEED IT TICKETS', 'One hole lets you stay on.'],
  oddOverflow: ['PRETZEL, OLD. DO NOT LICK', 'Means that there is more.'],
  oddSamehill: ['MAP, COMPLETE', 'One way. Nobody punched it.'],
  oddThumbnail: ['UNICYCLE, FOR THE NOSE', 'Makes half of it all blue.'],
  oddSeam: ['POEM, SHORT. UNSIGNED', 'The sea was asked as well.'],
  oddUnderside: ['CORSET, FOR SAND', 'Counts time you get back.'],
  oddStill: ['BEETLE. DO NOT HATCH INDOORS', 'Rings when done. So can you.'],
  oddUnfinished: ['COMB, FOR THINKING', 'Right in all but one place.'],
  oddDeadair: ['SOUP. LAUGHS AT THE OPENER', 'Real people. All home now.'],
  oddBlank: ['TROMBONE, FOR A KEEN MOUSE', 'Held two sheets together.'],
  oddRoad: ['NOSE, OF A WALL', 'Somebody still hears it.'],
}

export const papers = {
  // Secret 17, beside the marks from ten up.
  plums: {
    title: 'Pantry',
    text: 'Plums. Plums. Pears. Measure the child with the pencil. The knife is for pears.',
    shows: 'Two jars of plums and one of pears. A pencil mark across a nick in the door frame.',
  },
  // Secret 18, beside the tuba.
  birthday: {
    title: 'To the hill',
    text: 'Many happy returns. We did not know the number.',
    shows: 'A cake. The candles go round the back and come out at the front again.',
  },
}

export const prints = {
  lullaby: 'LULLABY\nslowly',
  pantryJars: ['PLUMS', 'PLUMS', 'PEARS'],
  // Museum then, names and addresses on the property tags, in case order.
  tags: [
    'Coin. Fen, Glow Cellar.',
    'Anchor. Osa, the Marsh.',
    'Dinner fork. Pim, 5 Market Street.',
    'Spectacles. Clerk, Seed Store.',
    'Alarm clock. Nell, the cabin.',
    'Comb. Fen, Glow Cellar.',
    'Teapot. Toma, the lift.',
    'Boot. Pim, 5 Market Street.',
    'Light bulb. Una, the mines.',
    'Mirror. Nell, the cabin.',
    'Corkscrew. Pim, 5 Market Street.',
    'Button. Cal, the railway.',
  ],
  // Mouths and grown beds.
  crawl: 'Crawl in',
  pull: 'Pull',
}
