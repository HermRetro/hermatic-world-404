import { cream, ink, peach } from '../../../art/brush.js'
import { iron, ring, wheel, wood } from '../../kit/parts/rides/art.js'
import { still } from '../../kit/paint/decor.js'
import { dull, piece, plank } from './furnishings.js'
import { listening, pushed } from './passing.js'

// What was put down and not picked up again. Every one of these things belongs to somebody of whom one hears
// elsewhere in the mine, or to nobody.
const R = Math.round
const [violet, cyan, rose] = [
  ['#41306e', '#694aa0', '#d9b8f2'],
  ['#17415c', '#2f7f97', '#b6f2f5'],
  ['#8a4f86', '#c57aa8', '#ffd9e6'],
]

/** @param {any} b @param {number} x @param {number} y @param {number} r @param {string[]} tones */
function lump({ d, disk }, x, y, r, tones) {
  const [dark, face, light] = tones
  disk(ink, x, y - r, r + 1)
  disk(dark, x, y - r, r)
  disk(face, x - 1, y - r - 1, Math.max(1, r - 2))
  d(light, x - R(r / 2), y - R(1.6 * r), 2, 1)
}

/** The board of the first shift: strokes in fives, and under them one stroke that nobody has made five of. */
export const tally = piece(64, 50, (b) => {
  const { d } = b
  for (const x of [9, 51]) plank(b, x, 2, 4, 47, dull)
  plank(b, 1, 6, 62, 32, { ...dull, light: '#3f6a62', face: '#28494a', dark: '#1f3a3a' })
  plank(b, 1, 4, 62, 3)
  for (let row = 0; row < 3; row++)
    for (let n = 0; n < (row === 2 ? 2 : 4); n++) {
      const [x, y] = [7 + n * 14, 11 + row * 9]
      for (let k = 0; k < 4; k++) d('#d6c6d2', x + k * 2, y + ((k + n) % 2), 1, 5)
      b.line('#d6c6d2', x - 1, y + 4, x + 8, y + 1, 1)
    }
  d('#ffcc87', 37, 29, 1, 5)
  // The chalk lies on the ledge.
  plank(b, 6, 37, 52, 3)
  d(cream, 40, 36, 5, 2)
})

/** Two picks and a shovel lean on a rack, a coil of rope hangs on its end, and a helmet lies under it. */
export const tools = piece(58, 44, (b) => {
  const { d, line } = b
  for (const x of [3, 50]) plank(b, x, 8, 4, 36, dull)
  plank(b, 0, 12, 58, 4)
  const shaft = (x, X) => {
    line(ink, x, 42, X, 6, 5)
    line(wood.dark, x, 42, X, 6, 3)
    line(wood.light, x, 42, X, 6, 1)
  }
  shaft(12, 15)
  shaft(24, 25)
  shaft(38, 35)
  for (const x of [15, 25]) {
    for (let u = -9; u < 10; u++) {
      d(ink, x + u, 4 + R(u * u * 0.05), 1, 6)
      d(u < 0 ? iron.light : iron.face, x + u, 5 + R(u * u * 0.05), 1, 3)
    }
  }
  d(ink, 30, 0, 11, 12)
  d(iron.face, 31, 1, 9, 10)
  d(iron.light, 31, 1, 2, 10)
  for (const r of [7, 5]) ring(b, 50, 22, r, { light: '#ffcc87', face: '#c57351', dark: '#6d3945' }, 2)
  for (let n = 0; n < 6; n++) {
    const half = R(7 * Math.sqrt(1 - ((6 - n) / 7) ** 2))
    d(ink, 28 - half - 1, 36 + n, 2 * half + 2)
    d('#8a4650', 28 - half, 36 + n, 2 * half)
  }
  d(ink, 18, 41, 21, 3)
  d('#c57351', 19, 41, 19, 1)
})

/** What people bring to somebody who answers: candle ends, a cup, three coins on edge, a shoe. */
export const gifts = piece(74, 20, (b) => {
  const { d, disk } = b
  for (const [x, high] of [
    [4, 7],
    [11, 11],
    [66, 5],
  ]) {
    d(ink, x - 1, 19 - high, 6, high + 1)
    d('#d6c6d2', x, 20 - high, 4, high)
    d('#a98f9e', x + 3, 20 - high, 1, high)
    d(ink, x + 1, 17 - high, 1, 3)
  }
  d(ink, 20, 11, 10, 9)
  d('#4fb8c9', 21, 12, 8, 7)
  d('#b6f2f5', 21, 12, 1, 7)
  d(ink, 29, 13, 3, 5)
  for (const x of [38, 44, 49]) {
    disk(ink, x, 17, 3)
    disk('#ffcc87', x, 17, 2)
    d('#a85c50', x, 16, 1, 3)
  }
  d(ink, 53, 13, 6, 7)
  d(ink, 53, 15, 12, 5)
  d('#8a4650', 54, 14, 4, 5)
  d('#8a4650', 54, 16, 10, 3)
  d('#c57351', 54, 14, 4, 1)
  d(ink, 54, 18, 10, 1)
})

