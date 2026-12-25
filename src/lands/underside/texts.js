// What is said and written in the Underside.

export const people = {
  // From waterworks/ren-down. On his shelf until puzzle 5.4, then in the Swing, then on the Isle.
  ren: {
    // First arrival, their heads nearly touching. Allow for never having met upstairs.
    first: ['Oh, hello. Mind the bubbles.', "You're upside down.", "Don't worry. It suits you."],
    // At the shelf, with the rug still in place.
    door: ["There's a door here somewhere.", 'I can feel the draught.'],
    // Repeat visit to the shelf before the arch opens.
    again: "That's a pillar. I've checked it twice.",
    shelf: 'Lovely spot. The sky is a bit low.',
    // On her feet beside him on the shelf.
    upright: "Ah. You've come round.",
    // home:underside-1, before underside/door.
    arch: 'Oh, an arch. I was quite right about the pillar.',
    // Puzzle 5.4, first ring. On the second he knocks on his helmet.
    firstRing: 'Somebody at the door!',
    // Third ring, as they fall past each other.
    passing: 'Evening.',
    // First minute of underside/door, in the middle of the Swing.
    swing: "One moment. I'm going past.",
    // First talk at fire E on the Isle.
    isle: ['Found it. Opens downwards.', 'They often do.'],
    isleAgain: "I was standing on it. That's how doors stay shut.",
    // His third bucket beside the fire.
    bucket: 'Have a bucket. Mind the outside of it.',
    // The iron from the Bath House, carried from the other side.
    iron: "Ah, the iron. I've been using a brick to keep the shirts down.",
    // While she carries the tin mug from Second Pond.
    mug: 'Oh, my mug. Does it still taste of marbles?',
    // Puzzle 5.9, carrying square:underside-2.
    water: "I'd know that water anywhere. That's off my roof.",
    // Puzzle 5.10, as the moon rises, at the shelf or the Isle.
    moon: "That's not meant to be up yet. Is it?",
    // underside/moon, after the moon comes down with the wall still inside.
    moonDown: 'Oh, look. The fish has a lamp now.',
    // road/home-underside, whether or not he has moved to the Isle.
    wall: "They've taken the wall down. Good. Airy.",
    // letter:ren before underside/door. The spare boots stay by the Eye upstairs.
    letter: "I am downstairs. It's getting silly.",
    // letter:ren after underside/door. He laughs until the glass fogs.
    letterAfterDoor: 'Downstairs! Oh, where did I put my cloth?',
    // sent:ren, delivered in either land, before the door opens.
    afterLetter: 'Held the letter the other way up. Still says downstairs.',
    // sent:ren and now living on the Isle.
    afterLetterIsle: 'I wrote back. I put which side of the mat to leave it on.',
    // After winding the tin swimmer at Second Pond.
    swimmer: 'They met at last. Both ducks talking at once.',
    // Two rains, on the shelf or on the Isle.
    rain: 'Oh, rain. I see why the leaves have two sides.',
    morning: 'Lovely morning. I had a pine cone in my boot.',
    night: 'I wave to that window when he pours the tea. He needs both hands, of course.',
    // Over First Pond before the swimmer has taken the ducks through.
    ducks: 'Those two ducks have been taking turns since I got here.',
    later: [
      "I dropped a biscuit. It's still going.",
      "I give the plant one drop at a time. It's quite a job catching the first one.",
      'The kettle has a dent where I caught it. So has the helmet.',
      'The cat went by with dry feet. I shall have to see her do that again.',
    ],
  },
}

// At the old counter in the Bath House. The three in the queue let her through.
export const talks = {
  queue: [
    ['first', 'After you.'],
    ['second', 'After you.'],
    ['third', 'We came together.'],
  ],
}

export const murmurs = {
  // At the pillar before underside/door, as Ren writes on his slate.
  measuring: ['Same width at this end.'],
  // Ren with the pipette on the Isle.
  watering: ['Open a little wider. There.'],
}

export const signs = {
  // On the ledge left of the Falls. Puzzle 5.6.
  falls: 'PLEASE DO NOT WALK\nTHROUGH THE WATERFALL.\nPLEASE.',
  hatch: 'DEEP END',
  // On opposite shores of the Great Water. Both point to the bright middle line.
  upperShore: 'NO DIVING\nBELOW THIS LINE',
  lowerShore: 'NO DIVING\nABOVE THIS LINE',
  // Tile band over the lower shore. Halves three signs apart until viewed whole.
  tiles: 'EVERYTHING FALLS HOME',
  // Bath House, once on each side, facing its own bench.
  management: 'THE MANAGEMENT IS NOT\nRESPONSIBLE FOR THE\nOTHER FLOOR.',
  // Puzzle 5.8, on the left of the Bath House counter, beside the number wheels.
  drawers: 'LEFT DRAWERS\nTICKETS ONLY',
  // Puzzle 5.8, the drawer that gives up a single sock.
  sock: '186. ONE SOCK.\nNOT A PAIR.',
  beachCabin: 'BACK IN 5 MIN',
}

export const labels = {
  // Hourglass, odd:underside.
  odd: ['CORSET, FOR SAND', 'Counts time you get back.'],
  // Winter Garden, one label per pot. Draw the arrow after the last label, corrected twice.
  pots: ['Harold', 'Also Harold', 'Fern. Not a fern.', 'Do not encourage', 'Up is that way'],
}

export const papers = {
  // Slate 1, Plughole, c8 on the turned ground.
  slate1: {
    title: 'Dive 31',
    text:
      'Came out at the bottom. It was the top. Ate a sandwich. ' +
      'The crumbs went up. Looked for the door till supper.',
    by: 'Ren',
    shows: 'A sandwich with arrows pointing up from the crumbs.',
  },
  // Slate 2, beside the porch, face r17. Puzzle 5.4.
  slate2: {
    title: 'Dive 33',
    text: 'Stood quite still to think. Something rang under my feet. Must be the boots.',
    by: 'Ren',
    shows: 'Two boots with little rings coming off the soles.',
  },
  // Slate 3, tallest pot in the Winter Garden. Puzzle 5.11.
  slate3: {
    title: 'Dive 40',
    text: 'Counted the warm stars. One for each fire I know. Then one more. Somebody has a kettle on.',
    by: 'Ren',
    shows: 'Three stars. One has a chalk line under it.',
  },
}

export const prints = {
  // One mat, puzzle 5.4. WOW from the turned porch, MOM from Ren's side.
  mat: 'WOW',
  // Puzzle 5.8, shelf T in the Showers. The duck lies on its back above the digits.
  ticket: '186',
  // Small print on the same ticket, upside down relative to the digits.
  ticketFine: 'this way up',
  // Read with the drawing on the shelf, not printed on the ticket.
  ticketShows:
    'A ticket with notched edges. A duck lies on its back above 186. ' +
    'The small print reads "this way up" upside down.',
  // Cast into the iron of the moon's hoop.
  hoop: 'LADIES',
  // Mr. Nobody dives. The third judge holds a turned nine.
  marks: ['9', '9', '6'],
}
