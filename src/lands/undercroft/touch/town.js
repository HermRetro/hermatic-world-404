import { at } from '../../kit/place.js'
import { answers, sway } from '../parts/answers.js'
import { brass, dim, ink, iron, slab, wood } from '../furniture/piece.js'

// What answers at the gate, in the hall, in the post office and in the theatre.

const R = Math.round
const S = Math.sin
const dust = {
  count: 9,
  spread: 40,
  vy: 8,
  gravity: 40,
  life: 1.2,
  colors: ['#8d82a6', '#675d85', '#4a4368'],
}

// West Gate

// What one had to pay to come in. It always gave change.
const toll = answers({
  word: 'press',
  sound: ['switch', 'coin'],
  high: 30,
  lasts: 1.5,
  busy: true,
  shows({ d, disk }, s) {
    d(ink, -4, -24, 8, 24)
    d(iron[1], -3, -24, 6, 23)
    slab({ d }, -8, -40, 16, 17, iron)
    d(ink, -5, -35, 10, 3)
    d(brass[3], 3, -30 + (s.age < 0.2 ? 1 : 0), 3, 3)
    d(ink, -6, -26, 8, 3)
    if (!s.busy) return
    // The same penny. It goes out at the front and in again behind.
    const far = s.still ? 14 : R(26 * S(s.u * Math.PI))
    disk(ink, -9 - far, -4, 4)
    disk(brass[3], -9 - far, -4, 3)
    d(brass[4], -10 - far, -6 + (R(s.age * 12) % 3), 2)
  },
})

const chain = answers({
  word: 'pull',
  sound: ['chain', 'creak'],
  high: 26,
  shows({ d }, s) {
    const down = s.busy && !s.still ? R(6 * S(Math.min(1, s.u * 1.4) * Math.PI)) : 0
    for (let v = -112; v < -20; v += 4) d(v % 8 ? iron[2] : iron[4], 0, v + down, 2, 3)
    d(ink, -4, -21 + down, 10, 8)
    d(brass[3], -3, -20 + down, 8, 6)
    d(ink, -1, -18 + down, 4, 3)
  },
  then: (it, w) => w.puff({ x: it.x - 18, y: it.y - 70, ...dust }),
})

const pot = answers({
  word: 'look',
  sound: ['clank', 'bubble', 'clank', 'plop'],
  high: 18,
  stays: true,
  shows({ d, disk }, s) {
    for (const u of [-9, 7]) d(ink, u, -4, 3, 4)
    disk(ink, 0, -11, 11, 9)
    disk(iron[1], 0, -11, 10, 8)
    d(iron[3], -7, -15, 2, 7)
    const { open } = s.it
    if (open > 0.4) {
      d('#8a4a5b', -8, -18, 17, 2)
      // A potato looks out, and thinks better of it.
      const up = s.still ? 2 : R(2 + 2 * S(s.t * 1.7))
      disk('#c98a5b', 1, -18 - up, 4, 3)
      for (const u of [-1, 2]) d(ink, u, -19 - up)
    }
    const v = R(-20 - 10 * open)
    const lean = R(9 * open)
    d(ink, -11 + lean, v, 23, 4)
    d(iron[2], -10 + lean, v + 1, 21, 2)
    d(ink, -1 + lean, v - 2, 4, 2)
  },
})

// The hall

const wardrobe = answers({
  word: 'knock',
  sound: 'knock',
  high: 4,
  w: 40,
  lasts: 2.4,
  busy: true,
  goes(it, w) {
    const age = w.time - it.hit
    if (age < 1 || age > 2 || it.said === it.hit) return
    it.said = it.hit
    w.noise(it.n % 3 ? 'muffled' : 'sneeze', it.x, it.y + 20)
  },
  shows({ d }, s) {
    if (!s.busy || s.age < 1) return
    // The sleeve that looked out feels for the doorknob.
    const v = R(5 * S(Math.min(1, (s.age - 1) / 0.6) * Math.PI))
    d('#5f7478', 0, 37, 5, 14 + v)
    d('#7f9a98', 0, 37, 1, 14 + v)
    d('#ffcc87', 1, 50 + v, 3, 3)
  },
})

