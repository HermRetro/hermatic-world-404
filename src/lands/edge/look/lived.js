import { speck } from '../../kit/paint/raster.js'

// What is on the walls of the rooms somebody lives in, or did, and under the roof of the swallows. Things with
// a use stand before it and are made elsewhere.
const R = Math.round
const S = Math.sin
const [left, top] = [605, -74]
/** @type {[number, number, number, number][]} */
const windows = [
  [64, 19, 2, 2],
  // The lids to the star room and to the shaft of the hatch.
  [59, 12, 3, 1],
  [41, 34, 2, 1],
]

/** Whether this square of wall lies beside something with a frame: there nothing breaks out. */
export const framed = ({ col, row }) =>
  windows.some(
    ([c, r, wide, high]) =>
      col - left >= c - 1 && col - left <= c + wide && row - top >= r - 1 && row - top <= r + high,
  )

/** Sets drawings on the wall by square: `[col, row, draw(b, x, y)]`, x its left side and y its lower one. */
function hung(list, reach) {
  const byPlace = new Map(list.map(([col, row, draw]) => [col + left + ',' + (row + top), draw]))
  const pass = (b, s, _, { old }) => byPlace.get(s.col + ',' + s.row)?.(b, s.x - 8, s.y + 16, old)
  return Object.assign(pass, reach)
}

// ---- the home of somebody who is a line himself: everything in it is one, too

const chalk = '#ead9d3'
/** A line through points, two numbers for each. */
const line = (b, x, y, points, tone = chalk) => {
  for (let n = 0; n + 3 < points.length; n += 2)
    b.line(tone, x + points[n], y + points[n + 1], x + points[n + 2], y + points[n + 3])
}

function bed(b, x, y) {
  line(b, x, y, [2, -1, 2, -34, 5, -37, 8, -34, 8, -1])
  line(b, x, y, [8, -10, 76, -10])
  line(b, x, y, [76, -1, 76, -24, 73, -27, 70, -24, 70, -1])
  // A pillow somebody has just got up from, and a blanket turned back.
  line(b, x, y, [9, -19, 12, -23, 25, -22, 27, -17, 24, -15, 10, -15, 9, -19])
  line(b, x, y, [27, -16, 33, -21, 52, -19, 70, -20])
  line(b, x, y, [33, -21, 38, -10])
  for (const u of [44, 52, 60]) line(b, x, y, [u, -17, u + 3, -12], '#a998ab')
}

function window(b, x, y) {
  line(b, x, y, [0, 0, 0, -30, 34, -30, 34, 0, 0, 0])
  line(b, x, y, [-3, 2, 37, 2])
  line(b, x, y, [17, 0, 17, -30])
  // The hill that everybody draws here.
  line(b, x, y, [1, -7, 8, -9, 14, -17, 20, -18, 26, -10, 33, -7], '#a998ab')
  line(b, x, y, [-6, -33, 40, -33])
  line(b, x, y, [2, -32, 5, -20, 1, -8], '#a998ab')
  line(b, x, y, [32, -32, 29, -20, 33, -8], '#a998ab')
}

function table(b, x, y) {
  line(b, x, y, [0, -20, 34, -20])
  line(b, x, y, [4, -20, 2, -1])
  line(b, x, y, [30, -20, 32, -1])
  // One cup. He does not have a second.
  line(b, x, y, [12, -27, 13, -21, 19, -21, 20, -27, 12, -27])
  line(b, x, y, [20, -26, 23, -25, 20, -23])
  line(b, x, y, [15, -30, 16, -33, 15, -36], '#a998ab')
}

function stand(b, x, y) {
  line(b, x, y, [8, -2, 8, -44])
  line(b, x, y, [1, 0, 8, -5, 15, 0])
  line(b, x, y, [3, -44, 8, -39, 13, -44])
  line(b, x, y, [2, -36, 8, -32, 14, -36])
}

function lamp(b, x, y) {
  line(b, x, y, [8, -26, 8, -12])
  line(b, x, y, [2, -4, 6, -12, 10, -12, 14, -4, 2, -4])
  for (const [u, v, a, c] of [
    [0, 1, -4, 6],
    [8, 1, 8, 8],
    [16, 1, 20, 6],
  ])
    line(b, x, y, [u, v, a, c], '#a998ab')
}

