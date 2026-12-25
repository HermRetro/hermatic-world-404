// What is said and written in Dead Air.

export const people = {
  // At the receivers, beyond the deck.
  sol: {
    first: 'Sit. It is almost a voice.',
    // She sits and Sol takes the headphones off.
    sitting: 'Oh. It was coming through yours.',
    headphones: 'Yours too? What do you get?',
    return: 'I knew it was you on the stairs. I know your shoes now.',
    // At five in the morning
    dawn: "Five o'clock. The man who reads the tides has a cold.",
    midnight: 'At midnight they change readers in the middle of a word.',
    // Once, looking up from the chart.
    stars: 'Four hundred and three stars. I counted twice.',
    // Before Wet Feet. At the full bowl, then on a later visit.
    bowl: ['I had a dog called Dot. He went out into the snow.', 'Hard to miss, I thought.'],
    beforeDot: 'I put his dinner down quietly. In case he was asleep.',
    // Puzzle 10. Four seconds of silence as Dot walks in.
    dotIn: 'You wiped your feet.',
    dotHome: 'He was out there all the time? He would be.',
    // After Wet Feet, when Dot has his red lamp.
    dotLamp: 'He came in under the blanket. I could read.',
    // Puzzle 9. She brings up a valve, then finds an earlier socket empty.
    valve: 'Listen to that one cooling.',
    emptySocket: 'I put one in on Tuesday. Gone as well.',
    // deadair/carrier
    carrier: 'Now somebody somewhere knows the weather.',
    // Puzzle 12. Give item:nightcap, pause, then Sol pushes the knob in.
    nightcap: 'I sleep badly without it. I sleep badly with it.',
    // As the knob clicks into place
    fifth: 'There. I thought I felt another click.',
    // After she has been to the alcove.
    oldSeat: 'That one I circled has curtains.',
    // Puzzle 13, before Knock, on one of the four programmes.
    quarter: 'Every channel sends a quarter of everything.',
    // After Knock, with the colour on.
    colour: 'All this time I had a red pencil.',
    // road/home-deadair
    moon: "That's better. It was draughty.",
    // All eight road/home- signals, once.
    allHome: 'Eight clicks. The last one came through both ears.',
    // letter:sol held at arm's length. Pin it up and hand over sol-2.
    letter: "From Fen. Wants to know if it's dark enough up here.",
    // sent:sol, by the bed
    afterLetter: 'I can read it by the light of the dial. I shall have to say no.',
    // item:fork at the humming stay wire
    wire: 'There. The same note as the rim of my cup.',
    later: [
      'They say it rains in Lower Ebb. There is no Lower Ebb.',
      'The announcer wets his thumb. I can hear him do it.',
      'The telescope is on the kettle. I missed it boiling twice.',
      'Tea goes cold in six minutes here. Five if I stir it.',
    ],
  },

  // 1. The Weather, at the map.
  weatherMan: {
    first: 'Fog on the stairs, clearing by the third step.',
    return: 'Lower Ebb, rain. Upper Ebb, also rain, but later.',
    // Puzzle 7. Points at the bank while W is inside.
    sunnySpells: 'Behind this, sunny spells.',
    // Puzzle 13, before Knock
    cloud: 'Cloud today, about a quarter of it.',
    // Puzzle 8, while the cardboard sun is off the map
    noSun: 'The sun is away for repairs.',
    // She has been up to the striped awning.
    cloudNine: 'I am never up there. Was the lemonade cold?',
    // deadair/carrier
    carrier: 'And now the forecast for yesterday, as promised.',
    // road/home-deadair, at night
    moon: 'Full moon, right up to the edge.',
    later: [
      'Tomorrow, hills. The day after, kitchens.',
      'The wind is freshening at this end of the stick.',
      'A dry night inland. Washing may be left out.',
    ],
  },

  // 2. The Serial. He reads under the lamp and she waits by the kettle.
  reader: {
    // Puzzle 2, up the back stairs
    first: 'Shut the door, will you?',
    // Puzzle 6, before and on trying to lift the lamp
    seated: 'I can only read sitting down.',
    lamp: "I'm reading.",
    // Both chairs back, valve S gone
    candle: "I'm down to the small print. Bring the candle nearer.",
    // Puzzle 10, the second set of feet on the mat
    wiping: 'Good manners, whoever that was.',
    later: [
      "I've come to a bit I've read.",
      "Would you turn the sheet? I've got my place on both sides.",
      'The date is at the top. I started at the bottom.',
    ],
  },
  // At the stove, looking past her at the clock.
  cook: {
    first: "You're not due till next week.",
    return: 'Was it next week already when you came in?',
    // Puzzle 10, when the doormat goes
    noMat: "Someone's walked off with the welcome.",
    // A chair carried back in from another channel
    chair: 'Oh good. We can have someone round to tea.',
    later: [
      "If it boils while I'm out, would you note the time?",
      'I put the tea in last Thursday.',
      'Do stay. You can have the end of the loaf.',
    ],
  },

  // 3. Nature, spoken very low from the hide.
  presenter: {
    // Puzzle 3, on the ledge
    first: 'They only come if one keeps quite still.',
    walker: 'Nobody has ever filmed the upper half.',
    // The camera has turned towards her.
    stopped: 'It has stopped. It may have seen us.',
    sitting: 'It is sitting. We must be very quiet.',
    jumping: 'It jumps. We do not know why it does this.',
    chair: 'It has picked up a chair.',
    // Dot's last two steps, before Wet Feet
    second: 'Beside it, for a moment, a second one.',
    // Any loud call, including the cow bell
    startled: 'That is three years of work.',
    // Puzzle 5. Goose sitting on the valve, then on an empty nest.
    goose: 'We have seen her turn it. It gives off a little heat.',
    emptyNest: 'She has come back to sit on the same bit of straw.',
    // Two visits after the cardboard sun went into the nest
    goslings: 'Three young. You can see the third if it turns to face us.',
    // deadair/carrier
    carrier: 'For the first time we can bring you the sound of its knees.',
    later: [
      'A blade of grass on the move. The herd is near.',
      'That was the goose. She knows which end of the camera to peck.',
      'It appears to be listening to a pair of shells.',
    ],
  },

  // 4. The Quiz. Only the left stand has a contestant.
  quizmaster: {
    first: 'The answer is.',
    // Puzzle 8. Offer whichever of the first two remains, then the third.
    chair: 'The answer is something to sit on.',
    sun: 'The answer is something that rises every morning and is late.',
    nobody: 'The answer is nobody.',
    // She stands on the right stand.
    somebody: 'That is somebody.',
    // A wrong prop, over kind applause
    wrong: 'Thank you. We shall put it where you can get it back.',
    // The buzzer
    buzzer: 'Correct. As a question.',
    // After the glass opens, before deadair/carrier
    end: 'We have no more answers. Nobody told us there was an end.',
    // deadair/carrier
    carrier: 'The answer is thank you.',
    later: [
      "Our time is up. We have been granted the use of tomorrow's.",
      'Could the back row clap a little nearer the front?',
      'We shall accept either spelling.',
    ],
  },
  // X 31, asleep standing up between turns.
  contestant: {
    bumped: 'A lake!',
    // A second bump
    again: 'The same lake, please.',
    // After puzzle 8
    later: [
      'May I clap too?',
      'It was a pleasure to be asked.',
      'I promised to wave to my sister if I came second.',
    ],
  },
}

