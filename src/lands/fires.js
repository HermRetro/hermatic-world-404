import { landNamed } from './places.js'

// Every fire in the world and every stop of the long rides, in one table: the star map, the road and
// the map of the world read it. x, y is the foot. Fire n of a land is `campfire({ n })` in its rooms, and
// is called `fire:<land>-<n>` in a save once it is lit or she has rested there.
const places = {
  burrows: [
    [-1016, 884],
    [-1656, 1540],
    [-1480, 1796],
  ],
  waterworks: [
    [792, 1220],
    [2168, 1540],
    [344, 2148],
  ],
  undercroft: [
    [4152, 1540],
    [2712, 1540],
    [4920, 2180],
  ],
  // The fourth is there once `home:overflow-4` is.
  mines: [
    [5208, 1540],
    [7224, 1860],
    [7000, 2372],
    [7464, 1476],
  ],
  clockwork: [
    [6808, 276],
    [7480, 836],
    [8920, 196],
  ],
  canopy: [
    [-1624, -716],
    [-2984, -1020],
    [-4392, -1516],
  ],
  marsh: [
    [-4392, 132],
    [-6440, 132],
    [-7432, 132],
  ],
  harbour: [
    [2680, -1020],
    [4520, -1276],
    [5400, -1084],
  ],
  edge: [
    [10600, -476],
    [11160, 228],
    [12248, -492],
  ],
  sleeper: [
    [7192, -1692],
    [9672, -1692],
  ],
  overflow: [
    [-1240, 3396],
    [520, 3460],
  ],
  // Nobody lit the third.
  underside: [
    [1592, 3252],
    [3688, 3108],
    [2680, 2916],
  ],
  seam: [
    [4152, 3172],
    [4424, 3492],
    [6856, 2948],
  ],
  still: [
    [9688, 1828],
    [9560, 2340],
    [7800, 1668],
  ],
  unfinished: [
    [14296, -316],
    [16008, -604],
  ],
  samehill: [
    [-8760, 84],
    [-11768, 260],
  ],
  thumbnail: [
    [-6216, -1084],
    [-7336, -1020],
  ],
  deadair: [
    [5504, -1980],
    [5504, -2620],
  ],
  blank: [
    [344, -1020],
    [-1160, -1276],
  ],
  road: [
    [-2585, 132],
    [-1674, 131],
    [-904, 202],
    [18, 233],
    [752, 222],
    [1815, 219],
    [2708, 102],
    [3825, 236],
    [4335, 362],
    [5335, 380],
    [6215, 152],
    [7095, -48],
    [7975, -210],
    [8855, -416],
  ],
}

export const fires = Object.entries(places).flatMap(([land, list]) =>
  list.map(([x, y], i) => ({ name: 'fire:' + land + '-' + (i + 1), land, n: i + 1, x, y })),
)

// A square of a land, as its middle and the ground in it.
const square = (id, col, row) => {
  const { left, top } = landNamed(id)
  return [left + col * 16 + 8, top + row * 16]
}

const stop = (name, land, ...at) => ({ name, land, at })

/**
 * Where a cart, a balloon or a coach stops. `at` lists the places to stand at it: the pole, and where the
 * basket sets her down. Once she has stood there the signal `name` is on for good and she can choose it.
 */
export const stops = [
  stop('burrows/stop-burrows', 'burrows', square('burrows', 124, 36)),
  stop('burrows/stop-waterworks', 'waterworks', square('waterworks', 74, 74)),
  stop('burrows/stop-undercroft', 'undercroft', square('undercroft', 88, 56)),
  stop('burrows/stop-mines', 'mines', square('mines', 5, 16)),
  stop('burrows/stop-clockwork', 'clockwork', square('clockwork', 8, 94)),
  stop('burrows/stop-marsh', 'marsh', square('marsh', 254, 28)),
  stop('burrows/stop-road', 'road', [-985, 184]),
  stop('harbour/pole-harbour', 'harbour', square('harbour', 47, 56), square('harbour', 61, 56)),
  stop('harbour/pole-marsh', 'marsh', square('marsh', 242, 25), square('marsh', 246, 25)),
  stop('harbour/pole-canopy', 'canopy', square('canopy', 114, 12)),
  stop('harbour/pole-edge', 'edge', square('edge', 70, 12)),
  stop('harbour/pole-burrows', 'burrows', [-2936, 132], square('burrows', 16, 15)),
  stop('sleeper/halt-rail', 'road', [7790, -693]),
  stop('sleeper/halt-veranda', 'sleeper', square('sleeper', 4, 34)),
  stop('sleeper/halt-harbour', 'harbour', square('harbour', 274, 33)),
  stop('sleeper/halt-edge', 'edge', square('edge', 99, 88)),
]

/** The stops she stands at. */
export const stopsAt = (h) =>
  stops.filter(({ at }) => at.some(([x, y]) => Math.abs(h.x - x) < 28 && Math.abs(h.y - y) < 24))
