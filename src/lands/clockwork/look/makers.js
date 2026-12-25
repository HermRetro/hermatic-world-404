import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'

// The shop as it was once: everything on its shelf and in all its colours, and the hand that set it there.
const ink = '#17101c'
const coats = ['#9f514b', '#c57351', '#2f6d63', '#35507c', '#ffcc87', '#4fa088', '#cf8a5a', '#8fb0d8']
const faces = ['#f3d3a8', '#d9a273', '#fff3bb']

const sorts = [
  // A doll.
  ({ d, disk }, x, y, coat, skin) => {
    for (let v = 0; v < 13; v++) d(coat, x - 2 - (v >> 2), y - 13 + v, 5 + 2 * (v >> 2), 1)
    disk(ink, x, y - 18, 6)
    disk(skin, x, y - 18, 5)
    d(coat, x - 5, y - 23, 11, 3)
    d(ink, x - 2, y - 18, 1, 2)
    d(ink, x + 2, y - 18, 1, 2)
  },
  // A bear.
  ({ d, disk }, x, y, coat) => {
    disk(ink, x, y - 6, 7)
    disk('#b0774a', x, y - 6, 6)
    for (const side of [-4, 4]) disk('#b0774a', x + side, y - 19, 2)
    disk(ink, x, y - 15, 6)
    disk('#b0774a', x, y - 15, 5)
    d(coat, x - 5, y - 10, 11, 2)
    d(ink, x - 2, y - 16, 1, 2)
    d(ink, x + 2, y - 16, 1, 2)
  },
  // A ball.
  ({ d, disk }, x, y, coat) => {
    disk(ink, x, y - 6, 7)
    disk(coat, x, y - 6, 6)
    d('#fff3bb', x - 6, y - 7, 13, 2)
    d('#ffffff', x - 3, y - 10, 2, 2)
  },
  // A house.
  ({ d }, x, y, coat) => {
    d(ink, x - 7, y - 16, 14, 16)
    d('#f3e3c0', x - 6, y - 15, 12, 15)
    for (let v = 0; v < 7; v++) d(coat, x - 1 - v, y - 23 + v, 2 + 2 * v, 1)
    d('#ffcc87', x - 4, y - 12, 3, 4)
    d('#ffcc87', x + 1, y - 12, 3, 4)
    d('#7c443f', x - 1, y - 6, 3, 6)
  },
  // A soldier.
  ({ d }, x, y, coat, skin) => {
    d(ink, x - 4, y - 28, 9, 28)
    d('#35507c', x - 3, y - 8, 7, 8)
    d(coat, x - 3, y - 17, 7, 9)
    d(skin, x - 3, y - 21, 7, 4)
    d('#2a2230', x - 3, y - 27, 7, 6)
    d('#ffcc87', x - 1, y - 25, 3, 2)
    d('#fff3bb', x - 3, y - 14, 7, 1)
  },
]

const step = 16
/** A full row of toys, `cols` squares long, its foot at the lower edge. From `gap` on three places are free. */
export const row = (cols, seed, gap = -9) =>
  still(cols * step, 34, (p) => {
    p.d('#2a3a40', 0, 0, cols * step, 34)
    p.d('#36494a', 0, 26, cols * step, 8)
    for (let n = 0; n < cols; n++) {
      if (n >= gap && n < gap + 3) continue
      const pick = (salt, list) => list[Math.floor(speck(n, seed, salt) * list.length)]
      pick(3, sorts)(p, n * step + 8, 34, pick(5, coats), pick(7, faces))
    }
  })

/** Thick strokes that become one body: `[[x, y, radius] ...]`, with an outline round all of them. */
function limbs({ disk }, parts, /** @type {string[]} */ [dark, base, light]) {
  const along = (list, color, more, dx = 0) => {
    for (let n = 1; n < list.length; n++) {
      const [x0, y0, r0] = list[n - 1]
      const [x1, y1, r1] = list[n]
      const long = Math.ceil(Math.hypot(x1 - x0, y1 - y0))
      for (let s = 0; s <= long; s += 2) {
        const part = s / long
        disk(
          color,
          Math.round(x0 + (x1 - x0) * part + dx),
          Math.round(y0 + (y1 - y0) * part),
          Math.max(1, Math.round(r0 + (r1 - r0) * part + more)),
        )
      }
    }
  }
  for (const one of parts) along(one, ink, 1)
  for (const one of parts) {
    along(one, dark, 0)
    along(one, base, -2, -1)
    along(one, light, -5, -3)
  }
}
const skin = ['#a8684c', '#d9a273', '#f3d3a8']
const cloth = ['#b9a58c', '#f3e3c0', '#fff8e0']

/** Its forearm comes down from the right; `x, y` is the tip of the brush, or what it holds between two fingers. */
const size = [150, 210]
const tip = [30, 190]
const arm = (p) => {
  limbs(p, [[[74, 128, 17], [104, 50, 21], [118, 0, 24]]], skin) // prettier-ignore
  limbs(p, [[[88, 62, 24], [120, 52, 25]], [[92, 48, 26], [126, 38, 27]], [[104, 40, 27], [134, 0, 30]]], cloth) // prettier-ignore
}
const [tx, ty] = tip
export const paints = still(...size, (p) => {
  arm(p)
  // The brush, thin and as long as she is tall.
  p.line(ink, tx + 2, ty - 6, 98, 104, 5)
  p.line('#9f514b', tx + 6, ty - 10, 97, 104, 3)
  p.line('#ffcc87', tx + 4, ty - 8, tx + 12, ty - 17, 4)
  limbs(p, [
    [[74, 134, 16], [62, 142, 14]],
    [[80, 142, 8], [70, 160, 7], [54, 166, 5]],
    [[70, 146, 8], [58, 158, 7], [47, 170, 5]],
    [[60, 140, 8], [46, 150, 7], [44, 165, 5]],
  ], skin) // prettier-ignore
})
export const holds = still(...size, (p) => {
  arm(p)
  limbs(p, [
    [[74, 134, 16], [62, 140, 15]],
    [[82, 140, 8], [84, 158, 7], [72, 168, 5]],
    [[72, 146, 8], [70, 164, 7], [56, 174, 5]],
    [[62, 146, 8], [52, 166, 7], [tx + 9, ty - 4, 5]],
    [[52, 138, 9], [30, 154, 7], [tx - 9, ty - 4, 5]],
  ], skin) // prettier-ignore
})
/** Where to draw one of the two so that its tip is at `x, y`: `still` puts the middle of its foot there. */
export const byTip = (x, y) => [x - tx + size[0] / 2, y + size[1] - ty]