/** A wheelbarrow, put down with its load. The wheel has worn flat on one side. */
export const barrow = piece(56, 30, (b) => {
  const { d, line } = b
  line(ink, 2, 11, 40, 19, 5)
  line(wood.face, 2, 11, 40, 19, 3)
  for (const x of [15, 19]) {
    line(ink, x, 17, x - 3, 29, 4)
    line(wood.light, x, 17, x - 3, 28, 2)
  }
  for (let n = 0; n < 5; n++) lump(b, 17 + n * 6, 10 + (n % 2), 4 + (n % 3), n === 3 ? rose : violet)
  for (let n = 0; n < 12; n++) {
    d(ink, 12 + n, 8 + n, 32 - n * 1.2, 1)
    d(n < 2 ? wood.light : wood.dark, 13 + n, 8 + n, 30 - n * 1.2, 1)
  }
  wheel(b, 47, 23, 6, 0.5, iron, 4)
})

/** Where the pony stood: a rack with hay in it, a bucket, a collar on a peg. Its name was chalked up twice. */
export const stall = piece(118, 58, (b) => {
  const { d, line, rnd } = b
  for (const x of [4, 72, 110]) plank(b, x, 4, 5, 54, dull)
  plank(b, 0, 26, 78, 5, dull)
  plank(b, 0, 42, 78, 4, dull)
  plank(b, 0, 2, 118, 4)
  // Hay hangs out between the bars of the rack.
  for (let n = 0; n < 60; n++) {
    const x = 80 + 28 * rnd()
    line(
      ['#8a6a5a', '#cfa766', '#a45658'][n % 3],
      x,
      12 + 9 * rnd(),
      x + 6 * rnd() - 3,
      24 + 9 * rnd(),
      1,
    )
  }
  for (let x = 79; x < 110; x += 6) line(ink, x, 9, x + 3, 31, 2)
  for (let x = 79; x < 110; x += 6) d(wood.light, x + 1, 14, 1, 9)
  plank(b, 77, 8, 34, 3)
  plank(b, 77, 30, 34, 3)
  ring(b, 40, 17, 9, { light: '#c57351', face: '#8a4650', dark: '#5a3142' }, 4)
  d(ink, 38, 5, 4, 5)
  d(ink, 50, 44, 17, 14)
  d(iron.dark, 51, 45, 15, 12)
  d(iron.face, 51, 45, 6, 12)
  d(iron.light, 51, 45, 15, 1)
  for (const [x, y] of [
    [11, 32],
    [27, 34],
  ])
    for (let n = 0; n < 4; n++) d('#8d86a8', x + n * 3, y + (n % 2) * 2, 2, 4)
  for (let n = 0; n < 30; n++) d(n % 2 ? '#8a6a5a' : '#cfa766', 74 + 40 * rnd(), 55 + 3 * rnd(), 5, 1)
})

/** The pole with which lamps are lowered into deep water, a crate of glasses in straw, and a towel. */
export const changer = piece(78, 74, (b) => {
  const { d, line, rnd } = b
  // It leans in the corner of the crate; its hook is above her head.
  line(ink, 14, 73, 36, 6, 5)
  line(wood.dark, 14, 73, 36, 6, 3)
  line(wood.light, 14, 73, 36, 6, 1)
  for (let n = 0; n < 16; n++) {
    const a = 2.6 + n * 0.28
    d(ink, 40 + 6 * Math.cos(a) - 1, 7 + 6 * Math.sin(a) - 1, 4, 4)
    d(iron.light, 40 + 6 * Math.cos(a), 7 + 6 * Math.sin(a), 2, 2)
  }
  plank(b, 26, 52, 46, 21)
  plank(b, 26, 61, 46, 2, dull)
  for (const x of [28, 67]) plank(b, x, 51, 3, 22, dull)
  for (let n = 0; n < 34; n++) d(n % 2 ? '#cfa766' : '#8a6a5a', 27 + 42 * rnd(), 48 + 5 * rnd(), 5, 1)
  for (const [x, lit] of [
    [33, 0],
    [45, 1],
    [57, 0],
  ]) {
    d(ink, x - 1, 40, 9, 12)
    d(lit ? '#ffcc87' : '#4d8f96', x, 41, 7, 10)
    d(lit ? '#fff3bb' : '#b6f2f5', x + 1, 42, 1, 7)
    d(iron.face, x + 1, 39, 5, 2)
  }
  d(ink, 60, 52, 12, 15)
  d('#d6c6d2', 61, 52, 10, 13)
  d('#a45658', 61, 60, 10, 2)
})

