import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { drift } from '../../kit/paint/raster.js'
import { sheet } from '../country/sheet.js'

// In front of the engine the country comes out from behind a curtain, as on a stage. Nobody gets past it: on
// the other side there is only the roller, and the night.
const size = 16
const [wide, high] = [112, 48 * size]

const curtain = sheet(
  wide,
  high,
  (b) => {
    const { d } = b
    // Heavy cloth in folds, gathered twice by a cord.
    for (let y = 26; y < high - 40; y++) {
      const waist = [190, 470].reduce((most, v) => Math.max(most, 1 - Math.abs(y - v) / 90), 0)
      const from = Math.round(8 + 13 * waist ** 2 + 2 * drift(y * 0.05, 3, 21))
      for (let x = from; x < wide - 18; x++) {
        const n = (x - from) / (wide - 18 - from)
        const fold = Math.sin(n * 23 + 0.4 * Math.sin(y * 0.012))
        const tone =
          fold > 0.75 ? '#9f514b' : fold > 0.2 ? '#7a4260' : fold > -0.5 ? '#5a3158' : '#41234b'
        d(tone, x, y, 1, 1)
      }
      d(ink, from - 1, y, 1, 1)
      if (y % 9 < 5) d('#c57351', from, y, 2, 1)
    }
    for (const v of [190, 470]) {
      d(ink, 18, v - 5, 78, 11)
      d('#ffcc87', 18, v - 4, 78, 3)
      d('#c57351', 18, v - 1, 78, 5)
      for (let n = 0; n < 5; n++)
        d(n % 2 ? '#ffcc87' : '#c57351', 26 + n * 3, v + 6, 2, 22 - (n % 2) * 4)
    }
    // Fringe at the foot.
    for (let x = 10; x < wide - 18; x += 4) d(x % 8 ? '#ffcc87' : '#c57351', x, high - 40, 2, 12)
    // The post of the stage, gilded, and its capital.
    d(ink, wide - 22, 8, 22, high - 30)
    d('#7c4650', wide - 20, 10, 18, high - 34)
    d('#ed965b', wide - 20, 10, 4, high - 34)
    d('#ffcc87', wide - 19, 10, 1, high - 34)
    for (let y = 60; y < high - 60; y += 96) {
      d(ink, wide - 22, y, 22, 14)
      d('#ed965b', wide - 21, y + 2, 20, 10)
      d('#ffcc87', wide - 21, y + 2, 20, 2)
      b.disk('#7c4650', wide - 11, y + 7, 4)
    }
    // The rail the cloth hangs from.
    d(ink, 0, 8, wide, 16)
    d('#7c4650', 1, 10, wide - 2, 12)
    d('#ed965b', 1, 10, wide - 2, 2)
    for (let x = 12; x < wide - 20; x += 13) {
      d(ink, x - 1, 20, 6, 9)
      d('#ffcc87', x, 21, 4, 6)
    }
    b.disk(ink, 4, 16, 9)
    b.disk('#ffcc87', 4, 16, 7)
    b.disk('#c57351', 5, 17, 4)
    d(ink, 14, high - 26, wide - 14, 26)
    d('#5c344a', 15, high - 25, wide - 16, 24)
    d('#a85c50', 15, high - 25, wide - 16, 3)
  },
  5,
)

const kind = {
  always: true,
  layer: 6,
  // Inside the land its squares are solid; this keeps her from going over the top.
  box: (it) => ({ left: it.x - 16, right: it.x, top: it.land.top - 240, bottom: it.land.top }),
  light: (it) => ({ x: it.x - 60, y: it.y - 24, radius: 110 }),
  paint(it, b) {
    curtain.flat(b.ctx, it.x - 92, it.land.top - 40)
    // A foot light, so that one sees that it is cloth.
    const [x, y] = [it.x - 46, it.y]
    b.d(ink, x - 8, y - 8, 17, 9)
    b.d('#7c4650', x - 7, y - 7, 15, 7)
    b.d('#fff3bb', x - 5, y - 9, 11, 2)
    emit(b.ctx, x, y - 24, 130, 0xff9a51, 0.7)
  },
}

/** Its square is on the floor, at the front edge of the land. */
export const portal = (land) => ({
  kind,
  id: 'portal',
  x: land[0] + 6400,
  y: land[1] + 34 * size,
  free: true,
  w: 140,
  h: 800,
})
