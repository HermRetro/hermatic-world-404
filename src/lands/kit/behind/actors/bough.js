import { once } from '../marks.js'
import { dark, edge, rim } from './usual.js'

const R = Math.round
const S = Math.sin

/**
 * A branch close to our eyes. Its limb comes down out of the picture above and bends off at `x`, `y`.
 * `way` is the side it reaches to. It breathes a little in the air.
 *
 * @param {{ way?: number, long?: number, [more: string]: any }} [options]
 */
export function bough({ way = 1, long = 190, ...rest } = {}) {
  const own = once(long + 60, 150, (b) => {
    const { d, rnd, line } = b
    const at = (u) => [4 + u * long, 10 + 60 * u * u + 6 * S(u * 9)]
    for (let u = 0; u < 1; u += 1 / long) {
      const [x, y] = at(u)
      const r = 10 * (1 - u) ** 1.2 + 1.5
      d(dark, x, y - r, 1, 2 * r)
      if (rnd() < 0.6) d(rim, x, y - r)
    }
    for (let n = 0; n < 62; n++) {
      const u = 0.06 + (0.94 * n) / 62
      const [x, y] = at(u)
      const side = n % 5 ? 1 : -1
      const reach = 5 + rnd() * 24
      const ex = x + rnd() * 14
      const ey = y + side * reach
      line(dark, x, y, ex, ey)
      // Broad leaves with the light just catching their backs.
      const size = 9 + rnd() * 8
      for (let k = 0; k < size; k++) {
        const half = 4.5 * S(((k + 0.6) / size) ** 0.8 * Math.PI)
        d(dark, ex - 2 + k, ey - half + side * k * 0.6, 2, 2 * half + 1)
        if (n % 3 === 0 && k > 1 && k < size - 3) d(edge, ex - 2 + k, ey + side * k * 0.6)
      }
    }
  })
  return {
    act: {
      name: 'bough',
      paint(it, { ctx, d }, s) {
        const x = R(it.x)
        const y = R(it.y)
        // The limb it grows from comes down out of the top of the picture, but goes where the leaves are
        // out of sight: seen from the rooms above it would be a post through all of them.
        const seen = Math.max(0, Math.min(1, (5 * (s.bottom - y)) / (s.bottom - s.top)))
        if (!seen) return
        const image = own()
        ctx.save()
        ctx.globalAlpha *= seen
        if (s.top < y + 8) {
          d(dark, x - 9, s.top, 22, y + 14 - s.top)
          d(dark, x - 6, y + 14, 16, 5)
          d(rim, x - 9, s.top, 1, y + 10 - s.top)
        }
        ctx.translate(x, y)
        if (way < 0) ctx.scale(-1, 1)
        // It bends more the farther out it is.
        for (let u = 0; u < image.width; u += 46) {
          const w = Math.min(46, image.width - u)
          const sway = R((u / image.width) ** 1.5 * 3 * S(s.t * 0.8 + it.homeX))
          ctx.drawImage(image, u, 0, w, 150, u, sway, w, 150)
        }
        ctx.restore()
      },
    },
    ...rest,
  }
}
