import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'

// The lamp under the pool. It shines past the small newt of the mosaic, and that stands on the wall over the water
// as large as the real one.
const R = Math.round
const wide = 168
const scale = 3.9

// The same animal as in `small` of pieces/bathing.js, thrown on the wall: a ring that does not close, its frill, and
// four short legs on the outer side.
const spots = []
for (let n = 0; n < 34; n++) {
  const a = -1.9 + n * 0.128
  const r = 11 - n * 0.06
  spots.push([Math.cos(a) * r, Math.sin(a) * r, n < 5 ? 3 : n < 20 ? 2.4 : n < 29 ? 1.4 : 0.6])
}
const [hx, hy] = [Math.cos(-2.05) * 11, Math.sin(-2.05) * 11]
spots.push([hx, hy + 0.6, 3.6], [hx + 4.5, hy - 2.6, 1], [hx + 6, hy, 1], [hx + 2.5, hy - 4.4, 1])
for (const a of [-1.15, -0.75, 0.35, 0.75])
  for (let r = 11; r < 16; r++) spots.push([Math.cos(a) * r, Math.sin(a + (r - 10) * 0.02) * r, 0.9])
const dark = (x, y) => spots.some(([u, v, r]) => Math.hypot(x / scale - u, y / scale - v) < r + 0.3)

const shadow = still(wide, wide, ({ d }) => {
  for (let v = 0; v < wide; v += 2)
    for (let u = 0; u < wide; u += 2) {
      const [x, y] = [u + 1 - wide / 2, v + 1 - wide / 2]
      const far = Math.hypot(x, y) / (wide / 2)
      const checked = (u + v) % 4 === 0
      if (far > 0.99 || dark(x, y) || (far > 0.86 && !checked)) continue
      d(checked ? '#7fc4b0' : speck(u, v, 13) < 0.5 ? '#3d8f88' : '#4f9c92', u, v, 2, 2)
    }
})

const kind = {
  layer: -5,
  start: (it, w) => (it.up = w.meets(it) ? 1 : 0),
  step(it, w, dt) {
    if (w.meets(it)) it.up = Math.min(1, it.up + dt / 2.5)
  },
  light: (it) => (it.up > 0.3 ? { x: it.x, y: it.y + it.pool, radius: 120 * it.up } : null),
  paint(it, b, w, t) {
    if (!it.up) return
    const sway = w.reduced ? 0 : Math.sin(t * 0.6) * 2
    b.ctx.globalAlpha = 0.8 * it.up
    shadow(b.ctx, R(it.x + sway), R(it.y))
    b.ctx.globalAlpha = 1
    emit(b.ctx, it.x, it.y + it.pool, 130 * it.up, '#ffd98a', 0.9)
    emit(b.ctx, it.x, it.y - wide / 2, 150 * it.up, '#9fe0d0', 0.4)
  },
}
/** Its square is the lowest one of the light on the wall; the lamp is `pool` pixels under it. */
export const newtLight = ({ pool, ...more }) => ({ kind, pool, w: wide, h: wide, free: true, ...more })
