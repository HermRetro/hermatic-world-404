import { ink } from '../../../art/brush.js'
import { limb } from '../../kit/behind/marks.js'
import { still } from '../../kit/paint/decor.js'

// The horses of the carousel, cut from wood and painted by somebody who had seen a horse once and liked it.
const [wide, tall] = [72, 52]

// Coat, its light and its shade, mane, and the cloth of the saddle.
const coats = [
  ['#c9ab8a', '#fff3bb', '#8d6f74', '#694459', '#9f514b'],
  ['#8d6f74', '#c9ab8a', '#553f56', '#e2c79a', '#c57351'],
  ['#c57351', '#ffcc87', '#8a4a4a', '#41234b', '#8fc7b4'],
  ['#5b6f86', '#a9cfc4', '#3a4a62', '#e2d79a', '#9f514b'],
  ['#e2c79a', '#fff9e0', '#a98a78', '#9f514b', '#553f76'],
  ['#7d5a80', '#c3a0b8', '#553f76', '#ffcc87', '#c57351'],
  // The one that has been away. Peat does not come off.
  ['#4f5f5c', '#8fae9c', '#2f3f45', '#6f8a5e', '#694459'],
]

// Where knee and hoof are, from the shoulder and from the hip: near and far foreleg, near and far hind leg.
const strides = {
  // As they were cut, for ever about to leap.
  wood: [[9, 6, 5, 13], [6, 9, 13, 12], [-2, 9, -9, 15], [3, 9, -2, 17]],
  gather: [[5, 8, -3, 11], [8, 6, 2, 11], [5, 7, 7, 15], [1, 9, 4, 17]],
  push: [[9, 3, 8, 11], [10, 6, 16, 11], [-4, 9, -11, 15], [-1, 10, -7, 17]],
  fly: [[11, 5, 21, 8], [9, 8, 18, 13], [-8, 6, -19, 9], [-6, 8, -15, 13]],
  land: [[4, 9, 7, 18], [8, 8, 14, 15], [-3, 8, -4, 13], [3, 7, 3, 12]],
  stand: [[1, 9, 0, 18], [3, 9, 4, 18], [-3, 9, -2, 18], [1, 9, 1, 18]],
} // prettier-ignore

/** The four pictures of a gallop, in their order. */
export const gallop = ['gather', 'push', 'fly', 'land']

const legs = (list) =>
  list.map(([kx, ky, hx, hy], n) => {
    const [x, y] = n < 2 ? [47 + n, 33] : [24 - n + 2, 32]
    return [[x, y, n < 2 ? 4 : 4.6], [x + kx, y + ky, 2.6], [x + hx, y + hy, 1.7]] // prettier-ignore
  })

function drawing(b, pose, coat, up) {
  const [body, light, shade, mane, cloth] = coats[coat]
  const [near, far, hind, back] = legs(strides[pose])
  const neck = [[46, 27, 7], [53, 18 - up, 4.6], [55, 12 - up, 4]] // prettier-ignore
  const head = [[55, 12 - up, 4.4], [62, 17 - up * 1.8, 3], [65, 19 - up * 2.2, 2.2]] // prettier-ignore
  const trunk = [[24, 29, 7.6], [35, 30, 7], [46, 28, 7.6]] // prettier-ignore
  const tail = [[17, 26, 2.6], [10, 27, 3], [6, 35, 1.6]] // prettier-ignore
  const all = [far, back, tail, trunk, neck, head, near, hind]
  for (const one of all) limb(b, ink, one, 1.4)
  for (const one of [far, back]) limb(b, shade, one)
  limb(b, mane, tail)
  for (const one of [trunk, neck, head, near, hind]) limb(b, body, one)
  // A warm edge along everything that looks up, and a shadow under the belly.
  limb(b, light, [[21, 23, 0.8], [35, 24, 0.8], [47, 22, 0.8]]) // prettier-ignore
  limb(b, shade, [[27, 35, 1], [44, 34, 1]]) // prettier-ignore
  b.line(light, 57, 9 - up, 64, 15 - up * 2, 1)
  for (const [x, y] of [near[2], hind[2], far[2], back[2]]) b.d(ink, x - 2, y, 5, 3)
  // Mane, ear, eye and a bridle.
  for (let n = 0; n < 6; n++) {
    b.d(ink, 51 - n * 2, 8 + n * 3 - up, 6, 5)
    b.d(mane, 52 - n * 2, 8 + n * 3 - up, 4, 4)
  }
  b.d(ink, 53, 4 - up, 4, 6)
  b.d(light, 54, 5 - up, 2, 4)
  b.d(ink, 59, 12 - up * 1.4, 2, 2)
  b.line(cloth, 60, 19 - up * 1.6, 63, 14 - up * 1.8, 1)
  b.line(cloth, 60, 18 - up * 1.4, 49, 25, 1)
  // The saddle, with a fringe of brass.
  b.d(ink, 28, 20, 15, 15)
  b.d(cloth, 29, 21, 13, 12)
  b.d(mane, 29, 21, 13, 2)
  for (let u = 0; u < 13; u += 2) b.d('#ffcc87', 29 + u, 32, 1, 2)
  b.d(ink, 27, 18, 5, 4)
  b.d('#ffcc87', 28, 19, 3, 2)
  if (coat !== 6) return
  for (const [x, y, long] of [[21, 28, 13], [26, 33, 9], [45, 32, 11], [54, 20, 8], [10, 28, 12]]) {
    b.d('#27443f', x, y, 2, long)
    b.d('#6f8a5e', x, y, 1, long - 3)
  } // prettier-ignore
}

const drawn = {}
/** Paints horse `coat` (0 to 6) with its hooves at `x, y`. `dir` is where it looks, `up` how high it holds its head. */
export function horse(ctx, x, y, { coat, pose = 'wood', dir = 1, up = 0 }) {
  const picture = (drawn[[coat, pose, up]] ??= still(wide, tall, (b) => drawing(b, pose, coat, up)))
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(dir, 1)
  picture(ctx, 0, 0)
  ctx.restore()
}
