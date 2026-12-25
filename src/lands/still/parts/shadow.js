import { speck } from '../../kit/paint/raster.js'
import { size } from '../../kit/tiles.js'
import { part } from '../look/tones.js'
import { cols, rows } from '../tower/way.js'
import { between } from '../tower/times.js'

// The belfry sends its shadow ahead. It grows on the paving of the market for as long as she goes, and in the last
// seconds there is grit in the air under the sinking floor: whoever stands there has been told.
const R = Math.round
const [wide, high] = [24, 13]
const [from, lands] = [22, 35]
const dark = '#2a2440'
const grit = ['#b8926f', '#e6c28a', '#7e6258']

const kind = {
  layer: -1,
  paint(it, { d, ctx }, w) {
    const { t } = it.land.kept
    if (t < from || t >= lands) return
    const near = part(t, from, lands)
    const ground = R(it.y)
    const middle = it.land.left + (between(cols, t) + wide / 2) * size
    const half = R((wide / 2) * size * (0.35 + 0.65 * near))
    ctx.save()
    // Three strips, the lower the shorter, so it has no hard end.
    for (let n = 0; n < 3; n++) {
      ctx.globalAlpha = (0.16 + 0.4 * near) * (1 - n * 0.2)
      d(dark, R(middle) - half + n * 6, ground + n * 2, 2 * (half - n * 6), 2)
    }
    ctx.restore()
    if (t < 27 || w.reduced) return
    const underside = it.land.top + (between(rows, t) + high) * size
    for (let n = 0; n < 14; n++) {
      const age = (t * 0.9 + speck(n, 1, 81)) % 1
      const y = underside + 90 * age * age
      if (y < ground - 2)
        d(grit[n % 3], R(middle + (speck(n, 2, 81) - 0.5) * wide * size), R(y), n % 3 ? 1 : 2, 2)
    }
  },
}

/** Lies on the paving, on the row she walks on. */
export const shadow = () => ({ kind, id: 'shadow', free: true, w: wide * size, h: 4 })
