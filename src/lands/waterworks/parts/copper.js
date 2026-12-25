import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { size } from '../../kit/tiles.js'
import { jack } from '../../kit/parts/sockets/flow.js'
import { looks } from '../../kit/parts/sockets/looks.js'
import { socket } from '../../kit/parts/sockets/socket.js'

// Bare copper over white china, from a clamp to whatever wants current far away. Drops of light run along it
// while it is fed.
const R = Math.round
const copper = { dark: '#54303f', body: '#a85c50', light: '#ed965b' }

/** Every `every` px along a way of upright and level pieces, `[x, y, dx, dy]`. */
function* along(points, from, every) {
  let passed = 0
  for (let n = 1; n < points.length; n++) {
    const [[x, y], [u, v]] = [points[n - 1], points[n]]
    const long = Math.abs(u - x) + Math.abs(v - y)
    const [dx, dy] = [Math.sign(u - x), Math.sign(v - y)]
    for (let s = (((from - passed) % every) + every) % every; s < long; s += every)
      yield [x + dx * s, y + dy * s, dx, dy]
    passed += long
  }
}

/** Paints the wire. `glow` 0 to 1. */
export function wire(b, points, glow, time) {
  const { e, f } = b.ctx.getTransform()
  const { width, height } = b.ctx.canvas
  const seen = (x, y) => x > -e - 20 && x < width - e + 20 && y > -f - 20 && y < height - f + 20
  for (let n = 1; n < points.length; n++) {
    const [[x, y], [u, v]] = [points[n - 1], points[n]]
    const [left, top] = [R(Math.min(x, u)), R(Math.min(y, v))]
    const [wide, tall] = [R(Math.abs(u - x)), R(Math.abs(v - y))]
    b.d(ink, left - 1, top - 1, wide + 4, tall + 4)
    b.d(copper.body, left, top, wide + 2, tall + 2)
    b.d(glow > 0.5 ? '#ffcc87' : copper.light, left, top, wide || 1, tall || 1)
  }
  for (const [x, y, dx] of along(points, 20, 72)) {
    if (!seen(x, y)) continue
    const [u, v] = [R(x), R(y)]
    b.d(ink, u - 3, v - 3, 8, 8)
    b.d('#c3d6d2', u - 2, v - 2, 6, 6)
    b.d('#7d97a0', u - 2, v + 2, 6, 2)
    b.d(copper.dark, dx ? u : u - 1, dx ? v - 1 : v, 2, 2)
  }
  if (glow < 0.1) return
  for (const [x, y] of along(points, time * 190, 96)) {
    if (!seen(x, y)) continue
    b.d('#fff3bb', R(x) - 1, R(y) - 1, 4, 4)
    emit(b.ctx, x, y, 20, undefined, 0.6 * glow)
  }
}

const kind = {
  ...jack,
  always: true,
  paint(it, b, w) {
    const { left, top } = it.land
    const points = it.path.map(([col, row]) => [left + col * size, top + row * size])
    wire(b, points, it.warm, w.reduced ? 0.4 : w.time)
    it.look.paint(it, b, w)
  },
}

/** A clamp for the plug. `path` columns and rows of the land its wire takes, `to` what it feeds there. */
export const clamp = ({ path, to, look = 'post', ...more }) => ({
  ...socket({ to, look, ...more }),
  kind,
  look: looks[look],
  path,
})
