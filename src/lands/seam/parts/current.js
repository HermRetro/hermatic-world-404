import { shiftX } from '../../kit/body.js'
import { shove } from '../../kit/boxes.js'
import { seen } from '../../kit/paint/flood.js'
import { speck } from '../../kit/paint/raster.js'
import { size } from '../../kit/tiles.js'
import { wet } from './line.js'

// The river inside the sea. It pushes a little harder than she swims, but only where the sea is.
const loose = (it) => it.weight !== undefined && 'vy' in it && !it.gone

const strong = (it, w, x, y) =>
  x > it.x - it.w / 2 &&
  x < it.x + it.w / 2 &&
  y > it.y - it.h &&
  y < it.y + 4 &&
  w.plane.pageAt(Math.round(x), Math.round(y - 4)) === wet

const kind = {
  layer: 6,
  strong,
  step(it, w, dt) {
    for (const one of w.awake)
      if (one !== w.carried && loose(one) && one.wet && strong(it, w, one.x, one.y - one.h / 2))
        shove(w, one, -it.speed * dt, 0)
  },
  push(it, w, h, input, dt) {
    if (!h.swimming || h.old || h.hold || !strong(it, w, h.x, h.y - 12)) return
    shiftX(w, h, -it.speed * dt)
  },
  over(it, b, w, t) {
    const { ctx, d } = b
    const view = seen(b)
    const left = Math.max(it.x - it.w / 2, it.land.state.line + 8)
    const wide = it.x + it.w / 2 - left
    if (wide < 40 || left > view.right || left + wide < view.left) return
    for (let n = 0; n < it.w / 14; n++) {
      const pace = 90 + 80 * speck(n, 1)
      const u = w.reduced ? speck(n, 2) * it.w : (speck(n, 2) * it.w - t * pace) % it.w
      const x = Math.round(it.x - it.w / 2 + ((u + it.w) % it.w))
      const y = Math.round(it.y - it.h + 6 + speck(n, 3) * (it.h - 12))
      const long = 8 + Math.round(speck(n, 4) * 22)
      if (x < left || x + long > left + wide || w.plane.filled(x, y, y + 1)) continue
      if (w.plane.filled(x + long, y, y + 1)) continue
      ctx.globalAlpha = 0.28 + 0.3 * speck(n, 5)
      d('#b7e3d0', x, y, long, 1)
      ctx.globalAlpha = 1
    }
  },
}

/** `cols` and `rows` it fills; its square is the middle of its lowest row. */
export const current = ({ cols, rows, speed = 150 }) => ({
  kind,
  id: 'current',
  w: cols * size,
  h: rows * size,
  speed,
  free: true,
})
