// The nineteen odd things: what the plinth in the burrows thinks they are, and what it adds later.
// A land lays its own down with `odd(odds.marsh)`; the museum shows each with `plinth(odds.marsh)`.

const lists = {
  waterworks: ['whistle', 'CAGE, FOR ONE PEA', 'Blown once a day. Everybody got out.'],
  undercroft: ['doorknob', 'EGG, OF A DOOR', 'Turned by somebody who had come home.'],
  mines: ['trumpet', 'TUBA, FOR ANTS', 'It works the other way round.'],
  clockwork: ['sundial', 'PLATE, WITH BELT', 'Tells the time, but only outside.'],
  canopy: ['wheel', 'HAT STAND, LYING DOWN', 'Turns something much larger than itself.'],
  marsh: ['duck', 'BIRD, COOKED, SLIGHTLY EARLY', 'You were meant to miss it.'],
  harbour: ['lifebelt', 'DOUGHNUT. DO NOT ASK AGAIN', 'For somebody who cannot swim yet.'],
  edge: [
    'level',
    'VERY SMALL AQUARIUM. BUBBLE STILL ALIVE',
    'Knows when a thing is straight. Nothing here was.',
  ],
  sleeper: ['punch', 'CRAB. DO NOT FEED IT TICKETS', 'One hole means: you may stay on.'],
  overflow: ['ampersand', 'PRETZEL, OLD. DO NOT LICK', 'Means that there is more.'],
  samehill: ['ticket', 'MAP, COMPLETE', 'There and back. Only one half was used.'],
  thumbnail: ['monocle', 'UNICYCLE, FOR THE NOSE', 'Makes half of everything blue.'],
  seam: ['nofishing', 'POEM. SHORT. AUTHOR DID NOT SIGN', 'The sea was asked as well.'],
  underside: ['hourglass', 'CORSET, FOR SAND', 'Counts the time you get back.'],
  still: ['timer', 'BEETLE, WOUND UP. DO NOT HATCH INDOORS', 'Rings when it is ready. So can you.'],
  unfinished: ['ruler', 'COMB, FOR THINKING', 'Right everywhere but in one place.'],
  deadair: [
    'laughter',
    'SOUP. LAUGHS AT WHOEVER OPENS IT',
    'Real people. They were sent home long ago.',
  ],
  blank: ['clip', 'TROMBONE, FOR A MOUSE WITH AMBITION', 'Held two pages together.'],
  road: ['doorbell', 'NOSE, OF A WALL', 'Somebody still hears it.'],
}

/** By the land each lies in: `{ id: 'odd:marsh', art, wrong, right: { text, when } }`. */
export const odds = Object.fromEntries(
  Object.entries(lists).map(([land, [art, wrong, text]]) => [
    land,
    { id: 'odd:' + land, art, wrong, right: { text, when: 1 } },
  ]),
)
