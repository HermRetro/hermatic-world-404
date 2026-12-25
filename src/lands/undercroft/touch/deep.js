import { at } from '../../kit/place.js'
import { answers, sway } from '../parts/answers.js'
import { brass, dim, ink, iron, slab, wood } from '../furniture/piece.js'

// What answers at the bottom of everything.

const R = Math.round
const S = Math.sin

// The small room

// A round glass with a fish in it. It swims to whichever side she is on.
const bowl = answers({
  word: 'tap',
  sound: ['glass', 'bubble'],
  high: 30,
  lasts: 2,
  shows({ d, disk }, s) {
    slab({ d }, -11, -20, 22, 20, wood)
    d(ink, -13, -23, 26, 4)
    d(wood[3], -12, -22, 24, 2)
    disk(ink, 0, -33, 11, 10)
    disk('#3f6f8c', 0, -33, 10, 9)
    d('#a5f3ee', -8, -38, 16)
    d('#cfe6ee', -7, -36, 2, 5)
    const way = Math.sign(s.w.hero.x - s.it.x) || 1
    const u = way * (s.busy ? 5 : 3) + (s.still ? 0 : R(S(s.t * 1.3) * 2))
    d('#ed965b', u - 2, -33, 5, 3)
    d('#ffcc87', u - 2, -33, 4)
    d('#ed965b', u - 4 * way, -34, 2, 5)
    d(ink, u + 2 * way, -33)
    if (s.busy) for (let n = 0; n < 3; n++) d('#cfe6ee', u + 4 * way, R(-35 - 5 * s.u - n * 2))
  },
})

// The paper comes off the wall, and there is another room behind it, much smaller.
const paper = answers({
  layer: -2,
  word: 'pull',
  shuts: 'letGo',
  sound: ['paper', 'snap'],
  high: 34,
  stays: true,
  glow: { radius: 34, color: 0xffb070 },
  shows({ d }, s) {
    const { open } = s.it
    if (open > 0.1) {
      d(ink, -11, -44, 22, 30)
      d('#5a3a4a', -10, -43, 20, 28)
      d('#8a5a5a', -10, -43, 20, 14)
      d(wood[1], -10, -17, 20, 2)
      d('#ffcc87', 3, -41, 3, 3)
      // Somebody of two inches in an armchair looks up from a newspaper.
      d('#4a4a78', -6, -25, 9, 8)
      d('#5d6090', -6, -30, 4, 8)
      d('#ffcc87', -2, -28, 3, 3)
      d('#f4e3d2', 0, -24, 5, s.busy && s.age < 1.2 ? 2 : 4)
    }
    const v = R(28 * open)
    d('#2a2544', -11, -44 + v, 22, 31 - v)
    d('#4a4368', -10, -43 + v, 20, Math.max(0, 29 - v))
    for (let n = 3; n < 27 - v; n += 6) for (const u of [-7, 0, 7]) d('#675d85', u, -43 + v + n, 2, 2)
    if (open > 0.1) d('#8d82a6', -12, -46 + v, 24, 4)
    else d('#8d82a6', 6, -44, 5, 3)
  },
})

const pipes = answers({
  layer: -1,
  word: 'listen',
  sound: ['steps', 'kettle', 'hum', 'snore'],
  high: 26,
  lasts: 1.6,
  shows({ d, disk }, s) {
    // The end of a speaking tube. At the other end the whole land goes about its evening.
    d(ink, -3, -62, 7, 40)
    d(brass[1], -2, -62, 5, 39)
    d(brass[3], -2, -62, 1, 39)
    disk(ink, 0, -24, 9, 6)
    disk(brass[2], 0, -24, 8, 5)
    disk('#17142c', 0, -23, 5, 3)
    if (s.busy)
      for (let n = 0; n < 3; n++) if (s.u * 4 > n) d('#ffcc87', -12 - n * 4, -27 - n, 1, 6 + n * 2)
  },
})

// The cave of the head

