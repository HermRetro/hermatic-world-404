import { cream, ink, peach } from '../../../../art/brush.js'
import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../../lighting/lights.js'

// High in the cliff over the jetty is a window nobody has ever found the room to. When the light of the canopy
// comes over to it, somebody in there answers: three times, and leaves the lamp on.
const R = Math.round
const each = 1.1

const kind = {
  always: true,
  layer: 1,
  start(it, w) {
    it.since = w.kept(it) ? -99 : null
  },
  step(it, w) {
    if (it.since !== null || !w.meets(it)) return
    const h = w.hero
    if (Math.abs(h.x - it.x) > 300 || Math.abs(h.y - it.y) > 170) return
    it.since = w.time
    w.keep(it)
    w.noise('lamp', it.x, it.y - 12)
    w.event ??= 'secret'
  },
  paint(it, b, w) {
    if (it.since === null) return
    const [x, y] = [R(it.x) - 12, R(it.y) - 28]
    const age = w.time - it.since
    // Lit, and three slow blinks, the first after a breath.
    const lit = w.reduced || age < each || age > each * 7 || Math.floor(age / each) % 2 === 0
    const { d } = b
    d(ink, x, y, 24, 28)
    d('#84614f', x + 1, y + 1, 22, 26)
    d(peach, x + 1, y + 1, 22, 1)
    d(lit ? '#ffcc87' : '#3b4a73', x + 3, y + 3, 18, 21)
    d(lit ? cream : '#4a5c86', x + 3, y + 3, 18, 6)
    d('#84614f', x + 11, y + 3, 2, 21)
    d('#84614f', x + 3, y + 12, 18, 2)
    d(ink, x - 2, y + 25, 28, 4)
    d('#b0805a', x - 1, y + 26, 26, 1)
    if (!lit) return
    // A pot on the sill, and behind it the round top of somebody's head.
    d(ink, x + 14, y + 19, 6, 6)
    d('#cf6a5d', x + 15, y + 20, 4, 4)
    d('#4d9a9d', x + 15, y + 15, 1, 5)
    d('#4d9a9d', x + 17, y + 16, 1, 4)
    d('#694459', x + 5, y + 19, 5, 5)
    d('#694459', x + 6, y + 18, 3, 1)
    emit(b.ctx, x + 12, y + 14, 46, warm, 0.7)
  },
}
/** Lit since `when`. It is only a picture in the rock: its light reaches no block. */
export const cliffWindow = (options) => ({
  id: 'cliff-window',
  kind,
  w: 24,
  h: 28,
  free: true,
  ...options,
})
