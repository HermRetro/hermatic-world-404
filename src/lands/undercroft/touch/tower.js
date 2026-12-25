import { at } from '../../kit/place.js'
import { answers, sway } from '../parts/answers.js'
import { brass, ink, iron, slab, wood } from '../furniture/piece.js'

// What answers in the fallen tower, at the cupboard maker's and in the inn.

const R = Math.round
const S = Math.sin
const C = Math.cos

// The fallen tower

// The face of the tower clock lies where it rolled to. Behind the twelve the tin cock is still at home.
const face = answers({
  word: 'turn',
  sound: ['gears', 'tick', 'gears'],
  high: 20,
  w: 30,
  lasts: 1.4,
  then(it, w) {
    if (it.n % 4 === 0) w.noise('cuckoo', it.x, it.y - 44)
  },
  shows({ d, disk, line }, s) {
    disk(ink, 0, -21, 21)
    disk(iron[2], 0, -21, 20)
    disk('#e9dcc6', 0, -21, 17)
    disk('#cfc0b4', 3, -18, 12)
    disk('#e9dcc6', 0, -21, 11)
    for (let n = 0; n < 12; n++) d(ink, R(14 * S(n * 0.5236)), R(-21 - 14 * C(n * 0.5236)), n % 3 ? 1 : 2, n % 3 ? 1 : 2) // prettier-ignore
    const from = (s.it.n - 1) * 1.5708
    const a = s.it.n ? from + 1.5708 * (s.still ? 1 : 1 - (1 - s.u) ** 3) : 0.4
    line(ink, 0, -21, R(12 * S(a)), R(-21 - 12 * C(a)), 2)
    line(ink, 0, -21, R(7 * S(a / 12 + 2)), R(-21 - 7 * C(a / 12 + 2)), 2)
    disk(brass[2], 0, -21, 2)
    if (!s.busy || !s.it.n || s.it.n % 4) return
    // Every full hour he comes out, crows once and is satisfied.
    const up = s.still ? 8 : R(11 * S(Math.min(1, s.u * 1.2) * Math.PI))
    d(ink, -5, -42 - up, 11, 9)
    d(brass[3], -4, -41 - up, 7, 7)
    d(brass[4], 2, -45 - up, 4, 6)
    d('#d9655a', 2, -48 - up, 4, 3)
    d('#e0a052', 6, -43 - up, 3)
    d(brass[1], -7, -44 - up, 3, 6)
  },
})

const vane = answers({
  word: 'turn',
  sound: ['creak', 'gust'],
  high: 34,
  lasts: 2.6,
  shows({ d }, s) {
    // It always ends up pointing at her.
    const way = Math.sign(s.w.hero.x - s.it.x) || 1
    const wide = s.busy && !s.still ? C(s.age * 11 * (1 - s.u * 0.7)) : 1
    d(ink, -9, -4, 18, 4)
    d('#5d5680', -8, -3, 16, 3)
    d(ink, -1, -34, 4, 31)
    d(iron[2], 0, -34, 2, 30)
    const long = R(17 * wide) * way
    const from = Math.min(0, long)
    d(ink, from - 1, -38, Math.abs(long) + 3, 4)
    d(brass[3], from, -37, Math.abs(long) + 1, 2)
    d(ink, long - 2, -41, 5, 9)
    d(brass[4], long - 1, -40, 3, 7)
    d(ink, -R(long * 0.7) - 3, -42, 6, 11)
    d(brass[2], -R(long * 0.7) - 2, -41, 4, 9)
  },
})

