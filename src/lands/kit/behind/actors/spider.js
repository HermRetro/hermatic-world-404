import { poses } from '../marks.js'
import { toward } from '../../numbers.js'
import { dark, edge } from './usual.js'

const S = Math.sin

/**
 * A spider on her thread, right before our eyes. She comes down to look while everything is still and is
 * gone upwards at the first loud sound or quick step. `x`, `y` is where her thread is tied, `long` how
 * far down she comes.
 *
 * @param {{ long?: number, [more: string]: any }} [options]
 */
export function spider({ long = 150, ...rest } = {}) {
  const show = poses(
    44,
    40,
    ({ d, disk, line }, n) => {
      for (const side of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const spread = [15, 18, 17, 12][i]
          const up = [-12, -6, 5, 13][i] + (n && i % 2 === n % 2 ? 2 : 0)
          const kx = side * spread * 0.62
          const ky = up * 0.5 - 6
          line(dark, 0, -2, kx, ky, 2)
          line(dark, kx, ky, side * spread, up, i === 1 ? 2 : 1)
          line(edge, kx, ky, side * (spread - 2), up - 1)
        }
      disk(dark, 0, -7, 7, 8)
      disk(dark, 0, 3, 5, 4)
      // A pale mark on her back, a little like a page.
      d(edge, -3, -11, 6, 7)
      d('#6b6f92', -2, -10, 4, 1)
      d('#6b6f92', -2, -8, 3, 1)
      d('#6b6f92', -2, -6, 4, 1)
      d('#d9985a', -3, 4, 2, 1)
      d('#d9985a', 1, 4, 2, 1)
    },
    20,
  )
  return {
    act: {
      name: 'spider',
      start(it) {
        it.down = 0.2
        it.fled = 0
      },
      hear(it) {
        it.fled = 3
      },
      hold(it) {
        it.down = 0.6
      },
      step(it, w, dt) {
        it.fled = Math.max(0, it.fled - dt)
        if (Math.abs(w.hero.vx) > 150) it.fled = Math.max(it.fled, 0.6)
        const goal = it.fled ? 0.12 : w.quiet >= 1 ? 1 : 0.55
        it.climbs = Math.abs(goal - it.down) > 0.01
        it.down = toward(it.down, goal, dt * (it.fled ? 0.9 : 0.14))
      },
      paint(it, { ctx, d }, s) {
        const y = it.homeY + it.down * long
        const sway = 3 * it.down * S(s.t * 0.9)
        for (let v = Math.max(it.homeY, s.top); v < y; v += 6)
          d(
            '#3b4266',
            it.x + (sway * (v - it.homeY)) / Math.max(1, y - it.homeY),
            v,
            1,
            Math.min(6, y - v),
          )
        show(ctx, it.x + sway, y, it.climbs ? 1 + (Math.floor(it.down * 60) % 2) : 0)
      },
    },
    ...rest,
  }
}
