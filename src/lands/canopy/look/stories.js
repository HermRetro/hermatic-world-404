import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { col0, row0, xOf, yOf } from '../squares.js'
import { clump } from './leaves.js'
import { depth } from './inside.js'

// What a trunk keeps to itself: the ways of beetles under the bark, drops of resin, and things somebody hung on it
// so long ago that it has grown round them. And the apples, which are the only fruit up here.
const R = Math.round

/** A gallery: the way the mother went, and at both sides those of her children, each a little longer. */
function gallery(b, x, y, seed) {
  const [way, wall] = ['#120d24', '#3d2a47']
  const long = 46 + R(speck(seed, 1, 97) * 44)
  for (let v = 0; v < long; v++) {
    const u = x + R(2 * Math.sin(v * 0.07 + seed))
    b.d(wall, u - 1, y + v, 1, 1)
    b.d(way, u, y + v, 3, 1)
    if (v % 7 || v < 5 || v > long - 5) continue
    const reach = 7 + 15 * Math.sin((v / long) * Math.PI) + speck(seed, v, 98) * 7
    for (const side of [-1, 1])
      for (let i = 2; i < reach; i++) {
        const lift = R((i * i * 0.022 + 1.4 * Math.sin(i * 0.4 + v)) * (v < long / 2 ? -1 : 1))
        b.d(way, u + 1 + side * i, y + v + lift, 1, i > reach - 4 ? 3 : 2)
        if (i % 3 === 0) b.d(wall, u + 1 + side * i, y + v + lift - 1, 1, 1)
      }
  }
}

/** Resin that has run out of a crack and taken its time. */
function resin(b, x, y, seed) {
  const long = 9 + R(speck(seed, 2, 97) * 12)
  for (let v = 0; v < long; v++) {
    const half = R(1 + 2.6 * Math.sin((v / long) ** 1.8 * Math.PI))
    b.d(ink, x - half - 1, y + v, half * 2 + 3)
    b.d('#6b3a33', x - half, y + v, half * 2 + 1)
    b.d('#a85f3b', x - half, y + v, half + 1)
  }
  b.d('#ffbe64', x - 1, y + long - 6, 1, 3)
}

// A horseshoe and a spoon: only what still looks out of the lip the bark has closed round it.
const [steel, bright] = ['#5d5268', '#8a7f92']
const grown = {
  // Hung with its opening up, so that the luck stays in. The bark has already swallowed the left end.
  shoe(b, x, y) {
    for (let n = 0; n <= 40; n++) {
      const a = (n / 40) * (Math.PI - 0.25)
      const [u, v] = [x + 1 + 8 * Math.cos(a), y - 3 + 10 * Math.sin(a)]
      b.d(steel, u - 2, v - 2, 4, 4)
      b.d(bright, u - 2, v - 2, 2, 1)
    }
    b.d(steel, x + 7, y - 11, 4, 9)
    b.d(bright, x + 7, y - 11, 1, 8)
  },
  spoon(b, x, y) {
    b.d(steel, x - 1, y - 2, 4, 16)
    b.d(bright, x - 1, y - 2, 1, 16)
    b.disk(steel, x, y - 6, 5, 7)
    b.disk(bright, x - 1, y - 7, 3, 5)
  },
}
/** @type {[string, number, number][]} */
const kept = [
  ['shoe', 9, 13],
  ['spoon', 11, 41],
  ['spoon', 190, 20],
]
const keptAt = new Map(kept.map(([what, c, r]) => [c + ',' + r, what]))

export function stories(b, s, k) {
  if (s.stuff !== 1 || !(s.flags & k.solid)) return
  const [c, r] = [s.col - col0, s.row - row0]
  const what = keptAt.get(c + ',' + r)
  if (what) {
    // The bark has closed round it like a lip.
    b.disk('#33203d', s.x, s.y + 8, 19, 19)
    b.disk('#432947', s.x, s.y + 7, 16, 16)
    b.disk('#1f1733', s.x, s.y + 8, 13, 13)
    grown[what](b, s.x, s.y + 8)
    return
  }
  // One of them in every field of ten by nine squares, if it is deep enough inside for it.
  const [i, j] = [Math.floor(c / 10), Math.floor(r / 9)]
  if (c !== i * 10 + 2 + R(speck(i, j, 94) * 5) || r !== j * 9 + 2 + R(speck(i, j, 95) * 3)) return
  const seed = i * 13 + j
  if (depth(s.x, s.y) > 46 && depth(s.x, s.y + 60) > 40) gallery(b, s.x, s.y, seed)
  else if (depth(s.x, s.y) > 18) resin(b, s.x, s.y, seed)
}
stories.along = 3
stories.across = 6

const lit = ['#0e1f2c', '#23564a', '#3a7a55', '#6fa05c', '#ffe59a']
// `[column, row, half width, half height]`, as in leaves.js.
const crowns = [
  [100.3, 5.8, 1.9, 0.9],
  [101.6, 3.9, 2.6, 1.3],
  [105.4, 2.6, 3, 1.4],
  [103.2, 1.6, 2.3, 1.1],
]
/** The apple tree, bent by its own apples and by a goat. */
export function orchard(b, s) {
  if (s.col - col0 !== 103 || s.row - row0 !== 3) return
  for (const [n, [c, r, wide, high]] of crowns.entries()) {
    const [x, y] = [xOf(c), yOf(r)]
    clump(b, x, y, wide * 16, high * 16, lit, n + 30)
    for (let m = 0; m < 5; m++) {
      const u = (speck(n, m, 91) * 1.6 - 0.8) * wide * 16
      const v = (0.1 + speck(n, m, 92) * 0.7) * high * 16
      b.disk(ink, x + u, y + v, 4)
      b.disk('#a43c44', x + u, y + v, 3)
      b.disk('#d9604a', x + u - 1, y + v - 1, 1)
      b.d('#ffcc87', x + u - 1, y + v - 2, 1, 1)
    }
  }
}
orchard.along = 6
orchard.across = 5
