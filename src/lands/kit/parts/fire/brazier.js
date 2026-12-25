import { still } from '../../paint/decor.js'
import { ink, violet, rose, peach } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { spread, embers, flame, sparks, ash } from './flames.js'
import { prompts } from '../../../words.js'

const R = Math.round

// Three ways to hold a fire. Each is drawn once; the flame comes on top.
const holders = {
  basket: {
    w: 22,
    h: 26,
    size: 0.86,
    paint({ d, line }, w, h) {
      const x = w / 2
      line(ink, x - 4, h - 12, x - 8, h - 2, 3)
      line(ink, x + 3, h - 12, x + 7, h - 2, 3)
      line('#8a7f9e', x - 3, h - 12, x - 7, h - 2)
      line('#625f80', x + 4, h - 12, x + 8, h - 2)
      d(ink, x - 1, h - 12, 3, 9)
      d(violet, x, h - 12, 1, 8)
      d(ink, x - 9, h - 23, 19, 9)
      d('#2f2137', x - 8, h - 22, 17, 6)
      for (const u of [-9, -4, 1, 6]) {
        d(ink, x + u, h - 23, 4, 11)
        d('#8a7f9e', x + u + 1, h - 23, 1, 9)
      }
      d(ink, x - 10, h - 25, 21, 4)
      d('#8a7f9e', x - 9, h - 24, 19, 2)
      d(peach, x - 9, h - 24, 12)
      d(ink, x - 6, h - 14, 13, 4)
      d(violet, x - 5, h - 13, 11, 2)
    },
  },
  bowl: {
    w: 28,
    h: 22,
    size: 1,
    paint({ d }, w, h) {
      const x = w / 2
      d(ink, x - 9, h - 5, 19, 5)
      d('#4d4a68', x - 8, h - 4, 17, 4)
      d('#8a86a6', x - 8, h - 4, 17)
      d(ink, x - 5, h - 11, 11, 7)
      d('#4d4a68', x - 4, h - 11, 9, 7)
      d('#625f80', x - 4, h - 11, 3, 7)
      for (let v = 0; v < 9; v++) {
        const half = R(13 * Math.sqrt(1 - (v / 10) ** 2))
        d(ink, x - half - 1, h - 20 + v, 2 * half + 3)
        d(v < 3 ? '#625f80' : '#4d4a68', x - half, h - 20 + v, 2 * half + 1)
        d('#34314f', x + half - 4, h - 20 + v, 4)
      }
      d(ink, x - 14, h - 22, 29, 4)
      d('#6f6b8c', x - 13, h - 21, 27, 2)
      d(peach, x - 13, h - 21, 27)
      d('#2f2137', x - 9, h - 21, 19, 2)
      d(ink, x + 6, h - 17, 1, 4)
    },
  },
  torch: {
    w: 14,
    h: 26,
    size: 0.6,
    paint({ d }, w, h) {
      const x = w / 2
      d(ink, x - 4, h - 12, 9, 11)
      d(violet, x - 3, h - 11, 7, 9)
      d(peach, x - 3, h - 11, 7)
      d(ink, x - 2, h - 9, 1, 1)
      d(ink, x + 2, h - 4, 1, 1)
      d(ink, x - 2, h - 21, 5, 19)
      d('#6d3746', x - 1, h - 20, 3, 17)
      d(rose, x - 1, h - 20, 1, 17)
      d(ink, x - 4, h - 23, 9, 6)
      d('#8a7f9e', x - 3, h - 22, 7, 3)
      d(peach, x - 3, h - 22, 4)
      d('#2f2137', x - 2, h - 23, 5)
    },
  },
}

/**
 * Something that holds a fire: `look` is 'basket' (iron, on legs), 'bowl' (stone) or 'torch' (on a wall).
 * A burning stick, a fire next to it or the end of a wick lights it, and it hands out sticks itself.
 *
 * - `sets` a signal that is on while it burns
 * - `lit` it burns from the start
 * - `seconds` how long it burns; its flame sinks with the time. For ever if left out
 * - `keep` stays lit for good, also in the save
 *
 * @param {Record<string, any>} [options]
 */
export function brazier({
  sets,
  lit = false,
  seconds = 0,
  keep = false,
  look = 'basket',
  ...more
} = {}) {
  const holder = holders[look]
  const draw = still(holder.w, holder.h, holder.paint)
  const top = (it) => it.y - holder.h + 3
  function turn(it, w, on) {
    it.lit = on
    it.left = on ? seconds : 0
    if (sets) w.set(it.land, sets, on, keep)
    if (on && keep) w.keep(it)
  }
  const height = (it) => (seconds ? 0.4 + 0.6 * Math.min(1, it.left / (seconds * 0.8)) : 1)
  return {
    ...more,
    w: holder.w,
    h: holder.h,
    free: more.free ?? look === 'torch',
    kind: {
      layer: look === 'torch' ? -1 : 0,
      reach: 14,
      returns: !keep && !lit,
      start: (it, w) => turn(it, w, lit || w.kept(it)),
      step(it, w, dt) {
        if (!it.lit) return
        if (w.levelAt(it.x, top(it)) !== null) return smother(it, w)
        if (seconds && (it.left -= dt) <= 0) return smother(it, w)
        if (w.ticks % 20 === 0) spread(w, it.x, top(it) - 6, 7, it)
      },
      cold: (it, w) => !it.lit && w.levelAt(it.x, top(it)) === null,
      kindle(it, w) {
        if (it.lit) {
          it.left = seconds
          return false
        }
        if (w.levelAt(it.x, top(it)) !== null) return false
        turn(it, w, true)
        w.puff({ x: it.x, y: top(it) - 4, vy: -50, count: 9, glow: true, colors: embers })
        return true
      },
      bounds: (it) => ({ left: it.x - 8, right: it.x + 8, top: top(it) - 12, bottom: it.y }),
      prompt: (it, w) => (it.lit && w.gear.tools.stick.left < 9 ? prompts.takeFire : null),
      wants: (it, w, load) => (it.lit && load.kind.kindle && !load.lit ? prompts.light : null),
      use(it, w) {
        if (w.carried) w.carried.kind.kindle(w.carried, w, it.x, it.y)
        else w.gear.tools.stick.take()
        return 'light'
      },
      light: (it) =>
        it.lit ? { x: it.x, y: top(it) - 8, radius: 96 * (0.6 + 0.4 * height(it)), hot: true } : null,
      paint(it, b, w, t) {
        const x = R(it.x)
        if (it.lit) flame(b, x, R(top(it)), holder.size * height(it), w.reduced ? 0 : t + it.homeX)
        draw(b.ctx, x, it.y)
        if (!it.lit) return
        emit(b.ctx, x, top(it) - 8, 96 * (0.6 + 0.4 * height(it)), undefined, 1.25)
        if (!w.reduced) sparks(b, x, top(it), t + it.homeX, holder.size)
      },
    },
  }

  function smother(it, w) {
    turn(it, w, false)
    w.noise('hiss', it.x, it.y)
    w.puff({ x: it.x, y: top(it), vy: -30, spread: 10, count: 8, gravity: -26, life: 0.9, colors: ash })
  }
}
