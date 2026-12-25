import { cream, ink, peach } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'

// Where the sheet folds over there is a warm place, and in a matchbox there three stubs lie side by side, hardly as long
// as a finger. They are what the pencil goes home to. Woken they draw whoever stands there, all three of them at
// once, each in its own way and each a little wrong.
const R = Math.round
const lead = '#c9d4e8'
const tones = ['#ed965b', '#5b92c4', '#8fb573']
const draws = 2.6

// Her, by three who have never drawn anybody: from the foot, in pixels.
const portraits = [
  [
    // Mostly headphones.
    [
      [-9, -26],
      [-9, -34],
      [-4, -39],
      [4, -39],
      [9, -34],
      [9, -26],
    ],
    [
      [-7, -34],
      [-7, -22],
      [7, -22],
      [7, -34],
    ],
    [
      [-3, -29],
      [-3, -27],
    ],
    [
      [3, -29],
      [3, -27],
    ],
    [
      [-5, -22],
      [-7, -8],
      [7, -8],
      [5, -22],
    ],
    [
      [-3, -8],
      [-3, 0],
      [-6, 0],
    ],
    [
      [3, -8],
      [3, 0],
      [6, 0],
    ],
  ],
  [
    // From the side, running, and with a pot.
    [
      [-6, -34],
      [6, -34],
      [6, -22],
      [-6, -22],
      [-6, -34],
    ],
    [
      [-5, -35],
      [-5, -42],
      [5, -42],
      [5, -35],
    ],
    [
      [0, -22],
      [0, -10],
    ],
    [
      [0, -18],
      [9, -22],
    ],
    [
      [0, -18],
      [-8, -12],
    ],
    [
      [0, -10],
      [8, -4],
      [12, -7],
    ],
    [
      [0, -10],
      [-6, -2],
      [-12, -3],
    ],
  ],
  [
    // A square with legs. It is a good likeness.
    [
      [-8, -26],
      [8, -26],
      [8, -9],
      [-8, -9],
      [-8, -26],
    ],
    [
      [-4, -20],
      [-4, -17],
    ],
    [
      [4, -20],
      [4, -17],
    ],
    [
      [-3, -13],
      [3, -13],
    ],
    [
      [-4, -9],
      [-4, 0],
    ],
    [
      [4, -9],
      [4, 0],
    ],
  ],
]

const kind = {
  layer: 1,
  reach: 16,
  start(it, w) {
    it.at = w.kept(it) ? -99 : null
    it.heard = 0
  },
  prompt: (it, w) => (it.at !== null && w.time - it.at < draws + 2 ? null : 'Wake'),
  wants: () => null,
  use(it, w) {
    it.at = w.time
    it.heard = 0
    w.noise('mouse', it.x, it.y)
    return 'operate'
  },
  step(it, w) {
    if (it.at === null) return
    const age = w.time - it.at
    if (age > draws + 1) return
    const beat = Math.floor(age / 0.4)
    if (beat !== it.heard && age < draws) {
      it.heard = beat
      w.noise('pencil', it.x + it.to[beat % 3], it.y, { soft: true })
    }
    if (age >= draws && !w.kept(it)) {
      done(w, it, { x: it.x + it.to[1], y: it.y - 20 })
      w.event ??= 'secret'
    }
  },
  paint(it, b, w, t) {
    const { d, line } = b
    const [x, y] = [R(it.x), R(it.y)]
    const age = it.at === null ? -1 : w.time - it.at
    const busy = age >= 0 && age < draws && !w.reduced
    if (it.at !== null) {
      const u = w.reduced ? 1 : Math.min(1, age / draws)
      for (const [n, art] of portraits.entries()) {
        const at = x + it.to[n]
        const strokes = art.flatMap((path) => path.slice(1).map((end, i) => [...path[i], ...end]))
        for (const [a, c, e, f] of strokes.slice(0, Math.ceil(strokes.length * u)))
          line(lead, at + a, y - 4 + c, at + e, y - 4 + f)
        if (busy) {
          const [, , e, f] = strokes[Math.min(strokes.length - 1, Math.floor(strokes.length * u))]
          stub(b, at + e, y - 4 + f - R(2 * Math.abs(Math.sin(t * 11 + n))), n)
        }
      }
    }
    d(ink, x - 15, y - 9, 30, 9)
    d('#2f649c', x - 14, y - 8, 28, 7)
    d(peach, x - 14, y - 8, 28, 1)
    d('#a45658', x - 14, y - 3, 28, 2)
    if (busy) return
    for (let n = 0; n < 3; n++) {
      const v = w.reduced || Math.sin(t * 1.6 + n * 1.3) < 0.4 ? 0 : 1
      const u = x - 9 + n * 9
      d(ink, u - 3, y - 14 - v, 7, 6 + v)
      d(tones[n], u - 2, y - 13 - v, 5, 5 + v)
      d('#c9747a', u - 2, y - 13 - v, 5, 2)
      d(cream, u - 2, y - 11 - v, 1, 3)
    }
    // A blotting paper up to their necks.
    d('#a9cdf0', x - 13, y - 9, 26, 3)
    d(cream, x - 13, y - 9, 26, 1)
  },
}

function stub({ d }, x, y, n) {
  d(ink, x - 1, y - 2, 3, 2)
  d(ink, x - 3, y - 10, 7, 8)
  d(tones[n], x - 2, y - 9, 5, 6)
  d('#c9747a', x - 2, y - 9, 5, 2)
  d(cream, x - 1, y - 3, 3, 1)
}

/** `to` how far beside the box each of the three drawings comes, in pixels. */
export const litter = (options) => ({ kind, w: 30, h: 14, ...options })