function door(b, x, y) {
  line(b, x, y, [0, 0, 0, -38, 21, -38, 21, 0])
  line(b, x, y, [4, -20, 4, -34, 17, -34, 17, -20, 4, -20], '#a998ab')
  line(b, x, y, [4, -4, 4, -16, 17, -16, 17, -4, 4, -4], '#a998ab')
  b.d(chalk, x + 17, y - 19, 2, 2)
}

export const outlines = hung(
  [
    [49, 87, door],
    [53, 87, bed],
    [54, 84, window],
    [59, 87, table],
    [60, 82, lamp],
    [63, 87, stand],
  ],
  { along: 3, across: 5 },
)

// ---- the Lodger, who likes it to be evening

/** A clock on the wall. All of them say the same, more or less. */
function clock(size, wood, late, pendulum = 0) {
  return (b, x, y) => {
    const [u, v] = [x + 8, y - 8]
    if (pendulum) {
      b.d('#41395a', u - 5, v, 10, size + pendulum)
      b.d(wood, u - 4, v, 8, size + pendulum - 1)
      b.d('#41395a', u - 2, v + size, 4, pendulum - 3)
      b.d('#ead0b4', u, v + size, 1, pendulum - 7)
      b.d('#ffcc87', u - 1, v + size + pendulum - 8, 3, 3)
    }
    b.disk('#41395a', u, v, size + 1)
    b.disk(wood, u, v, size)
    b.disk('#f1d8d0', u, v, size - 2)
    for (const [a, c] of [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ])
      b.d('#7c5a68', u + a * (size - 3), v + c * (size - 3))
    const turn = (part, long) => {
      const angle = part * 2 * Math.PI
      b.line('#41395a', u, v, u + long * S(angle), v - long * Math.cos(angle))
    }
    turn((6 + late) / 12, size * 0.4)
    turn(late, size * 0.7)
  }
}

function evening(b, x, y) {
  b.d('#41395a', x, y - 25, 38, 26)
  b.d('#c9a08f', x + 1, y - 24, 36, 24)
  b.d('#5e4659', x + 3, y - 22, 32, 20)
  b.d('#a45658', x + 4, y - 21, 30, 8)
  b.d('#e2915f', x + 4, y - 14, 30, 4)
  b.d('#ffcc87', x + 20, y - 13, 6, 3)
  b.d('#41395a', x + 4, y - 10, 30, 7)
  b.d('#ead0b4', x + 1, y - 24, 36, 1)
}

export const clocks = hung(
  [
    [14, 41, clock(6, '#a67a78', 0.42)],
    [16, 42, clock(5, '#c9a08f', 0.38)],
    [17, 40, clock(8, '#7c5a68', 0.44)],
    [19, 42, clock(6, '#c57351', 0.4)],
    [21, 41, clock(5, '#8f6f6c', 0.47)],
    [22, 42, evening],
    [25, 41, clock(6, '#a67a78', 0.41, 22)],
    [27, 42, clock(7, '#c9a08f', 0.43)],
    [28, 41, clock(4, '#7c5a68', 0.36)],
  ],
  { along: 3, across: 4 },
)

// ---- the guest room: a bed that folds down from the wall, for the floor cannot be trusted

function bunk(b, x, y) {
  const [ink, wood, light, pale] = ['#41395a', '#7c5a68', '#a67a78', '#ead0b4']
  for (const u of [2, 60]) {
    for (let v = 0; v < 26; v += 3) b.d(v % 2 ? '#a998ab' : '#cfbcc2', x + u, y - 38 + v, 2, 2)
    b.d(ink, x + u - 1, y - 41, 4, 4)
  }
  b.d(ink, x - 1, y - 13, 66, 8)
  b.d(wood, x, y - 12, 64, 6)
  b.d(light, x, y - 12, 64, 2)
  // Turned down for somebody.
  b.d('#ead9d3', x + 2, y - 18, 60, 6)
  b.d('#fff6ea', x + 2, y - 18, 60, 1)
  b.d('#9d6f86', x + 24, y - 19, 39, 9)
  b.d('#b98a9c', x + 24, y - 19, 39, 2)
  for (let u = 30; u < 62; u += 8) b.d('#c9a08f', x + u, y - 17, 2, 7)
  b.d('#fff6ea', x + 21, y - 19, 6, 8)
  b.d('#a998ab', x + 4, y - 23, 15, 6)
  b.d('#fff6ea', x + 4, y - 24, 15, 5)
  b.d(pale, x, y - 12, 64, 1)
}

