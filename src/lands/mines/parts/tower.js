import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { decor } from '../../kit/paint/decor.js'
import { beam } from '../../kit/parts/rides/art.js'

// Two masts of timber between the trestle and the rock under the Lamp Room, a hoist once. They hold the
// leaves that open when the heart has sung, and the great lamp hangs between them.
const wide = 12 * size
const wood = { light: '#8a4650', face: '#5a3142', dark: '#472a3c', deep: '#2c1d30' }

/** Its square is the one under the middle, on the deck. `tall` squares. */
export const tower = ({ tall, ...more }) => ({
  kind: decor({
    w: wide,
    h: tall * size,
    layer: -5,
    paint(b, w, h) {
      for (const x of [11, w - 11]) beam(b, x, 0, h, 9, wood)
      // Bands of iron where two timbers meet.
      for (let y = 40; y < h - 30; y += 96)
        for (const x of [11, w - 11]) {
          b.d(ink, x - 6, y, 13, 7)
          b.d('#3a3656', x - 5, y + 1, 11, 5)
          b.d('#605878', x - 5, y + 1, 11, 1)
          for (const u of [-3, 3]) b.d('#a9a2c0', x + u, y + 3)
        }
      for (const y of [h - 14]) {
        b.d(ink, 0, y, w, 9)
        b.d(wood.face, 1, y + 1, w - 2, 7)
        b.d(wood.light, 1, y + 1, w - 2, 1)
      }
    },
  }),
  w: wide,
  h: tall * size,
  dx: 8,
  ...more,
})