const beard = answers({
  sound: ['great-breath', 'rubble', 'sneeze'],
  high: 20,
  w: 26,
  lasts: 2.4,
  puff: {
    count: 12,
    spread: 44,
    vy: -14,
    gravity: 24,
    life: 1.6,
    colors: ['#8d82a6', '#675d85', '#5d5680'],
  },
  shows({ d }, s) {
    if (!s.busy) return
    const u = s.still ? 1 : R(2 * S(s.age * 5))
    for (let n = 0; n < 5; n++) d('#857a9f', -8 + n * 5 + u, -12 - (n % 2) * 4, 1, 9)
  },
})

const caps = answers({
  sound: ['pop', 'pop', 'puff'],
  notes: [1, 3, 0, 4],
  high: 14,
  w: 26,
  lasts: 1.6,
  glow: { radius: 40, color: 0x8fe3d0 },
  puff: { count: 8, spread: 24, vy: -20, gravity: -4, life: 2, colors: ['#8fe3d0', '#cfe6ee'] },
  shows({ d, disk }, s) {
    for (const [n, [u, tall]] of [
      [-9, 9],
      [0, 14],
      [8, 7],
    ].entries()) {
      // prettier-ignore
      const low = s.busy && (s.it.n - 1) % 3 === n ? R(4 * (1 - s.u)) : 0
      d(ink, u - 1, -tall + low, 4, tall - low)
      d('#a9a0bd', u, -tall + low, 2, tall - low)
      disk(ink, u + 1, -tall + low, 6, 4)
      disk('#4a9392', u + 1, -tall + low, 5, 3)
      d('#99e3ca', u - 2, -tall - 2 + low, 3)
    }
  },
})

const cairn = answers({
  sound: ['stone', 'rubble', 'stone'],
  high: 20,
  lasts: 1.6,
  busy: true,
  shows({ d, disk }, s) {
    // The upmost never falls. It only likes to be asked.
    const lean = sway(s, 4, 10)
    for (const [n, [r, v]] of [
      [9, -4],
      [7, -11],
      [5, -17],
      [3, -22],
    ].entries()) {
      // prettier-ignore
      disk(ink, R((lean * n) / 3), v, r + 1, 4)
      disk(n % 2 ? '#5d5680' : '#6c628a', R((lean * n) / 3), v, r, 3)
      d('#857a9f', R((lean * n) / 3) - (r >> 1), v - 2, r)
    }
  },
})

// The lowest cellar

const popup = answers({
  word: 'open',
  shuts: 'close',
  sound: ['paper', 'flap'],
  high: 14,
  w: 24,
  stays: true,
  shows({ d }, s) {
    const { open } = s.it
    if (open < 0.1) {
      d(ink, -9, -6, 19, 6)
      d('#8a4a5b', -8, -5, 17, 4)
      d('#f4e3d2', -7, -2, 16, 1)
      return
    }
    d(ink, -15, -4, 31, 4)
    d('#f4e3d2', -14, -3, 29, 2)
    // A paper town. It stands upright as long as the book is open.
    const up = (tall) => R(tall * open)
    for (const [u, wide, tall, tone] of /** @type {[number, number, number, string][]} */ ([
      [-12, 7, 13, '#a9626a'],
      [-4, 8, 19, '#8d9fb0'],
      [5, 7, 11, '#e0a052'],
    ])) {
      d(ink, u - 1, -4 - up(tall), wide + 2, up(tall))
      d(tone, u, -3 - up(tall), wide, up(tall) - 1)
      d('#ffe29c', u + 2, -up(tall), 2, Math.min(3, up(3)))
      for (let v = 0; v < up(4); v++) d(ink, u + v - 1, -5 - up(tall) - v, wide + 2 - 2 * v)
    }
  },
})

