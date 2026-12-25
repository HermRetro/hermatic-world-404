// What the world is missing: sixty-four loose squares and eight great ones, where each lies, what it
// shows and where it was cut from. Lands, holes and the picture in the cabin all read this one list.
//
// `lies` and `home` are `[land, x, y]` in world pixels: the middle and the lower edge. Without x and y
// it moves, or hangs somewhere the land must say. `from` is what it goes on doing, see faces.js of the kit; `work`
// is how that looks where it differs, see habits.js there.
export const squares = {
  // rust earth with one white pebble
  'burrows-1': { from: 'ground', lies: ['burrows', -792, 884], home: ['burrows', -1160, 884] },
  // knitted stitches, one loose end
  'burrows-2': { from: 'brick', lies: ['burrows', -2216, 1732], home: ['burrows', -1720, 1796] },
  // evening light through three leaves
  'burrows-3': { from: 'dusk', lies: ['burrows', -1592, 788], home: ['canopy', -3944, -1516] },
  // bark with one owl's feather
  'burrows-4': { from: 'brick', lies: ['burrows', -2872, 2020], home: ['road', -1430, 126] },
  // green tile with a white wave
  'waterworks-1': { from: 'brick', lies: ['waterworks', 88, 1540], home: ['waterworks', 568, 1476] },
  // green tile with a round glass in it, lit from behind
  'waterworks-2': { from: 'window', lies: ['waterworks', -168, 1908], home: ['waterworks', 520, 1204] },
  // black lines on white: half a window frame
  'waterworks-3': { from: 'blank', lies: ['waterworks', 2040, 1204], home: ['blank', 568, -1068] },
  // a wet stone lion's mouth, water running out
  'waterworks-4': { from: 'water', lies: ['waterworks', 1304, 2164], home: ['road', 555, 230] },
  // a pane, blue curtain, flowerpot
  'undercroft-1': { from: 'window', lies: ['undercroft', 3960, 1860], home: ['undercroft', 4056, 1860] },
  // cobbles with a pale line across
  'undercroft-2': { from: 'brick', lies: ['undercroft', 3368, 2468], home: ['undercroft', 3176, 1588] },
  // orange silk with a rope
  'undercroft-3': { from: 'dusk', lies: ['undercroft', 4968, 1364], home: ['harbour', 5912, -1468] },
  // a yellow window with a cross
  'undercroft-4': { from: 'window', lies: ['undercroft', 3400, 1028], home: ['road', 3355, 100] },
  // black rock with the tip of a pink needle
  'mines-1': { from: 'brick', lies: ['mines', 5432, 1508], home: ['mines', 5432, 1476] },
  // the glass of a lamp, a wick behind it
  'mines-2': { from: 'fire', lies: ['mines', 5464, 2340], home: ['mines', 6168, 1716] },
  // toy shop wallpaper, small drums
  'mines-3': { from: 'brick', lies: ['mines', 7416, 1476], home: ['clockwork', 9160, 260] },
  // teal cave path, a blue mushroom, the rim of a coin
  'mines-4': { from: 'coin', lies: ['mines', 7496, 1860], home: ['road', 4296, 379] },
  // dial enamel, half a V
  'clockwork-1': { from: 'brick', lies: ['clockwork', 6856, 276], home: ['clockwork', 6776, 212] },
  // brass with one rivet
  'clockwork-2': { from: 'brick', lies: ['clockwork', 9448, 724], home: ['clockwork'] },
  // plum plush with a brass button
  'clockwork-3': { from: 'brick', lies: ['clockwork', 9288, -28], home: ['sleeper', 10408, -1708] },
  // white enamel, a figure 7
  'clockwork-4': { from: 'brick', lies: ['clockwork', 6392, 884], home: ['road', 6392, 38] },
  // bark with a whole knothole
  'canopy-1': { from: 'brick', lies: ['canopy', -2104, -1020], home: ['canopy', -2408, -1244] },
  // honeycomb
  'canopy-2': { from: 'gold', lies: ['canopy', -4248, -348], home: ['canopy', -2504, -1020] },
  // dark earth with a root
  'canopy-3': { from: 'ground', lies: ['canopy', -3912, -1356], home: ['burrows', -2872, 1140] },
  // red shingles round a hole
  'canopy-4': { from: 'brick', lies: ['canopy', -2760, -556], home: ['road', -2190, 68] },
  // a board with a wet frog's foot
  'marsh-1': { from: 'brick', lies: ['marsh', -2824, 132], home: ['marsh', -3208, 148] },
  // black water with one light
  'marsh-2': { from: 'night', lies: ['marsh', -4264, 452], home: ['marsh', -5096, 100] },
  // four coarse blocks
  'marsh-3': { from: 'brick', lies: ['marsh', -4840, -172], home: ['thumbnail', -6648, -1372] },
  // bark with half a knothole
  'marsh-4': { from: 'brick', lies: ['marsh', -5560, -92], home: ['road', -1136, 126] },
  // planks with a rope's end
  'harbour-1': { from: 'brick', lies: ['harbour', 2696, -1308], home: ['harbour', 2536, -1324] },
  // blue noon sky with a gull
  'harbour-2': { from: 'sea', lies: ['harbour', 6104, -1564], home: ['harbour', 5272, -1116] },
  // grey snow that crackles
  'harbour-3': {
    from: 'snow',
    lies: ['harbour', 5560, -1372],
    home: ['deadair', 4576, -2012],
    work: 'static',
  },
  // red cloth, white diamond
  'harbour-4': { from: 'brick', lies: ['harbour', 3256, -796], home: ['road', 2203, 148] },
  // brickwork with a drop of lamp oil
  'edge-1': { from: 'brick', lies: ['edge', 11240, -380], home: ['edge', 11240, -636] },
  // soot
  'edge-2': { from: 'night', work: 'soot', lies: ['edge', 11368, 228], home: ['edge', 11368, -316] },
  // blue paper with a white line
  'edge-3': { from: 'blank', lies: ['edge', 10840, -380], home: ['unfinished', 13944, -764] },
  // green copper with a rivet
  'edge-4': { from: 'brick', lies: ['edge', 10712, -844], home: ['road', 9577, -682] },
  // plum curtain with a brass ring
  'sleeper-1': { from: 'brick', lies: ['sleeper', 7928, -1788], home: ['sleeper', 7816, -1708] },
  // one ivory and one black key
  'sleeper-2': { from: 'brick', lies: ['sleeper', 8728, -1820], home: ['sleeper', 10520, -1804] },
  // fog, a paler middle
  'sleeper-3': {
    from: 'night',
    lies: ['sleeper', 11016, -1708],
    home: ['marsh', -6808, -76],
    work: 'fog',
  },
  // red lacquer, half a lit window
  'sleeper-4': { from: 'window', lies: ['sleeper'], home: ['road', 8537, -835] },
  // a cream corner of a 3
  'overflow-1': { from: 'letter:3', lies: ['overflow', -1064, 3428], home: ['overflow', -1624, 3684] },
  // water between two glass edges
  'overflow-2': { from: 'water', lies: ['overflow', -920, 3556], home: ['waterworks', 808, 1156] },
  // a small shop pane, a lamp behind it, no cross
  'overflow-3': { from: 'window', lies: ['overflow'], home: ['undercroft', 4536, 1860] },
  // black rock with a violet vein, half a stovepipe
  'overflow-4': { from: 'brick', lies: ['overflow', -1400, 3476], home: ['mines', 7464, 1476] },
  // a plank with a tea ring
  'overflow-5': { from: 'brick', lies: ['overflow'], home: ['samehill', -11656, 244] },
  // grass at sunset
  'overflow-6': { from: 'grass', lies: ['overflow', -312, 3044], home: ['road', 2470, 119] },
  // grass with one tiny lit lamp
  'samehill-1': { from: 'grass', lies: ['samehill', -9944, 4], home: ['samehill', -9944, 20] },
  // a lamp in fog
  'samehill-2': {
    from: 'night',
    lies: ['samehill', -11624, 180],
    home: ['marsh', -8264, 68],
    work: 'fog',
  },
  // a tiny whole hill
  'thumbnail-1': { from: 'grass', lies: ['thumbnail', -8904, -1052], home: ['thumbnail', -7896, -988] },
  // one leaf in coarse blocks
  'thumbnail-2': { from: 'grass', lies: ['thumbnail', -6936, -796], home: ['canopy', -4312, -764] },
  // book spines
  'seam-1': { from: 'brick', lies: ['seam', 5688, 3220], home: ['seam', 4744, 3316] },
  // half a book, half water
  'seam-2': { from: 'water', lies: ['seam'], home: ['undercroft', 4152, 2468] },
  // turquoise earth with a pine upside down
  'underside-1': { from: 'ground', lies: ['underside', 1848, 2644], home: ['underside', 1832, 2740] },
  // water with its surface below
  'underside-2': { from: 'water', lies: ['underside', 3368, 3332], home: ['waterworks', 1688, 2004] },
  // a dial's corner with IIII
  'still-1': { from: 'brick', lies: ['still', 9128, 2340], home: ['still', 9640, 2292] },
  // a second hand on white
  'still-2': { from: 'brick', lies: ['still'], home: ['clockwork', 8248, 276] },
  // blueprint with a drawn corner
  'unfinished-1': {
    from: 'blank',
    lies: ['unfinished', 14680, -636],
    home: ['unfinished', 14472, -364],
  },
  // pencil grass
  'unfinished-2': { from: 'grass', lies: ['unfinished', 17048, -732], home: ['edge', 9880, -636] },
  // a chalk cross on black
  'deadair-1': {
    from: 'night',
    work: 'soot',
    lies: ['deadair', 4736, -1948],
    home: ['deadair', 5120, -2012],
  },
  // colour bars
  'deadair-2': { from: 'window', lies: ['deadair', 4832, -2940], home: ['harbour', 3976, -1292] },
  // black teeth on white
  'blank-1': { from: 'blank', lies: ['blank', 536, -1180], home: ['blank', 888, -1308] },
  // the corner of a frame with a lamp's bracket
  'blank-2': { from: 'brick', lies: ['blank', 952, -1628], home: ['road', 436, -28] },
  // cabin boards with a hinge
  'road-1': { from: 'brick', lies: ['road', -300, 239], home: ['road', -152, 231] },
  // gold. It is at another of its `places` every evening, and at the `last` one when all others are home
  gold: {
    from: 'gold',
    lies: ['road', 140, 239],
    home: ['road'],
    places: [140, 1390, 2380, 3950, 5380, 6740, 8100, 9460],
    last: 40,
  },
}

