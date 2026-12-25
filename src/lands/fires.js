// Every fire in the world, in one table: the star map, the road and the map of the world read it. x, y is
// the foot. Fire n of a land is `campfire({ n })` in its rooms, and is called `fire:<land>-<n>` in a save once
// it is lit or she has rested there.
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