export const talks = {
  // The Serial, both chairs still in the kitchen.
  kettle: [
    ['cook', 'Is that the kettle?'],
    ['reader', "It's thinking about it."],
  ],
  // Puzzle 6. One chair left. Neither sits.
  oneChair: [
    ['reader', 'You sit.'],
    ['cook', 'No, you.'],
  ],
  // Neither chair left. He winds the whistle and they dance.
  dance: [
    ['reader', 'May I?'],
    ['cook', 'Mind the stove on the turn.'],
  ],
  // The Serial from deadair/carrier onwards. One new part each visit.
  boiling: [
    ['cook', 'Well. There it is.'],
    ['reader', "I'll mark the place."],
  ],
  paint: [
    ['cook', 'Shall I do the floor as well?'],
    ['reader', 'Yes. Start at the end away from the door.'],
  ],
  post: [
    ['reader', 'A letter for us both.'],
    ['cook', 'Read my half first.'],
  ],
  cat: [
    ['cook', 'Did it say we were getting a cat?'],
    ['reader', 'It said to expect a small parcel.'],
  ],
  roof: [
    ['cook', 'How long do we have to sit up here?'],
    ['reader', 'Till the paw marks on the floor are dry.'],
  ],

  // The Quiz, to the empty stand while they wait for the first prop.
  waiting: [
    ['contestant', 'After you, please.'],
    ['quizmaster', 'We shall allow a little longer.'],
  ],
  // Either correct prop. The other stand is cleared between answers.
  point: [
    ['quizmaster', 'One point to the other side.'],
    ['contestant', 'Very well deserved.'],
  ],
  // The third answer, over the standing audience.
  result: [
    ['contestant', 'Would you be good enough to pass on my congratulations?'],
    ['quizmaster', 'I think you can be heard from there.'],
  ],
  // On a return after deadair/carrier.
  closing: [
    ['quizmaster', 'Thank you for coming.'],
    ['contestant', 'Thank you for having me.'],
    ['quizmaster', 'Do stay till we go off the air.'],
  ],
}

