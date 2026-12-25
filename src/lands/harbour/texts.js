// What is said, written and flown in the Harbour.

export const people = {
  // West tower. Ada tests the air with one wet finger.
  ada: {
    // Dry weather, first meeting. Let her look up again before the second line.
    first: ['Rain.', 'Not now, dear. If you asked me I would say rain, so I have.'],
    // First meeting if it is already raining.
    firstRain: ['Rain.', 'You can tell by the bit of me under the roof. That bit is dry.'],
    again: 'Back on the same wind, are you?',
    // SHE WHERE on the relay, before harbour/answered.
    ears: 'That one up there with the ears. That would be you, dear.',
    // First hoist anywhere.
    hoisted: 'They do what it says. Mind what you say.',
    // SHE UP at Puffin Row while the towers are asking SHE WHERE.
    up: 'Now we know how high you are.',
    // First meeting after harbour/answered. Hand over item:flag, folded.
    answered: ['I made you this. You will want to be expected.', 'I left room for the ears.'],
    // She has come back to Arrivals by flag balloon.
    balloonHome: 'Saw you coming. I know my own stitching.',
    // House at the west ledge, puzzle 5.
    house: "Oh. I haven't swept.",
    // The house stops between the two outer lines again.
    middle: 'He wants it there and I want it here. The tea is halfway cold.',
    // She brings a hand balloon.
    balloon: 'One ring round its neck. I make that one of you.',
    // A crate on her head.
    crate: 'One of those came through my roof. Still had the top marked TOP.',
    // Chick from the Keel Room riding on her headphones.
    chick: 'Keep your head still a minute. I need to measure him for his scarf.',
    // The girl has flown a sentence the crew cannot carry out.
    nonsense: 'I saw four beaks go round in a circle. That was one of yours, was it?',
    // NOT at the bottom of the line.
    lastNot: 'I ended a letter like that once. He waited all winter for the rest.',
    // SHE NOT HOLD when the crew found no tether.
    lace: 'Put your foot up here. I can do a bow with one hand.',
    // SHE NOT WHERE, spoken to the tarpaulin.
    hidden: 'If you see her, dear, tell her to wipe her feet.',
    // KETTLE NOT HOLD, once both crews have grabbed the ropes again.
    dropped: 'I had a whole jar of Monday on that sill.',
    // KETTLE NOT WHERE. No light in the house.
    shutters: 'The dark suits that dial. You can read the small print.',
    // Two things on the line, one of them KETTLE.
    twoThings: 'I did ask for a kettle of fish once. They came in separate baskets.',
    // House on Bell Rock, puzzle 9.
    bellrock: 'First time I have heard the bell through the floorboards.',
    // After marsh/bell, when the fog bell has answered.
    fogBell: 'I hear the second ring in the Pocket. Right through the wall.',
    storm: 'I said so.',
    sunshine: "It's early.",
    fog: 'Fog. I put my finger out and had to feel for it with the other hand.',
    snow: 'No lid on the jar till it settles, dear. You can get six inches in.',
    // At her table at night, before both letters.
    night: 'I know when he gets up for a drink. The stars go out in a row.',
    // The dry jar upstairs.
    tuesday: 'Tuesday? My finger was dry. That is all I will say.',
    // Delivery, sent:ada. She folds the letter small before the second line.
    letter: ['He spelt kettle right.', "What has no flag, dear, you call by what it isn't."],
    // sent:ada, before sent:bram.
    afterLetter: "I keep it in my cuff. The hand I don't put out.",
    // Both letters delivered. In the House Between, to the girl.
    cake: 'His slice is the one with more peel. Pass it round the back, dear.',
    // They have both had their letters. Back at her mast the next morning.
    morningAfter: 'He still folds the left corners first. I do the right.',
    // A weather square in her pocket, before the first one goes in a frame.
    sky: 'I keep mine in jars. Yours would fit in a frame.',
    // harbour/weather, after she has left the Harbour and come back.
    weather: 'Left your weather up for you. Had to take my washing in.',
    // sleeper/stops, the slip coach at the Platform.
    train: 'I saw a sleeve come out of that train. Somebody else takes the weather my way.',
    // After harbour/lid.
    lid: 'The lid came up. I saw the underside from here.',
    // After harbour/arrival. One hat on the Quay.
    arrival: 'That hat will want a stone in it.',
    // After harbour/whale, back in her tower.
    whale: 'I waved when the blind went up. I had the wrong hand in the air for rain.',
    later: [
      'He goes by the glass. The glass goes by him.',
      'I only asked where the kettle was. In March.',
      "We talk every day. Don't tell him it's talking.",
      'I hem his flags too. You can see when a man bites his thread.',
    ],
  },

  // East tower. Bram takes readings, with allowances for the instruments.
  bram: {
    first: 'No rain.',
    // First meeting in rain, or the first drop on his hat.
    rain: ['No rain.', "On my hat? That's old rain."],
    again: 'Back already? I have you down for tomorrow.',
    // Each tap on a thermometer sends him to the next one.
    tap: 'Eleven thermometers. I go by the friendly one.',
    // The barometer before the dark reading.
    glass: "The glass said it. The word wasn't even printed.",
    // At the chart before sent:bram.
    chart: 'That straight bit is where the pencil stopped. Wind kept going.',
    // House at the east ledge, puzzle 5.
    house: "She'll say I pulled.",
    // The house is tied between the two towers.
    middle: 'No movement in the last hour. Quite a pull at both ends.',
    // After deadair/carrier, the wireless in the House Between.
    carrier: 'I ruled a column for every place they read out. I need a wider book.',
    // A line hangs limp in the Lee or the Scales.
    calm: "Dead calm. Can't read a word of it. Stockings quite legible.",
    // harbour/loading, after the door opens.
    loading: 'West wind in the hall. I had the bill for the biscuits this morning.',
    // harbour/hatch, under the cargo.
    hatch: 'Four puffins went up with the piano. One came down on the stool.',
    // She was lifted with the cargo.
    cargo: 'I counted you as freight. Shall I put you down as crew?',
    // SHIP WHERE at the Dock.
    quay: 'Three beaks to the ship, one to the chairs. Same every time.',
    // SHIP UP with the three ropes already off, before harbour/ship.
    untied: 'One square up at the bow. More noise than I can put on the chart.',
    // harbour/ship.
    ship: "Late by my watch. Early by the ship's.",
    // harbour/arrival, hats on all twelve chairs.
    hats: 'Twelve hats. Full attendance.',
    // Rejected by a crew. Do not have him correct a sentence.
    nonsense: 'I took it down exactly. I had to turn the paper round twice.',
    // More than one action on the line.
    twoOrders: 'Two orders received. The short fellow has gone to fetch another pencil.',
    // WHERE by itself.
    where: 'They looked up the pole. Then one of them looked up the other side.',
    // SHIP COME or SHIP NOT COME.
    laughter: 'That went down well. The small one has had to sit on his scarf.',
    // SHIP NOT WHERE, after they cover one porthole.
    porthole: 'One window missing. Allowing for that, the ship is much the same size.',
    // The crew holds a kite still.
    kite: 'No drift at all. You could hang a coat on that tail.',
    // The zip hook is still at his end.
    hook: 'The hook came over on its own. She generally sends a bun.',
    // SHE WHERE while she is standing right beside him.
    found: 'Distance to visitor, half a yard. Less if you count the nose.',
    // A puffin with a telescope has shrugged.
    outOfReach: 'In sight, yes. A good deal farther than the end of his arm.',
    // Before harbour/planks at West End.
    tibb: 'Tibb? Hears you best when nothing is said.',
    // harbour/planks.
    planks: 'Tibb has put down his hammer. I can hear my watch again.',
    // Before road/home-thumbnail.
    mill: 'The mill stopped and the wind went. Or the other way round.',
    // road/home-thumbnail, before the lid opens.
    windmill: 'Mill turning. Enough wind at the Crown now for the big one.',
    // She carries item:lens.
    lens: "Good glass. There's a lamp on the rock doing the best it can without one.",
    // After home:deadair-2, the wireless in the house works.
    forecast: 'The wireless gives the weather we ordered. I measure what arrives.',
    // A daytime request for stars.
    stars: 'Clear till dark. Stars to follow.',
    // harbour/weather while the marsh frogs have the last word.
    frogs: 'Frogs again. I allow three minutes for frogs.',
    // First trip after harbour/crane.
    crane: 'Crane running again. Same gull on every trip.',
    // After home:undercroft-3, the silk patch on Marmalade.
    silk: 'Two rings on Marmalade now. Lamp Rock, all the way.',
    // After harbour/goose.
    goose: 'Your papers are in order. Your height is given as two feet.',
    noon: 'Customs at a standstill. The goose has detained its shadow.',
    night: 'That lamp to the west goes out twice. Once for bed and once for the kettle.',
    fog: 'I can see the tip of the needle. We shall have to make do with that.',
    storm: 'That was close. I started counting at two.',
    // Delivery, sent:bram. Give her the crank for the wind chart.
    letter: "She's crossed out Dear. Then put it back.",
    // sent:bram, while the crank draws waves.
    afterLetter: 'That little hill in the wind is where I unfolded it again.',
    // Both letters delivered. In the House Between, to the girl.
    cake: "Two flags on the cake. Wind from her side. She's cooling my tea.",
    // After harbour/whale.
    whale: 'Time of passing, two entries. One for each end.',
    later: [
      'Tell her nothing. In those words.',
      "It isn't an argument. It's correspondence.",
      'The cloud in the bottle is at the top. That is normal for a cloud.',
      'I can tell her end of the rope in the dark. She splices left-handed.',
    ],
  },

  // E at the stove in the House Between. Listen again, even in the dark.
  kettle: {
    first: 'Nearly boiling.',
    again: 'Very nearly.',
    // KETTLE UP or NOT UP.
    up: 'Lid first, please.',
    down: 'Water first, then.',
    // KETTLE HOLD and NOT HOLD respectively.
    hold: 'Holding it in.',
    loose: 'Mind the milk.',
    // With both shutters shut.
    hidden: 'Still here. Still nearly.',
    // KETTLE WHERE, close enough to lift the lid.
    where: 'On the stove. Where you put me.',
    // A vote has brought the house right up to the ledge.
    come: 'Boiling on arrival. Nearly.',
    // The line has named the kettle twice.
    twice: 'There is only one of me.',
    later: ['Any minute now.', 'That was the lid.', 'One bubble short.'],
  },
}

