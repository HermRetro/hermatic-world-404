import { still } from '../../kit/paint/decor.js'

// What stands on Ori's ground: the glider on its trestles, a pipe that comes out downwards, and the washing.
const R = Math.round
const S = Math.sin
const ink = '#2b2b48'

/** What the glider stands on while it is not finished, which it never is. */
export const trestles = still(120, 54, (b) => {
  const { d } = b
  for (const x of [34, 82]) {
    for (const way of [-1, 1]) {
      b.line(ink, x, 38, x + way * 8, 53, 4)
      b.line('#a67a78', x, 38, x + way * 8, 52, 2)
    }
    d(ink, x - 8, 36, 18, 5)
    d('#c9a08f', x - 7, 37, 16, 2)
  }
})

/** Half of it is wing and half of it is bed sheet. On its trestles they stand in the same place, (60, 54). */
export const glider = still(120, 54, (b) => {
  const { d } = b
  // The boat one sits in, planed shorter again and again.
  for (let x = 14; x < 106; x++) {
    const part = (x - 14) / 92
    const deep = R(9 * Math.sqrt(S(Math.min(1, part * 1.3 + 0.1) * Math.PI)) || 2)
    const y = 37 - Math.max(3, deep) - R(5 * Math.max(0, part - 0.62) * 2)
    d(ink, x, y - 1, 1, Math.max(3, deep) + 2)
    d('#a67a78', x, y, 1, Math.max(3, deep))
    d('#ead0b4', x, y, 1, 1)
    d('#7c5a68', x, y + Math.max(3, deep) - 2, 1, 2)
    if (x % 17 === 0) d('#7c5a68', x, y + 1, 1, 6)
  }
  // Its tail, with the one bright patch in the whole land.
  b.line(ink, 100, 28, 110, 14, 4)
  b.line('#c9a08f', 101, 28, 111, 14, 2)
  d(ink, 104, 11, 14, 9)
  d('#e2915f', 105, 12, 12, 7)
  d('#ffcc87', 105, 12, 12, 1)
  for (const [x, X] of [
    [34, 28],
    [50, 54],
    [66, 72],
  ]) {
    b.line(ink, x, 30, X, 10, 3)
    b.line('#c9a08f', x, 30, X, 10, 1)
  }
  // The wing: ribs under cloth on the left, and on the right somebody's sheet with its hem.
  for (let x = 1; x < 100; x++) {
    const u = (x - 50) / 50
    const y = 8 + R(4 * u * u)
    const deep = R(6 * Math.sqrt(1 - Math.min(0.96, u * u))) + 1
    const sheet = x > 52
    d(ink, x, y - deep - 1, 1, deep + 3)
    d(sheet ? '#fff3e2' : '#cfbcc2', x, y - deep, 1, deep + 1)
    d(sheet ? '#ead9d3' : '#a998ab', x, y, 1, 1)
    if (sheet && x % 7 < 2) d('#b4c4ea', x, y - deep + 1, 1, deep)
    if (!sheet && x % 9 === 0) d('#7c5a68', x, y - deep, 1, deep + 1)
    if (sheet && x % 11 === 0) d('#a998ab', x, y + 2, 1, 2)
  }
  d(ink, 51, 0, 3, 11)
  d('#c57351', 52, 1, 1, 9)
})

/** The stovepipe: whoever built the hut had the plans upside down. */
export function pipe({ d }, x, y) {
  d(ink, x - 5, y, 10, 36)
  d('#7c7290', x - 4, y, 8, 35)
  d('#a998ab', x - 4, y, 2, 35)
  for (const v of [6, 20]) {
    d(ink, x - 6, y + v, 12, 4)
    d('#a67a78', x - 5, y + v + 1, 10, 2)
  }
  // A small hat against the rain, on the end that is up for it.
  d(ink, x - 4, y + 36, 2, 4)
  d(ink, x + 2, y + 36, 2, 4)
  d(ink, x - 8, y + 40, 16, 4)
  d('#a67a78', x - 7, y + 41, 14, 2)
}

/** Where the ground of the house lies on something: out at its left side, and then down as before. */
export function elbow({ d }, x, y) {
  d(ink, x - 30, y + 4, 30, 10)
  d('#7c7290', x - 29, y + 5, 29, 8)
  d('#a998ab', x - 29, y + 5, 29, 2)
  d(ink, x - 29, y + 12, 10, 24)
  d('#7c7290', x - 28, y + 12, 8, 23)
  d('#a998ab', x - 28, y + 12, 2, 23)
  d(ink, x - 6, y + 3, 4, 12)
  d('#a67a78', x - 5, y + 4, 2, 10)
}

/** A line from the wall of the hut to a post: a sheet with a piece out of it, and socks. */
export function washing(b, x, y, wide, sway) {
  const { d } = b
  d(ink, x - 2, y - 44, 5, 44)
  d('#a67a78', x - 1, y - 43, 3, 43)
  d('#ead0b4', x - 1, y - 43, 1, 43)
  const sag = (u) => y - 41 + R(7 * S((u / wide) * Math.PI))
  for (let u = 0; u < wide; u++) d('#7c5a68', x + u, sag(u))
  const cloth = (from, long, deep, tone, edge, cut = 0) => {
    for (let u = from; u < from + long; u++) {
      const hem = R(sway * S(u * 0.35)) + deep - (cut && u > from + long - cut ? cut : 0)
      d(tone, x + u, sag(u) + 1, 1, hem)
      if ((u - from) % 6 === 4) d(edge, x + u, sag(u) + 3, 1, hem - 3)
      d(edge, x + u, sag(u) + hem, 1, 1)
    }
    for (const u of [from + 1, from + long - 2]) d('#ffcc87', x + u, sag(u) - 1, 1, 4)
  }
  cloth(8, 34, 24, '#fff3e2', '#cfbcc2', 11)
  cloth(47, 6, 11, '#e2915f', '#c57351')
  cloth(56, 6, 11, '#cfbcc2', '#a998ab')
  cloth(66, 14, 16, '#b4c4ea', '#94a6d0')
}

/** The bench at the outer end, for whoever wants to see the evening. */
export const bench = still(34, 16, (b) => {
  const { d } = b
  for (const x of [5, 26]) {
    d(ink, x - 1, 5, 5, 11)
    d('#7c5a68', x, 6, 3, 10)
  }
  d(ink, 0, 3, 34, 5)
  d('#a67a78', 1, 4, 32, 3)
  d('#ead0b4', 1, 4, 32, 1)
  for (const x of [9, 20, 29]) d('#7c5a68', x, 5, 2, 1)
})