export const murmurs = {
  // The announcer in the hall, five seconds still, once a visit. Read all four in order.
  announcer: ['Lower Ebb.', 'Lower Ebb.', 'Lower Ebb.', 'Lower Ebb.'],

  // deadair/carrier. On the five receivers away from the mast, one line at a time.
  shipping: [
    'Lower Ebb. Rain, easing towards Thursday.',
    'Mount Agnes. Snow. No mountain.',
    'Port Nowhere, calm. Boats may leave.',
    'The Hollow Stairs. Mind the ninth.',
    'West of Little Bank, south four or five, backing east.',
    'Outer Pail. Smooth or slight. Fog patches near the lip.',
    'North Spit, visibility good. South Spit in sight again.',
    'Low water at Threadneedle, ten past two by the quay clock.',
    'No report from Long Sand. The line is open.',
  ],
  // Late cookery, between forecasts
  recipes: [
    'For the seed cake, two eggs. That was two.',
    'Butter the dish well, right up under the rim.',
    'For those who joined us at the boil, these are pears.',
    'Leave to cool in the tin. We shall turn it out at six.',
    'A correction to the onion soup. One clove of garlic.',
  ],
  // Found dogs, after the shipping forecast
  found: [
    'Found at the ferry, a brown dog. Blue lead, still wet.',
    'Found, a small terrier. Answers to the milk cart.',
    'A spaniel has been found on the last bus. Usual seat.',
    'The dog at East Pier has been claimed by his brother.',
  ],
  // Once across all five radios, before Knock
  listener: 'For the listener with the headphones. It is in four parts.',
  // After Wet Feet, in the found dogs bulletin
  dotHome: 'The large white dog is home. No further calls, please.',
}

export const signs = {
  standBy: 'We are sorry for the\ninterruption.\nIt will continue.',
  underTestPicture: 'This picture is only\nhere to be looked at.\nThank you.',
  mastDoor: 'Please do not feed\nthe aerials.',
  // Puzzle 4, below the crawling figure in The Aerials
  starlings: 'STARLINGS ASLEEP',
  solDoor: 'WIPE YOUR FEET',
  // Puzzle 7, cord over the lighting gangway
  applause: 'APPLAUSE',
  // On the frame of the nine monitors
  duct: 'If it hums, leave it.\nIf it stops humming,\nhum.',
  // The four studio door lamps in the old corridor
  studio: 'QUIET PLEASE',
}

export const labels = {
  // odd:deadair, the tin from the green room. As in the Burrows case.
  odd: ['SOUP. LAUGHS AT THE OPENER', 'Real people. Long home now.'],
}

export const papers = {
  // page:sol-1, black paper in the alcove at X 25 on channel 5.
  sol1: {
    title: 'Field notes',
    text:
      'If you cannot see it, let it move. If it will not move, move yourself. ' +
      'If neither helps, sit down. Something will come and sit by you.',
    by: 'Sol',
    shows: 'A star chart in pencil. Every star is crossed out except one in a circle.',
  },
  // page:sol-2, from Sol only on delivery of letter:sol.
  sol2: {
    title: 'Falling stars',
    text:
      'A little before eleven at night the sky drops things. ' +
      'Be where the land stops. Bring something soft.',
    by: 'Sol',
    shows: 'A clock with the slice from 22:51 to 23:57 filled in.',
  },
  // The wardrobe behind the ledge, in the old corridor.
  wardrobe: {
    title: 'Tonight',
    text:
      'All four again. Ilse has the moustache. ' +
      'No running on the stairs, please. They can hear us on Nature.',
    shows: 'Four hats on four hooks. A moustache below the last one.',
  },
  // On the neat desk in place of Sol's receivers, through the handheld.
  desk: {
    title: 'On the blotter',
    text: 'Gone to look up.',
    shows: 'A slip of paper held down by a pencil.',
  },
}

export const prints = {
  // The four programme titles, in knob order. The fifth has no title.
  programmes: ['The Weather', 'The Serial', 'Nature', 'The Quiz'],
  // Woven into the doormat of the Serial.
  mat: 'WELCOME',
  // Red band on the tin in the green room.
  tin: 'LAUGHTER\nBest before',
  // Puzzle 13, artwork only. Split across the four channels above First Snow. Never a prompt.
  firstSnow: 'KNOCK',
}
