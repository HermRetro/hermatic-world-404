import { emit } from '../../../lighting/lights.js'
import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { xOf, yOf } from '../look/where.js'

// Behind the windows of the bath is earth. Now and then something swims past in it, longer than three windows. If
// she is in the water herself it stops where she is, and looks.
const R = Math.round
const { sin, sqrt } = Math
const every = 128
const base = yOf(45.4)
const windows = [0, 1, 2, 3].map((n) => xOf(10) + 64 + n * every)
const long = 420
const pace = 46
const rest = 38

/** How far the window is open to its side, `up` from its sill. */
const half = (up) => (up < 36 ? 18 : R(sqrt(Math.max(0, 18 * 18 - (up - 36) ** 2))))

const kind = {
  layer: -4,
  start(it) {
    it.at = -long
    it.wait = 9
    it.looks = 0
  },
  step(it, w, dt) {
    if (it.wait > 0) {
      it.wait -= dt
      return
    }
    const { hero } = w
    const eye = xOf(0) + it.at + long * 0.86
    const near = windows.find((x) => Math.abs(x - hero.x) < every / 2)
    const meets = hero.swimming && near !== undefined && Math.abs(eye - near) < 3 && it.looks < 5
    if (meets) {
      it.looks += dt
      return
    }
    it.at += pace * dt
    if (it.at > xOf(42) - xOf(0) + 40) {
      it.at = -long
      it.wait = rest
      it.looks = 0
    }
  },
  paint(it, { d, ctx }, w, t) {
    if (it.wait > 0) return
    const left = xOf(0) + it.at
    for (const mid of windows) {
      if (mid + 20 < left || mid - 20 > left + long) continue
      for (let up = 1; up < 54; up += 2) {
        const open = half(up)
        for (let u = -open; u < open; u += 2) {
          if (Math.abs(u) < 2 || up % 18 < 2) continue
          const k = (mid + u - left) / long
          if (k < 0 || k > 1) continue
          const sway = 3 * sin(k * 7 - (w.reduced ? 0 : t * 1.4))
          const back = body(k)
          const v = up - 27 - sway
          if (Math.abs(v) > back) continue
          d(v > back - 3 ? '#1c4a66' : v < -back * 0.4 ? '#101a38' : '#132446', mid + u, base - up, 2, 2)
        }
      }
      const eye = left + long * 0.86
      if (Math.abs(eye - mid) > 14) continue
      const y = base - 33
      const shut = t % 6 < 0.2 && !w.reduced
      d('#0b1230', R(eye) - 5, y - 4, 10, 9)
      if (shut) continue
      d('#9fe3dd', R(eye) - 3, y - 3, 7, 6)
      d('#0b1230', R(eye) - (w.hero.x < eye ? 2 : 0), y - 2, 3, 4)
      emit(ctx, R(eye), y, 26, cool, 0.7)
    }
  },
}

/** Half of its height, from the tail at 0 to the nose at 1. */
function body(k) {
  if (k < 0.12) return 4 + 20 * (1 - k / 0.12)
  return k > 0.9
    ? 24 * sqrt(Math.max(0, 1 - ((k - 0.9) / 0.1) ** 2))
    : 4 + 20 * sin(((k - 0.12) / 0.78) * 1.57)
}

export const swimmer = () => ({ kind, x: xOf(22), y: base, w: 38 * 16, h: 60, free: true, era: 'now' })
