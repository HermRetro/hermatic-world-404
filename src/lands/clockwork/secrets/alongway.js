import { fish, mouse, snail } from '../../kit/parts/creatures/index.js'
import { at } from '../../kit/place.js'
import { emit } from '../../../lighting/lights.js'
import { small, sway } from '../parts/small.js'

// Between one puzzle and the next: what those who work here have put down for a moment, some of them long ago.
const ink = '#17101c'
const R = Math.round

/** An oil can. It has a beak, and it is a little sorry each time. */
const oilCan = small({
  id: 'oil-can',
  w: 20,
  h: 16,
  word: 'Push',
  lasts: 1.2,
  sounds: ['clank', [0.3, 'plip'], [0.6, 'plip', { volume: 0.6 }]],
  draw(b, x, y, age) {
    const u = R(sway(age, 1.2, 3, 12))
    b.d(ink, x - 7, y - 9, 13, 9)
    b.d('#9f514b', x - 6, y - 8, 11, 7)
    b.d('#ed965b', x - 6, y - 8, 11, 1)
    b.d(ink, x - 4 + u, y - 13, 7, 5)
    b.d('#c57351', x - 3 + u, y - 12, 5, 4)
    b.line(ink, x + 2 + u, y - 11, x + 11 + u, y - 16, 3)
    b.line('#ffcc87', x + 2 + u, y - 11, x + 11 + u, y - 16, 1)
    for (let n = 0; n < 2; n++) {
      const v = (age - 0.2 - n * 0.3) * 70
      if (v > 0 && v < 16) b.d(ink, x + 11, y - 15 + R(v), 2, 2)
    }
  },
})

/** A broom that falls over, thinks about it, and stands up again when it believes that nobody looks. */
const broom = small({
  id: 'broom',
  w: 18,
  h: 34,
  word: 'Push',
  lasts: 3.4,
  sounds: [
    [0.4, 'wood'],
    [2.6, 'creak'],
    [3.3, 'cloth', { volume: 0.5 }],
  ],
  draw(b, x, y, age) {
    const down = Math.min(1, age / 0.4) ** 2 - Math.max(0, Math.min(1, (age - 2.6) / 0.7))
    const a = 0.12 + 1.4 * Math.max(0, age < 3.4 ? down : 0)
    const [u, v] = [Math.sin(a), -Math.cos(a)]
    b.line(ink, x, y - 4, x + 34 * u, y - 4 + 34 * v, 3)
    b.line('#d98a52', x, y - 4, x + 34 * u, y - 4 + 34 * v, 1)
    b.d(ink, x - 6, y - 8, 12, 8)
    b.d('#e4b45f', x - 5, y - 7, 10, 7)
    b.d('#9f514b', x - 5, y - 7, 10, 2)
    for (const k of [-3, 0, 3]) b.d('#a8744a', x + k, y - 4, 1, 4)
  },
})

/** Ear muffs on a post under the great bell, where no wall is near. They have been worn twelve times a day. */
const earMuffs = small({
  id: 'ear-muffs',
  layer: -2,
  w: 20,
  h: 40,
  word: 'Tap',
  sounds: ['cloth', [0.3, 'muffled']],
  draw(b, x, y, age) {
    const u = R(sway(age, 1, 4, 11))
    b.d(ink, x - 2, y - 43, 5, 43)
    b.d('#7a4a3a', x - 1, y - 42, 3, 42)
    b.d('#c57351', x - 1, y - 42, 1, 42)
    b.d(ink, x - 6, y - 4, 13, 4)
    b.d('#9a5f44', x - 5, y - 3, 11, 2)
    for (let n = -6; n <= 6; n++) {
      const v = y - 37 + R((n * n) / 9)
      b.d(ink, x + n + R(u / 2), v - 1, 1, 4)
      b.d('#a9a2c0', x + n + R(u / 2), v, 1, 1)
    }
    for (const k of [-7, 7]) {
      b.disk(ink, x + k + u, y - 28, 4, 5)
      b.disk('#d9655a', x + k + u, y - 28, 3, 4)
      b.d('#ed965b', x + k + u - 2, y - 31, 2, 1)
    }
  },
})