/**
 * The eight great squares by the land they lie in. `home` is the middle of the lower edge of the hole in
 * the old road's picture; the moon has none, it goes up by itself. `to` is the way there, written as the
 * middles of the square, `speed` what it reaches in open sky or rock, in pixels a second. `off` is where
 * she steps down when it is not the ground below, `gap` the corner that stayed behind in the landmark.
 */
export const greats = {
  // the lake: water, weed, two fish, a pike
  overflow: {
    home: { x: 251, y: 324 },
    to: [
      [-1896, 2760],
      [-1500, 2400],
      [-720, 2400],
      [-720, 880],
      [251, 880],
      [251, 284],
    ],
    speed: 900,
    off: { trail: '', x: 251 },
    gap: [4, 0],
  },
  // red bark with a carved arrow, moss
  samehill: {
    home: { x: -1947, y: 147 },
    to: [
      [-11300, -270],
      [-2700, -270],
      [-2480, 40],
      [-1947, 107],
    ],
    speed: 1400,
    gap: [4, 0],
  },
  // windmill boards with a small window
  thumbnail: {
    home: { x: 1928, y: 217 },
    to: [
      [-8088, -1650],
      [-5200, -1500],
      [-5000, -270],
      [-2640, -270],
      [-2450, -590],
      [1500, -590],
      [1928, 177],
    ],
    speed: 1400,
    gap: [0, 0],
  },
  // aqueduct arch, lilac grey bricks, evening sky
  seam: {
    home: { x: 2916, y: 6 },
    to: [
      [6616, 3330],
      [6560, 2720],
      [5040, 2720],
      [5040, 1230],
      [4565, 1100],
      [4565, -60],
      [3600, -60],
      [2916, -34],
    ],
    speed: 1200,
    gap: [4, 0],
  },
  // grotto wall: arches, a lamp, a fish
  underside: {
    home: { x: 3905, y: 676 },
    to: [
      [2200, 2640],
      [2480, 2400],
      [2480, 900],
      [3000, 860],
      [3905, 860],
      [3905, 636],
    ],
    speed: 620,
    off: { trail: 'Mirror Grotto', x: 3905 },
    gap: [4, 4],
  },
  // blue ice with moss and a pine
  still: { home: { x: 8195, y: -360 }, to: [[8195, -400]], speed: 600, gap: [4, 0] },
  // a piece of green dome, the only colour
  unfinished: {
    home: { x: 9625, y: -668 },
    to: [
      [15300, -1230],
      [10100, -1230],
      [9625, -708],
    ],
    speed: 1200,
    gap: [0, 4],
  },
  // the moon's right half
  deadair: {
    home: null,
    to: [
      [4480, -3600],
      [6640, -3200],
      [6640, -900],
      [6100, -600],
      [900, -600],
      [70, 198],
    ],
    speed: 1400,
    gap: [4, 4],
  },
}
