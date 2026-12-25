import { speck } from '../../paint/raster.js'
import { poses } from '../marks.js'

const S = Math.sin

const bead = poses(
  12,
  22,
  ({ d }, n) => {
    const r = 2 + n
    for (let v = -r; v <= r; v++) {
      const w = Math.sqrt(Math.max(0, r * r - v * v)) * (v < 0 ? 0.8 : 1)
      d('#c4dcec2e', -w, v, 2 * w + 1)
      if (v > 0) d('#c4dcec30', w * 0.2, v, w * 0.8)
    }
    d('#eaf6ffb0', -r + 1 + (n > 1 ? 1 : 0), -r + 2, n > 1 ? 2 : 1, n > 1 ? 2 : 1)
  },
  11,
)

/**
 * Drops on the glass between her and us. Some hold still, some gather and run down. Give it `rooms` that
 * are wet, or `comes: { weather: 'rain' }`. `many` is how many.
 */
export function drops({ many = 24, ...rest } = {}) {
  return {
    act: {
      name: 'drops',
      passes: true,
      fade: 2,
      lasts: 40,
      hold() {},
      step(it) {
        if (it.age > 40) it.over = true
      },
      paint(it, { ctx, d }, s) {
        // They belong to the glass, not to any place, so they stay when she walks.
        const wide = s.right - s.left
        const high = s.bottom - s.top
        for (let n = 0; n < many; n++) {
          const x = s.left + speck(n, 1, 33) * wide
          const y = s.top + speck(n, 2, 33) * high
          if (n % 4) {
            bead(ctx, x, y, n % 3)
            continue
          }
          // It hangs, fills, and lets go in two or three short runs.
          const time = 9 + 6 * speck(n, 3, 33)
          const u = ((s.t + n * 2.3) % time) / time
          const run = u < 0.5 ? 0 : (u - 0.5) * 2
          const fall = (run + 0.09 * S(run * 19)) * high * 0.8
          const start = y - high * 0.4
          for (let v = 14; v < Math.min(fall, 60); v += 3)
            d('#c4dcec1c', x + S((fall - v) * 0.05) * 2, start + fall - v, 1, 3)
          bead(ctx, x + S(fall * 0.05) * 2, start + fall, u < 0.25 ? 1 : 2)
        }
      },
    },
    ...rest,
  }
}
