import { ink } from '../../../art/brush.js'

const R = Math.round

// A root comes out of the floor here and goes back into it. She can stand on it, and pass behind it.
const kind = {
  start(it) {
    it.thin = 0
  },
  box: (it) => ({
    left: it.x - it.w / 2 + 3,
    right: it.x + it.w / 2 - 3,
    top: it.y - it.h,
    bottom: it.y - it.h + 6,
    ledge: true,
  }),
  step(it, w, dt) {
    const { x, y } = w.hero
    const inside = Math.abs(x - it.x) < it.w / 2 + 6 && y > it.y - it.h + 4 && y <= it.y + 4
    it.thin = Math.max(0, Math.min(1, it.thin + (inside ? dt : -dt) * 5))
  },
  near(it, b) {
    const { ctx } = b
    const before = ctx.globalAlpha
    ctx.globalAlpha = before * (1 - 0.6 * it.thin)
    const half = it.w / 2
    for (let u = -half - 7; u < half + 7; u++) {
      const v = Math.abs(u) / (half + 7)
      const top = R(it.y - it.h * Math.sqrt(1 - v ** 3.2) - (v < 0.7 ? Math.sin(u * 0.3) : 0))
      const under = v < 0.45 ? R(it.y - it.h * 0.42 * Math.sqrt(1 - (v / 0.45) ** 2)) : it.y + 3
      b.d(ink, it.x + u, top - 1, 1, under - top + 2)
      b.d('#54303f', it.x + u, top, 1, under - top)
      const thick = under - top
      b.d('#7b4442', it.x + u, top, 1, Math.max(1, R(thick * 0.6)))
      b.d('#a65d4a', it.x + u, top, 1, Math.max(1, R(thick * 0.3)))
      b.d('#ffcc87', it.x + u, top, 1, 1)
      for (const n of [0.35, 0.72])
        if ((u + 40) % 11 > 2) b.d('#35203a', it.x + u, top + R(thick * n), 1, 1)
    }
    ctx.globalAlpha = before
  },
}

/**
 * The knuckle of a root, `wide` and `tall` squares. Its square is the left one of its two middle ones.
 * @param {{ wide?: number, tall?: number, [more: string]: any }} [options]
 */
export const knuckle = ({ wide = 2, tall = 2, ...more } = {}) => ({
  kind,
  w: wide * 16,
  h: tall * 16,
  dx: 8,
  ...more,
})
