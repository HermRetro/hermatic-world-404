import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { echo, flutter, notes, peek, shake } from '../parts/smallthings.js'
import { hop, swing, trifle } from '../parts/trifle.js'

// Small things right under the grass that answer, from the fire of the front hall to the stone in the west.
const R = Math.round
const steam = ['#dfeee0', '#c9d7e8', '#c9b3a8']

/** It stands on a warm stone beside the fire, and its lid has been waiting for this. */
const kettle = trifle({
  word: 'Lift',
  noise: 'clank',
  up: 22,
  after: 0.45,
  does: (it, w) =>
    w.puff({ x: it.x, y: it.y - 22, vy: -34, spread: 12, wide: 8, count: 12, gravity: -14, life: 1.4, colors: steam }), // prettier-ignore
  answer: (it, w) => w.noise('clap', it.x, it.y - 18, { soft: true }),
  art(b, x, y, s) {
    const up = R(9 * hop(s, 0.45))
    b.d(ink, x - 9, y - 4, 18, 4)
    b.d('#6a6285', x - 8, y - 3, 16, 2)
    b.disk(ink, x, y - 10, 8, 7)
    b.disk('#59647a', x, y - 10, 7, 6)
    b.d('#8993ae', x - 5, y - 14, 4, 2)
    b.line(ink, x + 6, y - 9, x + 12, y - 14, 3)
    b.line('#59647a', x + 6, y - 9, x + 11, y - 13, 1)
    b.d(ink, x - 5, y - 18 - up, 10, 3)
    b.d('#8993ae', x - 4, y - 17 - up, 8, 1)
    b.d('#ffcf6d', x - 1, y - 20 - up, 3, 2)
    if (s.calm || s.since < 1) return
    const u = (s.t * 0.5) % 1
    b.d('#c9d7e8', x + 12 + R(2 * Math.sin(u * 6)), y - 17 - R(9 * u), 2, 2)
  },
  w: 20,
  h: 22,
})

/** A thimble somebody washes in, and the ball of cotton that somebody dries with. */
const thimble = shake({
  noise: 'plip',
  up: 13,
  colors: ['#dfeee0', '#a5f3ee', '#fff9df'],
  count: 9,
  vy: -40,
  gravity: 30,
  art(b, x, y, s) {
    const low = R(swing(s, 0.8, 16))
    b.d(ink, x - 7, y - 12, 14, 12)
    b.d('#8993ae', x - 6, y - 11, 12, 10)
    b.d('#dfe6f0', x - 6, y - 11, 12, 2)
    for (let n = 0; n < 9; n++)
      b.d('#59647a', x - 5 + (n % 5) * 2 + (n > 4 ? 1 : 0), y - (n > 4 ? 4 : 7))
    b.disk('#eef6e6', x - 3, y - 13 + low, 3, 2)
    b.disk('#fff9df', x + 3, y - 13 - low, 3, 2)
  },
  w: 16,
  h: 14,
})

const moleEnd = [
  at(143, 14, { ...kettle, id: 'kettle', dx: 6 }),
  at(138, 13, flutter({ id: 'coats', up: 24, w: 40, h: 20 })),
  at(131, 14, notes({ id: 'sticks', word: 'Touch', noise: 'wood', count: 4, wide: 14, up: 34, dx: -12, w: 18, h: 30 })), // prettier-ignore
  // Somebody down there has got nothing better to do either.
  at(147, 14, echo({ id: 'hatch-knock', word: 'Knock', noise: 'wood', times: 3, every: 0.42, pitch: 0.7, when: '!hatch', up: 2, dx: -10 })), // prettier-ignore
  at(157, 14, { ...thimble, id: 'thimble' }),
]

const rafters = [
  at(117, 14, peek({ id: 'baskets', n: 5, up: 40, dx: -4, w: 30, h: 36 })),
  at(86, 14, shake({ id: 'plaits', up: 34, colors: ['#ffcc87', '#d08a5c'], vy: 6, gravity: 40, w: 40, h: 40 })), // prettier-ignore
  // Sixty squares of evening, and somebody carrying a plank at the bottom of it.
  at(93, 14, trifle({ id: 'gap', word: 'Look', noise: 'wind', dx: 4, does: (it, w) => w.glance(it.x + 24, it.y + 420, 2.4) })), // prettier-ignore
  at(106, 14, echo({ id: 'post', word: 'Knock', noise: 'wood', back: 'creak', times: 1, up: 20, w: 16, h: 30 })), // prettier-ignore
]

const row = [
  at(41, 14, notes({ id: 'milk', self: 23, noise: 'glass-tap', count: 3, wide: 12, up: 12, dx: -2, color: '#eef6e6' })), // prettier-ignore
  at(50, 14, shake({ id: 'letterbox', self: 31, word: 'Open', noise: 'creak', up: 24, dx: -4, colors: ['#fff3bb', '#eef6e6'], count: 3, gravity: 60 })), // prettier-ignore
  at(56, 14, radish()),
  at(70, 9, notes({ id: 'more-milk', noise: 'glass-tap', count: 3, wide: 12, base: 1.2, up: 12, dx: 2, color: '#eef6e6' })), // prettier-ignore
  at(64, 4, shake({ id: 'greens', self: 17, up: 20, dx: -4, colors: ['#ffcf6d', '#7d8a63'], vy: -14 })),
]

/** Pulled at, it goes down instead of up. Something under there likes radishes. */
function radish() {
  return trifle({
    id: 'radish',
    word: 'Pull',
    noise: 'twang',
    up: 18,
    dx: 6,
    after: 0.6,
    does: (it, w) =>
      w.puff({ x: it.x, y: it.y - 24, vy: -30, spread: 24, wide: 12, count: 6, gravity: 80, colors: ['#7d8a63', '#56685a'] }), // prettier-ignore
    answer: (it, w) => w.noise('chew', it.x, it.y, { soft: true }),
    front(b, x, y, s) {
      if (s.since < 0.5 || s.since > 1.9) return
      // Two paws over the edge of the pot, holding on to what is theirs.
      for (const u of [-6, 3]) {
        b.d(ink, x + u - 1, y - 14, 5, 5)
        b.d('#f39b9b', x + u, y - 13, 3, 3)
      }
    },
    w: 18,
    h: 24,
  })
}

const hare = [
  at(5, 14, echo({ id: 'stone', word: 'Knock', noise: 'stone', back: 'hollow', times: 1, pitch: 0.8, when: '!fogdoor', up: 14, dx: 6 })), // prettier-ignore
  at(23, 13, notes({ id: 'cairn', word: 'Touch', noise: 'stone-tap', count: 5, wide: 10, up: 28, dx: 4, color: '#a5f3ee' })), // prettier-ignore
  // Seeds that have waited for daylight for longer than he has.
  at(19, 14, shake({ id: 'fern', up: 18, dx: -4, colors: ['#a5f3ee', '#dfeee0', '#7fb6bd'], count: 14, vy: -46, gravity: -8, life: 2.4 })), // prettier-ignore
  at(29, 14, tally()),
]

/** One more of whatever it is that he counts. */
function tally() {
  return trifle({
    id: 'tally',
    word: 'Touch',
    noise: 'chalk',
    up: 34,
    art(b, x, y, { n }) {
      const count = n % 6
      for (let k = 0; k < Math.min(4, count); k++) b.d('#7fb6bd', x - 8 + 4 * k, y - 42, 1, 11)
      if (count === 5) b.line('#7fb6bd', x - 10, y - 34, x + 7, y - 40, 1)
    },
    w: 22,
    h: 34,
  })
}

export const upper = [moleEnd, rafters, row, hare]
