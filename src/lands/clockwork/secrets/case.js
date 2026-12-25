import { emit } from '../../../lighting/lights.js'
import { frog, moths, pigeon } from '../../kit/parts/creatures/index.js'
import { dove } from '../../kit/parts/creatures/coats.js'
import { thermal } from '../../kit/parts/currents/winds.js'
import { odd } from '../../kit/parts/finds/odd.js'
import { page } from '../../kit/parts/finds/page.js'
import { keyhole } from '../../kit/parts/instruments/keyhole.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { odds } from '../../odds.js'
import { windBob } from '../parts/bob.js'
import { small, sway } from '../parts/small.js'

// The Case: what hangs in it, what is behind its wall, and the shelf that nobody can reach by jumping.
const ink = '#17101c'
const R = Math.round

// ---- behind the wall that is knocked on

const bedArt = still(76, 40, ({ d }) => {
  d(ink, 0, 6, 6, 34)
  d('#8a4a43', 1, 7, 4, 33)
  d('#ed965b', 1, 7, 4, 1)
  d(ink, 70, 16, 6, 24)
  d('#8a4a43', 71, 17, 4, 23)
  d(ink, 4, 24, 68, 10)
  d('#6d3945', 5, 25, 66, 8)
  d(ink, 5, 16, 65, 11)
  d('#cfd6e0', 6, 17, 63, 9)
  // The blanket has been thrown back, in a hurry, at the same time every day.
  d('#35507c', 30, 15, 40, 13)
  for (let u = 32; u < 70; u += 8) d('#4a72ae', u, 15, 3, 13)
  d('#fff3dc', 27, 14, 6, 13)
  d(ink, 6, 11, 21, 8)
  d('#fff3dc', 7, 12, 19, 6)
  d('#cfd6e0', 7, 16, 19, 2)
})
const bed = small({
  id: 'bed',
  layer: -2,
  w: 74,
  h: 30,
  draw: (b, x, y) => bedArt(b.ctx, x, y),
})
bed.kind = {
  ...bed.kind,
  // She may lie down in it, and let the hours go.
  rests: () => true,
  box: (it) => ({ left: it.x - 32, right: it.x + 34, top: it.y - 23, bottom: it.y - 18, ledge: true }),
}

const candle = small({
  id: 'night-light',
  w: 12,
  h: 22,
  word: 'Blow',
  sounds: 'puff',
  begins: (it) => (it.out = false),
  does: (it) => (it.out = !it.out),
  shines: (it) => (it.out ? null : { x: it.x, y: it.y - 20, radius: 90 }),
  draw(b, x, y, age, it, w, t) {
    b.d(ink, x - 7, y - 8, 14, 8)
    b.d('#8a4a43', x - 6, y - 7, 12, 7)
    b.d('#ed965b', x - 6, y - 7, 12, 1)
    b.d(ink, x - 5, y - 11, 10, 3)
    b.d('#ffcc87', x - 4, y - 10, 8, 1)
    b.d('#fff3dc', x - 2, y - 18, 4, 8)
    if (it.out) {
      if (age < 1) b.d('#a9a2c0', x + R(2 * Math.sin(age * 9)), y - 21 - R(age * 8), 1, 2)
      return
    }
    b.d('#ff8a3c', x - 1, y - 22, 2, 4)
    b.d('#fff3bb', x - 1, y - 21 + (t ? Math.floor(t * 5) % 2 : 0), 1, 2)
    emit(b.ctx, x, y - 20, 90, 0xffb35c, 0.9)
  },
})

/** The mark of the bob on the plaster of this side: whoever sleeps here is woken by it. */
const dents = small({
  layer: -3,
  w: 20,
  h: 40,
  draw(b, x, y) {
    for (const [u, v, r] of [
      [0, -40, 6],
      [3, -52, 4],
      [-1, -28, 5],
    ]) {
      // prettier-ignore
      b.disk('#4a2836', x + u, y + v, r)
      b.disk('#6d3945', x + u + 1, y + v + 1, r - 2)
    }
  },
})

// ---- Mott's shelf