// A travelling trunk of whoever wanted to leave. It has packed the moon.
const trunk = answers({
  word: 'open',
  shuts: 'close',
  sound: ['creak', 'thud'],
  high: 20,
  w: 32,
  stays: true,
  glow: { radius: 58, color: 0xfff3bb, up: 48 },
  shows({ d, disk }, s) {
    const { open } = s.it
    if (open > 0.1) {
      d(ink, -17, -32, 34, 16)
      d(wood[1], -16, -31, 32, 14)
      const up = R(26 * open + (s.still ? 0 : 2 * S(s.t * 1.3)))
      for (let v = -20; v > -18 - up; v -= 2) d('#a9a0bd', (v >> 1) % 2, v, 1, 1)
      disk('#fff3bb', 0, -24 - up, 8)
      disk('#ffe29c', 2, -23 - up, 5)
      disk('#fff3bb', -1, -25 - up, 4)
    }
    slab({ d }, -16, -16, 32, 16, wood)
    for (const u of [-11, 8]) d(brass[2], u, -16, 3, 16)
    if (open < 0.1) {
      d(ink, -17, -22, 34, 7)
      d(wood[2], -16, -21, 32, 5)
      d(brass[3], -2, -18, 4, 4)
    }
  },
})

const locker = answers({
  word: 'open',
  shuts: 'close',
  sound: 'door',
  high: 14,
  w: 22,
  stays: true,
  shows({ d }, s) {
    slab({ d }, -11, -24, 22, 24, iron)
    if (s.it.open < 0.5) {
      slab({ d }, -9, -22, 18, 20, iron)
      d(ink, 4, -13, 2, 4)
      for (let v = -19; v < -14; v += 2) d(ink, -5, v, 8)
      return
    }
    d('#17152b', -9, -22, 18, 20)
    d(iron[3], -9, -11, 18, 1)
    d(ink, 9, -23, 5, 23)
    d(iron[2], 10, -22, 3, 21)
  },
})

// Number 8

const plane = answers({
  word: 'push',
  sound: ['scrape', 'scrape', 'whistle'],
  high: 28,
  w: 40,
  lasts: 0.9,
  puff: { count: 5, spread: 18, vy: -40, gravity: 120, life: 1, colors: ['#e69a63', '#ffcc87'] },
  shows({ d }, s) {
    // One more curl for the heap.
    for (let n = 0; n < Math.min(12, s.it.n); n++) d('#e69a63', -14 + ((n * 7) % 30), -2 - (n % 3), 4, 1)
    if (!s.busy) return
    const u = s.still ? 6 : R(16 * S(s.u * Math.PI))
    d(ink, -20 + u, -32, 18, 8)
    d(wood[2], -19 + u, -31, 16, 6)
    d(ink, -13 + u, -35, 4, 4)
  },
})

const measure = answers({
  word: 'touch',
  sound: ['slide', 'ratchet'],
  high: 34,
  stays: true,
  lasts: 1.2,
  shows({ d }, s) {
    d(ink, -3, -70, 7, 70)
    d('#e0a052', -2, -69, 5, 68)
    for (let v = -66; v < 0; v += 4) d(ink, -2, v, v % 12 ? 2 : 4)
    // It slides down until it lies on her head, notes it, and is content.
    const v = R(-62 + 26 * s.it.open)
    d(ink, -14, v - 1, 18, 5)
    d('#ffcc87', -13, v, 16, 3)
  },
})

const boxes = [[13, 40], [10, 30], [7, 21], [4, 12]] // prettier-ignore
const nested = answers({
  word: 'open',
  sound: ['door', 'creak', 'door', 'giggle'],
  high: 22,
  w: 30,
  lasts: 1.2,
  shows({ d }, s) {
    // A cupboard in which there is a cupboard.
    const deep = s.it.n % 4
    for (let n = 0; n <= deep; n++) {
      const [half, tall] = boxes[n]
      const last = n === deep
      slab({ d }, -half, -tall - (n ? 2 * n : 0), 2 * half, tall, wood)
      if (last) {
        d(ink, 0, -tall - 2 * n + 2, 1, tall - 4)
        for (const u of [-3, 2]) d(brass[4], u, -(tall >> 1) - 2 * n, 1, 2)
      } else {
        d('#1c1530', -half + 2, -tall - 2 * n + 2, 2 * half - 4, tall - 3)
        for (const side of [-half - 4, half]) {
          d(ink, side, -tall - 2 * n, 5, tall)
          d(wood[3], side + 1, -tall - 2 * n + 1, 3, tall - 2)
        }
      }
    }
    if (deep !== 3) return
    // In the last one lives whoever has made them.
    d('#fff3bb', -2, -13)
    d('#fff3bb', 2, -13)
  },
})

