import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'

const R = Math.round

// A boulder like those of the cliff behind, but fresh from above: paler where it broke, wet at its foot, and
// a dark seam all round it, so that one sees it lies before them.
function paint({ d }, w, h, salt) {
  const half = w / 2
  const round = 2 + speck(salt, 3) * 1.5
  const slope = (speck(salt, 5) - 0.5) * 0.34
  for (let u = 0; u < w; u++) {
    const i = (u + 0.5 - half) / half
    const arc = (1 - Math.abs(i) ** round) ** (1 / round)
    const top = R(h * 0.48 * (1 - arc) + slope * (u - half) + 3 + Math.sin(u * 0.6 + salt) * 0.7)
    const foot = R(h - h * 0.42 * (1 - arc))
    const deep = foot - top
    if (deep < 3) continue
    d(ink, u, top - 2, 1, deep + 2)
    if (u < 2 || u > w - 3) continue
    d('#2c3657', u, top, 1, deep - 2)
    d('#465474', u, top, 1, (deep - 2) * (0.62 - i * 0.3))
    d('#65718c', u, top, 1, 4 + speck(u, salt) * 4 - i * 3)
    if (i < 0.45) d('#a9a3a4', u, top)
    // Light runs down its western edge.
    if (i > -0.86 && i < -0.72) d('#65718c', u, top, 1, deep * 0.55)
    const seam = top + R(deep * 0.6 + Math.sin(u * 0.17 + salt) * 3)
    if (Math.sin(u * 0.21 + salt * 2) > 0.1 && Math.abs(i) < 0.76) {
      d('#1f294a', u, seam, 1, 2)
      d('#65718c', u, seam + 2)
    }
    if (Math.abs(i + 0.12) > 0.5 + speck(salt, 9) * 0.2) continue
    d('#3c6158', u, top - 1, 1, 3 + speck(u, salt, 2) * 3)
    d('#7d9a62', u, top - 1, 1, 2)
    d('#c9cc82', u, top - 1)
  }
}

/** A mossy boulder. Called with its middle and its top; `shown` is how much of it is not in the ground. */
export function boulder(w, h, salt) {
  let image = null
  return (ctx, x, top, shown = h) => {
    if (!image) {
      image = canvas(w, h)
      paint(brush(image.getContext('2d')), w, h, salt)
    }
    const rows = Math.min(h, Math.max(0, R(shown)))
    if (rows) ctx.drawImage(image, 0, 0, w, rows, R(x - w / 2), R(top), w, rows)
  }
}
