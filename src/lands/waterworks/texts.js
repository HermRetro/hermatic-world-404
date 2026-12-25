// What is said and written in the Waterworks.

export const people = {
  // Landing, beside the lift. Once it runs, he oils it between bites.
  toma: {
    first: ['Second floor, lunch. Third floor, also lunch.', 'Have you seen a sandwich go by?'],
    // If she has the box before they meet, go straight from this to box.
    firstWithBox: 'First floor, sandwiches. Right on time.',
    // Puzzle 4, before the box comes back. He points twice.
    again: 'My sandwich went that way. Then that way.',
    // She has seen the otter with the box.
    otter: "The otter's all right. Took the box, left his manners.",
    // When the otter has followed the water out of the Nave.
    sluice: 'Next stop, the Well. He likes the slide.',
    // Puzzle 4, gear:cable. Follow with museum if she still lacks the handheld.
    box: 'Keep the cable. I only wanted the pickle.',
    museum: 'Museum passengers, west past the Baths. Little machine in a case there.',
    // From now on he puts a bite on the ledge for the otter.
    sharedLunch: 'His end has no mustard. He washes it off anyway.',
    // Before the lift jar fills.
    liftWaiting: "She's between floors. So am I.",
    // Puzzle 6, first ride with the lift jar lit.
    lift: 'She runs! Going down. Mind the wet from three.',
    // Pump jar charged, strainer open.
    pump: 'Through service to the Baths. Ducks change here.',
    // Table jar charged.
    table: 'Small wheels at the Table. I can feel the big ones through my seat.',
    // Puzzle 7, waterworks/main.
    main: 'Five marks, same as ever. Fresher, though.',
    // After the Plug first empties the Baths.
    plug: 'Baths, going down. Mind the last inch.',
    // Puzzle 8, waterworks/drain.
    drain: 'First time she ever brought up a whole plug. Usually a bit of hair.',
    // Puzzle 9, the lamp in the Tank is on.
    tank: 'Tank, household goods. Even the soap is in order of size.',
    // Puzzle 10, the organ has learnt tide.
    organ: 'Organ loft. I can oil her in time to it.',
    // clockwork/heat, steam in the Baths.
    heat: 'Hot water again. Egg sandwiches from tomorrow.',
    // After waterworks/ren-down, on visits when the bell is empty.
    renDown: 'Ren went down. Further than I go.',
    // odd:waterworks, the whistle.
    whistle: 'I used to get one blast for running. Two for eating on the way.',
    // tape:errand at the lift.
    errand: 'Pim whistled that with both hands full. The lift came for him.',
    morning: 'Breakfast going up. Lunch coming down.',
    night: "Is it night up there? It's always lunch in here.",
    rain: 'Wet coats to the right. Wet sleeves inside the car, please.',
    // letter:toma. He stands and takes off his cap. sent:toma adds the stop.
    letter: ["Mum asks if I'm eating.", "I eat. There's a floor for it.", 'Half Floor. Press twice.'],
    // First visit to the Half Floor after sent:toma.
    halfFloor: 'Mind the plate. That one is yours.',
    afterLetter: 'I sent her the end of the loaf as proof.',
    later: [
      'Going up. Anybody for the dry end?',
      'Oil in the left hand. Pickle in the right.',
      'Top button sticks. Marmalade, I think.',
      "Mind the doors. That's where the crust went.",
    ],
  },

  // In the bell until waterworks/ren-down. After underside/door, every third visit here.
  ren: {
    first: ['Blub. Sorry. Helmet.', 'Hello.'],
    again: "Oh, good. Would you look and see if I've got my collar on straight?",
    // At the Eye with the knotted rope, before the Long Dive.
    rope: 'Eleven knots deep. Yesterday it was eleven up.',
    // Before he has left the spare boots, carrying a ballast stone.
    ballast: 'Oh, a good one. I had to go to the bottom for that.',
    // After seeing the eel in any of the pots.
    eel: "Mind the eel. He's cross because he's shy.",
    // After seeing the newt through the Glass Walk.
    newt: "The big one? Used to fit in a jar. Didn't we all.",
    // W0, hanging out the washing.
    dry: "Someone's let my garden out. Lovely drying weather.",
    // W1, on the deck.
    deck: 'Dry up to here. Well, from here up.',
    // W2, from the window.
    full: "Come in, come in. You're letting the wet in.",
    rain: 'It never rains down here. Best thing about it.',
    night: "I put the lamp out at bedtime. Then there's a star on my pillow.",
    // waterworks/main, the lion is running.
    main: 'Fresh water. I can taste the stone in it.',
    // waterworks/drain, heard from the bell.
    drain: 'Ah. That noise was the plug. I had the kettle off twice.',
    // Secret 19, the newt has the largest bathing cap.
    cap: 'Fits him nicely. I measured him with the washing line.',
    // letter:ren before the Long Dive. He laughs until the glass fogs.
    letter: ['Downstairs! Oh, I shall have to wipe the inside.', 'My second best boots are by the Eye.'],
    // sent:ren, still upstairs before the first dive.
    afterLetter: 'Lead soles. Too long in the toe, but the right weight.',
    // Back to water the plant after underside/door. No more hunting for the door.
    backUp: 'Popped up to water this one. The other one had rain on both sides.',
    // letter:ren first delivered upstairs on a return visit after underside/door.
    letterBackUp: 'Downstairs! Yes, it was. I had my rug on it.',
    // sent:ren and underside/door.
    afterDoor: 'I keep the letter in my boot. Dry right down to the toes.',
    // home:underside-2, bubbles over the bell.
    bubbles: 'Oh, good. I can send the washing up ahead.',
    later: [
      'A leaf at last. I put a little mark on the stick.',
      'I can hear your shoes. Can you hear mine?',
      'The kettle sings in here. Outside it only blows rings.',
      "One sock dry. I'm wearing it on both feet in turns.",
    ],
  },
  // Sunday Baths, secret 18. He gives up the high chair.
  lifeguard: { chair: 'Yours. I shall walk up and down for a bit.' },
}

