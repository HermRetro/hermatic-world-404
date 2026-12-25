import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { decor } from '../kit/paint/decor.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import { lantern } from '../kit/parts/loads/lantern.js'
import { pullLamp } from './parts/pull-lamp.js'

// The rock between the chimney and the shaft would hang in the air: two iron beams go through it.
const girders = {
  kind: decor({
    w: 208,
    h: 64,
    layer: -9,
    paint({ d }, w) {
      for (const y of [6, 42]) {
        d('#11172f', 0, y, w, 12)
        d('#4f5a72', 0, y + 1, w, 10)
        d('#8da0c0', 0, y + 1, w, 1)
        d('#343c58', 0, y + 4, w, 4)
        for (let x = 6; x < w; x += 14) d('#8da0c0', x, y + 9, 2, 1)
      }
    },
  }),
  w: 208,
  h: 64,
  free: true,
}

// The pier stands on a pillar painted on the wall behind it. She walks past in front.
const pillar = {
  kind: decor({
    w: 72,
    h: 224,
    layer: -9,
    paint({ d }, w, h) {
      d('#1a1b38', 4, 0, w - 8, h)
      for (let y = 0; y < h; y += 8) {
        const off = (y / 8) % 2 ? 0 : 8
        for (let x = 5; x < w - 6; x += 16) {
          d('#4c3f52', Math.max(5, x - off), y, Math.min(15, w - 6 - x + off), 7)
          d('#5d4a55', Math.max(5, x - off), y, 12, 1)
        }
      }
      d('#84614f', 4, 0, 2, h)
      for (const y of [0, h - 12]) {
        d('#1a1b38', 0, y, w, 12)
        d('#6b4d58', 1, y + 1, w - 2, 10)
        d('#a97a5b', 1, y + 1, w - 2, 1)
      }
    },
  }),
  w: 72,
  h: 224,
  free: true,
}

// The lights. Every one of them is also a piece of ground: what they reach is sharp. Their radius is what the
// plan calls reach, divided by one and an eighth.
export const furniture = [
  at(103, 45, girders),
  at(108, 73, { ...pillar, dx: 8 }),

  at(216, 51, campfire({ n: 1 })),
  at(146, 55, campfire({ n: 2 })),
  // The kiln: until it is built, only its light.
  at(149, 55, lamp({ id: 'kiln', look: 'storm', radius: 156 })),

  at(133, 55, pullLamp({ id: 'lamp-c', letter: 'c', radius: 128 })),
  // Moths sit on it.
  at(105, 41, pullLamp({ id: 'lamp-a', letter: 'a', radius: 149, covered: true })),
  at(119, 41, pullLamp({ id: 'lamp-b', radius: 100, netted: true })),
  at(183, 51, pullLamp({ id: 'porch-lamp', letter: 'p', radius: 100 })),
  at(131, 73, pullLamp({ id: 'cellar-lamp', letter: 'k', radius: 114 })),
  at(168, 69, pullLamp({ id: 'nook-lamp', letter: 'n', radius: 100 })),
  at(170, 32, pullLamp({ id: 'flock-lamp', letter: 'f', radius: 92 })),
  at(188, 31, pullLamp({ id: 'board-lamp', letter: 'b', radius: 128 })),
  // The last chamber of the album, and the smallest room.
  at(148, 41, lamp({ id: 'album-lamp', look: 'candle', radius: 43 })),
  at(178, 39, lamp({ id: 'small-lamp', look: 'storm', radius: 86 })),

  at(198, 50, lantern({ id: 'lantern-1' })),
  at(104, 73, lantern({ id: 'lantern-2' })),
]
