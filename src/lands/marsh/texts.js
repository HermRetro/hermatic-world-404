// What is said and written in the Marsh.

export const lowerEbb = {
  sign: 'LOWER EBB',
  first: 'Oh. You do have an address.',
  sent: 'Second post. Mind the ink.',
  back: 'You look taller from here.',
}

export const people = {
  // Osa, from the edge of the reeds at c240 to the slip at c244.
  osa: {
    first: ["You'd be a narrow boat. Quick, though.", 'Stand sideways a minute.'],
    again: 'Same length. I allowed for the boots.',
    // Arriving wet from the Last Dry Place.
    wet: 'Ah. You followed the nice one.',
    // At the cut reeds, dawn.
    dawn: 'Cut them long. You can always have a shorter boat.',
    // Binding hulls until noon.
    morning: 'Wet reeds keep the bend. Planks spring back.',
    // Sitting in a new hull in the afternoon.
    afternoon: ['She floats!', 'I say that every time. Every time.'],
    // The candle boat goes out at 20 h.
    candle: 'One candle wide. I trim the wick till she sits straight.',
    // Next morning, after she has found last night's candle.
    wreck: "Candle dry. I'll use it again.",
    asleep: 'Starboard. No. The other starboard.',
    // Hanging the lamp at the slip in fog.
    fog: ["I'd not go by the lights.", "I'd not go by me, either."],
    // Another fog, looking out from the slip.
    thickFog: "Can't see the end of this boat. That's the length I wanted.",
    rain: 'Two inches of rain in every boat. Even the one under my hat.',
    clear: "There's the far bank. Took her for a much longer lake.",
    // In the yard with the test boat, before the first trip down.
    testBoat: "Mine sink. It's how you know they're finished.",
    // A lit lantern or stick in her hands.
    lantern: 'Those little ones used to come right up to the bow. Before I put the lamp on.',
    stone: "That's an anchor. You've put it on wrong.",
    // From Stilt's nest.
    gnome: "Round bottom, high centre. He'd roll.",
    clapper: 'Heavy tongue. Put that in the bow and you go nose first.',
    reeds: 'Half a boat on your head. You could pass for the bank.',
    // gear:umbrella, open.
    umbrella: "Good ribs. Turn her over and she'd take two.",
    // First visit back from Stilt's nest.
    nest: 'She took me once. Put me next to a trumpet.',
    // After a trade, once Stilt has bowed.
    trade: 'You got a bow? I gave her my best scraper and got my hat back.',
    // marsh/train.
    train: 'Hear that train? Three boats long and no room to turn.',
    // Well lid open, after the first visit to the lights' cave.
    well: 'Forty lights down there. And I sent a candle down to see.',
    // The house on the Still Water is visible.
    house: ['I built those steps.', "Couldn't find them after."],
    // The bell is hanging but has no clapper yet.
    noTongue: 'Sounds like a boot coming off.',
    // marsh/bell, after the first full ring.
    bell: 'That carries. Clear to the last mooring.',
    // marsh/wheel, seen turning by day.
    wheel: 'Eight little boats. All tied to the same wheel.',
    // While her reflection is on the hook in the Cloakroom.
    alone: 'Only one of you today. Same weight.',
    // marsh/low, while the Long Water is out. No frogs speak here.
    low: "First time I've seen what I tied the boat to.",
    // marsh/fair, after the water comes back.
    fair: "Somebody's left the lake on.",
    // Seventh carousel horse back on its pole.
    horse: 'Seven now. The wet one swims better than I do.',
    // canopy/bees, reeds in flower by day.
    bloom: "Can't cut that one. Somebody's standing on it.",
    // waterworks/main.
    mill: "Mill's running. Mouse came by for a boat with room for a case.",
    // sent:osa. Osa folds the letter into a boat. It stays afloat beside the slip.
    letter: 'Good paper. Bad news travels lighter.',
    // marsh/boat, the first time she sits in her own boat.
    fitted: 'Heel to head. Room in the bow for one thing besides.',
    afterLetter: 'Mine does two lengths while yours does three. I gave mine a start.',
    // At the nine hulls on the slip, smallest to largest. One number per creak.
    hulls: [
      'Two inches.',
      'Five inches.',
      'Nine and a bit.',
      'One foot even.',
      'Two foot six.',
      'Three foot nine.',
      'Six foot.',
      'Eleven foot.',
      'Thirty foot. So far.',
    ],
    later: [
      "Everything's a boat if you turn it over.",
      'A frog sits low. You have to allow for the jump.',
      'My hat will take a fair bit of water before I do.',
      'One seat in the stern for whoever wants to go backwards.',
    ],
  },
  // Frog Hall. Asides between songs only, never over a note or during marsh/low.
  // Small has the high voice.
  small: {
    // She lands beside him.
    first: 'Do take the dry half.',
    again: "I've kept your half.",
    // After a poke, sac down again.
    poke: 'That was my good cuff.',
    // After a firefly, still lit.
    firefly: 'Is it showing?',
    rain: 'A drop went down my collar.',
    // Six extra frogs have arrived to Tide.
    tide: 'Do come in. Mind my cuffs.',
    later: ['Your boot, madam.', 'I can go a little higher.', 'My other cuff is quite dry.'],
  },
  // Second pad with a singer. Middle attends to the other two.
  middle: {
    first: 'Room for one between verses.',
    again: 'Same place as before, if you please.',
    poke: 'One finger will do, thank you.',
    fog: 'Gentlemen, can you see my hands?',
    // After an unrecognised song and the croak behind her.
    doubtful: 'That gentleman is in the audience.',
    // marsh/fair, choir singing again.
    fair: 'The organ may come in now.',
    later: ['Hats off for the high part.', 'My left, gentlemen.', 'Kindly swallow before we begin.'],
  },
  // Big, the toad on the stump. Low voice.
  big: {
    first: 'Mind the bass.',
    again: 'I know those heels.',
    poke: 'I was drawing breath.',
    // After bouncing her up to the channel.
    bounce: 'Good heavens.',
    rain: 'Very good for the chest.',
    // After a fog clears.
    clear: 'There you both are.',
    later: ['Plenty of stump.', 'From the chest.', 'I can wait.'],
  },
}

