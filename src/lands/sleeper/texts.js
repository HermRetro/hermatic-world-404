// What is said and written on the Sleeper.

// "four" is what each passenger says about the shut door in the Sleeping Car.
// For puzzle 7 use each complaint only with the original case. A bad exchange gets a sigh.
// Speak the good news on looking back, even if the other three are still in trouble.
export const people = {
  // The Works, carriage 2
  cal: {
    first: ['One minute to.', 'Plenty of time to get comfortable.'],
    // First meeting if she came through the cab
    front: 'You came in at the front. Most people try the other end.',
    again: 'One minute to. You made it again.',
    // At the chain under the timetable
    line: [
      'We stay here. The country goes by.',
      'On Tuesday we ran short of rails. We turned it round.',
    ],
    // When the board is first seen, from the catwalk
    hooks: 'One hook takes up one carriage. Quite a saving in paper.',
    // First exchange on the board, whatever she moved
    firstExchange: ['That puts the timetable out.', 'I have a pencil.'],
    // With chalk still on a hook
    chalk: 'The change takes effect at the front.',
    // Puzzle 12, before sleeper/fits
    clack: 'That click between hills. They used to fit.',
    fits: 'Thirteen. I can put the box of spare hooks away.',
    express: 'Express? Certainly. It makes no difference.',
    // By the third chair, before item:bowls
    chair: 'The third chair is a good one. I tried it before we left.',
    // item:cap, after he turns it once and puts it on
    cap: 'Then where would you like to stop?',
    stops: 'Both boards are up. Ring at the far end for the coach.',
    // After sent:calwyn, the drawing above the table
    afterLetter: 'That swing was exactly halfway. I measured to the middle of the seat.',
    // When she comes back from the ride below
    round: 'I hope you had a good seat. Agnes always gets a wave from me.',
    // sleeper/whistle
    whistle: 'I heard it from here. Right on the minute.',
    arrival: 'Little Wanting. We put it down as a stop of one deep breath.',
    four: "It's booked.",
    night: 'Agnes always drives nights.',
    // The black and white case from Baggage
    whiteCase: 'One small case. No charge if it fits in the rack.',
    later: [
      'You get off and the train goes on. A slip coach is the finest thing we ever did.',
      'Once we sent a man home by slip coach. He slept through his own front gate.',
      'My watch has a dent where I tap it.',
      'Wyn can tell the time by the kettle. Within a cup.',
    ],
  },

  // The Works, at the tap or coming in through the hatch
  wyn: {
    first: ['Hold this end of the wool, will you?', 'Mind the knot. Cal did that bit.'],
    again: 'There you are. I could do with a spare pair of hands.',
    rainOn: "Rain's on. They like something on the glass.",
    rainOff: 'Hear that? I can hear him winding his watch.',
    // Water still passes with the rain turned off
    spout: 'The tank has its own pipe. I do wish it had a tap.',
    moon: 'Hold this moon a second. I need the rag under it.',
    // Puzzle 12, the ribbon between Pond and Moon in the printed order
    ribbon: 'I tied those two together. There was no bump to wake him.',
    night: 'Agnes is in good voice tonight.',
    // At the bin, or with a turnip in hand
    turnip: 'A turnip for Agnes? She does like to be asked.',
    // Secret 18, back in the Works
    thanks: 'She took it, then. You have a speck of earth on one ear.',
    // item:bowls, from Frostveil. She hands over item:scarf.
    bowls: ['Oh, the chipped one.', 'Sit there. Your soup is ready.', 'I finished this for Hodge.'],
    // At her place on every return after the bowls
    soup: 'Turn the chip away from you. I filled it rather full.',
    // Once Hodge is wearing it
    scarf: 'Does it go twice round him? That was the idea.',
    afterLetter: 'I hung it up high. He still stands on a chair to read his own writing.',
    four: 'He turns the bed down every night.',
    // After the door has opened
    bed: 'I took a tuck in the sheet. Your feet ought to reach the hot end now.',
    lane: 'Burl plays one note that sets all my needles going.',
    arrival: 'I hemmed my good skirt for that platform. It came up dry.',
    fits: 'All that way with a needle in my hand. Never pricked myself once.',
    later: [
      'I do the near side of the moon first. It shows the thumb marks.',
      'Eleven watering cans. The last one has the tea in it.',
      'Cal can knit a straight row if I turn the work for him.',
      'Put the wool in your lap. The end is under my foot.',
    ],
  },

  // Guard's Van, carriage 10. The Inspector is the owl.
  inspector: {
    first: 'Ticket.',
    again: 'Same passenger. Other pocket, perhaps?',
    // Puzzle 1, arriving at the cord
    pulled: ['Who pulled?', 'Thank you for owning up.'],
    // Puzzle 6, when he has come a long way to inspect a cord
    distant: 'I came as fast as I could. I was at the other end.',
    // On a second inspection
    cord: 'Cord in good order. Pull quite distinct.',
    // At his desk after his first round
    count: 'Seven carriages. I have counted.',
    // A call from 3, 2 or 1. He stays where he is.
    doubtful: 'That would be beyond the end of the train.',
    // Puzzle 8, with the desk lamp out
    lamp: 'I could nap if there were light.',
    lantern: 'Mind the ink. The hook is above it.',
    asleep: 'All... aboard.',
    awake: 'Report of my absence. I was here.',
    // odd:sleeper, on hearing her punch
    punch: 'Is that a crab?',
    // On taking Miss Marten's unused return
    returnTicket: ['A colleague. My apologies.', 'Allow me ten seconds for my glasses.'],
    // After the ticket, before inspecting a cord
    polishing: 'One lens to go.',
    four: 'Occupied.',
    // Puzzle 9, awake as they rise to go
    stopAwake: 'Tickets, please. Kindly take your seats.',
    // After sleeper/cursor
    cursor: 'One pull without fingerprints. I shall need a longer form.',
    arrival: 'One pair of boots alighted. No return.',
    // From the Guard's Van, first departure
    driver: 'Agnes on duty. We may proceed.',
    night: 'Excellent light for reading a small ticket.',
    rain: 'Wet tickets on the blotter, please.',
    later: [
      'The bell is in my report. The noise is underlined.',
      'I make a small hole for a child. Same fare.',
      'A ticket with a hole in it is still a ticket.',
      'I keep the little circles. They fit the full stops.',
    ],
  },

  // Third Class, carriage 9. After sleeper/lane he lives in the garden on wagon 6.
  burl: {
    first: ['Do push past. I would.', 'The bass would too, if it could turn sideways.'],
    again: "I'm afraid I take up nearly as much room as it does.",
    // Puzzle 2, from the rack
    rack: 'Do mind the varnish. The shoulders are mine.',
    // Puzzle 5, by the returned envelopes
    post: ['Nine letters to Odile at the yellow house in Upper Lane.', 'Perhaps the tenth is better.'],
    // Puzzle 7, in Third Class in the dark of the original case
    complaint: 'Would you mind reading that stamp to me? I had it under the lamp.',
    // Before his own case comes, at a break in the tune
    hands: 'Pardon me if I sit by the stove. My fingers need thawing.',
    // In Third Class before Water passes
    leak: 'I chose this seat for the leak. I do hope they leave it alone.',
    // Moving away from the case at Water, in either carriage
    water: 'Rain! Do excuse me. Rain!',
    // When she tries to take a case while he is watching
    guarding: 'May I? I gave my word I would keep a hand on it.',
    caseHome: 'My fingers bend again. May I play you the whole thing?',
    lane: ['Two carriages.', 'I could have walked.'],
    // In the garden, before the Moon. Leave the duet silent.
    garden: 'She kept the envelope. It holds the music open.',
    four: "They're asleep.",
    // Puzzle 9, the Halt is out of reach of the Dining Car stair
    stopStair: 'I got up the dining stair all right. I missed the platform.',
    // Puzzle 9, only after the whole platform has stood in silence
    platform: 'Well.',
    arrival: 'I do hope I did not stand in front of anybody.',
    night: 'I play very softly after ten. You can still feel it through the seat.',
    // With the bowler
    hat: 'Might I try that on the bass? It is travelling on a full fare.',
    later: [
      'I weigh ninety kilos. Do say if the seat tips up.',
      'I used to play the flute. Much easier on a train.',
      'Pardon the low note. I was moving my elbow.',
      'I can play a waltz if you have room to turn.',
    ],
  },

  // Hat box on the Third Class rack
  pipkin: {
    first: ['Four caps. Five tails.', 'Would you look under your shoe?'],
    again: 'He asks when we arrive. I tell him after the wood.',
    // Wood, all six mice at the high window
    wood: 'Up you come. Smallest on the brim.',
    // When she has a case in her hands
    case: 'Count the children before you fasten that.',
    // Before sleeper/gangway, watching the Halt
    heap: 'Five up on the heap and back. I saw them wave from the station bench.',
    four: "They're shy.",
    lane: 'All five down on the floor at once. We miss the bass.',
    night: 'Tuck your tails in or I shall never get the lid on.',
    arrival: 'Five off. Five on. Six caps.',
    later: [
      'Leave the lid up a crack. They like to watch the wires.',
      'The eldest has a loose tooth. We take turns feeling it.',
      'One lunch between five. I cut the pea here.',
    ],
  },
  // The five children, together unless a single child is specified
  children: {
    wood: 'Wood! Wood! Wood!',
    // One asks after twelve seconds at a stop, puzzle 9
    stopped: 'Are we there?',
    // Puzzle 9, no Crossing alongside the Sleeping Car
    stopBell: 'No bell by the Sleeping Car. How will they wake up?',
    // The youngest, from the rack after the hats fall
    hats: 'That one has a whole upstairs!',
    arrival: 'We all got out of the box at once.',
  },

  // Third Class, at the rail. Secret 11 replaces ordinary speech after seven.
  sheep: {
    first: 'Forty-one. No, that was the same one.',
    again: 'Eleven in the field. Hold still, I am going to try it again.',
    // One utterance per crossing of her rail
    jumps: ['One.', 'Two.', 'Three.', 'Four.', 'Five.', 'Six.', 'Seven.'],
    // home:sleeper-1
    spring: 'Good spring. Let me see you do that again.',
    // The fog from the boot
    fog: 'I can only see the first two through that.',
    night: 'I count the white bits. Feet come out too many.',
    arrival: 'A window seat. I can count them on the way in now.',
    later: [
      'One of those sheep has a black knee. That helps.',
      'You went by on top as well. I took one off.',
      'Do the mice all travel on one ticket?',
    ],
  },

  // Cold Van, carriage 8. No line on receiving the scarf or on Odile's roof.
  hodge: {
    // With his first case
    first: "Mind the puddle. It's me.",
    // First meeting if she has already put his case right
    dry: 'You can sit by my chair. It is quite dry now.',
    again: 'Still reading last winter. Snow right through to Friday.',
    // Puzzle 6, below the shelf
    shelf: 'Visitors used to stand a good deal taller in here.',
    // After the first rise, when the water stops too soon
    shortDrink: 'It came up higher in winter. I could read the date on that cake.',
    // During the second rise
    longDrink: 'Ah. Thursday the ninth.',
    // With square:sleeper-2
    key: 'I heard a note when they put that on the shelf.',
    // Back at the chair after a visit to the roof, if his case is still wrong
    roof: 'I leave my things here when I go up for the moon.',
    // Puzzle 7, the steaming case
    complaint: 'The print comes off on my knees. It is the steam.',
    // At the Moon, before the scarf
    moon: 'I keep my place with a mitten. I like to watch the moon go past.',
    guarding: 'Best leave it. My mitten is caught in the handle.',
    caseHome: 'The ends of my newspaper have gone crisp again.',
    // After a short stop when the owl was nearby and the ice has drained
    thaw: 'A short stop again. I could hear his wings before the bell.',
    // A burning stick from the stove
    stick: 'Not the stove. We have discussed the stove.',
    // Before Wyn has the bowls
    knitting: 'Someone is knitting me something. No hurry.',
    // On a later visit, with the scarf round him
    afterScarf: 'Red on both sides. I checked in the glass.',
    // After she saw the carrot under his chair
    carrot: 'That is my spare. They go soft at the point.',
    night: 'I like a clear night. The puddles go hard at the edges.',
    arrival: 'I stood in the flower tub. Good deep soil.',
    later: [
      'The paper says there is a thaw due. That was last March.',
      'My hat is a size smaller in the afternoon.',
      'The trout and I have been here the longest.',
      'You can have the sports when I get them apart.',
    ],
  },

  // Upper Lane, wagon 6
  odile: {
    first: 'Such a quiet street. One hardly sees anybody.',
    again: "The view changes. It's the neighbours.",
    knock: "It's open, dear. It's a garden.",
    // Puzzle 5, until the bag comes
    post: 'Nobody writes. I painted the house yellow so the post could see it.',
    // While the sheets are heavy
    washing: 'Not dry since Tuesday. Look how the line bends the post.',
    // Water passes the chimney
    chimney: 'There it goes again.',
    // Water passes while the washing is wet
    water: 'No, I leave it out. It is wet already.',
    // Rain off, sheets still up
    drying: 'Dry at the corners. I shall give the middle a little longer.',
    // Sheets down, pole still low
    dry: 'That was a good drying day. Now I can see how low the box is.',
    // Pole up before the next Crossing
    pole: 'There. The post can see it from the gate.',
    lane: 'There was a letter for me. The gentleman came separately.',
    // After sleeper/lane, with rain off
    cabbages: 'I would quite like a little rain now. So would the cabbages.',
    // Puzzle 8, at the porch
    lamp: 'Borrow the lamp. It knows the way back.',
    // After sleeper/lane, when the stair is open
    attic: 'Do mind your head on the stair. I keep the summer things up there.',
    four: 'There are only three.',
    // Puzzle 9, no Moon over Upper Lane
    stopDark: 'No moon over my garden. Not here, then.',
    // With a turnip
    turnip: 'A good one. I get four cabbages to a garden this size.',
    night: 'I can tell how late it is by the number of lit windows.',
    arrival: 'They asked if I meant to get off. I said I was at home.',
    later: [
      'You can go through the kitchen. Wipe your feet on the way out.',
      'I took the wheels off the tea trolley. It kept visiting next door.',
      'The cat basket came with the house. I live in hopes.',
      'I do like a front door and a back door. You get a through breeze.',
    ],
  },

  // Dining Car, carriage 5, across two seats
  bear: {
    first: 'Table for two.',
    again: 'Both seats are mine.',
    // At the counter for the Crossing, before sleeper/arrival
    crossing: 'Is it soup?',
    counterBell: 'Did somebody order me?',
    four: 'That is the kitchen.',
    // Puzzle 9, a Tunnel window anywhere from Third Class to the Sleeping Car
    stopTunnel: 'Only the tunnel. Wake me when we get there.',
    night: 'A little bowl before bed. The same size as the big one.',
    // With a turnip from the Works
    turnip: 'Raw? I can wait.',
    // clockwork/heat
    heat: 'I turned over. That side is done.',
    // After she has been in the pantry, before arrival
    pantry: 'You smell of dinner.',
    arrival: 'Eleven bowls. I had the one with the skin on.',
    // When Miss Marten has moved
    neighbour: 'She cuts my bread to look inside.',
    later: [
      'A little salt on this end, please.',
      'I can hear them buttering.',
      'I sleep better with the spoon in my hand.',
    ],
  },

  // Dining Car. Each finding belongs to its own frame, in any order.
  marten: {
    first: ['Eleven aboard. Nobody dead.', 'Suspicious.'],
    again: 'Retired, yes. I still carry a pencil.',
    // sleeper/clue-1, the cow comes round in the hat
    cow: 'So the cow is following us.',
    // sleeper/clue-2, the Dining Car cord
    tea: 'Strong tea, then.',
    // sleeper/clue-3, the tap
    rainOff: 'Someone turned off the weather. A plumber.',
    // sleeper/clue-4, the bin
    turnips: 'A tender full of turnips. A very hungry engine.',
    // sleeper/clue-5, the back in the gap
    back: 'I see.',
    // All five. She closes the book and gives up the unused return.
    solved: ['I know who did it. Agnes.', "I shan't say a word. Would you?"],
    // Later, with the ticket still in hand
    ticket: 'The Inspector will want to see that. Watch his glasses.',
    // home:clockwork-3
    chair: 'Do sit.',
    // In the Tunnel, from the chair
    mirror: 'I make that one door more than I counted in daylight.',
    // Puzzle 7, after she tried to go off with a passenger's only case
    handle: 'I asked all four to let go. Each asked what he was to hold instead.',
    // Puzzle 7, if she brings a brown case
    brownCase: 'Four witnesses. Each will swear he never took his hand off the handle.',
    // If she brings the fifth
    whiteCase: 'No name on the label. A very good likeness, though.',
    four: 'I looked. It looked back.',
    night: 'I put a hair across the pantry door. In the morning it was buttered.',
    // clockwork/heat
    heat: 'Finger marks on eight windows. One continuous line.',
    arrival: 'I changed seats. I can see the counter and both his paws from here.',
    // Only with the photograph on the wall
    photograph: 'Look at the very back. Who held the light?',
    later: [
      'The far hills keep up with the fence. I timed them.',
      'A clean spoon tells you who is behind you.',
      'I order tea by the pot. It gives me longer at the table.',
      'I have never seen that snail late.',
    ],
  },

  // Sleeping Car, carriage 4, compartment 1
  delve: {
    first: ['Holes. All sizes.', 'This one hardly used.'],
    again: 'Try a sample. No need to bring the earth back.',
    // Puzzle 7, before the Tunnel reaches him
    complaint: 'Light through every seam. Ruins the lining of a good hole.',
    tunnel: 'Lovely, a tunnel. Homely.',
    // As he goes out into the corridor
    corridor: 'Full size! I must get out and measure it.',
    guarding: 'Sorry. All samples must be signed out.',
    caseHome: ['Good depth to that black.', 'I can let you have the one in the floor.'],
    // By his open sample
    hole: 'Goes right through. You pay for one end only.',
    // With the crate from Baggage
    sample: 'The hill is for display. The part I sell is underneath.',
    four: "It's stuck.",
    night: 'A good hole looks twice as wide at night. Buy by day.',
    arrival: 'Fine soil at Little Wanting. I left a sample.',
    later: [
      'Buttonholes by the dozen. Cheaper without the buttons.',
      'That pair in the corner came out of a flute.',
      'I had a very nice well. Too deep for the rack.',
      'No, that is the nail hole. The sample fell down.',
    ],
  },

  // Sleeping Car, compartment 3
  amble: {
    first: ['This parcel must not be turned over.', 'I forget why.'],
    again: 'Would you mind telling me if my feet are in your compartment?',
    // Puzzle 7, frost on his pillow
    complaint: 'Would you mind turning my pillow over? There is frost on this side.',
    // Before his camera comes back and before sleeper/arrival
    portrait: 'I promised them a group portrait. In this light they would have to sit still for a week.',
    // Before the Moon. The actual walk is in murmurs.
    moon: 'I go to bed facing the moon. I generally wake facing a door.',
    guarding: 'Pardon me. I believe we have hold of the same handle.',
    caseHome: 'There is my camera. May I ask you to blink now and get it over with?',
    // sleeper/gangway
    gangway: 'That is a relief. I can stretch both legs at once.',
    // With the white case
    whiteCase: 'Such a small case. You must be able to fold your trousers in two.',
    // With the fog from next door
    fog: 'Excuse me. I think some of that came in under my door.',
    night: 'If you see me out walking, do point me back this way.',
    // sleeper/arrival, without his camera
    arrival: 'I can still see them all in a row if I shut my eyes.',
    // With the photograph
    photograph: 'The smallest mouse moved. You can see both ends of the sneeze.',
    later: [
      'I sleep with the wardrobe open at home. It gives me another foot.',
      'My cuffs are in the way again. I do beg your pardon.',
      'I asked for a longer bed. They gave me the next pillow as well.',
    ],
  },
}

