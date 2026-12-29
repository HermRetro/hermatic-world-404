import { shoe, grip, ropeEnd } from '../../../art/joinery.js'
import { ink, peach, cream } from '../../../art/brush.js'
import { col0, row0, xOf, yOf } from '../squares.js'

// Everything somebody has laid, hung or tied here: the Street with its rope to hold on to, hanging boards, the
// shelves of fungus inside and outside Old Hollow, a knotted cord, and the Long Ladder.
const R = Math.round
const cord = '#c98a5c'
const highest = 13

// The rope along the Street, by its posts: column and row of the boards there. Where boards are missing it goes on.
const rails = [
  [[18, 36], [22, 36], [25, 37], [30, 36], [36, 36], [40, 36], [44, 36]],
  [[60, 36], [64, 36], [69, 37], [72, 38], [79, 37], [84, 37], [88, 36], [94, 36]],
  [[106, 36], [109, 36], [112, 36], [117, 36], [121, 36], [125, 36], [129, 36], [134, 36]],
  [[146, 36], [150, 36], [155, 36], [160, 36], [164, 36], [171, 36], [175, 37], [180, 36], [186, 36]],
] // prettier-ignore
const hand = 25

const heights = new Map()
for (const posts of rails)
  for (let n = 1; n < posts.length; n++) {
    const [[a, r0], [b, r1]] = [posts[n - 1], posts[n]]
    for (let x = a * 16; x < b * 16; x++) {
      const u = (x / 16 - a) / (b - a)
      const sag = (b - a) * 1.7 * 4 * u * (1 - u)
      heights.set(xOf(0) + x, R(yOf(r0 + (r1 - r0) * u) - hand + sag))
    }
  }
const posts = new Map(rails.flat().map(([c, r]) => [c, r]))

/** The rope, a piece of it for every column, and the posts it is tied to. */
export function rail(b, s) {
  const c = s.col - col0
  const l = s.x - 8
  if (s.row - row0 !== 35) return
  for (let u = 0; u < 16; u++) {
    const y = heights.get(l + u)
    if (y === undefined) return
    b.d(ink, l + u, y + 1, 1, 1)
    b.d(cord, l + u, y, 1, 1)
  }
  const row = posts.get(c)
  if (row === undefined) return
  const [x, foot] = [l + 1, yOf(row)]
  b.d(ink, x - 1, foot - hand - 4, 5, hand + 4)
  b.d('#6d3945', x, foot - hand - 3, 3, hand + 3)
  b.d('#c57351', x, foot - hand - 3, 1, hand + 3)
  b.d(peach, x - 1, foot - hand - 4, 5, 1)
  b.d(cord, x - 1, foot - hand + 1, 5, 2)
}
rail.along = 3
rail.across = 1

const same = (s, k, n) => s.open(n, 0) && s.is(n, 0, k.ledge)
function reach(s, k, way) {
  let n = 0
  while (n < 26 && same(s, k, way * (n + 1))) n++
  return { n, held: !s.open(way * (n + 1), 0) }
}

const woods = [
  ['#c57351', '#9f514b', '#6d3945'],
  ['#b5633f', '#8d4c47', '#5b3044'],
  ['#d48a59', '#a45658', '#703a48'],
]
function plank(b, s, k) {
  const { x, y } = s
  const l = x - 8
  const [light, face, dark] = woods[Math.floor(s.chance() * 3)]
  const thick = 7 + Math.floor(s.chance() * 3)
  b.d(ink, l, y - 1, 16, thick + 2)
  b.d(dark, l, y, 16, thick)
  b.d(face, l, y, 16, 5)
  b.d(light, l, y, 5 + R(s.chance() * 9), 3)
  b.d(peach, l, y, 16, 1)
  b.d(ink, l + 3 + R(s.chance() * 10), y + 1, 1, thick)
  if (s.chance() < 0.5) b.d(ink, l + 13, y + 3, 1, 1)
  if (s.chance() < 0.14) b.d('#6f8f56', l + 5, y - 1, 6, 2)
  for (const side of [-1, 1])
    if (!same(s, k, side)) {
      b.d(ink, x + side * 8 - (side > 0 ? 1 : 0), y, 1, thick)
      if (s.open(side, 0)) shoe(b.d, x, y, side, peach)
    }
}

function brace(b, s, side, long) {
  const wall = s.x + side * 8
  const out = Math.min(26, 9 + long * 8)
  b.line(ink, wall - side, s.y + 8 + out, wall - side * out, s.y + 7, 5)
  b.line('#6d3945', wall - side, s.y + 8 + out, wall - side * out, s.y + 7, 3)
  b.line('#9f514b', wall - side, s.y + 7 + out, wall - side * out, s.y + 6)
}

// Its end hangs from whatever is over it, and stands on what is close under it.
function hold(b, s, k, side) {
  const x = s.x + side * 4
  for (let n = 1; n <= highest; n++) {
    // Not from the sky. What is up there rests on a limb behind it.
    if (s.row - row0 - n < 0) break
    if (s.open(0, -n) && !s.is(0, -n, k.ledge)) continue
    b.d('#2a1c33', x - 1, s.y - n * 16 + 13, 3, n * 16 - 12)
    b.d('#825157', x, s.y - n * 16 + 13, 1, n * 16 - 12)
    b.d(ink, x - 2, s.y - 4, 5, 4)
    b.d(cord, x - 1, s.y - 4, 3, 3)
    return
  }
  for (let n = 1; n <= 3; n++) {
    if (s.open(0, n) && !s.is(0, n, k.ledge)) continue
    b.d(ink, x - 2, s.y + 7, 5, n * 16 - 6)
    b.d('#6d3945', x - 1, s.y + 7, 3, n * 16 - 6)
    b.d('#9f514b', x - 1, s.y + 7, 1, n * 16 - 6)
    return
  }
}

