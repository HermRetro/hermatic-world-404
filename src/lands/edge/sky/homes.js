import { halo } from '../../kit/behind/marks.js'
import { sound } from '../../kit/behind/stage.js'
import { air, colOf, rowOf } from '../../kit/tiles.js'
import { atPeace } from './peace.js'

// Who lives in the rooms up there is never seen. But they are at home: a bell opens the front door and brings
// light into every window, and when somebody sits outside for long enough the lamp at the bed goes out.
const [glow, bright] = ['#ffcc87', '#fff3bb']
const [answers, late] = [7, 9]

/** @type {Record<string, (...all: any[]) => any>} */
const lights = {
  door({ d }, x, y, awake) {
    if (!awake) return [x - 6, y - 26, 30]
    // Wide open, and nobody in it.
    d(bright, x - 11, y - 47, 22, 47)
    d('#ffcc8790', x - 50, y, 44, 2)
    return [x, y - 24, 46]
  },
  bed({ ctx, d }, x, y, awake, tired) {
    if (tired && !awake) return null
    halo(ctx, x + 42, y - 21, 13, glow)
    d(glow, x + 39, y - 24, 6, 6)
    return [x + 42, y - 21, 30]
  },
  table({ d, ctx }, x, y, awake) {
    if (!awake) return null
    halo(ctx, x + 14, y - 23, 13, glow)
    d(bright, x + 13, y - 24, 3, 5)
    return [x + 14, y - 22, 28]
  },
  clock({ d, disk }, x, y, awake, _, t) {
    // Its pendulum, over the place where the drawing has one that hangs.
    const u = Math.round(3 * Math.sin(t * 2.6))
    d('#7c6a8a', x - 5, y - 32, 10, 24)
    d('#e6c4c4', x + (u >> 1), y - 30, 1, 13)
    disk(awake ? bright : glow, x + u, y - 16, 2)
    return [x, y - 16, awake ? 26 : 12]
  },
  chimney({ d }, x, y, awake) {
    if (awake) d(bright, x - 6, y - 18, 11, 9)
    return [x, y - 14, awake ? 40 : 26]
  },
}

export const homes = ({ list, period, ...rest }) => ({
  act: {
    name: 'homes',
    // They hear her wherever she is.
    passes: true,
    start(it) {
      it.rung = -99
      it.sat = 0
    },
    hear(it, name, w) {
      if (name !== 'bell' || w.time - it.rung < answers) return
      it.rung = w.time
      // Under the road nobody hears a door that is up there.
      const { x, y } = w.hero
      if (w.plane.bitsAt(colOf(x), rowOf(y - 10)) & air) sound(it, w, 'door', { volume: 0.4 })
    },
    hold(it, w) {
      this.step(it, w)
    },
    step(it, w) {
      const tired = w.hero.sit > late && !atPeace(w, it.land)
      if (tired && !it.tired) sound(it, w, 'switch', { volume: 0.5 })
      it.tired = tired
    },
    paint(it, b, { left, right, foot, t, w, shine }) {
      const awake = w.time - it.rung > 1.2 && w.time - it.rung < answers
      for (const [x, y, wide, , what] of list) {
        const from = Math.round(x + wide / 2)
        for (let u = from + Math.floor((left - from) / period) * period; u < right + 60; u += period) {
          const lamp = lights[what]?.(b, u, foot + y, awake, it.tired, t)
          if (lamp) shine(...lamp, glow, awake ? 0.8 : 0.5)
        }
      }
    },
  },
  ...rest,
})
