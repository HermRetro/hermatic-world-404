import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { col0, row0, xOf, yOf } from '../squares.js'
import { depth } from './inside.js'

// What was there before the trees were thick, and what fell down before anybody carried it away again. The wood
// has closed round the one, the needles have closed over the other. All of it is dim: none of it is a way.
const R = Math.round

/** A round hollow in the wood, the bark rolled inwards round it like a lip. */
function lip(b, x, y, wide, high, [outer, inner, dark]) {
  // prettier-ignore
  for (const [tone, grow] of [[outer, 7], [inner, 4], [dark, 0]])
    for (let n = 0; n < 24; n++) {
      // No knot is round.
      const a = (n / 24) * 2 * Math.PI
      const out = 1 + 0.07 * Math.sin(a * 3 + wide) + 0.05 * Math.sin(a * 5 + 1)
      const [u, v] = [Math.cos(a) * (wide * out - high * 0.5), Math.sin(a) * high * out * 0.5]
      b.disk(tone, x + u, y + v, high * 0.5 + grow)
    }
  b.disk(dark, x, y, wide * 0.8, high * 0.7)
}

/** A street lamp. The street is gone; the tree stands where it was, and in there it is always evening. */
function lantern(b, x, y) {
  const [steel, bright, edge] = ['#4b4058', '#7a6d84', '#1f1733']
  lip(b, x, y, 22, 26, ['#2c1f3c', '#3b2442', '#1a1230'])
  // The post goes down into the grain, and the grain takes more of it the deeper one looks.
  for (let v = 20; v < 128; v++) {
    const shut = Math.max(0, (v - 34) / 94)
    const half = 3 - 3 * shut + speck(v >> 3, 4, 101)
    if (speck(v >> 2, 5, 102) < shut * 0.9) continue
    b.d(edge, x - half - 2, y + v, half * 2 + 5, 1)
    b.d(steel, x - half, y + v, half * 2 + 1, 1)
    if (v < 80) b.d(bright, x - half, y + v, 1, 1)
  }
  b.disk('#5a3a3c', x, y, 14, 16)
  b.disk('#8d5a45', x, y + 1, 10, 12)
  for (let v = 0; v < 24; v++) {
    const half = R(11 - v * 0.2)
    b.d(steel, x - half - 1, y - 11 + v, 2)
    b.d(steel, x + half, y - 11 + v, 2)
  }
  b.d(steel, x, y - 11, 1, 24)
  b.disk('#ffbe74', x, y + 3, 3, 5)
  b.disk('#fff3bb', x, y + 4, 1, 3)
  for (let v = 0; v < 8; v++) b.d(steel, x - 4 - v * 1.4, y - 20 + v, 9 + v * 2.8)
  b.d(bright, x - 14, y - 12, 17)
  b.d(steel, x - 2, y - 24, 5, 5)
  b.d(steel, x - 11, y + 12, 23, 3)
  b.d(steel, x - 5, y + 15, 11, 6)
}

/** The first cellar of the inn. They hollowed out a second one above it when nobody could get at the casks. */
function casks(b, x, y) {
  lip(b, x, y, 52, 27, ['#40203f', '#572f46', '#1c1026'])
  b.d('#2f1a30', x - 40, y + 19, 80, 3)
  for (const [u, v] of [[-26, 6], [2, 6], [-12, -14]]) {
    b.disk(ink, x + u, y + v, 14, 13)
    b.disk('#51303f', x + u, y + v, 12.5, 11.5)
    b.disk('#3a2136', x + u, y + v, 10, 9)
    for (const n of [-6, -2, 3, 7]) b.d('#2c1830', x + u + n, y + v - 7, 1, 14)
    b.d('#84434a', x + u - 9, y + v - 7, 3, 2)
    b.d('#8d5a5a', x + u - 1, y + v + 3, 3, 3)
  }
  // Four bottles and the place of a fifth.
  for (const [n, glass] of ['#37506a', '#4a5a4c', '#37506a', '', '#6b4a5c'].entries()) {
    if (!glass) continue
    const u = x + 20 + n * 6
    const high = 13 - Math.abs(n - 1) * 1
    b.d(ink, u - 1, y + 18 - high, 6, high + 1)
    b.d(glass, u, y + 19 - high, 4, high)
    b.d(glass, u + 1, y + 13 - high, 2, 6)
    b.d('#5f7a88', u, y + 20 - high, 1, 5)
  }
} // prettier-ignore

const things = { lantern, casks }
/** @type {[string, number, number][]} */
const kept = [
  ['lantern', 8, 46],
  ['casks', 101, 46],
]

export function swallowed(b, s) {
  const one = kept.find(([, c, r]) => c === s.col - col0 && r === s.row - row0)
  if (one) things[one[0]](b, s.x, s.y + 8)
}
swallowed.along = swallowed.across = 9