// The inner lines and their relays, in order. Only the last exchange uses voices.
export const talks = {
  kettle: [
    ['ada', 'KETTLE WHERE'],
    ['bram', 'KETTLE'],
  ],
  balloon: [
    ['ada', 'BALLOON UP'],
    ['bram', 'BALLOON NOT UP'],
  ],
  kite: [
    ['ada', 'KITE COME'],
    ['bram', 'KITE COME'],
  ],
  ship: [
    ['ada', 'SHIP WHERE'],
    ['bram', 'SHIP HOLD'],
  ],
  dip: [
    ['ada', 'KETTLE NOT UP'],
    ['bram', 'KETTLE NOT NOT UP'],
  ],
  search: [
    ['ada', 'BALLOON NOT WHERE'],
    ['bram', 'BALLOON WHERE'],
  ],
  // Every third turn until harbour/answered.
  visitor: [
    ['ada', 'SHE WHERE'],
    ['bram', 'SHE WHERE'],
  ],
  // Together each evening after sent:ada and sent:bram.
  evening: [
    ['ada', 'KETTLE HOLD'],
    ['bram', 'KETTLE HOLD'],
  ],
  // Puzzle 13, once, from their windows as the blind lifts. No relay.
  swimmer: [
    ['ada', 'Bram.'],
    ['bram', 'I see it.'],
  ],
}

