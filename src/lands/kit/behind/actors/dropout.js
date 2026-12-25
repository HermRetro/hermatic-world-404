import { speck } from '../../paint/raster.js'
import { airs } from '../tones.js'
import { sound } from '../stage.js'

const R = Math.round
const ink = '#0f1229'
const S = Math.sin

/**
 * A square drops out of the far land without a sound. Its hole stays. Much later, `after` seconds, a
 * thud.
 * `x` and `y` say where the square is cut from: choose a place where the layer has something in it. Only
 * works in a layer with art. `size` is its edge in pixels.
 *
 * @param {{ size?: number, after?: number, air?: any, [more: string]: any }} [options]
 */
export function dropout({ size = 24, after = 9, air = airs.dusk.far, ...rest } = {}) {
  const loose = 1.6
  const half = size / 2
  return {
    act: {
      name: 'dropout',
      lasts: after,
      fade: 0.1,
      start(it, w) {
        it.missing = w.kept(it)
        it.fell = 0
      },
      begin(it) {
        it.missing = false
        it.fell = 0
        it.landed = false
      },
      hold(it) {
        it.missing = true
        it.fell = 999
      },
      step(it, w, dt) {
        if (it.age > loose) {
          it.missing = true
          it.fell = 34 * (it.age - loose) ** 2
        }
        if (it.age < after) return
        if (!it.landed) {
          it.landed = true
          sound(it, w, 'thud', { volume: 1.3, range: 1600 })
        }
        if (it.age > after + 5) it.over = true
      },
      stay(it, { d }, s) {
        if (!it.missing) return
        const x = R(it.x - half)
        const y = R(it.y - half)
        d(ink, x - 1, y - 1, size + 2, size + 2)
        d(air.mist, x, y, size, size)
        d(air.back, x, y, size, size * 0.6)
        d('#fff3bb', x + size * 0.68, y + 5)
        d(air.rim, x + size * 0.3, y + 9)
        // The edge of the hole still has its thickness on two sides.
        d(air.shade, x, y, size, 2)
        d(air.shade, x, y, 2, size)
        if (s.t % 7 > 6.4) d('#fff3bb', x + size * 0.68 - 1, y + 5, 3)
      },
      paint(it, b, s) {
        const { d } = b
        if (it.fell > 620) return dust(it, b, s)
        const early = Math.min(1, it.age / loose)
        const shake = !it.missing && early > 0.4 ? R(S(it.age * 17) * 0.8) : 0
        const x = R(it.x - half) + shake
        const y = R(it.y - half + it.fell)
        d(ink, x - 1, y - 1, size + 2, size + 2)
        s.piece(it.x - half, it.y - half, size, size, x, y)
        d(air.rim, x, y, size)
        d(air.rim, x, y, 1, size)
      },
    },
    comes: { after: 3, once: true },
    ...rest,
  }

  // Where it came down something rises over the hills, a good while after it should have.
  function dust(it, b, s) {
    const since = it.age - after
    if (since < 0 || since > 5) return
    const foot = s.foot + 6
    for (let n = 0; n < 12; n++) {
      const u = (n - 5.5) * (3 + since * 3.4)
      const up = since * (6 + 5 * speck(n, 4, 9)) - since * since * 0.7
      const r = (4 + since * 1.7) * (1.2 - Math.abs(n - 5.5) / 8)
      b.disk(air.rim + (since < 1.6 ? '60' : since < 3.2 ? '3c' : '20'), it.x + u, foot - up, r, r * 0.6)
    }
  }
}
