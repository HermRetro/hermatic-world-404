import { at } from '../../kit/place.js'
import { answers, sway } from '../parts/answers.js'
import { brass, dim, ink, iron, slab, wood } from '../furniture/piece.js'

// What answers in the houses of the top row.

const R = Math.round
const S = Math.sin
const feathers = {
  count: 9,
  spread: 26,
  vy: -24,
  gravity: 14,
  life: 1.6,
  colors: ['#f4e3d2', '#cfc5d2', '#a9a0bd'],
}
const soot = {
  count: 10,
  spread: 14,
  vy: 6,
  gravity: 60,
  life: 0.8,
  colors: ['#1d1229', '#3a2840', '#5d5680'],
}

// Number 11

// Every arm of the brass tree has its own note, and she goes round it.
const chandelier = answers({
  sound: 'glass-note',
  notes: [0, 2, 4, 3, 1],
  high: 32,
  w: 44,
  lasts: 1.6,
  shows({ d }, s) {
    if (!s.busy) return
    const n = (s.it.n - 1) % 5
    const x = [-29, 15, 29, -15, 0][n]
    const lean = sway(s, 3, 17)
    d('#dff7ee', x + lean, -33, 1, 5)
    d('#fff3bb', x + lean, -28, 1, 2)
    if (s.age % 0.4 < 0.2) for (const u of [-4, 4]) d('#fff3bb', x + u, -30)
  },
})

const pipe = answers({
  word: 'tap',
  sound: ['clank', 'hollow', 'clank', 'cough'],
  high: 26,
  puff: soot,
  shows({ d }, s) {
    if (s.busy) d(iron[4], -4 + sway(s, 1, 40), -30, 1, 24)
  },
})

// The Round Room

const heavens = [[-3, -2], [2, -4], [4, 1], [-1, 3], [-5, 1], [1, 0]] // prettier-ignore
const globe = answers({
  word: 'turn',
  sound: 'ratchet',
  high: 24,
  lasts: 4,
  glow: { radius: 46, color: 0xa9c6e8 },
  shows({ d, disk }, s) {
    for (const [u, v] of [[-8, 0], [6, 0]]) d(ink, u, -8 + v, 3, 8) // prettier-ignore
    d(ink, -9, -10, 19, 4)
    d(wood[2], -8, -9, 17, 2)
    disk(ink, 0, -21, 11)
    disk('#232f5c', 0, -21, 9)
    disk('#36406e', -2, -23, 5)
    d(brass[2], -1, -33, 2, 3)
    d(brass[3], -11, -21, 2)
    d(brass[3], 10, -21, 2)
    const turned = s.still ? s.it.n * 3 : s.it.n * 5 + 16 * s.u * (2 - s.u)
    for (const [u, v] of heavens) {
      const x = ((((u + turned + 8) % 16) + 16) % 16) - 8
      if (Math.hypot(x, v) < 8) d('#fff3bb', R(x), -21 + v, 1, 1)
    }
    if (!s.busy) return
    // They pass over the wall as well, a good deal larger.
    for (const [n, [u, v]] of heavens.entries()) {
      const x = R(((u * 9 + turned * 8 + n * 17) % 90) - 45)
      const y = -46 + v * 6
      d('#a9c6e8', x - 1, y, 3)
      d('#a9c6e8', x, y - 1, 1, 3)
    }
  },
})

const hourglass = answers({
  word: 'turn',
  sound: 'sand',
  high: 16,
  lasts: 8,
  busy: true,
  shows({ d }, s) {
    d(ink, -7, -24, 15, 4)
    d(brass[3], -6, -23, 13, 2)
    d(ink, -7, -4, 15, 4)
    d(brass[3], -6, -3, 13, 2)
    for (let v = 0; v < 16; v++) {
      const half = 1 + R(Math.abs(v - 7.5) * 0.55)
      d(ink, -half - 1, -20 + v, 2 * half + 3)
      d('#4b5a78', -half, -20 + v, 2 * half + 1)
      const top = v < 8 && v >= 8 * s.u
      const low = v >= 8 && 15 - v < 7 * s.u
      if (top || low) d('#e0a052', -half, -20 + v, 2 * half + 1)
    }
    if (s.busy) d('#ffcc87', 0, -13, 1, 9)
  },
})

