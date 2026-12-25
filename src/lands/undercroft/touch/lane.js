import { at } from '../../kit/place.js'
import { answers, sway } from '../parts/answers.js'
import { brass, dim, ink, iron, slab } from '../furniture/piece.js'

// What answers in the bath, along the lane, in the kitchen of Number 9 and in the lamp shop.

const R = Math.round
const S = Math.sin

// The bath

const shower = answers({
  layer: -1,
  word: 'pull',
  sound: ['chain', 'pour'],
  high: 34,
  lasts: 2.2,
  goes(it, w) {
    if (it.poured !== it.hit && w.time - it.hit < 1) {
      it.poured = it.hit
      w.noise('water', it.x, it.y - 60)
    }
  },
  shows({ d }, s) {
    // The rose grows out of the wall, and it still has some.
    d(ink, -14, -74, 16, 5)
    d(iron[3], -13, -73, 14, 2)
    d(ink, -19, -72, 11, 8)
    d(brass[3], -18, -71, 9, 3)
    d(brass[1], -18, -68, 9, 2)
    const down = s.busy ? R(4 * S(Math.min(1, s.u * 3) * Math.PI)) : 0
    for (let v = -69; v < -32; v += 3) d(v % 2 ? iron[4] : iron[2], 0, v + down, 1, 2)
    d(ink, -2, -33 + down, 5, 6)
    d('#f4e3d2', -1, -32 + down, 3, 4)
    if (!s.busy) return
    for (let n = 0; n < 9; n++) {
      const fall = s.still ? n / 9 : (s.age * 2.2 + n * 0.37) % 1
      if (s.u > 0.7 && n % 3) continue
      d(n % 2 ? '#a5f3ee' : '#6fb7c6', -18 + n, R(-64 + 64 * fall), 1, 4)
    }
  },
})

// The lane

// Three bottles, filled as high as three notes.
const bottles = answers({
  word: 'tap',
  sound: 'glass-note',
  notes: [4, 2, 3, 1, 2, 0],
  high: 14,
  w: 24,
  lasts: 0.7,
  shows({ d }, s) {
    slab({ d }, -14, -5, 28, 5, dim)
    for (const [n, full] of [9, 6, 3].entries()) {
      const hop = s.busy && [2, 1, 2, 0, 1, 0][(s.it.n - 1) % 6] === 2 - n ? sway(s, 1, 40) : 0
      const x = -11 + n * 8 + hop
      d(ink, x, -20, 6, 16)
      d('#6c7ba0', x + 1, -15, 4, 10)
      d('#6c7ba0', x + 2, -19, 2, 5)
      d('#f4e3d2', x + 1, -5 - full, 4, full)
      d('#cfe6ee', x + 1, -14, 1, 6)
    }
  },
})

const pipe = answers({
  layer: -1,
  word: 'listen',
  sound: ['drip', 'plip', 'hum'],
  high: 30,
  lasts: 2.5,
  goes(it, w) {
    const beat = Math.floor((w.time - it.hit) / 0.3)
    if (beat > 0 && beat < 8 && beat !== it.beat && [0, 1, 1, 0, 1, 0, 1, 1][beat])
      w.noise(beat % 3 ? 'plip' : 'drip', it.x, it.y - 20, { pitch: 0.6 + (beat % 4) * 0.1 })
    it.beat = beat
  },
  shows({ d }, s) {
    // A gutter that ends here, and has a tune for whoever has time.
    d(ink, -4, -84, 9, 66)
    d(iron[1], -3, -84, 7, 65)
    d(iron[3], -3, -84, 1, 65)
    for (const v of [-70, -44]) d(iron[2], -5, v, 11, 3)
    d(ink, -9, -21, 14, 7)
    d(iron[2], -8, -20, 12, 4)
    d(ink, -9, -2, 14, 2)
    d('#6fb7c6', -7, -2, 9)
    if (!s.busy) return
    const v = s.still ? 0.5 : (s.age / 0.3) % 1
    d('#a5f3ee', -7, R(-14 + 12 * v), 1, 2)
  },
})