export const talks = {
  // letter:calwyn, handed to either. Hang page:sleeper-letter from the books above the table.
  letter: [
    ['cal', 'That is my hand.'],
    ['wyn', 'That is mine.'],
    ['cal', '"Come halfway."'],
    ['wyn', 'Well, we did.'],
  ],
  // At the Works table when the Moon goes by. Cal has one cup.
  moon: [
    ['cal', 'Tea?'],
    ['wyn', 'When you finish.'],
    ['cal', 'I left you the hot half.'],
  ],
  // When the board bell puts the slats back as printed
  asPrinted: [
    ['cal', 'As printed.'],
    ['wyn', 'There goes my good knot.'],
  ],
  // The first pull in the Guard's Van. All of Third Class together.
  firstPull: [
    ['burl', 'Oh!'],
    ['pipkin', 'Oh!'],
    ['children', 'Oh!'],
    ['sheep', 'Oh!'],
  ],
  // Puzzle 2, three hats come down from the racks
  hats: [
    ['burl', 'Thank you.'],
    ['pipkin', 'Thank you.'],
    ['sheep', 'Thank you.'],
  ],
  // Third Class, before sleeper/lane, when the Water is on its way
  bass: [
    ['pipkin', 'Mr. Burl, the little one is under your bass.'],
    ['burl', 'How very good of him to hold it for me.'],
    ['pipkin', 'He says he can hold it till the next shower.'],
  ],
  // In the garden after sleeper/lane, between duets
  tenth: [
    ['odile', 'You might have put your carriage number on the envelope.'],
    ['burl', 'I rather hoped to call in person.'],
  ],
  // The pile still blocks the Sleeping Car and the white case is still in the little room
  baggage: [
    ['amble', 'My parcel is here. Whose is all that?'],
    ['delve', 'There is a little room in there. I supplied the window hole.'],
    ['amble', 'I saw a case in there once. Nobody holding it.'],
  ],
  // At the new table after sleeper/arrival
  crumbs: [
    ['marten', 'A trail of crumbs. It ends here.'],
    ['bear', 'Pass the loaf.'],
  ],
}

