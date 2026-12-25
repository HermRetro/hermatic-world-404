import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { iron } from '../furniture/tones.js'
import { inSnow, plain, twofold } from './relic.js'

// A lamp post that somebody has set up in the snow. A square is missing from its foot. Once it is back the lamp burns
// red for good, and what lies round it is to be seen.
const [wide, tall] = [44, 92]
const mast = twofold(wide, tall, ({ d, line }) => {
  const x = wide / 2
  d(ink, x - 3, 14, 7, tall - 32)
  d(iron[3], x - 2, 14, 5, tall - 32)
  d(iron[4], x - 2, 14, 1, tall - 32)
  // A neck that bends over whoever comes by.
  line(ink, x, 14, x + 9, 5, 5)
  line(ink, x + 9, 5, x + 14, 7, 5)
  line(iron[3], x, 14, x + 9, 5, 3)
  line(iron[3], x + 9, 5, x + 14, 7, 3)
  for (const y of [30, 34, 60]) d(ink, x - 5, y, 11, 2)
  // The box at its foot, open where the square is missing.
  d(ink, x - 13, tall - 21, 26, 21)
  d(iron[3], x - 12, tall - 20, 24, 20)
  d(iron[4], x - 12, tall - 20, 24, 1)
  d(iron[2], x + 10, tall - 19, 2, 19)
})
const shade = twofold(24, 14, ({ d }) => {
  for (let n = 0; n < 8; n++) d(ink, 11 - n - 2, n, 2 * n + 5, 2)
  for (let n = 1; n < 7; n++) d(iron[3], 12 - n - 2, n, 2 * n + 1, 1)
  d(ink, 3, 9, 18, 4)
})
const [glow, dull] = ['#ff6a52', '#5c6991']
const lit = (it, w) => w.meets(it, it.after)
const reach = 96

/** `after` is what has to hold for it to burn. */
export const lampPost = (options) => ({
  kind: {
    layer: -5,
    step(it, w) {
      it.clears = lit(it, w) ? reach : 0
    },
    light: (it, w) => (lit(it, w) ? { x: it.x + 14, y: it.y - 78, radius: 120 } : null),
    paint(it, b, w) {
      const [x, y] = [Math.round(it.x), Math.round(it.y)]
      const on = lit(it, w)
      const snowy = !on && !plain(it, w)
      const { d } = snowy ? inSnow(b.ctx) : b
      mast(b.ctx, x, y, snowy)
      d(ink, x + 9, y - 79, 12, 8)
      d(on ? glow : dull, x + 10, y - 78, 10, 6)
      if (on) d('#fff3bb', x + 13, y - 77, 4, 4)
      shade(b.ctx, x + 14, y - 75, snowy)
      if (!on) return
      emit(b.ctx, x + 14, y - 74, 120, glow, 0.9)
    },
  },
  w: wide,
  // The middle of the clear place is a little under the lamp.
  h: 80,
  ...options,
})

/** A place its light falls on, so that one sees what is there: `clears` round it. */
export const pool = ({ after, clears, ...more }) => ({
  kind: {
    layer: -5,
    step(it, w) {
      it.clears = lit(it, w) ? clears : 0
    },
    paint(it, b, w) {
      if (lit(it, w)) emit(b.ctx, it.x, it.y - 10, clears, glow, 0.45)
    },
  },
  w: 16,
  h: 16,
  free: true,
  after,
  ...more,
})