// A roll of paper that has been a roll for too long.
const chart = answers({
  layer: -2,
  word: 'pull',
  sound: ['paper', 'flap'],
  high: 34,
  stays: true,
  shows({ d }, s) {
    const long = R(4 + 26 * s.it.open)
    d(ink, -13, -50, 27, 5)
    d(wood[3], -12, -49, 25, 3)
    d(ink, -11, -45, 23, long + 2)
    d('#36406e', -10, -45, 21, long)
    for (const [n, [u, v]] of [
      [-6, 6],
      [-2, 12],
      [3, 9],
      [6, 16],
      [1, 21],
      [-5, 19],
    ].entries()) {
      // prettier-ignore
      if (v > long - 2) continue
      d('#fff3bb', u, -45 + v, n % 2 ? 1 : 2, n % 2 ? 1 : 2)
    }
    d('#a9a0bd', -10, -45 + long - 1, 21)
  },
})

// Steep Street and Number 3

const mouseHome = answers({
  word: 'open',
  shuts: 'close',
  sound: ['door', 'mouse', 'door', 'door'],
  high: 30,
  stays: true,
  shows({ d }, s) {
    const out = R(8 * s.it.open)
    if (!out) return
    d(ink, -16, -39, 28, 8 + out)
    d('#1c1530', -15, -38, 26, 4)
    // Somebody has made a bed of the good napkins.
    d('#cfc5d2', -12, -38, 18, 3)
    d('#7a6a78', -7, -40, 8, 4)
    d('#a9a0bd', -9, -39, 3, 3)
    if (!s.busy || s.age % 1 < 0.7) d(ink, -8, -38)
    slab({ d }, -15, -36 + out - 4, 26, 6, wood)
    d(wood[4], -4, -36 + out - 2, 4)
  },
})

const sleeve = answers({
  sound: ['cloth', 'cloth', 'giggle'],
  high: 30,
  lasts: 1.8,
  shows({ d }, s) {
    if (!s.busy) return
    const far = s.still ? 2 : R(3 * S(s.age * 8))
    // The coat gives a wave.
    for (let i = 0; i < 9; i++)
      d(i % 4 ? '#4d5a78' : '#3b4662', -10 - i, -28 - i + (i > 5 ? far : 0), 5, 4)
    d('#ffcc87', -21, -38 + far, 3, 3)
  },
})

const pillow = answers({
  sound: 'muffled',
  high: 24,
  w: 40,
  puff: feathers,
  shows({ d }, s) {
    if (s.busy) d('#f4e3d2', 14, -14 + (s.u < 0.5 ? 2 : 0), 10, 2)
  },
})

// The school

const satchel = answers({
  word: 'open',
  sound: ['pop', 'wood', 'roll'],
  high: 30,
  lasts: 1.6,
  busy: true,
  shows({ d, disk }, s) {
    if (!s.busy) return
    // A chestnut. It has waited there since a Friday.
    const x = s.still ? 8 : R(18 * s.u)
    const y = R(-30 + 30 * Math.min(1, s.u * 2.2) ** 2 - (s.u > 0.45 ? 5 * S((s.u - 0.45) * 5.7) : 0))
    disk(ink, x, y - 3, 3)
    disk('#9f514b', x, y - 3, 2)
    d('#ffcc87', x - 1, y - 5)
  },
})

const inkwell = answers({
  word: 'poke',
  sound: ['drip', 'bubble'],
  high: 20,
  puff: { count: 5, spread: 8, vy: -30, gravity: 90, life: 0.6, colors: ['#36406e', '#5b6cb0'] },
  shows({ d }, s) {
    d(ink, -5, -20, 10, 20)
    d(dim[2], -4, -13, 8, 13)
    d('#1c1a38', -3, -19, 6, 6)
    d('#5b6cb0', -2, -19 - (s.busy && !s.still ? R(2 * S(s.u * 3)) : 0), 4, 2)
  },
})

export const upstairs = [
  at(13, 16, { ...chandelier, dx: 8 }),
  at(26, 10, { ...pipe, dx: 10 }),
  at(54, 15, globe),
  at(71, 15, hourglass),
  at(75, 15, chart),
  at(92, 15, mouseHome),
  at(99, 15, sleeve),
  at(101, 9, pillow),
  at(132, 12, { ...satchel, reach:5, dx: 5 }),
  at(127, 9, { ...inkwell, reach:5 }),
]
