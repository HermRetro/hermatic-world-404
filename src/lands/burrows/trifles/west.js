import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { echo, flutter, notes, shake } from '../parts/smallthings.js'
import { hop, trifle } from '../parts/trifle.js'

// Small things that answer in the seed store, the museum and the rooms nobody shows.
const R = Math.round
const flour = ['#eef6e6', '#dfeee0', '#c9b3a8']

const store = [
  at(27, 29, shake({ id: 'sacks', reach:5, noise: 'thud', up: 24, dx: -2, colors: flour, count: 12, vy: -20, wide: 34, gravity: 24, life: 1.6, w: 40, h: 26 })), // prettier-ignore
  at(34, 29, shake({ id: 'sieve', word: 'Shake', noise: 'sand', up: 12, colors: ['#ffcf6d', '#d08a5c', '#ffcc87'], count: 16, vy: 10, wide: 24, gravity: 260 })), // prettier-ignore
  // They have hung here since a summer that was very well thought of.
  at(24, 29, shake({ id: 'bundles', reach: 5, word: 'Smell', noise: 'inhale', up: 62, colors: ['#9b8cc0', '#ffcf6d', '#f39b9b'], count: 7, vy: 8, wide: 90, gravity: 14, life: 3, w: 20, h: 40 })), // prettier-ignore
]

// Glass, and every one of them a little larger than the one before. Nobody has told her that she may not.
const cases = [[21, 47], [13, 47], [22, 53]] // prettier-ignore
const museum = [
  cases.map(
    ([col, row], n) =>
    at(col, row, notes({ id: 'glass-' + n, self: 19 + 6 * n, noise: 'glass-tap', count: 1, base: 1.5 - 0.25 * n, up: 34, w: 20, h: 40 })), // prettier-ignore
  ),
  at(33, 44, shake({ id: 'frames', self: 23, up: 22, colors: ['#c9b3a8', '#857d96'], count: 9, vy: 4, wide: 50, gravity: 20, life: 1.8, w: 30, h: 30 })), // prettier-ignore
]

/** Under a sheet: whoever it is, it is not asleep. */
const sheet = (tall, more) =>
  trifle({
    word: 'Touch',
    noise: 'cloth',
    after: 0.5,
    up: tall,
    answer: (it, w) => w.noise('sigh', it.x, it.y - tall, { soft: true }),
    art(b, x, y, s) {
      if (s.since < 0.5 || s.since > 2.2 || (s.since > 1.2 && s.since < 1.34)) return
      const look = Math.sign(s.w.hero.x - x) || 1
      for (const u of [-5, 3]) {
        b.d(ink, x + u, y - tall, 4, 3)
        b.d('#fff3bb', x + u + (look > 0 ? 2 : 0), y - tall + 1, 2, 2)
      }
    },
    w: 26,
    h: 26,
    ...more,
  })

/** The lid of the kettle over somebody's candle. It has something to say and no idea how. */
const lid = trifle({
  word: 'Lift',
  noise: 'clank',
  up: 18,
  after: 0.4,
  answer: (it, w) => w.noise('puff', it.x, it.y - 18, { soft: true }),
  art(b, x, y, s) {
    const up = R(7 * hop(s, 0.4))
    if (!up) return
    b.d(ink, x - 6, y - 17 - up, 12, 3)
    b.d('#8993ae', x - 5, y - 16 - up, 10, 1)
  },
  w: 20,
  h: 20,
})

const back = [
  at(10, 65, sheet(16, { id: 'slumped', self: 17, dx: -8 })),
  at(22, 75, sheet(26, { id: 'tall-sheet', dx: 4 })),
  at(
    29,
    75,
    echo({ id: 'horned', reach: 6, w: 12, word: 'Touch', noise: 'cloth', back: 'horn', times: 1, pitch: 0.8, up: 18 }),
  ),
  at(36, 75, { ...lid, id: 'sock-kettle', dx: 6 }),
  at(33, 74, flutter({ id: 'last-sock', reach:5, up: 24, tone: '#7fb6bd', w: 12, h: 20 })),
]

export const west = [store, museum, back]