/** One of the forty is a cuckoo clock. Its bird would like it to be known that it was asked. */
const oneOfForty = small({
  id: 'one-of-forty',
  layer: -2,
  w: 30,
  h: 34,
  word: 'Tap',
  lasts: 2.6,
  sounds: ['tick', [0.3, 'bird'], [1.1, 'bird'], [1.9, 'bird'], [2.5, 'shut', { volume: 0.4 }]],
  draw(b, x, y, age) {
    b.d(ink, x - 11, y - 40, 22, 26)
    b.d('#6d3945', x - 10, y - 39, 20, 24)
    for (let v = 0; v < 8; v++) b.d(ink, x - 13 + v, y - 40 - v, 26 - 2 * v, 1)
    for (let v = 1; v < 7; v++) b.d('#9f514b', x - 12 + v, y - 40 - v, 24 - 2 * v, 1)
    b.disk(ink, x, y - 24, 7)
    b.disk('#f2e3c4', x, y - 24, 6)
    b.line(ink, x, y - 24, x + 3, y - 27, 1)
    b.line(ink, x, y - 24, x - 3, y - 27, 1)
    b.d(ink, x - 4, y - 39, 8, 7)
    b.d('#ed965b', x - 4, y - 39, 8, 1)
    const out = age < 2.5 && age % 0.8 > 0.25 && age % 0.8 < 0.75
    if (out) {
      b.line('#a9a2c0', x, y - 35, x - 8, y - 35, 1)
      b.d(ink, x - 16, y - 40, 9, 8)
      b.d('#4fa088', x - 15, y - 39, 7, 6)
      b.d(ink, x - 13, y - 38, 1, 1)
      b.d('#ffcc87', x - 18, y - 37, 3, 2)
    }
    // Two cones on chains.
    for (const [k, long] of [
      [-5, 9],
      [5, 6],
    ]) {
      // prettier-ignore
      b.d('#605878', x + k, y - 14, 1, long)
      b.d(ink, x + k - 1, y - 14 + long, 3, 5)
    }
  },
})

/** A key on a string of its own. It hums the note of the door it belongs to, wherever that is. */
const stringKey = small({
  id: 'string-key',
  w: 16,
  h: 40,
  word: 'Tap',
  lasts: 2.4,
  sounds: [
    [0, 'key-click'],
    [0.2, 'fork-hum'],
  ],
  draw(b, x, y, age) {
    const u = R(sway(age, 2.4, 6, 8))
    b.line('#cdb79a', x, y - 46, x + u, y - 34, 1)
    b.disk(ink, x + u, y - 30, 5)
    b.disk('#ffcc87', x + u, y - 30, 4)
    b.disk(ink, x + u, y - 30, 2)
    b.d(ink, x + u - 2, y - 26, 4, 15)
    b.d('#ffcc87', x + u - 1, y - 26, 2, 14)
    b.d(ink, x + u + 1, y - 17, 5, 6)
    b.d('#ffcc87', x + u + 1, y - 16, 4, 1)
    b.d('#ffcc87', x + u + 1, y - 13, 4, 1)
  },
})

/** A flag for trains that do not come this way. */
const flag = small({
  id: 'flag',
  w: 18,
  h: 34,
  word: 'Pull',
  lasts: 2.6,
  sounds: ['ratchet', [0.4, 'flap'], [2.2, 'clack']],
  draw(b, x, y, age) {
    b.d(ink, x - 2, y - 40, 4, 40)
    b.d('#a9a2c0', x - 1, y - 39, 1, 39)
    const up = age < 2.6 ? Math.min(1, age * 2.5, (2.6 - age) * 2.5) : 0
    const v = y - 16 - R(20 * up)
    for (let u = 0; u < 16; u++) {
      const wave = up ? R(1.5 * Math.sin(u * 0.6 - age * 9)) : R(u * 0.35)
      b.d(ink, x + 2 + u, v + wave - 1, 1, 12)
      b.d(u % 8 < 4 ? '#d9655a' : '#f2e3c4', x + 2 + u, v + wave, 1, 10)
    }
  },
})

