import { emit } from '../../../lighting/lights.js'
import { lamp, legs, tall } from '../look/great-lamp.js'

// Another of those lamps that are none. This one walks along the rails, up to the place where they run into the
// rock, and does not turn round there.
const R = Math.round
const kind = {
  layer: 0,
  animal: true,
  start(it) {
    it.x = it.homeX
    it.wait = 0
    it.dark = -9
  },
  hear(it, w, { voice }) {
    if (voice === 'high') it.dark = w.time + 3
  },
  step(it, w, dt) {
    if (it.wait > 0) {
      it.wait -= dt
      if (it.wait <= 0) it.x = it.homeX
      return
    }
    if (w.time < it.dark) return
    it.x += it.pace * dt
    if (it.x > it.homeX + it.far) it.wait = it.every
  },
  light: (it, w) => (it.wait > 0 || w.time < it.dark ? null : { x: it.x, y: it.y - 12, radius: 60 }),
  paint(it, b, w) {
    if (it.wait > 0) return
    const x = R(it.x)
    const out = w.time < it.dark
    const step = w.reduced || out ? 0 : Math.floor(it.x / 3) % 2
    lamp(b, x, it.y - tall - 3 + step, out ? 'dark' : 'lit')
    legs(b, x, it.y - tall - 3 + step, 1)
    if (!out) emit(b.ctx, x, it.y - 12, 60, 0xffcc87, 0.5)
  },
}
/** `far` pixels it goes before it is out of the way for `every` seconds. */
export const strayLamp = (options) => ({ kind, w: 12, h: 24, pace: 16, every: 18, ...options })