export const murmurs = {
  // Through the west window as Ada sews the folded flag.
  sewing: ['Two ears. An inch between.', 'More than an inch.'],
  // Through the east window as Bram taps along the row of glasses.
  reading: ['Too low. Too low.', 'Ah. There you are.'],
}

export const signs = {
  waitingRoom: 'Balloons leave when\nthey are lighter.',
  // West End, on the bench.
  tibb: "Tibb lays planks.\nHe can't bear chatter.\nSay it. Then don't.",
  customs: 'Anything to declare?\nIf so, why?',
  // Below the captain's table in the closed hold.
  passengers: 'Passengers: 1',
  // Keel. Swap the upper and lower halves of all eight letters, whole through the handheld.
  keel: 'PUNCTUAL',
  // In another hand, unswapped.
  belowKeel: 'eventually',
  // The old Quay. The bottom board turns at the Arrival.
  due: 'PUNCTUAL\ntoday',
  arrival: 'PUNCTUAL\nNOW',
}

export const labels = {
  // odd:harbour, a small lifebelt on the smallest hat in the Pocket.
  odd: ['DOUGHNUT. DO NOT ASK AGAIN', "For one who can't swim yet."],
  // Arrivals, on two locked trunks. Each knocks back.
  firstTrunk: 'THIS END UP',
  secondTrunk: 'THIS END TOO',
  // West tower, two jars of the same rain and the dry one.
  monday: 'Rain, Monday.',
  moreRain: 'Rain, Monday (more).',
  dry: 'Tuesday.',
  // Mats at the west and east doors of the House Between. Also the cushions in the Drawer.
  west: 'A',
  east: 'B',
  // Platform, on the patched airship.
  airship: 'Marmalade',
}

