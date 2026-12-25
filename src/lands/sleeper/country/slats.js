import { cream, ink, peach } from '../../../art/brush.js'
import { edges, tones } from './ground.js'
import { evenings } from './pieces.js'
import { sheet } from './sheet.js'

// The pieces of the country once more, each as small as a stamp: that is how they hang on the board in the
// Works. The line of the hills leaves a slat exactly as it leaves the piece, only at two pixels a height.
export const side = 24
const floor = 22

const trees = (d, from, way, y, tone) => {
  for (const [n, high] of [
    [0, 3],
    [3, 4],
    [6, 2],
  ]) {
    const x = from + way * n
    d(tone, x, y(x) - high, 1, high)
    d(tone, x - 1, y(x) - high + 2, 3, high - 2)
  }
}

/** How far below the upper edge of a slat its hills are, `x` pixels from the left. */
export function hillAt(letter, x) {
  const [[from], [to]] = edges[letter]
  return Math.round(floor - 2 * (from + ((to - from) * x) / (side - 1)))
}

const motif = {
  h({ d }) {
    d(ink, 6, 9, 13, 3)
    d('#d4825f', 7, 10, 11, 1)
    for (const x of [8, 15]) d(ink, x, 11, 1, 8)
    d(ink, 14, 4, 1, 5)
    d(cream, 13, 3, 3, 2)
  },
  s({ d, disk }) {
    disk(ink, 12, 8, 6, 4)
    disk('#d8c9c4', 12, 8, 5, 3)
    d(ink, 5, 7, 3, 3)
    for (const x of [9, 14]) d(ink, x, 12, 1, 3)
  },
  w({ d, disk }) {
    d(ink, 11, 7, 3, 13)
    d('#a85c50', 11, 8, 1, 12)
    disk(ink, 12, 6, 7, 4)
    disk('#6fa08a', 12, 6, 6, 3)
    d(peach, 11, 6, 2, 2)
  },
  p({ d }) {
    d(ink, 11, 2, 2, 17)
    d(ink, 7, 4, 10, 2)
    d(ink, 8, 7, 8, 1)
    d('#a9d3d8', 7, 3)
    d('#a9d3d8', 16, 3)
    d(ink, 0, 4, 7, 1)
    d(ink, 17, 4, 7, 1)
  },
  a({ d }) {
    d(ink, 7, 2, 10, 7)
    d('#a45658', 8, 3, 8, 5)
    for (const x of [8, 15]) d(ink, x, 9, 1, 10)
    d('#a9d3d8', 11, 9, 2, 12)
    d('#f0f6ee', 11, 9, 1, 12)
  },
  t({ d, disk }) {
    disk('#7c4650', 12, 18, 7, 8)
    disk(ink, 12, 19, 5, 6)
    d(peach, 10, 9, 5, 1)
  },
  o({ d }) {
    d('#a9d3d8', 3, 19, 18, 3)
    d(ink, 7, 16, 10, 1)
    d('#a45658', 8, 17, 8, 2)
    d(ink, 13, 9, 1, 7)
  },
  m({ disk, d }) {
    disk(ink, 12, 7, 6)
    disk(cream, 12, 7, 5)
    d('#d8cc9a', 13, 5, 2, 2)
    d('#d8cc9a', 10, 9, 2, 1)
  },
  r({ d }) {
    for (const x of [7, 14]) {
      d(ink, x, 8, 4, 12)
      d('#c9a0c8', x + 1, 9, 1, 11)
    }
    d(ink, 5, 5, 15, 4)
    d('#c9a0c8', 6, 6, 13, 1)
  },
  c({ d, disk }) {
    d(ink, 7, 3, 1, 16)
    d(ink, 6, 13, 14, 3)
    for (let x = 7; x < 19; x += 4) d(cream, x, 14, 2, 1)
    disk('#ff8a6d', 7, 5, 2)
    disk('#ff8a6d', 7, 10, 2)
  },
  g({ d, line }) {
    line(ink, 12, 20, 14, 9, 2)
    line(ink, 14, 10, 6, 4)
    line(ink, 14, 10, 18, 5)
    for (const [x, y] of [
      [6, 4],
      [9, 5],
      [13, 5],
      [17, 4],
      [18, 7],
    ])
      d('#ffd75e', x, y, 2, 2)
  },
  f({ d }) {
    for (let x = 5; x < 20; x += 4) {
      d(ink, x, 8, 2, 12)
      d('#e8c99a', x, 9, 1, 10)
    }
    d(ink, 3, 11, 18, 1)
    d(ink, 3, 15, 18, 1)
  },
}

const paint = (letter) =>
  sheet(side, side, (b) => {
    const { d } = b
    const c = tones(evenings[letter], 3)
    const [[, a], [, z]] = edges[letter]
    d(c.high, 0, 0, side, 9)
    d(c.glow, 0, 9, side, side - 9)
    // Only the moon stands behind the hills.
    if (letter === 'm') motif.m(b)
    const y = (x) => hillAt(letter, x)
    for (let x = 0; x < side; x++) {
      d('#1f2549', x, y(x), 1, side - y(x))
      d(cream, x, y(x), 1, 1)
    }
    if (letter !== 'm') motif[letter](b)
    if (a) trees(d, 0, 1, y, cream)
    if (z) trees(d, side - 1, -1, y, cream)
    d(ink, 0, 0, side, 1)
    d(ink, 0, side - 1, side, 1)
  })

/** What hangs on the thirteenth hook when all the others hang right: a halt with one chair, in black and white. */
const thirteenth = sheet(side, side, ({ d }) => {
  d(ink, 0, 0, side, side)
  for (let x = 0; x < side; x++) d(cream, x, floor - 4, 1, 1)
  d(cream, 6, 14, 12, 1)
  d(cream, 8, 8, 1, 6)
  d(cream, 8, 11, 5, 1)
  d(cream, 12, 11, 1, 3)
  d(cream, 16, 5, 1, 9)
  d(cream, 15, 3, 3, 3)
})

/** The slats by letter; `x` is the thirteenth. */
export const slats = {
  ...Object.fromEntries(Object.keys(edges).map((one) => [one, paint(one)])),
  x: thirteenth,
}
