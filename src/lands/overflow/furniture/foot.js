import { at } from '../../kit/place.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { figure } from '../look/digits.js'
import { boat } from './boat.js'
import { brass, cloth, cream, ink, iron, peach, piece, slab, wood } from './piece.js'

const R = Math.round

// The clock of the hall, larger than it need be. It has stopped, or it is right.
const clock = piece(
  64,
  78,
  (b) => {
    b.d(ink, 31, 0, 3, 16)
    b.d(brass.face, 32, 0, 1, 16)
    b.disk(ink, 32, 44, 31)
    b.disk(brass.face, 32, 44, 30)
    b.disk(brass.light, 31, 43, 28)
    b.disk(brass.dark, 32, 44, 27)
    b.disk('#e9dcc8', 32, 44, 25)
    b.disk(cream, 31, 42, 22)
    for (let n = 0; n < 12; n++) {
      const [c, s] = [Math.cos((n * Math.PI) / 6), Math.sin((n * Math.PI) / 6)]
      const wide = n % 3 ? 1 : 3
      b.d('#3a3656', R(32 + 21 * c - wide / 2), R(44 + 21 * s - wide / 2), wide, wide)
    }
    // Four minutes past four.
    b.line('#3a3656', 32, 44, 44, 52, 3)
    b.line('#3a3656', 32, 44, 39, 27, 2)
    b.disk(cloth.face, 32, 44, 2)
  },
  { light: { y: -34, radius: 76, color: 0xffe0a0, power: 0.55 }, layer: -6 },
)

// Rope on brass posts, for people who like to know where to stand.
const queue = piece(
  91,
  28,
  (b, w, h) => {
    for (let n = 0; n < 3; n++) {
      const x = 4 + n * 41
      if (n < 2)
        for (let u = 0; u < 41; u++) {
          const y = 8 + R(9 * Math.sin((u / 41) * Math.PI))
          b.d(ink, x + u, y - 1, 1, 5)
          b.d(cloth.face, x + u, y, 1, 3)
          b.d(u % 4 ? cloth.light : cloth.dark, x + u, y, 1, 1)
        }
    }
    for (let n = 0; n < 3; n++) {
      const x = 4 + n * 41
      b.d(ink, x - 2, 5, 5, h - 6)
      b.d(brass.face, x - 1, 5, 3, h - 6)
      b.d(brass.light, x - 1, 5, 1, h - 6)
      b.disk(ink, x, 4, 4)
      b.disk(brass.light, x, 4, 2)
      b.d(ink, x - 5, h - 3, 11, 3)
      b.d(brass.face, x - 4, h - 3, 9, 1)
    }
  },
  { layer: -3 },
)

// The ladder of the man who used to change the digits, and the cloth he did it with.
const steps = piece(38, 74, (b, w, h) => {
  b.line(ink, 27, 2, 36, h - 2, 4)
  b.line(wood.face, 28, 2, 37, h - 2, 2)
  b.line(ink, 14, 0, 2, h - 3, 5)
  b.line(ink, 26, 0, 22, h - 3, 5)
  b.line(wood.light, 15, 0, 3, h - 3, 2)
  b.line(wood.light, 27, 0, 23, h - 3, 2)
  for (let v = 11; v < h - 6; v += 12) {
    b.d(ink, 13 - v * 0.17, v, 14 + v * 0.1, 5)
    b.d(wood.face, 14 - v * 0.17, v + 1, 12 + v * 0.1, 3)
    b.d(cream, 14 - v * 0.17, v + 1, 12 + v * 0.1, 1)
  }
  b.d(ink, 10, 0, 20, 4)
  b.d(wood.light, 11, 1, 18, 2)
  b.d(ink, 15, 3, 10, 13)
  b.d('#c4d3e4', 16, 3, 8, 12)
  b.d('#e4f0f5', 16, 3, 3, 12)
  b.d(cloth.face, 16, 12, 8, 1)
})