// The inn

const barrel = answers({
  word: 'turn',
  sound: ['pour', 'hiccup', 'drip'],
  high: 14,
  w: 28,
  lasts: 1.8,
  busy: true,
  shows({ d, disk }, s) {
    for (const u of [-11, 7]) d(ink, u, -5, 5, 5)
    disk(ink, 0, -16, 15, 14)
    disk(wood[1], 0, -16, 14, 13)
    disk(wood[2], 0, -16, 11, 10)
    for (const u of [-6, 0, 6]) d(wood[1], u, -25, 1, 19)
    d(ink, -3, -12, 6, 5)
    d(brass[3], -2, -11, 4, 3)
    d(brass[3], -1, -15 + (s.busy ? 1 : 0), 2, 4)
    if (!s.busy) return
    // More foam than anything else.
    const n = Math.min(6, 1 + R(s.u * 8))
    d('#e0a052', 0, -7, 1, 5)
    for (let i = 0; i < n; i++) disk('#f4e3d2', -6 + i * 2.4, -2 - (i % 2), 2)
  },
})

const bellows = answers({
  word: 'push',
  sound: ['gust', 'flare'],
  high: 12,
  w: 26,
  lasts: 1.2,
  shows({ d }, s) {
    const down = s.busy ? R(7 * S(Math.min(1, s.u * 2) * Math.PI)) : 0
    d(ink, -13, -5, 22, 5)
    d(wood[2], -12, -4, 20, 3)
    for (let v = 0; v < 12 - down; v += 3) d(v % 2 ? '#41234b' : '#6d3945', -9, -7 - v, 16 - v, 3)
    d(ink, -13, -19 + down, 20, 4)
    d(wood[3], -12, -18 + down, 18, 2)
    d(ink, 8, -6, 9, 4)
    d(brass[3], 9, -5, 7, 2)
    if (s.busy) for (let n = 0; n < 6; n++) d(n % 2 ? '#ffe29c' : '#ed965b', R(24 + n * 4 + 6 * S(n)), R(-10 - 46 * s.u - ((n * 13) % 22)), 2, 2) // prettier-ignore
  },
})

const fiddle = answers({
  layer: -2,
  word: 'touch',
  sound: 'fiddle',
  notes: [2, 0, 1, 3, 4, 3, 1, 0],
  high: 34,
  lasts: 0.8,
  shows({ d, disk }, s) {
    d(ink, -1, -62, 3, 26)
    d(wood[0], 0, -61, 1, 25)
    d(brass[3], -3, -61, 2, 2)
    d(brass[3], 2, -58, 2, 2)
    disk(ink, 0, -33, 6, 5)
    disk(ink, 0, -23, 8, 7)
    disk(wood[2], 0, -33, 5, 4)
    disk(wood[2], 0, -23, 7, 6)
    disk(wood[3], -2, -25, 3, 3)
    for (const u of [-4, 4]) d(ink, u, -27, 1, 5)
    const hum = sway(s, 1, 60)
    d('#f4e3d2', hum, -58, 1, 38)
  },
})

export const tower = [
  at(17, 72, { ...face, dx: 6 }),
  at(29, 72, locker),
  at(45, 72, locker),
  at(54, 72, vane),
  at(73, 73, trunk),
  at(98, 77, { ...plane, dx: 6 }),
  at(104, 77, measure),
  at(108, 77, nested),
  at(145, 75, barrel),
  at(149, 75, bellows),
  at(142, 75, fiddle),
]
