import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'

const R = Math.round
const [paper, fold, line, faint] = ['#f3e0bb', '#cfa982', '#4a2c3a', '#a5786a']

const ant = (b, x, y, s) => {
  // An ant of any size: three beads, six legs and two feelers.
  b.disk(line, x, y, 2 * s, 1.5 * s)
  b.disk(line, x + 3.5 * s, y - s * 0.6, 1.3 * s, 1.2 * s)
  b.disk(line, x + 6.4 * s, y - s, 1.6 * s, 1.4 * s)
  for (const u of [1.6, 3.4, 5]) {
    b.line(line, x + u * s, y, x + (u - 1.4) * s, y + 3 * s, Math.max(1, s >> 1))
    b.line(line, x + u * s, y, x + (u + 1) * s, y + 3 * s, Math.max(1, s >> 1))
  }
  b.line(line, x + 7 * s, y - 2 * s, x + 9 * s, y - 4 * s, 1)
  b.line(line, x + 7 * s, y - 2 * s, x + 7.6 * s, y - 4.4 * s, 1)
}

const drawings = [
  // A storm, and a ship that stays where it is: a line runs straight down from it.
  (b) => {
    for (const [u, v] of [[6, 3], [16, 6], [27, 2], [45, 5], [55, 3], [60, 11], [3, 13]]) b.line(faint, u + 3, v, u, v + 6, 1) // prettier-ignore
    b.line(line, 20, 21, 25, 27, 1)
    b.d(line, 25, 26, 18, 2)
    b.line(line, 43, 27, 49, 20, 1)
    b.line(line, 20, 21, 49, 20, 1)
    b.line(line, 34, 20, 30, 6, 1)
    b.line(line, 30, 6, 22, 18, 1)
    b.line(line, 33, 9, 43, 17, 1)
    for (const v of [26, 31])
      for (let u = v % 7; u < 60; u += 12) {
        b.line(faint, u, v + 2, u + 5, v - 1, 1)
        b.line(faint, u + 5, v - 1, u + 9, v + 2, 1)
      }
    b.d(line, 24, 27, 1, 13)
    b.line(faint, 10, 40, 50, 40, 1)
    // Whatever was drawn at its end, somebody's thumb has worn away.
    b.disk(fold, 24, 39, 6, 3)
  },
  // An ant, and an ant.
  (b) => {
    ant(b, 6, 31, 1)
    ant(b, 26, 25, 3.4)
    b.line(faint, 3, 37, 60, 37, 1)
  },
  // Something flies off a bottle.
  (b) => {
    b.line(line, 20, 40, 20, 24, 1)
    b.line(line, 34, 40, 34, 24, 1)
    b.line(line, 20, 24, 24, 20, 1)
    b.line(line, 34, 24, 30, 20, 1)
    b.line(line, 24, 20, 24, 13, 1)
    b.line(line, 30, 20, 30, 13, 1)
    b.d(line, 20, 40, 15, 1)
    b.d(faint, 21, 28, 13, 1)
    b.d(line, 39, 3, 6, 7)
    b.d(paper, 40, 4, 4, 5)
    b.line(faint, 32, 11, 37, 9, 1)
    for (const [u, v, x, y] of [[27, 10, 27, 4], [23, 11, 18, 6], [31, 12, 34, 5], [22, 14, 15, 13]]) b.line(line, u, v, x, y, 1) // prettier-ignore
  },
  // Somebody sits up in bed.
  (b) => {
    b.d(line, 6, 22, 2, 18)
    b.d(line, 56, 28, 2, 12)
    b.d(line, 8, 34, 48, 1)
    b.line(line, 26, 28, 55, 30, 1)
    b.line(line, 26, 28, 24, 34, 1)
    b.disk(line, 20, 16, 6, 6)
    b.disk(paper, 20, 16, 5, 5)
    b.d(line, 18, 14, 1, 2)
    b.d(line, 22, 14, 1, 2)
    b.disk(line, 20, 19, 2, 2)
    b.d(line, 19, 22, 3, 12)
    b.line(line, 20, 25, 29, 22, 1)
    for (const [u, v] of [[11, 7], [15, 4], [20, 3], [25, 4], [29, 7]]) b.line(line, 20 + (u - 20) / 2, 11, u, v, 1) // prettier-ignore
    // It is morning.
    b.disk(faint, 48, 11, 5, 5)
    b.disk(paper, 48, 11, 4, 4)
    for (const [u, v] of [
      [48, 3],
      [40, 11],
      [56, 11],
      [42, 5],
      [54, 5],
    ])
      b.d(faint, u, v, 1, 2)
  },
]
const sheets = drawings.map((draw) =>
  still(66, 46, (b) => {
    b.d(ink, 0, 0, 66, 46)
    b.d(paper, 1, 1, 64, 44)
    b.d(fold, 1, 44, 64, 1)
    b.d(fold, 33, 1, 1, 44)
    b.ctx.translate(1, 2)
    draw(b)
    b.ctx.translate(-1, -2)
    // Many have stood here. The corners are gone, and there are thumbs on it.
    for (const [u, v] of [[0, 0], [62, 0], [0, 42], [62, 42]]) b.ctx.clearRect(u, v, 4, 4) // prettier-ignore
  }),
)

/** The drawing over the dial `n`, held out as large as it is once she stands before it: `open` 0 to 1. */
export function riddle(b, n, x, bottom, open) {
  if (open >= 1) return sheets[n](b.ctx, x, bottom)
  const tall = R(46 * open)
  b.d(ink, x - 33, bottom - tall, 66, tall)
  if (tall > 2) b.d(paper, x - 32, bottom - tall + 1, 64, tall - 2)
}

const few = [
  [[4, 5, 8, 1], [6, 2, 1, 3], [5, 6, 6, 1], [2, 8, 11, 1], [7, 7, 1, 4]],
  [[2, 7, 2, 1], [6, 4, 7, 3], [6, 7, 1, 2], [9, 7, 1, 2], [12, 7, 1, 2]],
  [[5, 6, 4, 5], [6, 4, 2, 2], [10, 1, 2, 2], [4, 2, 1, 1]],
  [[2, 7, 11, 2], [4, 3, 3, 3], [3, 1, 1, 1], [5, 1, 1, 1], [7, 1, 1, 1], [2, 5, 1, 5]],
] // prettier-ignore
/** The same as it hangs on the wall, only a few strokes from afar. */
export function scrawl(b, n, x, y) {
  const [l, t] = [x - 8, y - 14]
  b.d(ink, l, t, 17, 14)
  b.d(paper, l + 1, t + 1, 15, 12)
  b.d(fold, l + 1, t + 12, 15, 1)
  for (const [u, v, w, h] of few[n]) b.d(line, l + 1 + u, t + 1 + v, w, h)
  b.d('#ffcf6d', x, t - 1, 2, 2)
}
