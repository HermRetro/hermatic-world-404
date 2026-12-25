// What the lands promised each other, as far as no list of the game says it: who has which find, what a land
// sets for others to read, where one goes over into the next. whole.mjs holds the finished lands against it.
// The squares stand in src/lands/squares/list.js, fires in src/lands/fires.js and the stops of
// cart, balloon and coach in src/lands/stops/index.js.

/** Where she sits to see the far light, `lantern:<land>`: the middle of her feet. The road's is anywhere. */
export const seats = {
  burrows: [-2280, 1124],
  waterworks: [1736, 1540],
  undercroft: [3256, 1860],
  mines: [6840, 1860],
  clockwork: [7704, 516],
  canopy: [-3208, -1388],
  marsh: [-7048, 132],
  harbour: [3528, -1020],
  edge: [11128, -636],
  sleeper: [9848, -1964],
  overflow: [-1240, 3396],
  samehill: [-9928, 4],
  thumbnail: [-6856, -1404],
  seam: [5560, 3172],
  underside: [2312, 3396],
  still: [9048, 2132],
  unfinished: [14488, -684],
  deadair: [4608, -2012],
  blank: [-168, -1324],
}

/** Leaves of the five books and the loose notes, `page:<name>`. */
export const pages = {
  burrows: ['nell-1', 'crayon-1'],
  waterworks: ['nell-2', 'kit-1'],
  undercroft: ['nell-3', 'cal-6', 'crayon-3'],
  canopy: ['nell-4', 'kit-4', 'crayon-2'],
  harbour: ['nell-5', 'cal-4', 'kit-3'],
  clockwork: ['nell-6', 'visitors-4'],
  marsh: ['nell-7', 'kit-2', 'visitors-1'],
  edge: ['nell-8', 'cal-5', 'visitors-2'],
  sleeper: ['nell-9', 'cal-1', 'cal-2', 'cal-3', 'sleeper-letter'],
  mines: ['nell-10', 'kit-5', 'visitors-3'],
  overflow: ['cal-7', 'kit-7', 'visitors-5'],
  still: ['cal-8'],
  underside: ['kit-6'],
  seam: ['kit-8'],
  thumbnail: ['crayon-4', 'crayon-5', 'visitors-9'],
  unfinished: ['crayon-6', 'visitors-8'],
  samehill: ['crayon-7', 'visitors-6'],
  deadair: ['visitors-7', 'sol-1', 'sol-2'],
  blank: ['crayon-8', 'visitors-10'],
}

/** Tools, things, tapes and weather squares: each has one source. */
export const sources = {
  burrows: ['gear:handheld', 'tape:lullaby', 'sky:fog'],
  waterworks: ['gear:cable'],
  undercroft: ['tape:errand'],
  mines: ['item:fork', 'tape:nightwatch'],
  clockwork: ['item:key', 'sky:snow'],
  canopy: ['gear:umbrella', 'tape:homeward', 'sky:wind'],
  marsh: ['sky:rain'],
  harbour: ['item:flag', 'sky:storm'],
  edge: ['sky:stars'],
  sleeper: ['item:scarf'],
  thumbnail: ['item:lens'],
  unfinished: ['item:ink'],
  road: [
    'item:cap',
    'item:bowls',
    'item:nightcap',
    'item:coat',
    'item:hat',
    'item:sparrow',
    'item:mitten',
  ],
}

/** Where a letter is handed over, `sent:<name>`. Ren takes his in either of two lands. */
export const letters = {
  toma: ['waterworks'],
  ren: ['waterworks', 'underside'],
  fen: ['burrows'],
  una: ['mines'],
  mott: ['clockwork'],
  hob: ['canopy'],
  ash: ['canopy'],
  osa: ['marsh'],
  ada: ['harbour'],
  bram: ['harbour'],
  ori: ['edge'],
  calwyn: ['sleeper'],
  luz: ['thumbnail'],
  sol: ['deadair'],
  arrow: ['overflow'],
  nell: ['road'],
  pim: ['undercroft'],
}

/** What a land sets for others to read, `<land>/<name>`. */
export const signals = {
  waterworks: ['main', 'drain', 'ren-down'],
  burrows: ['giant'],
  undercroft: ['lift', 'sundial', 'warm-door'],
  mines: ['heart'],
  clockwork: ['hour', 'heat', 'beat'],
  canopy: ['bees', 'mole', 'beam'],
  marsh: ['bell', 'fair'],
  samehill: ['clear'],
  harbour: ['weather', 'planks', 'whale'],
  sleeper: ['stops'],
  edge: ['bridge'],
  underside: ['door'],
  thumbnail: ['lent'],
  deadair: ['carrier'],
  blank: ['not'],
}

