// What somebody draws far off on the wall, in pixels from the middle of its foot, y upwards below 0. Each idea is a list
// of strokes in the order in which they are drawn. A stroke with `no` was not meant like that: it is crossed out faintly
// and the next one tries again.
const curve = (from, to, n, y) =>
  Array.from({ length: n + 1 }, (_, i) => [
    Math.round(from + ((to - from) * i) / n),
    Math.round(y(i / n)),
  ])
const hump = (from, to, high, foot = 0) =>
  curve(from, to, 16, (u) => foot - high * Math.sin(u * Math.PI) ** 1.4)

const hills = [
  { line: hump(-74, 6, 34) },
  { line: curve(-14, 30, 8, (u) => -22 - 38 * u ** 1.6), no: true },
  { line: curve(-14, 70, 16, (u) => -22 * (1 - u) - 26 * Math.sin(u * Math.PI)) },
  { line: curve(-40, -30, 2, (u) => -31 - 14 * Math.sin(u * 1.6)) },
  { line: curve(-37, -23, 8, (u) => -45 - 7 * Math.sin(u * Math.PI)) },
  { line: curve(-23, -37, 6, (u) => -45 + 3 * Math.sin(u * Math.PI)) },
]
const bird = [
  { line: curve(-52, 0, 14, (u) => -44 - 26 * Math.sin(u * 2.2) + 16 * u) },
  { line: curve(0, 30, 8, (u) => -49 - 34 * u), no: true },
  { line: curve(0, 54, 14, (u) => -49 - 25 * Math.sin(u * 2.5) + 6 * u) },
  { line: curve(-12, 16, 8, (u) => -46 + 8 * Math.sin(u * Math.PI)) },
  { line: curve(16, 25, 2, (u) => -46 + 2 * u) },
]
const ship = [
  { line: curve(-44, 44, 14, (u) => -20 + 18 * Math.sin(u * Math.PI)) },
  { line: curve(44, -44, 2, () => -20) },
  {
    line: [
      [-4, -20],
      [-4, -78],
    ],
  },
  { line: curve(-4, 20, 8, (u) => -76 + 48 * u ** 0.6), no: true },
  { line: curve(-4, 34, 12, (u) => -76 + 48 * u ** 1.7) },
  {
    line: [
      [34, -28],
      [-4, -28],
    ],
  },
  { line: curve(-66, 66, 26, (u) => -2 + 2 * Math.sin(u * 26)) },
]
const fish = [
  { line: curve(-44, 30, 16, (u) => -26 - 20 * Math.sin(u * Math.PI)) },
  { line: curve(30, -44, 16, (u) => -26 + 16 * Math.sin(u * Math.PI)) },
  { line: curve(30, 40, 4, (u) => -26 - 6 * u), no: true },
  {
    line: [
      [30, -26],
      [50, -42],
      [45, -26],
      [50, -10],
      [30, -26],
    ],
  },
  { line: curve(-30, -26, 4, (u) => -32 - 3 * Math.sin(u * Math.PI)) },
  { line: curve(-12, -12, 8, (u) => -38 + 24 * u) },
]

const whale = [
  { line: curve(-78, 40, 26, (u) => -34 - 27 * Math.sin(u * Math.PI) ** 0.7) },
  { line: curve(-78, -70, 6, (u) => -34 + 20 * u) },
  { line: curve(40, 62, 8, (u) => -34 + 9 * Math.sin(u * Math.PI)) },
  { line: curve(62, 88, 8, (u) => -34 - 6 * u), no: true },
  {
    line: [
      [62, -34],
      [84, -56],
      [82, -36],
      [92, -20],
      [62, -30],
    ],
  },
  { line: curve(62, -70, 24, (u) => -30 + 27 * Math.sin(u * 2.35) ** 0.8) },
  { line: curve(-74, -42, 8, (u) => -26 + 6 * Math.sin(u * Math.PI)) },
  { line: curve(-54, -50, 5, (u) => -38 - 3 * Math.sin(u * Math.PI)) },
  { line: curve(-28, -8, 8, (u) => -14 + 17 * u ** 0.7) },
  { line: curve(-8, -14, 6, (u) => 3 - 17 * u) },
  { line: curve(-50, -58, 8, (u) => -58 - 20 * Math.sin(u * 2.4)) },
  { line: curve(-50, -38, 8, (u) => -58 - 20 * Math.sin(u * 2.4)) },
]
// A horse, or the dog as he would like to be.
const horse = [
  { line: curve(-34, 26, 12, (u) => -44 + 5 * Math.sin(u * Math.PI)) },
  { line: curve(26, 42, 6, (u) => -44 - 26 * u) },
  {
    line: [
      [42, -70],
      [45, -78],
      [48, -70],
      [62, -60],
      [60, -54],
      [48, -57],
      [38, -40],
      [34, -26],
    ],
  },
  { line: curve(34, 30, 3, (u) => -26 + 12 * u), no: true },
  {
    line: [
      [34, -26],
      [36, 0],
      [31, 0],
      [27, -24],
    ],
  },
  { line: curve(27, -22, 10, (u) => -24 + 4 * Math.sin(u * Math.PI)) },
  {
    line: [
      [-22, -24],
      [-24, 0],
      [-29, 0],
      [-34, -26],
      [-34, -44],
    ],
  },
  { line: curve(-34, -58, 12, (u) => -44 + 34 * u ** 1.6 - 14 * Math.sin(u * Math.PI)) },
]
const balloon = [
  { line: curve(-30, 30, 20, (u) => -64 - 34 * Math.sin(u * Math.PI) ** 0.6) },
  { line: curve(30, 7, 8, (u) => -64 + 40 * u ** 0.8) },
  { line: curve(-30, -7, 8, (u) => -64 + 40 * u ** 0.8) },
  { line: curve(-7, 7, 3, () => -24) },
  {
    line: [
      [-6, -24],
      [-7, -12],
      [7, -12],
      [6, -24],
    ],
  },
  { line: curve(-14, -16, 6, (u) => -12 + 10 * u), no: true },
  {
    line: [
      [-8, -12],
      [-7, 0],
      [7, 0],
      [8, -12],
    ],
  },
  { line: curve(0, 0, 8, (u) => -98 + 74 * u) },
]

export const ideas = { hills, bird, ship, fish, whale, horse, balloon }