// A window with a shutter that was let down a long time ago, and the bell one rang for somebody.
const shutter = piece(
  70,
  62,
  (b, w, h) => {
    b.d(ink, 3, 0, w - 6, h - 9)
    b.d(brass.dark, 4, 1, w - 8, h - 11)
    b.d(brass.light, 4, 1, w - 8, 1)
    b.d(ink, 8, 5, w - 16, h - 17)
    for (let v = 6; v < h - 15; v += 5) {
      b.d('#6f5a72', 9, v, w - 18, 4)
      b.d('#8f7a90', 9, v, w - 18, 1)
    }
    // It does not close altogether: there is light behind it.
    b.d(peach, 9, h - 14, w - 18, 2)
    slab(b, 0, h - 11, w, 6, wood)
    b.d(ink, 6, h - 5, 6, 5)
    b.d(ink, w - 12, h - 5, 6, 5)
    b.d(ink, 47, h - 16, 9, 5)
    b.d(brass.light, 48, h - 15, 7, 3)
    b.d(brass.light, 51, h - 17, 1, 1)
  },
  { light: { y: -14, radius: 40, color: 0xffc46f, power: 0.55 }, layer: -6 },
)

// Digits that were taken out: nobody throws a good seven away.
const spares = piece(74, 52, (b, w, h) => {
  for (const [x, y, name] of /** @type {[number, number, number][]} */ ([
    [2, 6, 7],
    [24, 2, 2],
    [44, 10, 9],
  ])) {
    b.d(ink, x, y, 28, h - y)
    b.d('#242644', x + 1, y + 1, 26, h - y - 1)
    b.d('#605878', x + 1, y + 1, 26, 1)
    b.d('#605878', x + 1, y + 1, 1, h - y - 1)
    figure(name).forEach((row, j) =>
      [...row].forEach((sign, i) => sign === '#' && b.d('#a9a2c0', x + 7 + i * 2, y + 9 + j * 2, 2, 2)),
    )
    b.d(ink, x + 1, y + R((h - y) / 2), 26, 1)
  }
  slab(b, 0, h - 5, w, 5, wood)
})

// Broom, bucket and oil can, for what keeps clacking overhead.
const tools = piece(52, 60, (b, w, h) => {
  b.line(ink, 9, 0, 15, h - 13, 3)
  b.line(wood.light, 10, 0, 16, h - 13, 1)
  b.d(ink, 8, h - 14, 16, 14)
  for (let u = 0; u < 14; u += 2) b.d(u % 4 ? '#d49a5f' : peach, 9 + u, h - 12, 1, 11)
  b.d(cloth.face, 9, h - 13, 14, 2)
  b.d(ink, 31, h - 13, 15, 13)
  b.d(iron.face, 32, h - 12, 13, 11)
  b.d(iron.light, 32, h - 12, 3, 11)
  b.line(ink, 38, h - 14, 49, h - 27, 3)
  b.line(iron.light, 39, h - 14, 50, h - 27, 1)
  b.d(ink, 34, h - 17, 8, 5)
  b.d(iron.light, 35, h - 16, 6, 1)
})

// A life ring on a post, beside a sea of twelve squares.
const ring = piece(34, 58, (b, w, h) => {
  slab(b, 14, 6, 6, h - 6, wood)
  b.d(ink, 9, 3, 16, 5)
  b.d(wood.light, 10, 4, 14, 2)
  const [x, y] = [17, 25]
  for (let n = 0; n < 240; n++) {
    const a = (n / 120) * Math.PI
    b.d(ink, x + 13 * Math.cos(a) - 2, y + 13 * Math.sin(a) - 2, 6, 6)
  }
  for (let n = 0; n < 240; n++) {
    const a = (n / 120) * Math.PI
    b.d(n % 60 < 18 ? '#c8504a' : '#e4f0f5', x + 13 * Math.cos(a) - 1, y + 13 * Math.sin(a) - 1, 4, 4)
  }
  b.line(ink, 8, 34, 5, 48, 1)
})

export const foot = [
  at(54, 62, { ...clock, free: true, dx: 0 }),
  at(72, 66, { ...queue, dx: 8 }),
  at(42, 66, { ...steps, dx: -2 }),
  at(66, 63, { ...shutter, free: true, dy: 16 }),
  at(58, 75, { ...spares, dx: 0 }),
  at(52, 75, tools),
  at(49, 60, lamp({ look: 'lantern', cord: 30 })),

  at(89, 73, { ...ring, dx: 14 }),
  at(107, 74, boat({ id: 'half-boat' })),
]
