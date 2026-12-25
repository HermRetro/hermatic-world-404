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
      // Struts to the outside, so that the middle stays free.
      for (let y = 40; y < h - 30; y += 96)
        for (const [x, way] of [
          [11, 1],
          [w - 11, -1],
        ]) {
          b.line(ink, x + way * 3, y + 24, x + way * 24, y, 6)
          b.line(wood.face, x + way * 3, y + 24, x + way * 24, y, 4)
          b.line(wood.light, x + way * 3, y + 23, x + way * 24, y - 1, 1)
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
