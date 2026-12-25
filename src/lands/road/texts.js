// What is said and written on the old road. The first minute has no unsolicited speech.

export const people = {
  // Nell keeps working. One remark when spoken to, even if several things have changed.
  nell: {
    first: "Mind the third plank. We're not on speaking terms.",
    return: 'There you are. Stand on that end, dear.',
    // Her rounds, in order from dawn. Use mill and ruins before the repairs there.
    dryingFrame: 'The line shrank. I had to move a tree.',
    mill: 'Four posts. I can spare it four.',
    ruins: 'That arch was up when I left it.',
    home: 'Boots off. Oh, those are mine.',
    bridge: 'Hold still. Both of you.',
    // At the arch, x 627.
    arch: 'That gull went in dry.',
    evening: 'Sit down, dear. The kettle is thinking.',
    // 21:00 to 5:00, if woken by a delivery use letter instead.
    asleep: 'Other end through the loop.',
    // One day in five, boots off on the jetty.
    dayOff: "I took the day off. It was awful. I'll do it again.",
    rain: "I put that leak over a bucket. It's moved.",
    fog: 'Nearly tied the boat to a knee this morning.',
    // Root Hollow, top of the lift after burrows/giant, only while away from the cabin.
    bucket: "Mind the bucket, dear. It's older than the rope.",
    wheel: 'The mole at the wheel likes a knock.',
    rootBridge: 'I lent that bridge my belt. Mind the buckle.',
    // She is carrying something. Nell takes her first knot silently.
    square: "There's a brick on your head, dear.",
    stick: 'Not near the rope. Not near me, either.',
    salt: "You'll have company up the pass.",
    mitten: 'I hung the other one up in the hut.',
    firstHome: 'Oh, good. It followed you.',
    // Thumb along any fresh repair.
    mended: "That's been done. Neat, too. Hm.",
    // The eight blocks, once open.
    rocks: "Eleven steps. I'd have made nine.",
    toll: 'It believes signs. I never tell it anything.',
    curtain: 'I can hear you coming from the ruins now.',
    thorns: 'White flowers. I owe that bush an apology.',
    snow: 'A tunnel. That saves me digging the path out.',
    ice: 'I sat on the sledge. First time it ever stayed put.',
    brambles: 'You read the note. And then you did it.',
    sequoia: 'I wanted a table. Have you got six more cloths?',
    canvas: 'Now you know why I put a lid on it.',
    // The eight large squares, road/home-<land>. Offer on a later meeting.
    overflow: 'I had to let out the rope on the boat.',
    samehill: "There was a door in that tree. I knew I'd put a handle on something.",
    thumbnail: 'What am I to do with four posts?',
    seam: 'The arch runs again. I want my rag back.',
    underside: 'I can see the backs of my knots in the grotto.',
    still: "That leak's a waterfall now. I'll leave it.",
    unfinished: 'Dome goes round. Pass me the oil.',
    deadair: 'I can thread a needle by it.',
    // After the cat flap, the hour bell and the lamp signal respectively.
    cat: 'It has a door of its own. I still have to get up.',
    hare: 'There goes the hour. I was using that.',
    farLamp: 'All those lamps. I owe someone a whole box of wicks.',
    // Cal and Wyn's letter. Fold into her cap. At the two mugs she only nods.
    letter: "Well. It would, wouldn't it.",
    afterLetter: 'I lined my cap with oilcloth. In case it rains.',
    // 63 home, before she takes the gold square to the bridge.
    oneLeft: ['One left. It knows where.', 'Give it a minute.'],
    // Only after she stands and people start to go home.
    afterwards: "Kettle's on. As if anything had happened.",
    later: [
      'I tie that knot with my teeth. Give me the end.',
      "I fixed that Tuesday. It's Tuesday's fault now.",
      'One nail in my pocket. I know where it goes when I sit down.',
      'Third plank spoke to me today. I walked on.',
    ],
  },
}

export const talks = {}

// After she gets up on the bank. Use at most one per departing group.
export const murmurs = {
  shore: ['Whose kettle is this?', "It's boiling.", 'Take it by the cloth.'],
}

export const signs = {
  // Goat's stake at x -1290, successively shorter.
  goat: 'DO NOT UNTIE.\nIT EATS.\nN.',
  goatAgain: 'UNTIED. OF COURSE.\nN.',
  goatLast: 'N.',
  canvas: 'NOT YET.\nN.',
  toll: 'TOLL 0 BUTTONS',
  tollFront: 'CLOSED',
  tollBack: 'OPEN',
  sledge: 'EMPTY, IT ONLY KNOCKS.',
  // Miners' cage, x 4675.
  cage: '1 UP. 2 DOWN. 3 PEOPLE.',
  // West end, x -2615.
  fair: 'TO THE FAIR',
  letterbox: 'LAST COLLECTION TUESDAY',
  // Earth bucket, kitchen window.
  soup: 'SOUP. NOT YET.',
  // blank/not, the agreed sky lettering and the three letters at x -1330.
  sky: 'LEVEL FOUND',
  grass: ['T', 'O', 'N'],
}

export const labels = {
  // Doorbell from the pillar at x 667.
  odd: ['NOSE, OF A WALL', 'Somebody still hears it.'],
}

export const papers = {
  // Booth drawer, home:overflow-6.
  change: {
    title: 'Toll receipt',
    text: 'Change given. Thank you for insisting.',
    shows: 'A small round dent where a seed lay on the slip.',
  },
  // Puzzle 5, under the pine at x 7300.
  skis: {
    title: 'Ski cellar',
    text: 'Skis are for guests. If you can read this you are one.',
    by: 'N.',
    shows: 'Two skis propped by a stove. One wet patch under each.',
  },
  // Secret 10, behind the falls.
  newspaper: {
    title: 'Tomorrow',
    text: 'FAIR. LATER LESS SO.',
    shows: 'A sun in the dry corner. The rest of the ink has run.',
  },
  // Secret 21, north wall beyond the curtain. Drawing only.
  cave: {
    title: 'In the crack',
    text: '',
    shows: 'A child has drawn a cave with its mouth wide open. Rings of song come out.',
  },
}

export const prints = {
  // Secret 2, the ribbon at the shore, then.
  banner: '4-04',
  // Secret 19, hut at x 5060. Four hands on the same leaf.
  guestBook: ['Party of forty.', 'Party of nine.', 'Two of us.', 'Only me. Hello.'],
  // Puzzle 6, a single long mark and a short one at the signal.
  signalCard: '- .',
  // Puzzle 10, in order. Only the tops show now, only the bottoms then.
  milestones: ['1', '2', '3', '4', '5', '6', '7', '8'],
  // Short action prompts on the road and its rides.
  lean: 'Lean',
  pull: 'Pull',
  turn: 'Turn',
  strike: 'Strike',
  knock: 'Knock',
  untie: 'Untie',
  ring: 'Ring',
  holdOn: 'Hold on',
  windOn: 'Wind on',
  windBack: 'Wind back',
  post: 'Post',
  look: 'Look',
}