export const papers = {
  // The Drawer under Ada's gantry. Alternate hands, last two lines in the margin.
  signals: {
    title: 'Signals',
    text:
      'What has no flag is called by what it is not.\nTurned over twice, it is as it was.\n' +
      'B., you have written on my half.\nA., it was the only half with room.',
    by: 'Ada & Bram',
    shows: 'A balloon. A sinking balloon. A crowd without a balloon. An empty sky with one lit window.',
  },
  // Rope Walk, secret 10, list by the biscuit tin.
  catLedge: {
    title: 'People who got off here',
    text: 'Cat.',
    shows: 'One paw mark in biscuit dust.',
  },
  // Stowaway, on the captain's table in the hold.
  log: {
    title: 'Last entry',
    text: 'Bright lights. Music. We must be early. Will wait here until somebody waves.',
    by: 'Captain of the Punctual',
    shows: 'A row of lights and, below it, the same row in the water.',
  },
  // The red kite on the Crown, visit ten.
  tail: {
    title: 'On the tail',
    text: 'I let go to see. It is fine up here. Hello.',
    shows: 'A small hand with the string still curled round one finger.',
  },
  // Storm cell. The picture has no caption.
  storm: {
    title: '',
    text: '',
    shows: 'A small person with two saucepan lids, one in each hand. Eyes shut. The lids nearly touch.',
  },
}

