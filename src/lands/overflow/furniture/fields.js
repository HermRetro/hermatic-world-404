import { at } from '../../kit/place.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { angler } from './angler.js'
import { brass, cloth, cream, ink, piece, slab, wood } from './piece.js'
import { post } from './post.js'

// The desk where everything is sorted that has no address: scales, a stamp, a bell and a green lamp.
const desk = piece(
  88,
  50,
  (b, w, h) => {
    slab(b, 0, h - 28, w, 6, wood)
    slab(b, 5, h - 22, 28, 22, wood)
    for (const v of [h - 20, h - 11]) {
      b.d(ink, 9, v, 20, 7)
      b.d(wood.light, 10, v, 18, 1)
      b.d(brass.light, 17, v + 3, 4, 1)
    }
    slab(b, w - 12, h - 22, 6, 22, wood)
    // The lamp.
    b.d(ink, 62, h - 31, 12, 3)
    b.d(brass.face, 63, h - 31, 10, 1)
    b.d(ink, 67, h - 42, 2, 11)
    b.d(ink, 56, h - 49, 24, 8)
    b.d('#3f8a6f', 57, h - 48, 22, 5)
    b.d('#8fc09a', 58, h - 48, 18, 1)
    b.d(cream, 60, h - 43, 16, 1)
    // Papers, a stamp on its cushion, a bell.
    for (let n = 0; n < 5; n++) b.d(n % 2 ? '#a9bfd6' : '#e4f0f5', 8 + (n % 3), h - 30 - n * 2, 19, 1)
    b.d(ink, 33, h - 31, 9, 3)
    b.d(cloth.face, 34, h - 31, 7, 1)
    b.d(ink, 35, h - 38, 5, 7)
    b.d(wood.light, 36, h - 37, 3, 5)
    b.d(ink, 46, h - 33, 9, 5)
    b.d(brass.face, 47, h - 32, 7, 3)
    b.d(brass.light, 50, h - 34, 1, 1)
  },
  { light: { x: 24, y: -40, radius: 72, color: 0xffe0a0, power: 0.8 } },
)

// The armchair of the Reading Room, worn where a head and two elbows have been.
const armchair = piece(34, 36, (b, w, h) => {
  for (const u of [3, w - 7]) b.d(ink, u, h - 4, 4, 4)
  b.d(ink, 1, 2, 13, h - 5)
  b.d(ink, 3, 0, 10, 3)
  b.d(cloth.dark, 2, 2, 11, h - 6)
  b.d(cloth.face, 3, 1, 9, h - 8)
  b.d(cloth.light, 3, 1, 9, 1)
  b.d('#c08a80', 8, 6, 4, 9)
  for (const v of [9, 15]) b.d(cloth.dark, 5, v, 1, 1)
  slab(b, 9, h - 15, w - 11, 7, cloth)
  slab(b, 6, h - 19, w - 9, 5, cloth)
  slab(b, w - 8, h - 21, 7, 17, cloth)
  b.d('#c08a80', w - 7, h - 20, 5, 1)
  slab(b, 9, h - 9, w - 16, 6, { ...cloth, face: cloth.dark })
})

// Its lamp bends over it from behind, so that one can read.
const readingLamp = piece(
  30,
  58,
  (b, w, h) => {
    b.d(ink, 1, h - 3, 12, 3)
    b.d(brass.face, 2, h - 2, 10, 1)
    b.d(ink, 5, 7, 3, h - 9)
    b.d(brass.light, 6, 7, 1, h - 9)
    b.line(ink, 6, 7, 11, 2, 3)
    b.line(ink, 11, 2, 19, 4, 3)
    b.line(brass.light, 6, 7, 11, 2, 1)
    b.line(brass.light, 11, 2, 19, 4, 1)
    for (let n = 0; n < 8; n++) {
      b.d(ink, 16 - n * 0.7, 4 + n, 7 + n * 1.4, 1)
      b.d(n < 2 ? '#8fc09a' : '#3f8a6f', 17 - n * 0.7, 4 + n, 5 + n * 1.4, 1)
    }
    b.d(cream, 12, 12, 15, 2)
  },
  { light: { x: 4, y: -40, radius: 74, color: 0xffd9a0, power: 0.9 }, layer: -4 },
)

export const fields = [
  // The first field: a rod over the gap, and what has bitten so far.
  at(165, 35, angler({ reach: 62, long: 150 })),

  // The hall.
  post({ at: [172, 186, 43, 53] }),
  at(190, 55, desk),

  // The Reading Room: a chair, a lamp and nothing to do.
  at(201, 40, { ...readingLamp, dx: 5 }),
  at(202, 40, armchair),

  at(202, 51, lamp({ look: 'jar', cord: 20 })),
]
