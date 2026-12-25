import { ink } from '../../../../art/brush.js'
import { floorUnder, roofOver } from '../movers/machinery.js'

const R = Math.round
const gravity = 700
const spreads = 0.6

// The highest thing under it that is solid, or the ground.
function landing(it, w) {
  let y = floorUnder(w, it.x, it.top + 2, 60) ?? it.homeY
  let on = null
  for (const box of w.boxes) {
    if (box.left > it.x || box.right <= it.x || box.top < it.top || box.top >= y) continue
    y = box.top
    on = box.thing
  }
  return { y, on }
}

const kind = {
  layer: -1,
  start(it, w) {
    it.top = roofOver(w, it.homeX, it.homeY - 8, 60) ?? it.homeY - 80
    it.wait = it.after
    it.fall = null
    it.hit = -9
    it.foot = it.homeY
  },
  step(it, w, dt) {
    if (w.meets(it)) it.wait -= dt
    if (it.fall) {
      it.fall.v += gravity * dt
      it.fall.y += it.fall.v * dt
      const { y, on } = landing(it, w)
      it.foot = y
      if (it.fall.y < y) return
      it.fall = null
      it.hit = w.time
      w.noise('drip', it.x, y, { range: 240, soft: true })
      w.puff({
        x: it.x,
        y: y - 1,
        vy: -30,
        spread: 24,
        count: 3,
        life: 0.35,
        gravity: 240,
        colors: it.tones,
      })
      it.onDrop?.(it, w, on)
      return
    }
    if (it.wait > 0) return
    it.wait += it.every
    it.fall = { y: it.top + 3, v: 0 }
  },
  paint(it, { d }, w) {
    const [x, top, foot] = [R(it.x), R(it.top), R(it.foot)]
    const [drop, light] = it.tones
    // The stain it comes from.
    d(ink, x - 6, top, 13, 1)
    d('#41234b', x - 4, top + 1, 9, 1)
    const wet = w.meets(it) || it.fall
    if (it.puddle) {
      d(ink, x - 12, foot - 1, 25, 1)
      d(drop, x - 10, foot - 1, 21, 1)
      d(light, x - 5, foot - 1, 5, 1)
    }
    const past = w.time - it.hit
    if (it.puddle && past < spreads) {
      const far = w.reduced ? 7 : R(3 + (8 * past) / spreads)
      for (const u of [-far, far]) d(light, x + u - 1, foot - 2, 3, 1)
    }
    if (it.fall) return w.reduced ? undefined : d(light, x, R(it.fall.y), 1, 4)
    if (!wet) return
    // It gathers, hangs for a moment, and lets go.
    const full = Math.max(0, 1 - it.wait / Math.min(it.every, 2.5))
    d(drop, x, top + 1, 1, 1 + R(3 * full))
    if (full > 0.6) d(light, x, top + 1 + R(3 * full), 1, 1)
  },
}

/**
 * Water that drips from the roof over its square, onto the ground or whatever solid thing stands under it.
 *
 *     at(9, 15, drip({ every: 3 }))
 *
 * - `every` seconds from one drop to the next, `after` before the first, so that two of them do not keep step
 * - `when` it drips only while this holds
 * - `puddle: false` nothing lies below, where it falls into water, a bucket or grass
 * - `onDrop(it, w, on)` whenever one arrives, `on` being the thing it fell on, or null for the ground
 * - `tones` the colour of the drop and of the light on it
 * @param {Record<string, any>} [options]
 */
export const drip = ({
  every = 2.6,
  after = every / 2,
  puddle = true,
  tones = ['#5f93a8', '#dfeee0'],
  ...more
} = {}) => ({ kind, every, after, puddle, tones, w: 26, h: 8, ...more })