export const murmurs = {
  // Sleeping Car, compartment 3, when the Moon draws him into the corridor
  amble: ['Platform two, please.'],
  // Dining Car before the Crossing
  bear: ['The thick end, please.'],
  // Secret 11. Prepend the live count. One extra until sleeper/arrival.
  sheep: [' aboard.'],
  // Once the man on the hill has boarded
  sheepAboard: [' aboard. That comes out right.'],
  // From the other side of the Works hatch
  wyn: ['Other end, Cal. You are unravelling my sleeve.'],
}

export const signs = {
  // All red cords except 5 and 2
  cord: 'DO NOT PULL.',
  diningCord: 'DO NOT PULL.\n(Soup.)',
  worksCord: 'PULL IF YOU MUST.',
  // Guard's Van. Slide the halves of TICKETS apart on the way in only.
  barrier: 'TICKETS',
  behindBarrier: 'THANK YOU',
  // On the shelf above the net
  shelf: 'ARTICLES FOUND\nUNDER THE TRAIN',
  // On the passing Halt. Slide the two halves two squares apart until sleeper/arrival.
  halt: 'LITTLE WANTING',
  haltNotice: 'Please sit while the\nplatform moves. Tall\npassengers especially.',
  coldVanHatch: 'SNOW WANTED',
  // Secret 7, inside the sorting counter
  dogBox: 'BISCUIT\nBites tickets,\nnot people.',
  // Upper Lane, beside the letterbox
  garden: 'UPPER LANE',
  // Secret 8, on the covered dinner
  pantry: 'Not before we arrive.\n(Bear, this means you.)',
  // Dining Car chalkboard, through the handheld
  arrivalBoard: 'Arrival: shortly.',
  compartmentTwo: 'Kindly do not polish.',
  compartmentFour: 'RESERVED',
  compartmentFive: 'STAFF',
  // Baggage, the crate at the right
  earth: 'MOLEHILL, SAMPLE',
  // The Works
  tap: 'RAIN',
  hookThirteen: 'ask her?',
  boardBell: 'AS PRINTED',
  cabDoor: 'DRIVER AT REST.\nPLEASE USE\nTHE OTHER DOOR.',
  cabLever: 'GENTLE / EXPRESS',
  // Below the train, on the canvas
  moonBack: 'MOON, THIS SIDE UP',
  // Secret 10, in the Wood
  treeMat: 'WIPE YOUR FEET',
}