const curtain = answers({
  word: 'knock',
  sound: ['glass', 'cloth'],
  high: -24,
  w: 34,
  lasts: 2.6,
  shows({ d, disk }, s) {
    if (!s.busy) return
    // Somebody lifts it with one finger, and lets it fall.
    const up = s.still ? 5 : R(6 * S(s.u * Math.PI))
    d('#4b2338', -5, 20, 4 + up, 24)
    disk('#4b2338', 1, 27, 1 + (up >> 1), up)
    if (up > 3 && s.age % 1.4 < 1.2) d('#fff3bb', 1, 26, 1, 2)
  },
})

const round = answers({
  word: 'tap',
  sound: ['glass', 'switch'],
  high: -20,
  w: 40,
  stays: true,
  shows({ d, disk }, s) {
    if (s.it.open < 0.5) return
    disk('#1c1934', 0, 24, 7)
    d('#34345c', -3, 20, 3, 5)
    d(ink, 0, 16, 1, 16)
    d(ink, -8, 24, 16, 1)
  },
})

const flowers = answers({
  sound: ['rustle', 'bee', 'rustle'],
  high: -6,
  w: 40,
  lasts: 2.2,
  puff: { count: 7, spread: 30, vy: 6, gravity: 30, life: 1.5, colors: ['#ff8a7a', '#b8645f'] },
  shows({ d }, s) {
    if (!s.busy || s.it.n % 2) return
    const a = s.still ? 1 : s.age * 5
    const [x, y] = [R(16 * Math.cos(a)), R(-6 + 5 * S(a * 1.7))]
    d(ink, x - 2, y, 5, 3)
    d('#efa855', x - 1, y + 1, 3)
    d('#dff7ee', x - 1, y - 2, 3, 2)
  },
})

// The post office

// Whoever was here once had a number and waited for it.
const tickets = answers({
  word: 'pull',
  sound: ['punch', 'paper'],
  high: 32,
  lasts: 3,
  shows({ d }, s) {
    d(ink, -3, -26, 6, 26)
    d(iron[2], -2, -26, 4, 25)
    slab({ d }, -9, -42, 18, 17, ['', '#6d3945', '#8a4a5b', '#b8645f'])
    d(ink, -5, -30, 10, 2)
    if (!s.busy) return
    // It sticks out its tongue, and takes it in again.
    const long = s.still ? 9 : R(14 * Math.min(1, s.u * 5) * Math.min(1, (1 - s.u) * 2.4))
    d('#f4e3d2', -4, -29, 8, long)
    for (let v = 2; v < long - 1; v += 3) d('#a9a0bd', -2, -29 + v, 4)
  },
})

const sack = answers({
  word: 'poke',
  sound: ['muffled', 'muffled', 'mouse'],
  high: 14,
  w: 22,
  lasts: 1.8,
  busy: true,
  shows({ d, disk }, s) {
    disk(ink, 0, -10, 12, 10)
    d(ink, -12, -9, 25, 9)
    disk('#6f5a63', 0, -10, 11, 9)
    d('#6f5a63', -11, -9, 23, 8)
    d('#8d7480', -8, -16, 3, 11)
    d(ink, -5, -23, 11, 5)
    d('#8d7480', -4, -22, 9, 3)
    d('#b8645f', -5, -19, 11, 2)
    if (!s.busy) return
    // Whatever is in it pokes back.
    const out = s.still ? 4 : R(5 * Math.max(0, S(s.u * 9.4)))
    if (out) {
      d(ink, -13 - out, -12, out + 3, 7)
      d('#8d7480', -12 - out, -11, out + 2, 5)
    }
  },
})

const scales = answers({
  word: 'press',
  sound: ['brass', 'spring'],
  high: 26,
  lasts: 2,
  shows({ d, line }, s) {
    const down = s.busy ? (s.still ? 3 : R(6 * Math.cos(s.age * 9) * (1 - s.u))) : 0
    d(ink, -9, -16, 18, 16)
    slab({ d }, -8, -15, 16, 14, iron)
    d('#f4e3d2', -5, -13, 10, 8)
    line('#8a4a5b', 0, -6, -down, -12)
    d(ink, -1, -20, 3, 5)
    d(ink, -10, -23 + Math.max(0, down), 21, 4)
    d(brass[3], -9, -22 + Math.max(0, down), 19, 2)
  },
})

