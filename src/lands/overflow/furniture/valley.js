import { at } from '../../kit/place.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { chain } from '../../kit/parts/rides/art.js'
import { brass, cloth, cream, ink, iron, peach, piece, slab, wood } from './piece.js'
import { scatter } from './scatter.js'
import { unseen } from './unseen.js'

const R = Math.round

// A cushion with a dent. Somebody has sat here for longer than one does.
const cushion = piece(38, 12, (b, w, h) => {
  b.d(ink, 2, 2, w - 4, h - 2)
  b.d(ink, 0, 4, w, h - 6)
  b.d(cloth.dark, 1, 5, w - 2, h - 7)
  b.d(cloth.face, 2, 3, w - 4, 6)
  b.d(cloth.light, 3, 3, 9, 1)
  b.d(cloth.light, w - 12, 3, 9, 1)
  // The dent.
  b.d(cloth.dark, 12, 3, w - 24, 2)
  b.d(cloth.light, 13, 5, w - 26, 1)
  for (const u of [0, w - 3]) b.d(brass.face, u, 5, 3, 3)
})

// Six hooks on a rail, for whoever comes by on the button. One of them is taken.
const hooks = piece(84, 60, (b, w, h) => {
  for (const u of [3, w - 8]) {
    b.d(ink, u, 4, 5, h - 4)
    b.d(wood.face, u + 1, 5, 3, h - 6)
    b.d(wood.light, u + 1, 5, 1, h - 6)
    b.d(ink, u - 3, h - 4, 11, 4)
    b.d(wood.face, u - 2, h - 3, 9, 2)
  }
  slab(b, 0, 6, w, 9, wood)
  for (let n = 0; n < 6; n++) {
    const x = 9 + n * 13
    b.d(ink, x - 1, 12, 5, 10)
    b.d(brass.light, x, 13, 3, 3)
    b.d(brass.face, x + 1, 16, 1, 3)
    b.d(brass.face, x - 1, 19, 4, 1)
    b.d(brass.light, x - 1, 17, 1, 2)
  }
  // A coat that has hung here so long that it has kept the shape of the hook.
  for (let v = 0; v < 32; v++) {
    const half = R(3 + Math.min(6, v * 0.7) + v * 0.08)
    b.d(ink, 49 - half - 1, 18 + v, 2 * half + 2, 1)
    b.d(v % 11 === 9 ? '#28345f' : '#3d4f7c', 49 - half, 18 + v, 2 * half, 1)
    b.d('#6f86ad', 49 - half, 18 + v, 2, 1)
  }
  for (const v of [30, 37]) b.d(peach, 48, v, 2, 2)
})

// A ribbon that marks a place in the wall of text, and a lamp for whoever was reading there.
const ribbon = piece(
  14,
  118,
  (b, w, h) => {
    b.d(ink, 1, 0, 12, 5)
    b.d(cloth.face, 2, 0, 10, 4)
  },
  {
    layer: 1,
    live(it, b, w, t) {
      const time = w.reduced ? 0 : t
      for (let v = 0; v < 108; v++) {
        const x = R(it.x - 4 + 2.4 * Math.sin(v * 0.05 - time * 0.9) * (v / 108))
        const y = R(it.y - it.h + 4 + v)
        // Its end is cut into two points.
        const cut = Math.max(0, v - 98)
        b.d(ink, x - 1, y, 11, 1)
        b.d(v % 27 < 14 ? cloth.face : cloth.dark, x, y, 9, 1)
        b.d(cloth.light, x, y, 1, 1)
        if (cut) b.d('#26305c', x + 4 - R(cut / 2.6), y, R(cut / 1.3) + 1, 1)
      }
    },
  },
)

// A lamp screwed to the end of a line, bent over it like somebody who has lost the place.
const reading = piece(
  40,
  52,
  (b, w, h) => {
    b.d(ink, 24, h - 5, 13, 5)
    b.d(iron.light, 25, h - 4, 11, 1)
    b.line(ink, 29, h - 6, 33, 18, 4)
    b.line(iron.light, 30, h - 6, 34, 18, 1)
    b.line(ink, 33, 17, 13, 7, 4)
    b.line(iron.light, 34, 17, 14, 7, 1)
    b.disk(ink, 34, 18, 3)
    b.disk(iron.face, 34, 18, 2)
    for (let v = 0; v < 11; v++) {
      b.d(ink, 7 - R(v * 0.7), 5 + v, 9 + R(v * 1.4), 1)
      b.d('#4f8a80', 8 - R(v * 0.7), 5 + v, 7 + R(v * 1.4), 1)
      b.d('#8fc09a', 8 - R(v * 0.7), 5 + v, 1, 1)
    }
    b.d(cream, 3, 16, 17, 2)
  },
  { light: { x: -8, y: -34, radius: 60, color: 0xffd986, power: 0.7 } },
)

// A stone out of a wall, a scraper for boots, and a pot with something that has been watered.
const pot = piece(26, 38, (b, w, h) => {
  for (const [x, y, u, v] of [
    [13, 24, 4, 8],
    [13, 24, 21, 6],
    [13, 24, 1, 17],
    [13, 24, 24, 15],
    [13, 24, 12, 2],
  ]) {
    b.line(ink, x, y, u, v, 3)
    b.line('#4f8a80', x, y, u, v, 2)
    b.d('#8fc09a', u, v, 3, 2)
  }
  for (let v = 0; v < 14; v++) {
    const half = 9 - R(v * 0.25)
    b.d(ink, 13 - half - 1, h - 14 + v, 2 * half + 2, 1)
    b.d(v < 4 ? '#c57351' : '#9f514b', 13 - half, h - 14 + v, 2 * half, 1)
    b.d('#ffb978', 13 - half, h - 14 + v, 1, 1)
  }
})

