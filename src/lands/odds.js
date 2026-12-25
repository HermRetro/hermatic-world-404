// The nineteen odd things: what the plinth in the burrows thinks they are, and what it adds later.
// A land lays its own down with `odd(odds.marsh)`; the museum shows each with `plinth(odds.marsh)`.

const lists = {
  waterworks: ['whistle', 'CAGE, FOR ONE PEA', 'Blown daily. All got out.'],
  undercroft: ['doorknob', 'EGG, OF A DOOR', 'Turned on coming home.'],
  mines: ['trumpet', 'TUBA, FOR ANTS', 'Works the other way round.'],
  clockwork: ['sundial', 'PLATE, WITH BELT', 'Tells time outdoors only.'],
  canopy: ['wheel', 'HAT STAND, LYING DOWN', 'Turns a much larger thing.'],
  marsh: ['duck', 'BIRD, COOKED, SLIGHTLY EARLY', 'You were meant to miss it.'],
  harbour: ['lifebelt', 'DOUGHNUT. DO NOT ASK AGAIN', "For one who can't swim yet."],
  edge: ['level', 'AQUARIUM. BUBBLE STILL ALIVE', 'Nothing here sat straight.'],
  sleeper: ['punch', 'CRAB. DO NOT FEED IT TICKETS', 'One hole lets you stay on.'],
  overflow: ['ampersand', 'PRETZEL, OLD. DO NOT LICK', 'Means that there is more.'],
  samehill: ['ticket', 'MAP, COMPLETE', 'One way. Nobody punched it.'],
  thumbnail: ['monocle', 'UNICYCLE, FOR THE NOSE', 'Makes half of it all blue.'],
  seam: ['nofishing', 'POEM, SHORT. UNSIGNED', 'The sea was asked as well.'],
  underside: ['hourglass', 'CORSET, FOR SAND', 'Counts time you get back.'],
  still: ['timer', 'BEETLE. DO NOT HATCH INDOORS', 'Rings when done. So can you.'],
  unfinished: ['ruler', 'COMB, FOR THINKING', 'Right in all but one place.'],
  deadair: ['laughter', 'SOUP. LAUGHS AT THE OPENER', 'Real people. All home now.'],
  blank: ['clip', 'TROMBONE, FOR A KEEN MOUSE', 'Held two sheets together.'],
  road: ['doorbell', 'NOSE, OF A WALL', 'Somebody still hears it.'],
}

/** By the land each lies in: `{ id: 'odd:marsh', art, wrong, right: { text, when } }`. */
export const odds = Object.fromEntries(
  Object.entries(lists).map(([land, [art, wrong, text]]) => [
    land,
    { id: 'odd:' + land, art, wrong, right: { text, when: 1 } },
  ]),
)