export const labels = {
  // odd:sleeper, the punch in the walking suitcase
  odd: ['CRAB. DO NOT FEED IT TICKETS', 'One hole lets you stay on.'],
}

export const papers = {
  // Puzzle 5, in the outgoing bag in 7, then at the yellow house
  tenth: {
    title: 'Odile, the yellow house, Upper Lane',
    text:
      'Dear Odile, I am on a train. It is a good train. The bass has a seat of its own. ' +
      'I think of your garden whenever it rains. It always rains.',
    by: 'Burl',
    shows: 'A double bass sitting upright with a ticket tucked between its strings.',
  },
  // Dining Car, on the pantry side of the sideboard
  list: {
    title: 'Things to look into',
    text: 'Same cow. Dry saucers. Far hills in too much of a hurry. No soot on anybody. Ask the sheep.',
    by: 'Miss Marten',
    shows: 'A cow at a gate. The spots are numbered in pencil.',
  },
  // Secret 19, an unsent postcard in the attic
  attic: {
    title: 'To Odile, Upper Lane',
    text: 'Nice here. Nothing passes.',
    by: 'Odile',
    shows: 'The yellow house, drawn from the garden gate.',
  },
  // Secret 19, under the first card
  atticAgain: {
    title: 'To Odile, Upper Lane',
    text: 'You would like the garden. I have put in the same cabbages as you.',
    by: 'Odile',
    shows: 'Four cabbages in a row. The last one runs over onto the stamp.',
  },
}

