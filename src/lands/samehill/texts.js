// What is said and written on Same Hill. Neither of the two at tea speaks.

export const people = {
  // The live crow on the lamp. On a second touch it only looks behind her.
  crow: {
    first: 'Kra.',
  },
}

export const talks = {}

export const murmurs = {
  // Under the Hill, between bursts of noise after deadair/carrier. Otherwise only a hum.
  radio: ['Same Hill. Fog to the height of a tree.', 'Good evening to all snails.'],
}

export const signs = {
  // c112, on the west arm. Mirrored in V. Both arms once samehill/kept.
  west: 'SAME HILL',
  east: 'SAME HILL',
  // c177. Turn the stone itself upside down in V. Blank before carving in VIII and on the open road.
  milestone: ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'],
  // Small print at the top of the post, above the tea. Read across I to VIII, one word changes per hill.
  post: [
    'Please leave the gate\nas you found it.',
    'Please leave the gate\nas we found it.',
    'Please leave the gate\nas we left it.',
    'Please leave the bench\nas we left it.',
    'Please leave the bench\nas you left it.',
    'Please leave the bench\nas you found it.',
    'Please leave the place\nas you found it.',
    'Please leave the hill\nas you found it.',
  ],
  // On an unanswered circuit switch rows, keeping the hill. Keep that row when the hill changes.
  // Change only beyond the fog, never while reading. On the open road the small print is gone.
  postAgain: [
    'Kindly leave the gate\nas you found it.',
    'Kindly leave the gate\nas we found it.',
    'Kindly leave the gate\nas we left it.',
    'Kindly leave the bench\nas we left it.',
    'Kindly leave the bench\nas you left it.',
    'Kindly leave the bench\nas you found it.',
    'Kindly leave the place\nas you found it.',
    'Kindly leave the hill\nas you found it.',
  ],
  // Identical plates on Last Post and the shelter in the hollow.
  shelter: 'PLEASE WAIT\nON THE OTHER SIDE.',
  // Through the handheld, pointing east from Last Post.
  fair: 'TO THE FAIR',
  // Through the handheld, ticket window at c208.
  coach: 'NEXT COACH: SOON',
  // Through the handheld, by the man with the punch at c170.
  turnstile: 'ONE AT A TIME, PLEASE,\nAND THEN THE NEXT.',
  // Through the handheld, painted door at c126.
  staff: 'STAFF',
  // Through the handheld, on the kiosk door at c13.
  kiosk: 'COACH OFFICE.\nNOTHING LEFT BEHIND.\nYET.',
}

export const labels = {
  // odd:samehill, the cream ticket with the red stripe. Museum wording from found.json.
  odd: ['MAP, COMPLETE', 'One way. Nobody punched it.'],
}

export const papers = {
  // Slip beside the cup hooks at c141, in a hand nobody knows.
  cups: {
    title: 'On the shelf',
    text: "Eight cups. One is always out. Don't look for it. It's being used.",
    shows: 'Eight hooks in a row. A small wet ring where the name would go.',
  },
}

export const prints = {
  // odd:samehill, unpunched, in the sealed cave behind the old kiosk.
  ticket: 'SINGLE\nTO SAME HILL',
}

// Last Post, visitors-6 after hill VIII (samehill/kept). Keep the writing and add the two marks.
export const keptVisitor = {
  shows: 'A bench trails four paw prints up a slope. On the last line, two round marks from headphones.',
}
