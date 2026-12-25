import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { echo, glows, peek, shake } from '../parts/smallthings.js'
import { swing, trifle } from '../parts/trifle.js'

// Small things that answer on him, and at the place where the ground gives half a warning.
const R = Math.round
const spores = ['#b3ab70', '#dcd58c', '#7fb6bd']

/** The end of a thread. Whatever it holds together is still held together afterwards, mostly. */
const thread = (more) =>
  trifle({
    word: 'Pull',
    noise: 'thread',
    after: 0.9,
    up: 12,
    answer: (it, w) => w.noise('twang', it.x, it.y - 12, { soft: true }),
    art(b, x, y, s) {
      const out =
        s.since < 0.9 ? R(16 * (s.since / 0.9)) : R(4 * Math.abs(swing({ ...s, since: s.since - 0.9 })))
      b.line('#d07a80', x - 8, y - 16, x - 2 + out, y - 10, 1)
      b.line('#d07a80', x - 2 + out, y - 10, x + out, y - 4, 1)
      b.d('#ffcc87', x - 1 + out, y - 4, 2, 2)
    },
    w: 20,
    h: 20,
    ...more,
  })

const him = [
  // He has heard it. It takes its time in there, and comes back as something else.
  at(18, 90, { ...echo({ id: 'ear', noise: 'hum', back: 'hum', times: 3, every: 0.7, pitch: 0.45, up: 8 }), him: true }), // prettier-ignore
  at(51, 89, { ...shake({ id: 'thumb', self: 19, noise: 'cloth', up: 6, colors: spores, count: 6, vy: -20, gravity: 10, life: 1.6 }), him: true }), // prettier-ignore
  at(63, 88, { ...peek({ id: 'button-mole', word: 'Touch', noise: 'rustle', n: 0, up: 0 }), him: true }),
  at(82, 88, { ...shake({ id: 'knee', noise: 'moss', up: 4, colors: spores, count: 12, vy: -44, wide: 40, gravity: -4, life: 2.6 }), him: true }), // prettier-ignore
  at(94, 88, { ...glows({ id: 'glow-moss', noise: 'hush', color: '#bfe8a0', up: 4, radius: 60, lasts: 3.5 }), him: true }), // prettier-ignore
  // The right one. It has never been any trouble.
  at(110, 90, { ...toes(), him: true }),
]

/** Under a sock as wide as a street something curls up, and far to the left somebody nearly laughs. */
function toes() {
  return trifle({
    id: 'toes',
    self: 18,
    word: 'Tickle',
    noise: 'rustle',
    after: 0.5,
    up: 6,
    answer: (it, w) => w.noise('giggle', it.x - 60, it.y, { pitch: 0.4 }),
    does: (it, w) => w.puff({ x: it.x, y: it.y - 3, count: 8, wide: 40, vy: -20, colors: ['#a65d4a', '#ffcc87'] }), // prettier-ignore
    front(b, x, y, { since, calm }) {
      if (since > 1.6 || since < 0.3) return
      const up = calm ? 2 : R(4 * Math.sin(((since - 0.3) / 1.3) * Math.PI))
      for (let n = -2; n <= 2; n++) {
        b.disk(ink, x + 11 * n, y + 3 - up, 6, 6)
        b.disk(n % 2 ? '#a65d4a' : '#c57351', x + 11 * n, y + 3 - up, 5, 5)
        b.d('#ffcc87', x + 11 * n - 2, y - 1 - up, 4, 1)
      }
    },
    w: 40,
    h: 14,
  })
}

const drop = [
  at(122, 91, thread({ id: 'sleeve' })),
  at(139, 91, echo({ id: 'mind-the', word: 'Knock', noise: 'wood', back: 'hollow', times: 1, pitch: 0.6, up: 14 })), // prettier-ignore
  at(156, 91, wheel()),
  // A hand's width of somewhere else.
  at(158, 91, shake({ id: 'draught', noise: 'wind', when: '!giant', up: 10, dx: 4, colors: ['#dfeee0', '#a5d8d8'], count: 8, vx: -70, vy: -4, gravity: -4 })), // prettier-ignore
]

/** It came off something that was in a hurry. It still turns at a touch, for longer than it should. */
function wheel() {
  return trifle({
    id: 'wheel',
    word: 'Turn',
    noise: 'ratchet',
    up: 16,
    dx: 22,
    front(b, x, y, s) {
      if (s.since > 3 || s.calm) return
      const a = 5 * s.since * (1 - s.since / 6)
      for (let n = 0; n < 4; n++) {
        const t = a + (n * Math.PI) / 2
        b.d('#dfe6f0', x + 10 * Math.cos(t), y - 16 + 10 * Math.sin(t), 2, 2)
      }
    },
    w: 20,
    h: 24,
  })
}

export const deep = [him, drop]
