import { ink, cream } from '../../../art/brush.js'
import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { fires } from '../../fires.js'
import { speck } from '../../kit/paint/raster.js'
import { ground, landmark } from './landmark.js'

// The moon. Its half has no hole on the road, the sky itself leaves it out (`src/nature/sky.js`). By the whole moon
// flowers open at every fire of the road, and the old dial shows the hour by night as well.
const R = Math.round
/** How far the night has come, 0 by day and 1 from dusk to dawn, over half an hour at both ends. */
const nightly = (w) => {
  const hour = w.hour()
  const since = hour > 12 ? hour - 19 : 5.2 - hour
  return Math.max(0, Math.min(1, since * 2))
}

const beds = [-52, -45, -37, 33, 41, 50, 58]
const flowers = fires
  .filter(({ land }) => land === 'road')
  .map(({ x, n }) =>
    landmark('deadair', {
      id: 'moonflowers-' + n,
      mend(it, w) {
        if (Math.abs(w.hero.x - x) < 200) w.noise('chime', x, it.y - 10, { note: -5, volume: 0.48 })
      },
      x,
      y: ground(x),
      w: 130,
      h: 40,
      layer: 1,
      whole: {
        atop(it, b, w, t, age) {
          const { d } = b
          const grown = Math.min(1, age / 4)
          const open = nightly(w) * grown
          for (const [i, side] of beds.entries()) {
            const u = x + side + R(speck(n, i) * 4)
            const y = ground(u) + 1
            const high = R((9 + speck(i, n) * 9) * grown)
            const sway = w.reduced ? 0 : R(Math.sin(t * 0.9 + u) * 0.7)
            const top = y - high
            d('#35604f', u, top, 1, high)
            d('#5a8f73', u + (i % 2 ? 1 : -3), top + R(high * 0.55), 3, 1)
            const [v, c] = [top - 1, u + sway]
            if (open < 0.3) {
              d(ink, c - 1, v - 4, 3, 5)
              d('#8b72c0', c, v - 4, 1, 4)
              continue
            }
            const r = open > 0.8 ? 4 : 3
            d(ink, c - r, v - 2, 2 * r + 1, 3)
            d(ink, c - 2, v - r, 5, r + 3)
            d('#dfe6ff', c - r + 1, v - 1, 2 * r - 1, 1)
            d('#dfe6ff', c - 1, v - r + 1, 3, r + 1)
            d(cream, c, v - 1, 1, 1)
            emit(b.ctx, c, v - 1, 20, cool, 0.35 * open)
          }
        },
      },
    }),
  )

const plate = { x: 3176, y: ground(3210)-31, r: 9 }
const dial = landmark('deadair', {
  id: 'moondial',
  x: plate.x,
  y: ground(plate.x),
  w: 40,
  h: 60,
  layer: 1,
  whole: {
    atop(it, b, w) {
      const lit = nightly(w)
      if (!lit) return
      const { x, y, r } = plate
      const hour = w.hour()
      const a = ((hour % 12) / 12) * 2 * Math.PI - Math.PI / 2
      b.ctx.globalAlpha = lit
      b.line(cream, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 2)
      for (let n = 0; n < 4; n++) {
        const k = (n * Math.PI) / 2
        b.d('#a9c4ff', x + Math.cos(k) * (r + 1), y + Math.sin(k) * (r + 1), 1, 1)
      }
      b.ctx.globalAlpha = 1
      emit(b.ctx, x, y, 30, cool, 0.6 * lit)
    },
  },
})

export const deadair = [flowers, dial]