const cobble = answers({
  word: 'poke',
  sound: ['stone', 'chew', 'stone'],
  high: 4,
  lasts: 2.2,
  busy: true,
  shows({ d, disk }, s) {
    // One of the stones is somebody's hat.
    const up = s.busy ? (s.still ? 6 : R(9 * S(Math.min(1, s.u * 1.3) * Math.PI))) : 0
    if (up > 2) {
      disk(ink, 0, -up + 2, 6, 5)
      disk('#5a4a5e', 0, -up + 2, 5, 4)
      d('#e8a0a0', 4, -up + 1, 3, 2)
      d('#fff3bb', 0, -up)
      d('#fff3bb', 3, -up)
    }
    d(ink, -8, -4 - up, 17, 5)
    d('#5d5680', -7, -4 - up, 15, 3)
    d('#857a9f', -6, -4 - up, 12)
  },
})

// The kitchen

// The lamp shop. None of them is for sale before it burns, and none of them burns for long.
const sample = (color, light, kind) =>
  answers({
    word: 'light',
    sound: ['flare', 'fizzle'],
    high: 24,
    stays: true,
    glow: { radius: 56, color: light },
    goes(it, w) {
      if (!it.up || w.time - it.hit < 6) return
      it.up = false
      it.n++
      w.noise('fizzle', it.x, it.y - 24)
      w.puff({
        x: it.x,
        y: it.y - 32,
        count: 4,
        vy: -16,
        spread: 6,
        life: 1.2,
        colors: ['#8d82a6', '#675d85'],
      })
    },
    shows({ d, disk }, s) {
      const on = s.it.open > 0.5
      const warm = on ? color : '#34345c'
      d(ink, -7, -3, 14, 3)
      d(brass[2], -6, -2, 12, 1)
      d(ink, -2, -16, 4, 14)
      d(brass[1], -1, -16, 2, 14)
      if (kind) {
        disk(ink, 0, -23, 8)
        disk(warm, 0, -23, 7)
        if (on) disk('#fff3bb', 0, -22, 3)
      } else {
        for (let v = 0; v < 14; v++) {
          const half = 4 + (v >> 1)
          d(ink, -half - 1, -31 + v, 2 * half + 2)
          d(v % 5 === 4 && !on ? '#2b2549' : warm, -half, -31 + v, 2 * half)
        }
        if (on) d('#fff3bb', -4, -19, 8)
      }
      // In one of them there was already somebody.
      if (!on || !kind) return
      const a = s.still ? 1 : s.t * 4
      d('#fff3bb', R(13 * Math.cos(a)), R(-24 + 7 * S(a * 1.4)), 2, 2)
    },
  })

const counterBell = answers({
  word: 'ring',
  sound: ['handbell', 'triangle'],
  high: 30,
  lasts: 2.2,
  shows({ d, disk }, s) {
    d(ink, -5, -28, 11, 2)
    disk(ink, 0, -29, 5, 4)
    disk(brass[3], 0, -29, 4, 3)
    d(brass[4], -2, -32, 2)
    d(ink, 0, -34 + (s.age < 0.15 ? 1 : 0), 1, 2)
    if (!s.busy || s.age < 0.4) return
    // All the shades nod, for that is a customer.
    for (const [n, u] of [-34, -12, 40, 58].entries()) d('#8d82a6', u, -47 + sway(s, 2, 8 + n), 8, 1)
  },
})

export const lane = [
  at(8, 46, shower),
  at(81, 55, cobble),
  at(106, 55, pipe),
  at(115, 55, bottles),
  at(130, 55, counterBell),
  at(137, 55, sample('#ff9a7a', 0xff9a7a, 1)),
  at(141, 55, sample('#8fe3d0', 0x8fe3d0, 0)),
  at(146, 55, { ...sample('#c9a0ff', 0xc9a0ff, 0), dx: -10 }),
]
