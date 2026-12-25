import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { toward } from '../../kit/parts/machinery.js'

// Clocks lie on the bottom of the channel, and they go: very slowly, and the wrong way. The one under her feet
// lights up as long as she stands over it.
const R = Math.round
const ink = '#101526'

const dial = (r, more) =>
  still(2 * r + 18, 2 * r + 26, (b, w, h) => {
    const [x, y] = [w / 2, h / 2]
    more(b, x, y, r)
    b.disk(ink, x, y, r + 3)
    b.disk('#46506e', x, y, r + 2)
    b.disk('#7f8db0', x - 1, y - 1, r + 1)
    b.disk(ink, x, y, r)
    b.disk('#bcd6d0', x, y, r - 1)
    for (let n = 0; n < 12; n++)
      b.d('#2f4a66', x + (r - 3) * Math.sin((n * Math.PI) / 6), y - (r - 3) * Math.cos((n * Math.PI) / 6))
    // Weed has begun with it.
    for (let n = 0; n < r; n++) b.d(n % 3 ? '#2f6d63' : '#4fa088', x - r + n * 0.9, y + r * 0.55 + 3 * Math.sin(n), 2, 3 + (n % 4))
  }) // prettier-ignore

const sorts = {
  round: { r: 11, draw: dial(11, () => {}) },
  small: {
    r: 7,
    draw: dial(7, ({ d }, x, y) => {
      for (const u of [-6, 4]) d(ink, x + u, y - 13, 4, 6)
      d('#7f8db0', x - 1, y - 14, 3, 3)
      for (const u of [-6, 5]) d('#46506e', x + u, y + 8, 2, 4)
    }),
  },
  case: {
    r: 9,
    draw: dial(9, ({ d }, x, y) => {
      d(ink, x - 13, y - 13, 26, 34)
      d('#4a3a52', x - 12, y - 12, 24, 32)
      d('#6b5570', x - 12, y - 12, 24, 2)
    }),
  },
}

const kind = {
  layer: -3,
  start(it) {
    it.lit = 0
  },
  step(it, w, dt) {
    const over = Math.abs(w.hero.x - it.x) < 22 && Math.abs(w.hero.y - it.y) < 80
    if (over && !it.over) w.noise('glass-tap', it.x, it.y, { volume: 0.5, pitch: 0.6 + it.r * 0.02 })
    it.over = over
    it.lit = toward(it.lit, over ? 1 : 0, dt * (over ? 2.4 : 0.5))
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const { draw, r } = sorts[it.sort]
    const middle = y - r - 5
    draw(b.ctx, x, middle + r + 13)
    if (it.lit > 0) {
      b.ctx.globalAlpha = Math.ceil(it.lit * 4) / 4
      b.disk('#fff3bb', x, middle, r - 1)
      b.ctx.globalAlpha = 1
    }
    const past = -w.time / (90 + 60 * speck(it.homeX, 3, 7))
    for (const [part, long] of [
      [past + it.homeX, r - 6],
      [past * 12, r - 3],
    ])
      b.line(
        ink,
        x,
        middle,
        x + long * Math.sin(part * 2 * Math.PI),
        middle - long * Math.cos(part * 2 * Math.PI),
        1,
      )
    emit(b.ctx, x, middle, 26 + 22 * it.lit, 0x8fe0d8, 0.35 + 0.6 * it.lit)
  },
}

/** `sort` is `round`, `small` or `case`. It lies on the bottom, on the square it is set down. */
export const drowned = (sort, more) => ({ kind, sort, r: sorts[sort].r, w: 24, h: 30, ...more })
