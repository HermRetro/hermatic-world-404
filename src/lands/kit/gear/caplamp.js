import { emit } from '../../../lighting/lights.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { sense } from '../sense.js'

// The postman's spare lamp, once it is hers (`w.agreed.lamp`). It is for the eye only: what waits for light or
// shuns it does not notice, so it neither solves nor spoils anything. Next to a better light it goes out.
const radius = 60

/** @param {any} w */
export function caplamp(w) {
  const strength = (h) => {
    if (!w.agreed?.lamp || !w.on(null, w.agreed.lamp) || h.swimming) return 0
    return clamp(w.dark * 2.5, 0, 1) * clamp(1.3 - 3 * w.lit(h.x, h.y - 20), 0, 1)
  }
  return {
    name: 'caplamp',
    /** How brightly it burns, from 0 to 1. */
    burns: () => (w.hero ? strength(w.hero) : 0),
    paint(b) {
      const h = w.hero
      const bright = h ? strength(h) : 0
      if (bright < 0.05) return
      const y = h.y - sense(h) * (h.low ? 18 : 30)
      emit(b.ctx, h.x + h.dir * 4, y, radius * (0.5 + 0.5 * bright), '#ffe2a8', bright)
    },
  }
}