const worm = answers({
  word: 'tap',
  sound: ['chew', 'page', 'chew'],
  high: 16,
  lasts: 2.4,
  busy: true,
  shows({ d, disk }, s) {
    for (const [n, tone] of ['#694459', '#4d5a78', '#9f6a45'].entries()) {
      d(ink, -13, -8 - n * 7, 26 - n * 3, 8)
      d(tone, -12, -7 - n * 7, 24 - n * 3, 6)
      d('#cfc5d2', 6 - n * 3, -6 - n * 7, 4, 4)
    }
    disk(ink, -4, -11, 3)
    if (!s.busy) return
    // It has spectacles, and it was in the middle of a chapter.
    const out = s.still ? 7 : R(9 * S(Math.min(1, s.u * 1.2) * Math.PI))
    for (let n = 0; n < out; n++) d(n % 3 ? '#c98a5b' : '#9f514b', -5 - n, -12 - (n >> 2), 1, 4)
    d('#ffcc87', -8 - out, -16 - (out >> 2), 6, 6)
    for (const u of [-9, -5]) {
      d(ink, u - out, -15 - (out >> 2), 4, 4)
      d('#cfe6ee', u + 1 - out, -14 - (out >> 2), 2, 2)
    }
  },
})

const steps = answers({
  word: 'push',
  sound: ['wheels', 'creak'],
  high: 20,
  w: 22,
  lasts: 1.8,
  busy: true,
  shows({ d }, s) {
    // The steps of the librarian roll a little way, and come back for the next reader.
    const u = s.busy ? (s.still ? 5 : R(12 * S(s.u * Math.PI))) : 0
    for (let n = 0; n < 3; n++) {
      d(ink, -10 + u + n * 7, -9 - n * 9, 9, 3)
      d(wood[3], -9 + u + n * 7, -8 - n * 9, 7, 1)
      d(ink, -10 + u + n * 7, -9 - n * 9, 2, 6 + n * 9)
    }
    d(ink, 11 + u, -34, 2, 31)
    for (const v of [-8, 9]) {
      d(ink, v + u, -4, 4, 4)
      d(iron[4], v + 1 + u, -3, 1, 1)
    }
  },
})

// The store of doors

const letterbox = answers({
  word: 'open',
  sound: ['flap', 'whistle', 'flap'],
  high: 22,
  lasts: 1.6,
  shows({ d }, s) {
    // A door without a house has a draught of its own.
    slab({ d }, -11, -42, 22, 42, ['', '#2f4d58', '#41707a', '#6f9fa0'])
    d(ink, -6, -25, 12, 6)
    d(brass[3], -5, -24 - (s.busy ? 3 : 0), 10, 3)
    d(brass[4], 6, -18, 2, 3)
    if (!s.busy) return
    for (let n = 0; n < 4; n++) d('#cfe6ee', R(-12 - s.u * 26 - n * 5), -23 + (n % 3) - (n >> 1), 5)
  },
})

const handles = answers({
  word: 'try',
  sound: ['switch', 'switch', 'brass'],
  high: 26,
  w: 24,
  lasts: 1.2,
  shows({ d }, s) {
    slab({ d }, -16, -40, 32, 26, dim)
    for (let n = 0; n < 6; n++) {
      const [u, v] = [-12 + (n % 3) * 10, -35 + Math.floor(n / 3) * 11]
      const turned = s.busy && (s.it.n - 1) % 6 === n
      d(ink, u - 1, v - 1, 6, 6)
      d(n % 2 ? '#cfc5d2' : brass[3], u, v, 4, 4)
      if (turned) d(brass[4], u + 1, v - 3 + (s.u < 0.5 ? 0 : 2), 2, 7)
    }
    for (const u of [-13, 10]) d(ink, u, -14, 3, 14)
  },
})

export const deep = [
  at(23, 93, bowl),
  at(14, 90, paper),
  at(34, 93, pipes),
  at(47, 96, { ...beard, dx: 8 }),
  at(43, 94, caps),
  at(76, 95, cairn),
  at(102, 92, popup),
  at(115, 95, worm),
  at(87, 95, steps),
  at(134, 95, letterbox),
  at(121, 95, handles),
]
