import { alongOf, seen, sound } from '../../kit/behind/stage.js'
import { speck } from '../../kit/paint/raster.js'

// A whole flock right before one's eyes, gone before one can count it. Something has startled them.
const S = Math.sin
const R = Math.round
const [dark, edge] = ['#0a0e20', '#2f3860']
const many = 17

const act = {
  name: 'burst',
  passes: true,
  fade: 0.2,
  lasts: 3,
  begin(it, w) {
    it.way = w.hero.dir
    it.x = alongOf(it, w) * it.layer.rate - it.way * (w.reduced ? 0 : 420)
    sound(it, w, 'wings', { volume: 0.7 })
  },
  hold() {},
  step(it, w, dt) {
    it.x += it.way * 390 * dt
    if (seen(it, w).x * it.way > 460) it.over = true
  },
  paint(it, { d }, s) {
    for (let n = 0; n < many; n++) {
      const back = speck(n, 1, 161) * 240 - 120
      const x = R(it.x + it.way * back)
      const high = 40 + speck(n, 2, 161) * 170
      const y = R(s.top + high + 18 * S(it.age * 3 + n) + it.age * 14 * (speck(n, 3, 161) - 0.5))
      // Two sizes: some are nearer still.
      const big = n % 4 ? 1 : 2
      const up = s.w.reduced ? n % 2 : S(it.age * 24 + n * 1.9) > 0
      d(dark, x - 5 * big, y, 10 * big, 3 * big)
      d(dark, x + it.way * 5 * big - big, y - big, 3 * big, 3 * big)
      d(dark, x - it.way * 7 * big - big, y + big, 3 * big, big)
      for (let i = 0; i < 4; i++)
        d(dark, x - 2 * big - i * it.way * big, up ? y - (i + 1) * 2 * big : y + 2 * big + i * 2 * big, 4 * big, 2 * big) // prettier-ignore
      d(edge, x - 3 * big, y, 5 * big, 1)
    }
  },
}

export const burst = (options) => ({
  act,
  comes: { hears: ['bell', 'thud', 'crack', 'creak', 'whistle'], after: 0, rest: 45, chance: 0.6 },
  ...options,
})