// The larder of the woodpeckers: a hole for every acorn, and an acorn in nearly every hole.
const [mid, reach] = [
  [xOf(140.4), yOf(45.4)],
  [104, 92],
]
export function larder(b, s, k) {
  if (s.stuff !== 1 || !(s.flags & k.solid)) return
  for (let n = 0; n < 2; n++) {
    const x = s.x - 4 + n * 8 + R(speck(s.col * 2 + n, s.row, 103) * 3)
    const y = s.y + 4 + n * 6 + R(speck(s.col * 2 + n, s.row, 104) * 4)
    const away = Math.hypot((x - mid[0]) / reach[0], (y - mid[1]) / reach[1])
    if (away + 0.35 * speck(s.col * 2 + n, s.row, 105) > 1 || depth(x, y) < 13) continue
    b.disk('#4b3d5c', x, y, 4.5, 5.5)
    b.disk('#1a1230', x, y, 3.5, 4.5)
    if (speck(s.col * 2 + n, s.row, 106) < 0.16) continue
    b.disk('#7d4a48', x, y + 1, 2.5, 3.5)
    b.d('#c98a68', x - 1, y, 1, 3)
    b.d('#4a2f42', x - 3, y - 3, 6, 3)
  }
}
larder.along = larder.across = 1

const [cloth, pale, blue, sky, dark] = ['#5b3f50', '#80586a', '#33455e', '#4c677c', '#1f1329']
/** Lost before there was anybody who thought it was lost. */
const sunk = {
  wheel(b, x, y) {
    b.disk(dark, x, y, 17)
    b.disk(cloth, x, y, 15)
    b.disk('#2f1d33', x, y, 11)
    for (let n = 0; n < 4; n++) {
      const a = 0.3 + (n * Math.PI) / 4
      b.line(
        cloth,
        x - 12 * Math.cos(a),
        y - 12 * Math.sin(a),
        x + 12 * Math.cos(a),
        y + 12 * Math.sin(a),
        2,
      )
    }
    b.disk(pale, x, y, 3)
    b.d(pale, x - 9, y - 12, 8, 1)
  },
  pot(b, x, y) {
    b.line(dark, x + 8, y + 2, x + 19, y - 8, 6)
    b.line(blue, x + 8, y + 2, x + 18, y - 7, 3)
    b.disk(dark, x - 14, y - 1, 7, 8)
    b.disk('#2f1d33', x - 14, y - 1, 3, 4)
    b.disk(dark, x, y, 14, 12)
    b.disk(blue, x, y, 12, 10)
    b.d(sky, x - 8, y - 5, 2, 6)
    b.d(sky, x - 8, y - 9, 16, 1)
    b.disk(blue, x, y - 12, 3, 2)
  },
  clock(b, x, y) {
    b.disk(dark, x, y, 14)
    b.disk(cloth, x, y, 12)
    b.disk('#a08394', x, y, 9)
    b.line(dark, x, y, x - 1, y - 7, 1)
    b.line(dark, x, y, x + 5, y + 3, 1)
    b.disk(cloth, x - 9, y - 13, 5, 4)
    b.disk(cloth, x + 9, y - 13, 5, 4)
  },
  bottle(b, x, y) {
    b.line(dark, x - 11, y + 5, x + 6, y - 2, 11)
    b.line(blue, x - 10, y + 5, x + 5, y - 1, 8)
    b.line(blue, x + 5, y, x + 14, y - 4, 4)
    b.line(sky, x - 11, y + 2, x + 2, y - 4, 1)
    b.d('#a08394', x - 5, y, 7, 4)
  },
  chair(b, x, y) {
    b.line(dark, x - 9, y - 16, x - 3, y + 15, 4)
    b.line(pale, x - 9, y - 16, x - 3, y + 15, 2)
    b.line(cloth, x + 10, y - 2, x + 13, y + 11, 2)
    b.line(dark, x - 6, y + 1, x + 11, y - 3, 5)
    b.line(pale, x - 6, y, x + 11, y - 4, 2)
    for (const v of [-13, -8]) b.line(cloth, x - 18, y + v + 3, x - 8, y + v, 2)
    b.line(pale, x - 18, y - 13, x - 14, y + 5, 2)
  },
}
/** @type {[string, number, number][]} */
const lying = [
  ['wheel', 32, 75],
  ['clock', 37, 73],
  ['bottle', 35, 77],
  ['pot', 68, 76],
  ['chair', 75, 75],
  ['wheel', 83, 77],
  ['bottle', 88, 75],
] // prettier-ignore

/** In the needles. */
export function lost(b, s) {
  const one = lying.find(([, c, r]) => c === s.col - col0 && r === s.row - row0)
  if (!one) return
  const [x, y] = [s.x, s.y + 8]
  sunk[one[0]](b, x, y)
  // Straws lie over it.
  for (let n = 0; n < 9; n++) {
    const [u, v] = [x - 18 + speck(n, one[1], 107) * 32, y - 13 + speck(n, one[1], 108) * 28]
    b.line(n % 2 ? '#46293a' : '#5b3340', u, v, u + 11, v + 6 * speck(n, one[1], 109) - 3, 1)
  }
}
lost.along = lost.across = 2
