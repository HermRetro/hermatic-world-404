import { ink } from '../../../art/brush.js'

// Everything one walks on here stands on piles that go down into the bed, however deep that is: there is no
// roof out there to hang a rope from. Across a narrow shaft boards lie from wall to wall instead.
const R = Math.round
const deepest = 34
const apart = 9
const first = 5

const wet = { face: '#978677', light: '#c9b48c', body: '#6d6262', dark: '#4a4450', deep: '#2d2c3d' }

/** One pile, thicker at its foot, with a collar of green where the water stands. */
export function pile(b, x, from, to, thick = 5) {
  b.d(ink, x - 1, from, thick + 2, to - from)
  b.d(wet.dark, x, from, thick, to - from)
  b.d(wet.body, x, from, 2, to - from)
  for (let y = from + 9; y < to - 4; y += 27) b.d(wet.deep, x + thick - 2, y, 2, 7)
}

const same = (s, k, n) => s.open(n, 0) && s.is(n, 0, k.ledge)

// How far the boards go on to one side, and whether they end at a wall there.
function reach(s, k, way) {
  let n = 0
  while (n < deepest && same(s, k, way * (n + 1))) n++
  return { n, held: !s.open(way * (n + 1), 0) }
}

function plank(b, s, k) {
  const { x, y } = s
  const l = x - 8
  b.d(ink, l, y - 1, 16, 9)
  b.d(wet.dark, l, y, 16, 7)
  b.d(wet.body, l, y, 16, 4)
  b.d(wet.face, l, y, 6 + R(s.chance() * 9), 3)
  b.d(wet.light, l, y, 16, 1)
  b.d(ink, l + 3 + R(s.chance() * 9), y + 1, 1, 6)
  if (s.chance() < 0.4) b.d(wet.deep, l + 12, y + 2, 2, 1)
  // Now and then one has warped, and moss has settled in the bend.
  if (s.chance() < 0.16) b.d('#6f8a5e', l + 4, y - 1, 7, 2)
  for (const side of [-1, 1]) if (!same(s, k, side)) b.d(ink, x + side * 8 - (side > 0 ? 1 : 0), y, 1, 7)
}

// Brackets of fungus: broad, pale at the edge, and as firm as wood. They grow out of the wall beside them,
// or out of the one behind where there is none.
function fungus(b, s, k, west, east) {
  const { x, y } = s
  const l = x - 8
  const long = (west.n + east.n + 1) * 16
  const facing = !west.held && !east.held
  for (let u = 0; u < 16; u++) {
    const from = west.n * 16 + u
    const out = facing ? Math.abs(from - long / 2) * 2 : east.held ? long - 1 - from : from
    const thick = R((facing ? 10 : 13) * Math.sqrt(Math.max(0, 1 - (out / (long + 2)) ** 2)))
    b.d(ink, l + u, y - 1, 1, thick + 3)
    b.d('#6d4a4a', l + u, y, 1, thick + 1)
    b.d('#a9785c', l + u, y, 1, Math.max(2, thick - 4))
    b.d('#e2d79a', l + u, y, 1, 1)
    if (thick > 7 && u % 3 === 0) b.d('#4a3340', l + u, y + thick - 2, 1, 3)
  }
  if (!same(s, k, -1) && !west.held) b.d(ink, l, y, 1, 3)
  if (!same(s, k, 1) && !east.held) b.d(ink, l + 15, y, 1, 3)
}

// A short shelf leans on the wall beside it.
function bracket(b, s, west, east) {
  const side = west.held ? -1 : 1
  if ((west.held ? west.n : east.n) !== 0) return
  const wall = s.x + side * 8
  b.line(ink, wall, s.y + 22, wall - side * 15, s.y + 7, 5)
  b.line(wet.body, wall, s.y + 21, wall - side * 14, s.y + 7, 3)
}

// The knotted cord in the wells and shafts.
function rope(b, s, k) {
  const { x, y } = s
  b.d(ink, x - 2, y, 4, 16)
  b.d('#978677', x - 1, y, 2, 16)
  b.d('#c9b48c', x - 1, y, 1, 16)
  if (s.row % 2) {
    b.d(ink, x - 3, y + 4, 6, 5)
    b.d('#6d6262', x - 2, y + 5, 4, 3)
    b.d('#c9b48c', x - 2, y + 5, 3, 1)
  }
  if (s.is(0, -1, k.climb)) return
  // It is slung over a stick that lies across the shaft.
  b.d(ink, x - 25, y - 2, 42, 5)
  b.d('#6d6262', x - 24, y - 1, 40, 3)
  b.d('#c9b48c', x - 24, y - 1, 40, 1)
}

/** `grown(col, row)` says where a shelf is fungus instead of wood, in squares of the world. */
export function boards({ grown }) {
  function pass(b, s, k) {
    if (s.flags & k.climb) rope(b, s, k)
    if (!(s.flags & k.ledge)) return
    const [west, east] = [reach(s, k, -1), reach(s, k, 1)]
    if (grown(s.col, s.row)) return fungus(b, s, k, west, east)
    const long = west.n + east.n + 1
    const across = west.held && east.held && long <= 6
    const short = west.held !== east.held && long < 4
    const ends = [!west.n && !west.held, !east.n && !east.held]
    // Counted from the grid and not from its end, so that the piles of the high channel miss every shaft
    // that opens below it.
    const stands =
      !across &&
      ((s.col % apart) + apart) % apart === first &&
      west.n + (west.held ? 1 : 0) > 1 &&
      east.n > 1
    if (short) bracket(b, s, west, east)
    else if (stands || ends.includes(true)) {
      let down = 1
      while (down < deepest && s.open(0, down)) down++
      const x = s.x - 3 + (ends[0] ? -3 : ends[1] ? 3 : 0)
      pile(b, x, s.y + 6, s.y + down * 16 + 5)
      // A brace under the plank on both sides.
      for (const side of [-1, 1])
        if (side < 0 ? !ends[0] : !ends[1]) {
          b.line(ink, x + 2, s.y + 20, x + 2 + side * 13, s.y + 7, 3)
          b.line(wet.body, x + 2, s.y + 19, x + 2 + side * 12, s.y + 7)
        }
    }
    plank(b, s, k)
  }
  pass.along = deepest
  pass.across = 2
  return pass
}