export const prints = {
  // Peg order at every mast, before the bare clip.
  flags: ['SHE', 'KETTLE', 'BALLOON', 'KITE', 'SHIP', 'UP', 'COME', 'HOLD', 'WHERE', 'NOT'],
  // Both outer lines. The crew at either end sees its own mast.
  outer: 'KETTLE COME',
  // The Pocket, on the pile nobody could sort. Paint the dot of the flag.
  unsorted: 'WHERE',
  // Puffin Row, inside the little bed.
  bunk: 'SHE',
  // Small stick for an impossible order, also the third note of the paid piano.
  refusal: 'NOT',
  // Secret 21, their own stick after a minute, never the four clips.
  puffinJoke: 'KITE NOT NOT NOT UP',
  // Lamp Rock, one reply a night. Repeat the fifth.
  farStation: ['SHE', 'SHE WHERE', 'KETTLE NOT UP', 'NOT KETTLE UP', 'NOT SHE COME'],
  // Old Quay, strung over the waiting chairs.
  bunting: ['SHIP WHERE', 'SHIP WHERE', 'SHIP WHERE'],
  // The six frames on the Crown, also the forecast on the mended wireless.
  weather: ['rain', 'snow', 'wind', 'fog', 'storm', 'falling stars'],
  // Puffin Row.
  missing: 'Missing: one word.\nPointed.\nIf found, hoist.',
  // Rope Walk, below the wheel. The last word is in crayon.
  rope: 'Do not let go.\ndo',
  // The stamp on the tarpaulin with orange feet, before puzzle 8.
  tarp: 'again?',
  // The goose keeps this card after puzzle 8.
  passed: '1 (one) tarpaulin,\nwalking. Passed.',
  // The House Between. The last word is visible only in the dark.
  dial: ['STORM', 'RAIN', 'CHANGE', 'FAIR'],
  dark: 'TUESDAY',
  // Descriptions for those who cannot see the crew. Only flags are raised, never spoken.
  crew: {
    // First sight of any new sentence.
    new: 'Four puffins clap. One is still reading.',
    // Unreadable sentence. On their own stick, one little NOT.
    impossible: 'Each puffin looks at the next. The last one goes for the little NOT.',
    // Two things and no order.
    twoThings: 'Two puffins take each end of the rope. They look across at their new crew.',
    // Two orders.
    twoOrders: 'Two beaks read down the line. Two read back up. They meet in the middle.',
    // The only word is NOT.
    not: 'One little NOT goes up beside the big one. They watch the two of them.',
    // Final NOT with nothing below it.
    trailing: 'Four heads tip down. One puffin turns the bottom clip over.',
    // A thing the crew cannot reach.
    distant: 'A puffin passes the telescope along. Four shoulders go up, then four more.',
    // Calm, without pegs.
    limp: 'The flags hang straight down. Four heads turn sideways.',
    // SHE NOT HOLD with no rope round her waist.
    lace: 'One puffin kneels and gently undoes her shoelace.',
    // KETTLE NOT HOLD.
    loose: 'Both crews let go with a shriek and grab the ropes again. The flowerpots swing.',
    // BALLOON NOT WHERE.
    pan: 'They tuck the cover under the pan. One pats the lump in the middle.',
    // KITE NOT WHERE.
    folded: 'They fold the kite small. One sits on the fold while another does the corners.',
    // SHIP WHERE.
    chairs: 'Three puffins look at the ship. The fourth looks at the chairs.',
    // SHIP COME, then SHIP NOT COME.
    come: 'Four puffins roll about laughing. One gets up to read it again.',
    away: 'They get as far as standing up. Then they see the NOT.',
    // SHIP NOT WHERE.
    porthole: 'They cover one porthole. A puffin checks from the other side of the glass.',
    // SHIP UP before casting off.
    ropes: 'One rope creaks, then the next. The last rope gives a long low groan.',
    // NOT KETTLE UP in the Scales. She goes up too.
    freight: 'Her feet dangle beside the piano. A puffin tries a note with his toe.',
    // NOT SHE UP at the same mast.
    piano: 'Four puffins cling to a piano at the ceiling. One leans down to look for her.',
    // The Crown has a crew of one. Use these in place of the group reactions.
    alone: 'The puffin looks to his left and right. He raises NOT himself.',
    aloneAgain: 'He buttons his waistcoat, climbs down and reads it again.',
  },
  // Drawing inside the swimmer's house, beside the empty hook.
  rock: 'A girl on a rock with a great many flags, drawn from a long way off.',
}