/** A sash with small panes, and a sill. */
function sash(b, x, y) {
  const [ink, wood, light] = ['#524d6d', '#a67a78', '#ead0b4']
  for (const [u, v, wide, high] of [
    [-4, -36, 40, 5],
    [-4, -32, 5, 34],
    [31, -32, 5, 34],
    [14, -32, 4, 32],
  ]) {
    b.d(ink, x + u, y + v, wide, high)
    b.d(wood, x + u + 1, y + v + 1, wide - 2, high - 2)
    b.d(light, x + u + 1, y + v + 1, wide - 2, 1)
  }
  b.d(ink, x - 7, y - 1, 46, 6)
  b.d(wood, x - 6, y, 44, 4)
  b.d(light, x - 6, y, 44, 1)
}

/** What carries the pillar beside the chimney: two props somebody has set under it, just in time. */
function props(b, x, y) {
  const [ink, dark, wood, light] = ['#352f4e', '#5e4659', '#7c5a68', '#a67a78']
  for (const [from, to] of [
    [4, -3],
    [26, 33],
  ])
    for (let v = 0; v < 74; v++) {
      const u = x + R(from + ((to - from) * v) / 74)
      b.d(ink, u - 1, y - 74 + v, 7, 1)
      b.d(wood, u, y - 74 + v, 5, 1)
      b.d(light, u, y - 74 + v, 1, 1)
      b.d(dark, u + 4, y - 74 + v, 1, 1)
    }
  for (const [v, long] of [
    [-80, 40],
    [-34, 34],
  ]) {
    b.d(ink, x + 16 - long / 2, y + v, long, 7)
    b.d(wood, x + 17 - long / 2, y + v + 1, long - 2, 5)
    b.d(light, x + 17 - long / 2, y + v + 1, long - 2, 1)
  }
}

export const guestRoom = hung(
  [
    [67, 33, props],
    [62, 21, bunk],
    [64, 20, sash],
  ],
  { along: 6, across: 5 },
)

// ---- the hall under the road: forty nests of mud

const [mud, wet, dry, straw] = ['#7c5a68', '#5e4659', '#a67a78', '#ead0b4']
export function nests(b, s, k) {
  const [col, row] = [s.col - left, s.row - top]
  if (col < 49 || col > 78 || row < 44 || row > 52) return
  if (!(s.flags & k.solid) || !s.open(0, 1) || s.is(0, 1, k.air) || s.chance() < 0.16) return
  for (let n = 0; n < 1 + R(s.chance()); n++) {
    const u = 3 + 10 * s.chance()
    const [x, y] = [R(s.x - 8 + u), R(s.roof(u)) - 1]
    const [wide, deep] = [5 + R(3 * s.chance()), 7 + R(5 * s.chance())]
    for (let v = 0; v < deep; v++) {
      const half = R(wide * Math.sqrt(1 - (v / deep) ** 2))
      b.d('#322c49', x - half - 1, y + v, 2 * half + 3)
      b.d(mud, x - half, y + v, 2 * half + 1)
      b.d(dry, x - half, y + v, R(half * 0.8))
      // Built up from mouthfuls.
      for (let i = -half; i <= half; i += 3) if (speck(x + i, y + v, 5) < 0.4) b.d(wet, x + i, y + v, 2)
    }
    b.d('#241f38', x - 1, y + 1, 5, 3)
    // Straw in the rim of the way in, on the side it was carried to.
    b.d(straw, x + 3, y + 4, 2 + R(2 * s.chance()), 1)
    b.d('#c9a08f', x - 2, y + 4, 5, 1)
  }
}
nests.along = nests.across = 1
