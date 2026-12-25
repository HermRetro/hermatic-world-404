import { at } from '../../kit/place.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { angler } from './angler.js'
import { brass, cloth, cream, ink, iron, piece, slab, wood } from './piece.js'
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

// A trolley of post that has not been brought anywhere for some time.
const trolley = piece(56, 38, (b, w, h) => {
  b.line(ink, 5, 2, 9, h - 8, 3)
  b.line(iron.light, 6, 2, 10, h - 8, 1)
  b.d(ink, 0, 0, 9, 3)
  slab(b, 8, h - 26, 46, 19, { face: '#4f6a94', light: '#a9bfd6', dark: '#34447a' })
  for (let n = 0; n < 7; n++) {
    const [u, v] = [12 + n * 5.6, h - 31 - ((n * 3) % 5)]
    b.d(ink, u - 1, v - 1, 8, 7)
    b.d(n % 3 ? cream : '#c4d3e4', u, v, 6, 5)
    b.d(cloth.face, u + 4, v, 2, 2)
  }
  for (const u of [16, 45]) {
    b.disk(ink, u, h - 5, 5)
    b.disk(iron.face, u, h - 5, 3)
    b.d(iron.light, u, h - 5, 1, 1)
  }
})

// Umbrellas of people who thought that they would come back this way.
const stand = piece(24, 40, (b, w, h) => {
  for (const [x, lean, tone] of /** @type {[number, number, string][]} */ ([
    [8, -2, '#4f6a94'],
    [13, 1, cloth.face],
    [17, 4, '#4f8a80'],
  ])) {
    b.line(ink, x, h - 14, x + lean, 9, 4)
    b.line(tone, x + 1, h - 14, x + lean + 1, 10, 2)
    b.d(ink, x + lean, 3, 2, 7)
    b.d(wood.light, x + lean - 2, 2, 4, 2)
  }
  slab(b, 3, h - 18, 18, 18, brass)
  for (const v of [h - 13, h - 7]) b.d(brass.dark, 4, v, 16, 1)
})

export const fields = [
  // The first field: a rod over the gap, and what has bitten so far.
  at(165, 35, angler({ reach: 62, long: 150 })),
  at(197, 30, { ...stand, dx: 4 }),

  // The hall.
  post({ at: [172, 186, 43, 53] }),
  at(190, 55, desk),
  at(194, 55, trolley),

  at(202, 51, lamp({ look: 'jar', cord: 20 })),
]
