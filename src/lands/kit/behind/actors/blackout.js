import { speck } from '../../paint/raster.js'
import { airs } from '../tones.js'
import { halo } from '../marks.js'
import { behindOf } from '../stage.js'

const ink = '#0f1229'

/**
 * The lit windows of a `city` go dark one by one, ahead of her, the way she walks. When she has sat
 * still for a while, or after `lasts` seconds, they come back. With a `hint` one window stays lit all
 * along, the one in front of that place, and somebody stands in it. `on` has to be a layer with a
 * `city`.
 */
export function blackout({
  pace = 85,
  lasts = 50,
  air = airs.deep.mid,
  lamp = '#ffcc87',
  ...rest
} = {}) {
  return {
    act: {
      name: 'blackout',
      passes: true,
      fade: 0.3,
      lasts,
      begin(it, w) {
        it.from = it.to = behindOf(it, w, w.hero).x
        it.back = false
      },
      hold(it, w) {
        const { x } = behindOf(it, w, w.hero)
        it.from = x - 170
        it.to = x + 170
      },
      step(it, w, dt) {
        const { vx } = w.hero
        if (!it.back) {
          if (vx > 20) it.to += pace * dt
          if (vx < -20) it.from -= pace * dt
          if (it.age > lasts || (w.quiet >= 1 && it.to - it.from > 90 && !it.hint)) it.back = true
          return
        }
        const shut = Math.min(pace * 0.8 * dt, (it.to - it.from) / 2)
        it.from += shut
        it.to -= shut
        if (it.to - it.from < 1) it.over = true
      },
      paint(it, b, s) {
        const { art } = it.layer
        const goal = it.hint && behindOf(it, s.w, it.hint)
        let best = null
        let gap = 90
        for (let at = Math.floor(s.left / art.period) * art.period; at < s.right; at += art.period)
          for (const [n, one] of art.panes.entries()) {
            const x = at + one.u
            if (x < s.left - 6 || x > s.right) continue
            // Each has its own moment, a little before or after its neighbours.
            const stray = 80 * (speck(n, 6, 61) - 0.5)
            if (x < it.from + stray || x > it.to + stray) continue
            const y = s.foot + one.v
            b.d(air.shade, x, y, one.w, one.h)
            if (!goal) continue
            const away = Math.hypot(x - goal.x, y - goal.y)
            if (away < gap) {
              gap = away
              best = { x, y }
            }
          }
        if (best) awake(b, best.x, best.y, s)
      },
    },
    comes: { after: 2, rest: 80 },
    ...rest,
  }

  function awake({ ctx, d }, x, y, s) {
    halo(ctx, x + 3, y + 3, 24, lamp)
    d(ink, x - 2, y - 3, 10, 13)
    d(lamp, x - 1, y - 2, 8, 11)
    d('#fff3bb', x - 1, y - 2, 8, 2)
    d(ink, x + 1, y + 1, 4, 3)
    d(ink, x, y + 4, 6, 5)
    s.shine(x + 3, y + 3, 26, lamp, 0.7)
  }
}
