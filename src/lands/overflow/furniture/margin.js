import { at } from '../../kit/place.js'
import { cloth, cream, ink, iron, peach, piece, slab, wood } from './piece.js'
import { sunken } from './sunken.js'

const R = Math.round

// Half a bedroom. It was cut clean through, and where the cut goes one sees what beds are made of.
const bed = piece(84, 46, (b, w, h) => {
  // The head of it, with a knob.
  slab(b, 0, 6, 7, h - 6, wood)
  b.disk(ink, 3, 4, 4)
  b.disk(wood.light, 3, 4, 2)
  slab(b, 5, h - 20, w - 9, 8, wood)
  slab(b, w - 14, h - 13, 6, 13, wood)
  // Mattress, sheet, pillow and a blanket somebody has thrown back.
  b.d(ink, 7, h - 31, w - 11, 12)
  b.d('#a9bfd6', 8, h - 30, w - 13, 10)
  b.d('#e4f0f5', 8, h - 30, w - 13, 3)
  for (let u = 13; u < w - 8; u += 9) b.d('#6f86ad', u, h - 25, 2, 4)
  b.d(ink, 9, h - 40, 23, 11)
  b.d('#c4d3e4', 10, h - 39, 21, 9)
  b.d('#ffffff', 11, h - 39, 18, 3)
  b.d('#a9bfd6', 17, h - 35, 9, 2)
  for (let u = 0; u < w - 42; u++) {
    const v = R(3 * Math.sin(u * 0.19)) + (u < 6 ? 3 - u / 2 : 0)
    b.d(ink, 36 + u, h - 35 + v, 1, 18)
    b.d(u % 12 < 6 ? cloth.face : '#7a4f78', 36 + u, h - 34 + v, 1, 16)
    b.d(cloth.light, 36 + u, h - 34 + v, 1, 2)
  }
  // The cut: straight through wood, wool and three springs.
  b.d(cream, w - 5, h - 36, 1, 25)
  for (const v of [h - 29, h - 24])
    for (let n = 0; n < 3; n++) b.d(ink, w - 4 + (n % 2), v + n * 2, 3, 1)
})

// What was on the wall over it, and the half of a lamp that still has its half of the light.
const above = piece(
  62,
  40,
  (b, w, h) => {
    b.d(ink, 6, 2, 28, 24)
    b.d(wood.light, 7, 3, 26, 22)
    b.d('#4f6a94', 10, 6, 20, 16)
    b.d('#8fb4c9', 10, 6, 20, 7)
    for (let v = 0; v < 8; v++) b.d('#2f5f6b', 16 - v, 14 + v, 9 + v, 1)
    b.d(cream, 24, 8, 3, 3)
    b.line(ink, 20, 2, 20, 0, 1)
    // A shelf with an alarm clock and half a glass of water.
    slab(b, 38, h - 12, 22, 4, wood)
    b.d(ink, 41, h - 21, 9, 9)
    b.d('#c57351', 42, h - 20, 7, 7)
    b.d(cream, 43, h - 19, 5, 5)
    b.d(ink, 45, h - 18, 1, 3)
    b.d('#8fd4e0', 54, h - 17, 3, 5)
    b.d(cream, 54, h - 18, 3, 1)
    b.line(ink, 40, h - 8, 46, h - 2, 2)
    b.line(ink, 57, h - 8, 51, h - 2, 2)
  },
  { layer: -4 },
)

// The rug before the picture, worn in the middle.
const rug = piece(
  72,
  5,
  (b, w) => {
    b.d(ink, 2, 0, w - 4, 5)
    b.d(cloth.face, 3, 0, w - 6, 3)
    b.d(cloth.light, 3, 0, w - 6, 1)
    for (let u = 9; u < w - 9; u += 9) b.d(cream, u, 1, 4, 1)
    b.d('#b48f86', 27, 1, 18, 1)
    for (const u of [0, w - 3]) for (let v = 0; v < 5; v += 2) b.d(cream, u, v, 3, 1)
  },
  { layer: -3 },
)

// Whoever ruled the line down the page left what they did it with: a pencil as long as a boat, and its rubber.
const pencil = piece(
  34,
  104,
  (b, w, h) => {
    // It leans on the wall of the cabinet, its point in the floor.
    for (let v = 0; v < h - 1; v++) {
      const x = 25 - R(v * 0.17)
      const point = Math.max(0, v - (h - 20))
      const half = 5 - R(point * 0.24)
      const tones =
        v < 9
          ? ['#c98f9a', '#e8b8b8']
          : v < 16
            ? [iron.face, iron.light]
            : point
              ? point > 13
                ? [ink, ink]
                : ['#b48f86', cream]
              : ['#d49a5f', peach]
      b.d(ink, x - half - 1, v, 2 * half + 2, 1)
      b.d(tones[0], x - half, v, 2 * half, 1)
      b.d(tones[1], x - half, v, 3, 1)
      if (v > 15 && !point) b.d('#8a5a45', x + half - 3, v, 2, 1)
    }
    b.d(ink, 19, 0, 13, 1)
  },
  { layer: -4 },
)

// A ledge in the shaft for whoever has to rest on the way: a cushion, a mug, a light in a jar.
const rest = piece(
  46,
  26,
  (b, w, h) => {
    slab(b, 2, h - 6, 24, 6, cloth)
    b.d(cloth.light, 5, h - 7, 18, 1)
    b.d(ink, 31, h - 15, 12, 15)
    b.d('#4f6a94', 32, h - 13, 10, 12)
    b.d(peach, 34, h - 10, 6, 8)
    b.d('#fff3bb', 36, h - 8, 2, 5)
    b.d(iron.light, 32, h - 14, 10, 1)
    b.line(iron.light, 32, h - 15, 37, h - 22, 1)
    b.line(iron.light, 42, h - 15, 37, h - 22, 1)
  },
  { light: { x: 14, y: -7, radius: 58, color: 0xffc46f, power: 0.8 } },
)

export const margin = [
  at(5, 35, { ...bed, dx: 6 }),
  at(4, 33, { ...above, free: true, dx: 8, dy: 6 }),
  at(30, 35, rug),
  at(28, 35, { ...pencil, dx: 4 }),
  at(33, 46, rest),
  sunken({ id: 'below', at: [17, 50] }),
]