/** Rails on sleepers, straight at the rock as if there were none. They go on from the loose end that can be tapped. */
export const rails = piece(74, 16, (b) => {
  const { d } = b
  for (let x = 8; x < 72; x += 15) plank(b, x, 14, 8, 2, dull)
  d(ink, 0, 10, 74, 4)
  d(iron.face, 0, 11, 74, 2)
  d(iron.light, 0, 11, 6, 1)
  // Bright where something has gone over it not long ago.
  d(peach, 6, 11, 68, 1)
})

// What a very long animal has pushed before it for years, up to the end of its way. It has been sorted.
const pushedUp = still(64, 32, (b) => {
  const { d } = b
  const stones = [
    { x: 9, y: 32, r: 5, tones: cyan },
    { x: 20, y: 32, r: 7, tones: violet },
    { x: 32, y: 32, r: 6, tones: rose },
    { x: 45, y: 32, r: 9, tones: violet },
    { x: 57, y: 32, r: 6, tones: cyan },
    { x: 15, y: 23, r: 5, tones: violet },
    { x: 27, y: 21, r: 5, tones: violet },
    { x: 38, y: 18, r: 5, tones: rose },
  ]
  for (const { x, y, r, tones } of stones) lump(b, x, y, r, tones)
  // A boot, a bent spoon, and the lid of a tin.
  d(ink, 45, 3, 8, 11)
  d(ink, 45, 9, 14, 6)
  d('#8a4650', 46, 4, 6, 10)
  d('#8a4650', 46, 10, 12, 4)
  d('#c57351', 46, 4, 6, 1)
  d(iron.light, 4, 17, 1, 8)
  d(iron.light, 3, 15, 3, 3)
})
const heapKind = {
  ...listening,
  layer: -2,
  hear(it, w) {
    it.reached = w.time
    w.noise('rubble', it.x, it.y, { range: 260, volume: 0.4 })
  },
  paint(it, b, w) {
    pushedUp(b.ctx, it.x, it.y - Math.abs(R(pushed(it, w, 1.4, 0.8))))
  },
}
/** It rattles at every sound that gets so far. */
export const heap = (options) => ({ kind: heapKind, w: 64, h: 32, ...options })

// From the hooks of the pit props: what the loads used to brush.
const things = [
  // A feed bag, still in the shape of a nose.
  still(20, 24, ({ d }) => {
    for (let n = 0; n < 20; n++) {
      const half = 8 - Math.abs(n - 9) * 0.35
      d(ink, 10 - half - 1, 3 + n, 2 * half + 2)
      d('#8a6a5a', 10 - half, 3 + n, 2 * half)
      d('#cfa766', 10 - half, 3 + n, 3)
    }
    d(ink, 3, 0, 1, 6)
    d(ink, 16, 0, 1, 6)
  }),
  // A dead lamp.
  still(16, 24, ({ d }) => {
    d(ink, 3, 4, 10, 18)
    d(iron.face, 4, 5, 8, 3)
    d('#1c2040', 5, 9, 6, 8)
    d('#3a3656', 5, 9, 2, 8)
    d(iron.dark, 4, 18, 8, 3)
    d(ink, 7, 0, 2, 5)
  }),
  // One shoe of a pony.
  still(18, 20, (b) => {
    for (let n = 0; n < 22; n++) {
      const a = -0.9 + n * 0.235
      b.d(ink, 9 + 6 * Math.cos(a) - 2, 11 + 7 * Math.sin(a) - 2, 5, 5)
    }
    for (let n = 0; n < 22; n++) {
      const a = -0.9 + n * 0.235
      b.d(n < 9 ? iron.face : iron.light, 9 + 6 * Math.cos(a) - 1, 11 + 7 * Math.sin(a) - 1, 3, 3)
    }
    b.d(ink, 8, 0, 2, 5)
  }),
]
const hangs = {
  ...listening,
  layer: -5,
  hear(it, w) {
    if (w.time - it.reached > 1) w.noise('chain', it.x, it.y, { range: 240, volume: 0.35 })
    it.reached = w.time
  },
  paint(it, b, w) {
    const u = R(pushed(it, w, 5, 3.4))
    const [x, top, long] = [R(it.x), R(it.y - it.h), it.h - 22]
    for (let n = 0; n < long; n += 4) {
      const v = x + R((u * n) / it.h)
      b.d(ink, v - 1, top + n, 4, 4)
      b.d(n % 8 ? iron.face : iron.light, v, top + n, 2, 3)
    }
    things[it.what](b.ctx, x + u, it.y + 1)
  },
}
/**
 * On a chain from the hook of a pit prop. `what` is 0 the feed bag, 1 a dead lamp, 2 a shoe.
 * @param {{ what?: number, long?: number, [more: string]: any }} [options]
 */
export const dangling = ({ what = 0, long = 40, ...more } = {}) => ({
  kind: hangs,
  what,
  w: 18,
  h: long,
  free: true,
  ...more,
})
