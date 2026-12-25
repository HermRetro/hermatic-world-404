// Small things drawn in one line, without lifting the pen: a list of points for each, the foot of it at 0, 0.
// Whoever draws them follows the line, so they are kept as the way of the pen and not as pictures.

const arc = (x, y, r, from, to, high = r) => {
  const count = Math.max(8, Math.round((r * Math.abs(to - from)) / 2))
  return Array.from({ length: count + 1 }, (_, n) => {
    const a = from + ((to - from) * n) / count
    return [x + r * Math.cos(a), y + high * Math.sin(a)]
  })
}
const PI = Math.PI
// A shell winds inwards.
const spiral = (x, y, r, turns) =>
  Array.from({ length: 60 }, (_, n) => {
    const u = n / 59
    const a = PI / 2 + u * turns * 2 * PI
    return [x + r * (1 - 0.86 * u) * Math.cos(a), y + r * (1 - 0.86 * u) * Math.sin(a)]
  })

const boat = [
  [-36, 0],
  [-17, 0],
  [-27, -12],
  [0, -12],
  [0, -42],
  [21, -17],
  [0, -17],
  [0, -12],
  [27, -12],
  [17, 0],
  [36, 0],
]
const cup = [
  [-26, 0],
  [-10, 0],
  [-14, -20],
  [14, -20],
  [13, -14],
  [21, -14],
  [20, -5],
  [11, -5],
  [10, 0],
  [26, 0],
  [10, 0],
  [14, -20],
  [1, -20],
  [-3, -27],
  [3, -33],
  [-2, -40],
  [3, -46],
]
const snail = [
  [-34, 0],
  [24, 0],
  [31, -5],
  [33, -21],
  [31, -6],
  [27, -20],
  [27, -8],
  [16, -5],
  [0, -2],
  ...spiral(0, -17, 15, 2.4),
]
const dog = [
  [-34, 0],
  [-15, 0],
  [-24, -3],
  [-29, -12],
  [-21, -6],
  [-15, -9],
  [-8, -20],
  [-3, -28],
  [-2, -36],
  [-7, -29],
  [-8, -37],
  [0, -42],
  [9, -40],
  [12, -35],
  [22, -33],
  [22, -28],
  [10, -26],
  [8, -18],
  [10, -2],
  [15, 0],
  [4, 0],
  [3, -11],
  [-3, -6],
  [2, 0],
  [34, 0],
]
const balloon = [
  [-26, 0],
  [0, 0],
  [5, -10],
  [-4, -21],
  [4, -32],
  [0, -40],
  ...arc(0, -56, 15, PI / 2, PI * 2.5, 16),
  [4, -36],
  [-4, -36],
  [0, -40],
]
const bicycle = [
  [-44, 0],
  ...arc(-21, -14, 13, PI / 2, PI * 2.5),
  ...arc(21, -14, 13, PI / 2, PI * 2.5),
  [44, 0],
  [21, -1],
  [21, -14],
  [12, -37],
  [20, -39],
  [12, -37],
  [-10, -31],
  [-2, -14],
  [13, -32],
  [-10, -31],
  [-21, -14],
  [-2, -14],
  [-14, -39],
  [-20, -39],
  [-8, -39],
]
const walker = [
  [-24, 0],
  [-7, 0],
  [0, -16],
  [6, 0],
  [0, -16],
  [0, -28],
  [11, -26],
  [11, -46],
  [-3, -46],
  ...arc(11, -46, 14, PI, 2 * PI, 9),
  [11, -46],
  [11, -26],
  [0, -28],
  [-11, -22],
  [0, -28],
  ...arc(0, -34, 5, PI / 2, PI * 2.5),
]

/** Every pixel on the way of the pen, in the order it comes to them. */
function trail(points) {
  const list = []
  for (let n = 1; n < points.length; n++) {
    const [a, b] = [points[n - 1], points[n]]
    const long = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))))
    for (let i = n === 1 ? 0 : 1; i <= long; i++) {
      const [x, y] = [a[0] + ((b[0] - a[0]) * i) / long, a[1] + ((b[1] - a[1]) * i) / long]
      list.push([Math.round(x), Math.round(y)])
    }
  }
  return list
}

/**
 * What can be drawn, and where its foot stands, in columns and rows of the front. They keep clear of the
 * windows, of every line she needs, and of the floor she walks on. The order is that of the bits in the save.
 */
export const small = [
  { points: boat, col: 151.7, row: 35.7 },
  { points: cup, col: 126.6, row: 32 },
  { points: snail, col: 104.7, row: 35 },
  { points: dog, col: 110.4, row: 56 },
  { points: balloon, col: 130.4, row: 57 },
  { points: bicycle, col: 163.4, row: 56 },
  { points: walker, col: 151.4, row: 18 },
].map((one) => ({ ...one, trail: trail(one.points) }))