export const talks = {
  // Frog Hall, before the first rehearsal. The little gentleman is on the far pad.
  places: [
    ['middle', 'Gentlemen, are we all here?'],
    ['small', 'Present.'],
    ['big', 'Present.'],
    ['small', 'And yourself, sir?'],
  ],
  // In fog, once the last rings have gone.
  fog: [
    ['middle', 'Would the gentleman on the end raise a hand?'],
    ['small', 'I have.'],
    ['middle', 'A little higher.'],
    ['small', "That's all the arm I've got."],
  ],
  // Rain stutters as Small misses a beat.
  rain: [
    ['middle', 'You were a drop late.'],
    ['small', 'It went in my mouth.'],
    ['big', 'Mine too.'],
  ],
  // Small has swallowed a firefly. His throat is still lit.
  light: [
    ['small', 'May I be excused?'],
    ['middle', 'For how long?'],
    ['small', 'Till I go out.'],
  ],
  // With the extra frogs on the pads during Tide.
  guests: [
    ['middle', 'Would the back row mind sitting down?'],
    ['big', 'They are sitting down.'],
    ['middle', 'Then we shall have to stand.'],
  ],
  // The old bandstand through the handheld, at the very same three places.
  bandstand: [
    ['piccolo', 'A lady asks if we can play in the dry.'],
    ['horn', 'For how long?'],
    ['tuba', 'Till she gets her chairs in.'],
  ],
  // Old ghost train, three at tea. One cup stops halfway.
  tea: [
    ['firstGhost', 'Is she looking?'],
    ['secondGhost', 'Yes.'],
    ['thirdGhost', 'Then put your sheet down.'],
  ],
}

export const murmurs = {
  // Osa measuring a hull from inside it.
  yard: ['Eleven foot. Twelve with the hat.'],
  // Through the roots above Frog Hall between rehearsals.
  choir: ['A little room there for the gentleman with the throat.', 'We all have throats.'],
  // Behind the shutter in the ticket cabin after marsh/fair.
  takings: ['Fourteen.', 'Count the round one with the holes separately.'],
}

export const signs = {
  // The Last Dry Place, arrow just above the frog.
  road: 'ROAD CONTINUES\nin spirit',
  // Osa's yard. Swap the halves of every letter, upper half one square to the right.
  yard: 'BOATS\nNEW AND\nPREVIOUSLY FLOATED',
  // Underside of the lid at c257.
  well: 'Please knock.\nWe are 40.',
  // The five smaller mirrors from the left.
  mirrors: ['TALL', 'WIDE', 'SMALL', 'TWO', 'YOU'],
  // Gold frame at c101. Swap the halves of every letter, upper half one square to the right.
  sixthMirror: 'NOBODY IN PARTICULAR',
  // Ghost train, one painted board per spring in ride order.
  ghosts: ['BOO', 'BOO, AS ABOVE', 'MIND MY SHEET', 'THE ONE BEHIND ME\nIS WORSE', 'HELLO'],
  ticketCabin: 'ONE TURN.\nNO REFUNDS.\nNO HURRY.',
  // Through the handheld, at the head of the queue at c174.
  needle: 'THE NEEDLE\nOPENING TUESDAY',
  // Through the handheld, beneath the bell.
  belfry: 'CHILDREN COLLECTED HERE',
  // Below the house at c97.
  cloakroom: 'CLOAKROOM',
}

export const labels = {
  // odd:marsh, the tin duck in the shooting gallery.
  odd: ['BIRD, COOKED, SLIGHTLY EARLY', 'You were meant to miss it.'],
  // The empty hook where the lights sleep.
  hook: 'OUT',
  // Osa's heron in the mill loft.
  stilt: 'Too big.',
  // Behind the heron, once waterworks/main turns the wheel.
  boat: 'Tuesday. Narrow. Quick.\nCarries more than she shows.',
}

export const papers = {
  // Loose note in the bird box on the east half of the high channel. No delivery.
  birdBox: {
    title: 'To the wrong heron',
    text: 'Dear Sir,\nYour nest is over my view.',
    by: 'Yours, a heron (smaller).',
    shows: 'Two thin legs drawn down through a sunset. The sun fits between them.',
  },
  // Left by the moles on the ticket cabin floor after marsh/fair. Their spelling.
  receipt: {
    title: 'Stall takings',
    text: 'Recieved 14 coins and 1 button.\nKept? Yes.',
    shows: 'A rubbing of the button. Four holes.',
  },
}

export const prints = {
  // On the plaster behind the last glass in the Rain Cellar, by the watering can.
  rainMaker: 'sorry',
  // Through the handheld, on the bandstand in Frog Hall.
  poster: 'WEATHER BY ARRANGEMENT\nAsk the gentlemen.',
  // The heading above the lamp posts on the music stand. No notes in words.
  lowTide: 'Low Tide\nFrom the hill homeward.',
}