// Somebody waits here with everything they own, and has gone to see where it has got to.
const luggage = piece(92, 40, (b, w, h) => {
  slab(b, 2, h - 18, 54, 5, wood)
  for (const u of [6, 47]) slab(b, u, h - 14, 5, 14, wood)
  slab(b, 60, h - 22, 30, 22, cloth)
  for (const u of [66, 81]) b.d(ink, u, h - 22, 3, 22)
  for (const u of [66, 81]) b.d(brass.face, u, h - 14, 3, 3)
  slab(b, 64, h - 35, 22, 13, { face: '#4f6a94', light: '#a9bfd6', dark: '#34447a' })
  b.d(ink, 71, h - 38, 8, 3)
  // A hat, and a thermos with its cup.
  b.d(ink, 13, h - 22, 19, 4)
  b.d('#605878', 14, h - 21, 17, 2)
  b.d(ink, 17, h - 27, 11, 6)
  b.d('#7d7497', 18, h - 26, 9, 5)
  b.d(cloth.face, 18, h - 22, 9, 1)
  slab(b, 39, h - 32, 8, 14, { face: '#4f8a80', light: '#8fc09a', dark: '#2f5f6b' })
  b.d(cream, 40, h - 33, 6, 2)
})

// A standard lamp screwed to the underside of the stairs: up is down for whoever put it there.
const downward = piece(
  34,
  60,
  (b, w) => {
    b.d(ink, 8, 0, 18, 5)
    b.d(brass.face, 9, 1, 16, 3)
    b.d(ink, 15, 4, 4, 36)
    b.d(brass.face, 16, 4, 2, 36)
    b.d(brass.light, 16, 4, 1, 36)
    // Its shade opens upwards, and so does its light.
    for (let v = 0; v < 20; v++) {
      const half = 15 - R(v * 0.4)
      b.d(ink, w / 2 - half - 1, 38 + v, 2 * half + 2, 1)
      b.d(v < 2 || v > 17 ? '#c57351' : peach, w / 2 - half, 38 + v, 2 * half, 1)
      if (v % 4 === 0) b.d('#fff3bb', w / 2 - half + 3, 38 + v, 5, 1)
    }
    for (let u = 3; u < w - 2; u += 4) b.d('#c57351', u, 34, 2, 4)
  },
  { light: { y: -14, radius: 84, color: 0xffb978, power: 0.85 } },
)

// Boots of somebody who stands on the stairs from below.
const boots = piece(30, 20, (b) => {
  for (const u of [2, 16]) {
    b.d(ink, u, 0, 12, 5)
    b.d('#605878', u + 1, 1, 10, 3)
    b.d(ink, u, 4, 7, 14)
    b.d('#7d7497', u + 1, 4, 5, 13)
    b.d('#c9c8dc', u + 1, 4, 1, 13)
    b.d(cream, u + 7, 2, 3, 1)
  }
})

// A thing that hangs on the chain of a sign which said what it is.
const scales = piece(
  50,
  54,
  (b, w, h) => {
    chain(b, w / 2, 0, 14, 0, { ...iron, deep: ink })
    b.disk(ink, w / 2, 20, 9)
    b.disk(cream, w / 2, 20, 7)
    b.line('#9f514b', w / 2, 21, w / 2 + 4, 16, 1)
    b.d(ink, w / 2 - 1, 29, 3, 7)
    b.line(ink, w / 2, 33, 8, 46, 2)
    b.line(ink, w / 2, 33, w - 9, 46, 2)
    b.d(ink, 3, h - 8, w - 6, 3)
    b.d(iron.light, 4, h - 8, w - 8, 1)
    b.d(ink, 9, h - 5, w - 18, 4)
    b.d(iron.face, 10, h - 5, w - 20, 3)
  },
  { layer: -3 },
)

export const valley = [
  // The Fall: the quiet shelf has one cushion and nothing else.
  at(88, 16, cushion),
  at(116, 12, { ...hooks, dx: 4 }),

  // The Address.
  at(44, 25, { ...pot, dx: 6 }),
  at(42, 25, lamp({ look: 'storm', when: 'map', dx: 4 })),

  // The Cliff.
  at(56, 50, { ...ribbon, dx: 4, dy: -20, free: true }),
  at(52, 38, { ...reading, dx: -6 }),

  // The Heap: whoever lands on it stirs it up.
  scatter({ x: -1040, y: 3476, w: 640, h: 120 }),

  // The high ledge, under the shelf of the Window.
  at(154, 35, luggage),
  at(153, 33, lamp({ look: 'lantern', cord: 8 })),

  // The tunnel with the stairs on its roof.
  at(140, 50, { ...downward, free: true, dy: 60 }),
  at(135, 52, { ...boots, free: true, dy: 20 }),
  at(137, 52, unseen({ treads: [[130, 134, 52], [134, 138, 53], [138, 144, 51]] })), // prettier-ignore
  at(152, 51, { ...scales, hang: true, dy: 54 }),
]