// Shelves of fungus: broad, pale at the edge, and as firm as wood. They grow out of the wall beside them.
function fungus(b, s, west, east) {
  const l = s.x - 8
  const long = (west.n + east.n + 1) * 16
  for (let u = 0; u < 16; u++) {
    const from = west.n * 16 + u
    const out = east.held ? long - 1 - from : from
    const thick = R(14 * Math.sqrt(Math.max(0, 1 - (out / (long + 3)) ** 2)))
    b.d(ink, l + u, s.y - 1, 1, thick + 3)
    b.d('#7a3f45', l + u, s.y, 1, thick + 1)
    b.d('#c57351', l + u, s.y, 1, Math.max(2, thick - 4))
    b.d('#e59a55', l + u, s.y, 1, Math.max(1, thick - 9))
    b.d('#ffe0a0', l + u, s.y, 1, 1)
    if (thick > 6 && u % 3 === 0) b.d('#41234b', l + u, s.y + thick - 2, 1, 3)
  }
}

// Seven ladders tied end to end, the lowest first: how many rows each has, how wide it is, how far apart its
// rungs are, and its wood.
/** @type {[number, number, number, string, string][]} */
export const ladders = [
  [4, 11, 8, '#a45658', '#ffcc87'],
  [8, 13, 9, '#9f514b', '#d48a59'],
  [3, 10, 6, '#b9a06a', '#fff3bb'],
  [9, 14, 11, '#703a48', '#c57351'],
  [6, 12, 8, '#8d4c47', '#e59a55'],
  [5, 10, 7, '#6d5a7a', '#c9b3c8'],
  [7, 9, 7, '#c57351', '#ffe59a'],
]
const foot = 46
/** One square of a ladder; `down` is how far under its upper end that begins. */
function rungs(b, x, y, wide, down, gap, wood, rim) {
  const half = wide / 2
  for (const side of [-1, 1]) {
    b.d(ink, x + side * half - 2, y, 4, 16)
    b.d(wood, x + side * half - 1, y, 2, 16)
    b.d(rim, x + side * half - 1, y, 1, 16)
  }
  for (let v = 0; v < 16; v++)
    if ((down + v) % gap === 3) {
      b.d(ink, x - half + 1, y + v - 1, wide - 2, 4)
      b.d(rim, x - half + 1, y + v, wide - 2, 1)
      b.d(wood, x - half + 1, y + v + 1, wide - 2, 1)
    }
}
function longLadder(b, s) {
  const row = s.row - row0
  let low = foot
  for (const [n, [tall, wide, gap, wood, rim]] of ladders.entries()) {
    const high = low - tall
    if (row < low && row >= high - (n === 6 ? 1 : 0)) {
      const lean = [0, 2, -1, 2, -1, 2, 0][n]
      const x = s.x + lean
      rungs(b, x, s.y, wide, s.y - yOf(high), gap, wood, rim)
      // The red rags at the joins, and nothing else holds it.
      if (row === high && n < 6)
        for (const side of [-1, 1]) {
          b.d(ink, x + side * 7 - 3, s.y - 5, 7, 11)
          b.d('#c2453f', x + side * 7 - 2, s.y - 4, 5, 9)
          b.d('#ee8a5e', x + side * 7 - 2, s.y - 4, 5, 1)
          b.d('#8a2f3c', x + side * 7 - 2, s.y, 5, 1)
          b.d('#c2453f', x + side * 8, s.y + 5, 2, 7)
        }
      return
    }
    low = high
  }
}
// On the old page every one of them stands where it belongs.
function doorLadder(b, s) {
  const [, wide, gap, wood, rim] = ladders[(s.col - col0) % ladders.length]
  rungs(b, s.x, s.y, wide, s.y - yOf(0), gap, wood, rim)
}
const ladderAt = 17

function rope(b, s, k) {
  const { x, y } = s
  b.d(ink, x - 2, y, 4, 16)
  b.d('#a45658', x - 1, y, 2, 16)
  b.d(cord, x - 1, y, 1, 16)
  if (!s.is(0, 1, k.climb) && s.open(0, 1)) ropeEnd(b.d, x, y + 16)
  else if (s.row % 2) grip(b.d, x, y + 4)
  if (s.is(0, -1, k.climb)) return
  // It is slung over a branch that lies across the shaft.
  b.d(ink, x - 41, y - 2, 66, 6)
  b.d('#6d3945', x - 40, y - 1, 64, 4)
  b.d('#c57351', x - 40, y - 1, 64, 1)
  b.d(ink, x - 5, y - 4, 10, 9)
  b.d(cord, x - 4, y - 3, 8, 7)
  b.d(cream, x - 4, y - 3, 8, 1)
}

const street = 36

export function boards(b, s, k) {
  const [c, r] = [s.col - col0, s.row - row0]
  if (s.flags & k.climb && s.flags & k.ledge) return doorLadder(b, s)
  if (s.flags & k.climb) return c === ladderAt ? longLadder(b, s) : rope(b, s, k)
  if (!(s.flags & k.ledge)) return
  const [west, east] = [reach(s, k, -1), reach(s, k, 1)]
  if ((c > 46 && c < 57 && r !== street) || ((c === 42 || c === 43) && r > 40))
    return fungus(b, s, west, east)
  if (r !== street && r !== 37 && r !== 38)
    for (const [side, end] of /** @type {const} */ ([
      [-1, west],
      [1, east],
    ])) {
      if (end.n || (west.held && east.held)) continue
      if (end.held) brace(b, s, side, Math.min(2, west.n + east.n))
      else if (!west.held && !east.held) hold(b, s, k, side)
    }
  plank(b, s, k)
}
boards.along = highest + 1
boards.across = 2