/**
 * Where two places meet. An upright one, `x` and `floor`, is four squares high; one in a floor goes `from` x
 * `to` x at the height `y`. Doors, fences and cracks before it are things: the ground itself is open.
 */
export const passages = [
  { lands: ['burrows', 'waterworks'], x: -720, floor: 1220 },
  { lands: ['burrows', 'waterworks'], x: -720, floor: 2116 },
  { lands: ['waterworks', 'undercroft'], x: 2480, floor: 1540 },
  { lands: ['undercroft', 'mines'], x: 5040, floor: 1860 },
  { lands: ['samehill', 'marsh'], x: -8400, floor: 132 },
  { lands: ['marsh', 'road'], x: -2640, floor: 132 },
  { lands: ['blank', 'harbour'], x: 1840, floor: -1276 },
  { lands: ['road', 'edge'], x: 9680, floor: -636 },
  { lands: ['edge', 'unfinished'], x: 13520, floor: -348 },
  { lands: ['canopy', 'marsh'], y: -316, from: -3760, to: -3696 },
  { lands: ['clockwork', 'mines'], y: 1284, from: 6800, to: 6896 },
  { lands: ['clockwork', 'still'], y: 1284, from: 9808, to: 9904 },
  { lands: ['deadair', 'harbour'], y: -1916, from: 5168, to: 5264 },
  // Rock or open sky lies between these, and something falls or rides through it.
  { lands: [null, 'canopy'], x: -4560, floor: -1516 },
  { lands: ['burrows', null], y: 2244, from: -1104, to: -1008 },
  { lands: [null, 'overflow'], y: 2564, from: -1104, to: -1008 },
  { lands: [null, 'overflow'], y: 2564, from: -864, to: -816 },
  { lands: ['waterworks', null], y: 2244, from: 1456, to: 1552 },
  { lands: [null, 'underside'], y: 2564, from: 1456, to: 1552 },
  { lands: [null, 'burrows'], y: 644, from: -3040, to: -2992 },
]

// One that always takes her back as well.
const both = { back: [] }
const ride = (name, from, to, more = {}) => ({ name, ends: [from, to], ...more })
/**
 * Rides, falls and ropes from one place to another: where she gets on and where she is set down, by land and by
 * her feet. `needs` is what has to be so before she can go, by its name in a save, and `back` the same for the
 * way back, if there is one.
 */
export const rides = [
  ride('the bucket lift', ['road', -1240, 557], ['burrows', -1240, 884], both),
  ride('the copper pipe', ['road', 610, 681], ['waterworks', 856, 1220], both),
  ride('the chimney', ['road', 4015, 695], ['undercroft', 4184, 1220], both),
  ride('the cage', ['road', 5328, 862], ['mines', 5328, 1508], both),
  ride('the screw', ['road', 6360, 98], ['clockwork', 6376, 260], both),
  ride('the Bough Hoist', ['road', -1980, -302], ['canopy', -1808, -716], both),
  ride('the basket', ['road', 2805, -405], ['harbour', 2888, -1020], both),
  ride('the slip coach', ['road', 7790, -693], ['sleeper', 7024, -1692], both),
  ride('the paper ride', ['blank', -1256, -1276], ['road', 70, 238], { back: ['blank/sailed'] }),
  ride('the boards of The Drop', ['burrows', -1056, 2116], ['overflow', -1056, 2580]),
  ride('the TOP post', ['overflow', -960, 3460], ['burrows', -960, 2116]),
  ride('the plughole', ['waterworks', 1040, 2148], ['overflow', -848, 2580], {
    needs: ['waterworks/drain'],
    ...both,
  }),
  ride('the Long Dive', ['waterworks', 1504, 2228], ['underside', 1504, 2580], {
    needs: ['waterworks/ren-down'],
    ...both,
  }),
  ride('the book lift', ['undercroft', 3952, 2500], ['seam', 3952, 3172], {
    needs: ['undercroft/lift'],
    ...both,
  }),
  ride('the slanted bucket', ['mines', 5200, 2468], ['seam', 6736, 2900], both),
  ride("Hare's Door", ['marsh', -3016, 132], ['burrows', -3016, 660], both),
  ride('the ropeway', ['canopy', -4544, -1516], ['thumbnail', -5992, -1084], both),
  ride('the coach to the harbour', ['sleeper', 7024, -1692], ['harbour', 6232, -1388], {
    needs: ['sleeper/stops'],
    ...both,
  }),
  ride('the coach to the edge', ['sleeper', 7024, -1692], ['edge', 11272, 228], {
    needs: ['sleeper/stops'],
    ...both,
  }),
  ride('the paper plane', ['unfinished', 13720, -636], ['edge', 13304, -348]),
]
