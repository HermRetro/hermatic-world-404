import { alongOf, sound } from '../../kit/behind/stage.js'
import { poses } from '../../kit/behind/marks.js'
import { speck } from '../../kit/paint/raster.js'

// The heads of the meadow, gone to seed, close before her: a handful of pale stars as large as her hand, carried
// up over the edge by the air that comes from below.
const { cos, sin, PI, round: R } = Math
const lasts = 9
const star = poses(
  44,
  52,
  ({ d, line }, n) => {
    const lean = [-3, 0, 3][n]
    line('#fff3e2b0', lean, 0, 0, 22)
    for (let i = 0; i < 11; i++) {
      const a = PI + (i / 10) * PI
      const [x, y] = [lean + 17 * cos(a), 13 * sin(a) - 2]
      line('#fff3e290', lean, 0, R(x), R(y))
      d('#fffaf0c0', x - 1, y - 1, 3, 2)
    }
    d('#a67a78', -1, 21, 3, 7)
  },
  20,
)

/** @param {{ many?: number, [more: string]: any }} [options] */
export const seeds = ({ many = 9, ...rest } = {}) => ({
  act: {
    name: 'seeds',
    passes: true,
    lasts,
    fade: 1,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate
      sound(it, w, 'gust', { volume: 0.35 })
    },
    hold() {},
    step(it) {
      it.over = it.age > lasts
    },
    paint(it, { ctx }, s) {
      const age = s.w.reduced ? 4 : it.age
      for (let n = 0; n < many; n++) {
        const u = (age - 3.4 * speck(n, 1, 41)) / (3.6 + 2 * speck(n, 2, 41))
        if (u < 0 || u > 1) continue
        const x = s.left - 40 + u * (s.right - s.left + 80)
        // They keep to the lower edge and to the upper one, and leave the middle to her.
        const low = n % 3 !== 0
        const y = low ? s.bottom - 20 - 50 * speck(n, 3, 41) - 40 * u : s.top + 24 + 30 * speck(n, 3, 41)
        star(ctx, x, y + 9 * sin(age * 1.4 + n * 2), Math.floor(age * 1.5 + n) % 3)
      }
    },
  },
  ...rest,
})