// The theatre

const cloaks = answers({
  word: 'ring',
  sound: 'handbell',
  high: 26,
  lasts: 2.4,
  shows({ d }, s) {
    slab({ d }, -14, -22, 28, 22, wood)
    d(ink, -15, -25, 30, 4)
    d(wood[3], -14, -24, 28, 2)
    d(ink, -4, -30, 9, 6)
    d(brass[3], -3, -29, 7, 4)
    d(brass[4], -2, -29, 2, 2)
    d(ink, 0, -32 + (s.age < 0.15 ? 1 : 0), 1, 2)
    // Hangers behind it. One of them comes, and nobody hangs on it.
    const far = s.busy ? (s.still ? 8 : R(16 * S(s.u * Math.PI))) : 0
    d(iron[2], -20, -62, 40, 2)
    for (const [n, u] of [-15, -8, 12].entries()) {
      const x = u + (n === 2 ? -far : 0)
      d('#a9a0bd', x, -60, 1, 4)
      d(wood[3], x - 4, -56, 9, 1)
      d(wood[2], x - 5, -55, 11, 1)
    }
  },
})

const glasses = answers({
  word: 'look',
  sound: ['chain', 'noticed'],
  high: 28,
  lasts: 2.6,
  shows({ d, disk }, s) {
    d(ink, -2, -26, 5, 26)
    d(brass[1], -1, -25, 3, 24)
    d(ink, -5, -3, 11, 3)
    const lean = sway(s, 2, 9)
    for (const u of [-5, 4]) {
      disk(ink, u + lean, -31, 5)
      disk(brass[2], u + lean, -31, 4)
      disk('#1c1934', u + lean, -31, 3)
      // Somebody looks in at the other end.
      if (s.busy && s.age > 0.4 && s.age % 1.3 < 1.1) {
        disk('#f4e3d2', u + lean, -31, 3, 2)
        d(ink, u + lean + (s.age > 1.4 ? 1 : -1), -32, 2, 3)
      }
    }
    d(brass[3], -1 + lean, -32, 3, 2)
  },
})

const thunder = answers({
  layer: -1,
  word: 'shake',
  sound: 'thunder',
  high: 40,
  lasts: 1.8,
  shows({ d }, s) {
    d(ink, -12, -76, 25, 4)
    d(wood[2], -11, -75, 23, 2)
    for (let v = 0; v < 50; v++) {
      const u = s.busy && !s.still ? R(3 * S(v * 0.24 - s.age * 26) * (1 - s.u) * (v / 50)) : 0
      d(ink, -9 + u, -72 + v, 19)
      d((v + u) % 13 < 3 ? iron[4] : iron[2], -8 + u, -72 + v, 17)
    }
    for (const u of [-7, 6]) d(ink, u, -25, 3, 5)
  },
})

const seat = answers({
  word: 'press',
  sound: ['creak', 'flap'],
  high: 12,
  stays: true,
  shows({ d }, s) {
    // A folding seat that prefers to be folded.
    const low = s.it.open
    d(ink, -7, -28, 14, 28)
    d('#6b3346', -6, -27, 12, 20)
    d('#8a4a5b', -5, -26, 9, 17)
    d('#e0a052', -6, -28, 12)
    d(ink, -8, -14 + R(4 * low), 16, 5)
    d('#a9626a', -7, -13 + R(4 * low), 14, 3)
    for (const u of [-6, 4]) d(dim[1], u, -7, 2, 7)
  },
  goes(it, w) {
    if (!it.up || w.time - it.hit < 1.6) return
    it.up = false
    w.noise('flap', it.x, it.y - 12)
  },
})

export const town = [
  at(19, 35, toll),
  at(26, 35, { ...chain, dx: 4 }),
  at(11, 35, pot),
  at(57, 49, { ...wardrobe, dx: 8 }),
  at(68, 43, { ...curtain, dx: 4 }),
  at(63, 46, { ...round, dx: 8 }),
  at(73, 37, flowers),
  at(82, 35, tickets),
  at(86, 35, sack),
  at(97, 35, scales),
  at(121, 35, cloaks),
  at(127, 35, glasses),
  at(133, 35, seat),
  at(157, 32, thunder),
]
