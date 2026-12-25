import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'
import { beam } from '../../kit/parts/rides/art.js'
import { size } from '../../kit/tiles.js'

// What was built by people who had more timber than anything else. It only stands there.
const wood = { light: '#a5564f', face: '#6d3945', dark: '#472a3c', deep: '#2c1d30' }

const lying = (b, x, y, w, h) => {
  b.d(ink, x - 1, y - 1, w + 2, h + 2)
  b.d(wood.dark, x, y, w, h)
  b.d(wood.face, x, y, w, h - 3)
  b.d(wood.light, x, y, w, 1)
  for (let u = 9; u < w - 4; u += 34) b.d('#ffcc87', x + u, y + 3, 1, 1)
}

/** Three frames in a row, standing on the floor and wedged against the roof. */
const bay = 9 * size
export const arches = (options) => ({
  kind: decor({
    w: 3 * bay + 12,
    h: 152,
    layer: -5,
    paint(b, w, h) {
      for (let n = 0; n < 4; n++) {
        const x = 6 + n * bay
        beam(b, x, 16, h, 10, wood)
        b.d(ink, x - 9, h - 6, 19, 6)
        b.d('#605878', x - 8, h - 5, 17, 5)
        b.d('#a9a2c0', x - 8, h - 5, 17, 1)
        for (const side of [-1, 1]) {
          if ((n === 0 && side < 0) || (n === 3 && side > 0)) continue
          for (let k = 0; k < 40; k++) {
            // The knees are bent, so that every frame is round above.
            const [u, v] = [x + side * (5 + k), 58 - 34 * Math.sqrt(1 - (1 - k / 40) ** 2)]
            b.d(ink, u, v - 1, 1, 9)
            b.d(wood.face, u, v, 1, 6)
            b.d(wood.light, u, v, 1, 1)
          }
        }
        if (n < 3) lying(b, x + 40, 22, 20, 8)
      }
      lying(b, 0, 16, w - 1, 10)
      for (const u of [40, 118, 190, 262, 330, 402]) {
        b.d(ink, u - 6, 0, 13, 16)
        b.d(wood.dark, u - 5, 0, 11, 15)
        b.d(wood.face, u - 5, 0, 5, 15)
      }
    },
  }),
  w: 3 * bay + 12,
  h: 152,
  ...options,
})

/** The window of the cabin, three squares each way, without glass. */
export const window = (options) => ({
  kind: decor({
    w: 62,
    h: 60,
    paint(b, w, h) {
      lying(b, 1, 1, 6, h - 4)
      lying(b, w - 8, 1, 6, h - 4)
      lying(b, 1, 1, w - 3, 6)
      b.d(ink, 0, h - 8, w, 8)
      b.d(wood.face, 1, h - 7, w - 2, 6)
      b.d('#ffcc87', 1, h - 7, w - 2, 1)
    },
  }),
  w: 62,
  h: 60,
  ...options,
})
