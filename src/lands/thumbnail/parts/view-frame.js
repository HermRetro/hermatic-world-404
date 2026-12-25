import { ink, peach, cream } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'

// A picture frame as large as a room, on the path over the hill. There is no picture in it. The lamp on its
// upper edge burns, as such lamps do, and so what is behind it is the best picture of the evening there is.

const [wide, tall] = [160, 128]
const edge = 12
const [dark, wood, light] = ['#5a3540', '#9c6244', '#d99a5e']

const drawing = still(wide, tall + 22, ({ d }) => {
  const top = 22
  const bars = [
    [0, top, wide, edge],
    [0, top + tall - edge, wide, edge],
    [0, top, edge, tall],
    [wide - edge, top, edge, tall],
  ]
  for (const [x, y, w, h] of bars) d(ink, x, y, w, h)
  for (const [x, y, w, h] of bars) d(wood, x + 1, y + 1, w - 2, h - 2)
  // Lit from above, dark on the inside where it is hollowed.
  d(peach, 1, top + 1, wide - 2, 1)
  d(light, 1, top + 2, 2, tall - 4)
  d(light, 2, top + 3, wide - 4, 2)
  d(dark, edge - 4, top + edge - 4, wide - 2 * edge + 8, 3)
  d(dark, edge - 4, top + edge - 4, 3, tall - 2 * edge + 8)
  d(dark, wide - edge + 1, top + edge - 4, 3, tall - 2 * edge + 8)
  d(light, edge - 4, top + tall - edge + 1, wide - 2 * edge + 8, 2)
  d(ink, edge - 1, top + edge - 1, wide - 2 * edge + 2, 1)
  // Leaves in the corners, a little too square.
  for (const u of [0, wide - 20])
    for (const v of [top, top + tall - 20]) {
      d(ink, u, v, 20, 20)
      d(light, u + 1, v + 1, 18, 18)
      d(wood, u + 3, v + 3, 14, 14)
      d(peach, u + 1, v + 1, 18, 1)
      d(dark, u + 6, v + 6, 8, 8)
      d(peach, u + 8, v + 8, 3, 3)
    }
  // The lamp on its arm.
  const x = wide / 2
  d(ink, x - 2, 8, 5, 16)
  d(wood, x - 1, 8, 2, 15)
  d(ink, x - 22, 3, 44, 9)
  d('#8a4d45', x - 21, 4, 42, 6)
  d(peach, x - 21, 4, 42, 1)
  d(cream, x - 19, 9, 38, 3)
  for (let u = -19; u < 19; u += 5) d('#c57351', x + u, 9, 1, 3)
})

const kind = {
  layer: -9,
  light: (it) => ({ x: it.x, y: it.y - tall / 2, radius: it.radius }),
  paint(it, b) {
    drawing(b.ctx, it.x, it.y)
    emit(b.ctx, it.x, it.y - tall - 6, 62, 0xffd986, 0.8)
  },
}

/** Its foot is in the middle; `radius` has to reach its corners. Nothing can sit on its lamp. */
export const viewFrame = {
  kind,
  w: wide,
  h: tall,
  dx: 8,
  radius: 96,
  netted: true,
  always: true,
  free: true,
}