/** The points of a railway that has no trains here any more. It is thrown all the same, and says which way. */
const points = small({
  id: 'points',
  w: 20,
  h: 32,
  word: 'Pull',
  lasts: 0.5,
  sounds: ['lever', [0.4, 'clank', { volume: 0.5 }]],
  begins: (it) => (it.way = 0),
  does: (it) => (it.way = 1 - it.way),
  shines: (it) => ({ x: it.x, y: it.y - 32, radius: 46 }),
  draw(b, x, y, age, it) {
    const part = Math.min(1, age / 0.4)
    const lean = R((it.way ? 1 : -1) * (it.times ? 2 * part - 1 : 1) * 10)
    b.d(ink, x - 8, y - 5, 16, 5)
    b.d('#605878', x - 7, y - 4, 14, 3)
    b.line(ink, x, y - 4, x + lean, y - 20, 4)
    b.line('#d5e4f0', x, y - 4, x + lean, y - 20, 2)
    b.disk('#9f514b', x + lean + 1, y - 21, 3)
    b.d(ink, x - 1, y - 28, 2, 24)
    b.d(ink, x - 5, y - 38, 10, 11)
    const tone = it.way ? '#4fa088' : '#d9655a'
    b.d(tone, x - 3, y - 36, 6, 7)
    b.d('#fff3bb', x - 1, y - 34, 2, 2)
    emit(b.ctx, x, y - 32, 46, it.way ? 0x6fd0a8 : 0xff8a6a, 0.7)
  },
})

// ---- behind the green door, where the hours put their feet up

/** The widow's cards. Whoever taps the pile is shown one, and it is always the same. */
const cards = small({
  id: 'cards',
  w: 24,
  h: 22,
  word: 'Tap',
  lasts: 2,
  sounds: ['cards', [1.6, 'cards', { volume: 0.5 }]],
  draw(b, x, y, age) {
    b.d(ink, x - 12, y - 14, 24, 4)
    b.d('#8a4a43', x - 11, y - 13, 22, 2)
    for (const u of [-9, 6]) b.d(ink, x + u, y - 10, 3, 10)
    b.d(ink, x - 6, y - 19, 9, 5)
    b.d('#f2e3c4', x - 5, y - 18, 7, 1)
    b.d('#9f514b', x - 5, y - 17, 7, 2)
    if (age >= 2) return
    const v = y - 22 - R(12 * Math.min(1, age * 4, (2 - age) * 4))
    b.d(ink, x - 5, v - 12, 11, 15)
    b.d('#fff6dc', x - 4, v - 11, 9, 13)
    // The four of nothing.
    for (const [u, k] of [[-3, -9], [2, -9], [-3, -2], [2, -2]]) b.d('#a9a2c0', x + u, v + k, 2, 2) // prettier-ignore
  },
})
/** Powder for twelve noses. */
const powder = small({
  id: 'powder',
  w: 16,
  h: 14,
  word: 'Blow',
  lasts: 1,
  sounds: ['puff', [0.7, 'sneeze', { volume: 0.5 }]],
  does: (it, w) =>
    w.puff({ x: it.x, y: it.y - 10, count: w.reduced ? 3 : 9, wide: 8, spread: 22, vy: -14, gravity: 6, life: 1.4, colors: ['#fff3dc', '#e8c9b8'] }), // prettier-ignore
  draw(b, x, y, age) {
    b.d(ink, x - 7, y - 7, 14, 7)
    b.d('#4fa088', x - 6, y - 6, 12, 5)
    b.d('#8fd0c8', x - 6, y - 6, 12, 1)
    b.disk(ink, x, y - 8 - R(sway(age, 1, 3, 9)), 6, 4)
    b.disk('#fff3dc', x, y - 8 - R(sway(age, 1, 3, 9)), 5, 3)
  },
})

export const alongTheWay = [
  at(92, 37, { ...oilCan, dx: 6 }),
  at(86, 29, { ...mouse(), id: 'balcony-mouse', nest: -40 }),
  at(89, 29, { ...broom, id: 'balcony-broom' }),
  at(151, 17, earMuffs),
  at(57, 71, { ...oneOfForty, dx: 6 }),
  at(96, 75, broom),
  at(152, 75, stringKey),
  at(130, 75, points),
  at(140, 37, powder),
  at(148, 37, cards),
  at(100, 93, flag),
  at(88, 93, { ...oilCan, id: 'wheel-can' }),
  at(114, 93, { ...snail({ id: 'low-snail' }) }),
  // They gather under whoever hangs still in the cold water, and know the way to the wheel that does not stop.
  at(58, 96, fish({ id: 'channel-fish', count: 9, points: [260, -20] })),
]