const shelfArt = still(170, 48, ({ d, disk }) => {
  // Two pegs would do. There is only one, so they hang on it one over the other.
  d(ink, 60, 6, 8, 4)
  d('#d98a52', 60, 7, 8, 2)
  const hat = (x, y, wide, tone, lit, dust) => {
    disk(ink, x, y, wide - 5, 9)
    disk(tone, x, y, wide - 6, 8)
    d(lit, x - wide + 9, y - 5, 3, 6)
    d(ink, x - wide, y + 5, 2 * wide, 5)
    d(tone, x - wide + 1, y + 6, 2 * wide - 2, 3)
    d(lit, x - wide + 1, y + 6, wide, 1)
    if (dust) for (let u = -wide + 3; u < wide - 3; u += 4) d('#a9a2c0', x + u, y - 7 + ((u * u) >> 5), 2, 1)
  }
  hat(66, 20, 15, '#54303d', '#8a4a43', false)
  hat(62, 13, 13, '#605878', '#a9a2c0', true)
  // A cup with a chip in it, a tin, a lamp that has not been lit.
  d(ink, 100, 39, 10, 9)
  d('#e4f1ea', 101, 40, 8, 7)
  d('#9f514b', 101, 43, 8, 1)
  d(ink, 109, 41, 3, 4)
  d(ink, 105, 38, 3, 4)
  d(ink, 118, 36, 14, 12)
  d('#2f6d63', 119, 37, 12, 11)
  d('#ffcc87', 119, 40, 12, 2)
  for (let n = 0; n < 5; n++) {
    d(ink, 12 + n * 7, 28 + (n % 3) * 3, 7, 20)
    d(['#9f514b', '#35507c', '#2f6d63', '#c57351', '#6d3945'][n], 13 + n * 7, 29 + (n % 3) * 3, 5, 19)
    d('#ffcc87', 13 + n * 7, 33 + (n % 3) * 3, 5, 1)
  }
}) // prettier-ignore
const mottsShelf = small({
  id: 'motts-shelf',
  layer: -2,
  w: 170,
  h: 48,
  draw: (b, x, y) => shelfArt(b.ctx, x, y),
})
const chipped = small({
  id: 'chipped-cup',
  layer: 0,
  w: 12,
  h: 12,
  word: 'Turn',
  sounds: 'porcelain',
  begins: (it) => (it.way = 0),
  does: (it) => (it.way = 1 - it.way),
  // Turned so that the chip does not show. The next day it is as it was.
  draw(b, x, y, age, it) {
    if (!it.way) return
    b.d(ink, x - 6, y - 10, 13, 10)
    b.d(ink, x - 7, y - 7, 3, 4)
    b.d('#e4f1ea', x - 4, y - 8, 8, 7)
    b.d('#9f514b', x - 4, y - 5, 8, 1)
  },
})

// ---- on the way through

/** Fire buckets. In the second one somebody keeps a plant. */
const buckets = small({
  id: 'buckets',
  w: 40,
  h: 30,
  word: 'Knock',
  sounds: ['clank', [0.35, 'clank', { pitch: 1.3, volume: 0.6 }]],
  draw(b, x, y, age) {
    b.d(ink, x - 22, y - 34, 44, 3)
    b.d('#d98a52', x - 22, y - 33, 44, 1)
    for (const [n, u] of [-12, 12].entries()) {
      const lean = R(sway(age - n * 0.2, 1, 4, 12))
      b.line(ink, x + u, y - 32, x + u - 6 + lean, y - 20, 1)
      b.line(ink, x + u, y - 32, x + u + 6 + lean, y - 20, 1)
      if (n) {
        b.d('#2f6d63', x + u - 4 + lean, y - 27, 2, 8)
        b.d('#4fa088', x + u + 1 + lean, y - 30, 2, 11)
        b.d('#4fa088', x + u + 3 + lean, y - 28, 3, 2)
        b.d('#ffcc87', x + u + lean, y - 32, 4, 3)
      }
      for (let v = 0; v < 12; v++) {
        const half = 7 - (v >> 2)
        b.d(ink, x + u - half - 1 + lean, y - 20 + v, 2 * half + 2, 1)
        b.d(v % 11 ? '#9f514b' : ink, x + u - half + lean, y - 20 + v, 2 * half, 1)
        b.d('#d9655a', x + u - half + 1 + lean, y - 20 + v, 2, 1)
      }
    }
  },
}) // prettier-ignore

/** A lead on a string. It says exactly what the great pendulum says, only sooner. */
const plumb = small({
  id: 'plumb',
  w: 16,
  h: 40,
  word: 'Push',
  lasts: 8,
  sounds: ['twang', [1, 'tick'], [2, 'tock'], [3, 'tick'], [4, 'tock']],
  draw(b, x, y, age, it, w) {
    const own = age < 8 ? 12 * (1 - age / 8) * Math.sin(age * Math.PI) : 0
    const u = w.reduced ? 0 : R(own || 2 * Math.sin(w.time * Math.PI))
    b.d(ink, x - 9, y - 52, 18, 4)
    b.d('#8a4a43', x - 8, y - 51, 16, 2)
    b.line('#cdb79a', x, y - 48, x + u, y - 14, 1)
    b.disk(ink, x + u, y - 11, 5)
    b.disk('#d98a52', x + u, y - 11, 4)
    b.d(ink, x + u - 1, y - 6, 3, 3)
  },
})

const hollow = [
  at(146, 66, bed),
  at(145, 65, odd({ ...odds.clockwork, dx: -8, dy: -8 })),
  at(150, 66, { ...candle, dx: -4 }),
  at(143, 66, { ...dents, dx: 14 }),
]
const shelf = [
  at(80, 46, mottsShelf),
  at(82, 46, { ...chipped, dx: -10 }),
  at(77, 46, page({ id: 'page:nell-6' })),
  // Warm air from the pipe carries whoever has something to hold into it.
  at(88, 51, thermal({ id: 'warm-crack', when: 'heat', w: 40, h: 150 })),
]

export const inTheCase = [
  keyhole({ id: 'bob-key', era: 'now', on: 'bob', at: [4, 40], seconds: 20, up: 18, x: 8240, y: 700, when: (w, it) => !!it.host?.inside, onWound: (it, w) => windBob(it.host, w) }), // prettier-ignore
  hollow,
  shelf,
  at(83, 51, plumb),
  at(155, 51, buckets),
  at(124, 75, { ...frog(), id: 'case-frog', range: 60 }),
  at(158, 48, moths({ id: 'case-moths', count: 5, free: true })),
  [116, 118].map((col, n) => at(col, 75, pigeon({ id: 'case-dove-' + n, dye: dove, range: 70 }))),
]