// Sunday, behind the half doors of the Changing Rooms. The shoes are in the third.
export const talks = {
  cubicles: [
    ['attendant', 'Are you nearly dressed in there?'],
    ['bather', 'I was, till I went to put my shoes on.'],
  ],
}

export const murmurs = {
  // Toma at the Landing, checking the clock in the Baths.
  lunch: ["One o'clock. Or one of the one o'clocks."],
  // Ren at the bell, watering the pot.
  plant: ['There. Say when.'],
}

export const signs = {
  // Damp Door, c0 floor 16. Arrow painted left.
  museum: 'THE BURROWS\nMOLE MUSEUM',
  // Baths, painted at both ends, even when dry.
  poolEnds: 'DEEP',
  poolDry: 'BATHS CLOSED\nFOR WANT OF WATER',
  // Baths tile band. Slide the lower halves by three signs.
  bathRules: 'NO RUNNING.\nNO DIVING.\nNO GROWING.',
  // Landing, under the four gauges. Five chalk strokes and a sixth rubbed out.
  gauges: 'FIVE MARKS.\nPLEASE LEAVE THEM AS YOU\nWOULD LIKE TO FIND THEM.',
  // Changing Rooms bell. Last line in another hand.
  feeding: 'FEEDING ON SUNDAYS.\nHe can tell.',
  // Landing slate. Underline AFTER several times in different chalks.
  lift: 'BACK AFTER LUNCH.',
  // Puzzle 8, chalk inside the car.
  liftCar: '1 PASSENGER.\nNO LUGGAGE.',
  // Pump House, above the bulb.
  puddle: 'DO NOT STAND IN IT.\nIT TICKLES.',
  // Puzzle 14, finger on the Changing Rooms mirror in steam.
  mirror: 'he comes up if you\ndo not want him to',
  // Counter between Laundry and Crypt.
  counter: 'LEFT AT THE BATHS',
  // At the hand bell on the counter. The smallest crab attends.
  service: 'RING ONCE.\nALLOW FOR SHORT LEGS.',
  // Beside the row of bathing caps.
  caps: 'BEFORE TRYING ON A CAP\nPLEASE EMPTY IT.',
  // Card on the empty bell when Ren is below.
  renAway: 'Gone down. Or up.\nPlant: Tuesdays.',
  // Sunday Baths, by the newt in the jar.
  jar: 'DO NOT FEED.',
  // Sunday, wooden lid over the Well.
  well: 'CLOSED ON ACCOUNT\nOF DEPTH.',
}

export const labels = {
  // Lifeguard's whistle, odd:waterworks.
  odd: ['CAGE, FOR ONE PEA', 'Blown daily. All got out.'],
}

export const papers = {
  // Secret 8, Sunday gallery in the Baths. Puzzle 10.
  programme: {
    title: 'Sunday Concert',
    text:
      'Four verses, all rooms joining in. Tub, arch, well, window. ' +
      'Gentlemen of the pumps, please stand ready. The newt has a part. ' +
      'Last verse as you found us.',
    shows: 'Four organ pipes marked with a tub, an arch, a ring and a window, in that order.',
  },
}

export const prints = {
  // Secret 8, ticket window beside the programme.
  ticket: 'Admits one. Has.',
  // Puzzle 10, in the winter hall on Sunday. Cover the fourth row with a towel.
  hymnBoard: ['0303', '2112', '1320'],
  // Secret 12, Cubby door frame. Pencil dates beside 1 to 5, then an arrow up to the round window.
  cubby: ['1', '2', '3', '4', '5'],
}
