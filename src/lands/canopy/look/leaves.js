import { speck } from '../../kit/paint/raster.js'
import { col0, row0, xOf, yOf } from '../squares.js'

// Leaves in clumps, each a stack of shelves with light on the left: dim ones on the limbs behind the boards,
// and small ones that break up every edge of a crown.
const R = Math.round
const dim = ['#101f2e', '#16323a', '#1f4642', '#2d5d49', '#5a7d4c']
const lit = ['#0e1f2c', '#173a3b', '#23564a', '#3a7a55', '#b9c46a']

/** One clump round (x, y). */
export function clump(b, x, y, wide, high, tones, seed) {
  const lumps = Math.max(5, R(wide / 7))
  for (const [tone, grow, dx, dy] of [
    [0, 1.5, 0, 0],
    [1, 0, 0, 0],
    [2, -2.4, -1.5, -2.4],
    [3, -5.4, -3, -4.4],
  ])
    for (let n = 0; n < lumps; n++) {
      const u = (n + 0.5) / lumps - 0.5
      const r = high * (0.62 + 0.4 * speck(n, seed, 81)) * Math.sqrt(1 - u * u * 2.6) + grow
      if (r < 1.5) continue
      const v = (speck(n, seed, 82) - 0.5) * high * 0.6 + u * u * high * 1.2
      b.disk(tones[tone], x + u * 2 * wide + dx, y + v + dy, r * 1.25, r * 0.86)
    }
  // Shelf over shelf of small leaves, each with its shadow under it.
  for (let n = 0; n < (wide * high) / 34; n++) {
    const u = speck(n, seed, 86) * 1.8 - 0.9
    const v = (speck(n, seed, 87) * 1.7 - 0.9) * Math.sqrt(1 - u * u)
    const [cx, cy] = [R(x + u * wide * 0.92), R(y + v * high * 0.72 + u * u * high * 0.8)]
    const long = 3 + R(speck(n, seed, 88) * 3)
    b.d(tones[v > 0.35 ? 0 : 1], cx - long + 1, cy, long * 2 - 1, 1)
    b.d(tones[v > 0.35 ? 0 : 1], cx - long, cy + 1, 2, 1)
    b.d(tones[v > 0.35 ? 0 : 1], cx + long - 1, cy + 1, 2, 1)
    if (v < 0.1 && u < 0.4) b.d(tones[3], cx - long + 2, cy - 1, long, 1)
  }
  for (let n = 0; n < lumps * 5; n++) {
    const u = speck(n, seed, 83) * 2 - 1
    const v = -Math.sqrt(1 - u * u) * high * (0.3 + 0.7 * speck(n, seed, 84))
    b.d(tones[4], x + u * wide * 0.9 - 2, y + v, 1 + R(speck(n, seed, 85) * 3), 1)
  }
}

// `[column, row, half width, half height]` in squares.
export const clumps = [
  [22, 39.6, 4.6, 1.3], [28, 38.6, 2.4, 0.9], [39, 39.4, 3, 1.1], [62, 40.4, 3.4, 1.2], [70, 40, 2, 0.8],
  [89, 40.4, 3.6, 1.3], [82, 39.2, 2, 0.8], [110, 39.2, 3.2, 1.1], [128, 40, 4, 1.4], [120, 38.6, 2.6, 0.9],
  [150, 40.2, 4, 1.4], [156, 38.7, 2, 0.8], [180, 41.6, 4.6, 1.5], [170, 39.4, 3.4, 1.1], [152, 26.6, 4, 1.2],
  [160, 26.2, 1.8, 0.8], [166, 27.9, 3.2, 1], [178, 28, 2.6, 0.9], [160.5, 23.4, 1.6, 0.6], [163.5, 20.6, 1.8, 0.7],
  [172, 12.6, 2.6, 0.9], [90, 27.6, 2.2, 0.8], [21, 49.4, 3, 1.1], [69, 52, 3.4, 1.2], [73, 49.2, 1.6, 0.8],
  [83, 61, 3.4, 1.2], [79, 58.6, 1.6, 0.7], [26, 60.4, 3.6, 1.2], [32, 57.4, 1.8, 0.8], [176, 44.8, 3.4, 1.1],
  [170, 42.4, 1.6, 0.7], [18.5, 18.6, 2, 0.8], [37, 20.4, 2.4, 0.8], [40, 31.6, 2.6, 0.8],
].map(([c, r, wide, high]) => ({ c: Math.floor(c), r: Math.floor(r), x: xOf(c), y: yOf(r), wide: wide * 16, high: high * 16 })) // prettier-ignore

const placed = new Map(clumps.map((one) => [one.c + ',' + one.r, one]))

/** On the limbs behind. */
export function foliage(b, s) {
  const one = placed.get(s.col - col0 + ',' + (s.row - row0))
  if (one) clump(b, one.x, one.y, one.wide, one.high, dim, one.c)
}
foliage.along = 3
foliage.across = 6

/** The rim of every crown she can touch: nowhere does it end along a square. */
export function ruffle(b, s, k) {
  if (s.stuff !== 5 || !(s.flags & k.solid)) return
  const seed = s.col * 7 + s.row * 131
  const small = (x, y, r, n) => {
    b.disk(lit[0], x, y, r + 1.4, r)
    b.disk(lit[2], x, y - 1, r, r * 0.8)
    b.disk(lit[3], x - 2, y - 2, r * 0.6, r * 0.5)
    b.d(lit[4], x - r * 0.6, y - r * 0.8, 2 + (n % 3), 1)
  }
  if (s.open(0, 1))
    for (let n = 0; n < 3; n++)
      small(
        s.x - 7 + n * 6 + speck(seed, n, 87) * 4,
        s.y + 15 + speck(seed, n, 88) * 5,
        5 + speck(seed, n, 89) * 3,
        n,
      )
  for (const side of [-1, 1])
    if (s.open(side, 0))
      for (let n = 0; n < 3; n++)
        small(s.x + side * (7 + speck(seed, n, 90) * 4), s.y + 2 + n * 5, 4 + speck(seed, n, 91) * 3, n)
}
ruffle.along = ruffle.across = 1
