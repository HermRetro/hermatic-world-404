import { passing } from '../../../kit/behind/index.js'
import { gear } from '../gear.js'

// Nearer than she is, and nearly black: a wheel that belongs to nothing she can see, and chains.
const [dark, edge] = ['#0c0810', '#2c1d24']
const wheels = {}
const wheel = (r) =>
  (wheels[r] ??= gear({ r, teeth: 20, tones: { body: dark, shade: '#08050b', rim: edge } }))

/** A wheel rolls past along the upper edge of the picture, or the lower one. `y` is its axle. */
export const rolls = ({ r = 120, way = 1, ...more }) =>
  passing({
    wide: 2 * r,
    way,
    pace: 72,
    sits: 'slows',
    paint({ ctx }, s, it) {
      // It turns as far as it has come: a tooth is a twentieth of its rim.
      wheel(r)(ctx, 0, 0, ((it.gone / (2 * Math.PI * r)) * 80) % 16)
    },
    ...more,
  })

/** Chains hang before the picture. On every beat they are a little shaken. `at` are pixels from its place. */
export const chains = ({ at, long = 460, ...more }) => ({
  act: {
    name: 'chains',
    paint(it, { d }, s) {
      const beat = s.w.reduced ? 0 : s.w.time % 1
      for (const [n, u] of at.entries()) {
        const top = it.y - long / 2 + n * 5
        for (let v = 0; v < long; v += 18) {
          const y = top + v
          if (y < s.top - 18 || y > s.bottom) continue
          // The jolt runs down the chain.
          const late = beat - v / 900
          const x = it.x + u + (late > 0 && late < 0.12 ? 1 : 0)
          d(dark, x - 5, y, 10, 12)
          d(edge, x - 5, y, 1, 11)
          d('#1d1319', x - 2, y + 3, 4, 6)
          d(dark, x - 2, y + 10, 4, 9)
        }
      }
    },
  },
  ...more,
})