export const prints = {
  // Slip coach boards. The last two destinations need sleeper/stops.
  coach: ['STAR RAIL', 'VERANDA', 'HARBOUR', 'EDGE'],
  // Slip coach, on reaching each platform
  announcements: {
    starRail: 'Star Rail. Please take your things off the seat.',
    veranda: 'The Sleeper. Mind the net.',
    harbour: 'Harbour. Hold on to your hats until you are indoors.',
    edge: 'Edge. Lowest terrace. Mind the step down.',
  },
  // In the Inspector's ticket book
  single: 'GREAT RAILWAY\nTHE SLEEPER\nAdmit one, awake or not.',
  // Tucked in the strings in Third Class
  bassTicket: 'THIRD CLASS\nOne double bass\nSeat paid in full',
  // Miss Marten, all five frames filled. Neither half punched.
  returnTicket: 'LITTLE WANTING\nRETURN\nGood either way',
  // On the nine envelopes in Third Class
  address: 'Odile\nThe yellow house\nUpper Lane',
  returned: 'NO SUCH PLACE',
  // Mail Van, six cards in the pigeonholes, then the slip filed under T
  pigeonholes: {
    upperLane: 'Upper Lane: not on the line.',
    littleWanting: 'Little Wanting: forward to Little Wanting.',
    moon: 'The Moon: collect at the back door.',
    four: 'Compartment 4: has everything it needs.',
    agnes: 'Agnes: too heavy for letter post.',
    you: 'You: see under T.',
  },
  underT: 'To whom it may concern: it does.',
  // Dining Car counter
  menu: 'Soup.\nWhen we arrive.',
  // After sleeper/arrival, on the back of the menu
  menuAfter: 'Soup.\nAll gone.',
  // Dining Car radio, deadair/carrier
  radio: [
    'Little Wanting. Little Wanting.',
    'Snow later, for those who like it.',
    'Change here for everywhere.',
  ],
  // Secret 14, clockwork/heat, under the finger drawing on the misted panes
  windows: 'thank you',
  // Sleeping Car bell-board, in door order. The fourth card gives no name.
  bellCards: ['1  Mr. Delve', '2  Do not polish', '3  Mr. Amble', '4  Reserved', '5  Staff'],
  // Secret 16, in the trap under the crate
  delveCard: 'DELVE\nHoles bought, sold, exchanged.\nIt works everywhere.',
  // Puzzle 7, the label on the fifth case in the tiny room. No writing.
  whiteCase: { shows: 'A pair of headphones drawn in black on a white label.' },
  // The Works timetable and the old enamel strips. Hook 13 is empty.
  asPrinted: [
    'Little Wanting',
    'Sheep',
    'Wood',
    'Poles',
    'Water',
    'Tunnel',
    'Pond',
    'Moon',
    'Stones',
    'Crossing',
    'Gorse',
    'Fence',
  ],
}
