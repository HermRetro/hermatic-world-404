import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { counting, knock, showKnocks, silence } from '../../kit/parts/gates/knocks.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/ring.js'

const R = Math.round
// The slot of the slab below it, from its middle.
const slit = 14
// Whoever does not sit down has to stand still a little longer.
const patience = 3.6
const near = 34

const shut = (it, w) => !w.on(it.land, it.sets)
const all = (it) => it.land.kept.round >= it.stops

const kind = {
  touchedBy:{bobbin:true},
  layer: 1,
  reach: 12,
  start(it) {
    silence(it)
    it.moved = -9
    it.still = 0
    it.waits = false
    it.shine = 0
    it.steps = 0
  },
  prompt: (it, w) => (shut(it, w) ? 'Knock' : null),
  use(it, w) {
    it.moved = w.time
    it.waits = false
    knock(it, w)
    w.call('flap', it.x, it.y, it, 160)
    return 'operate'
  },
  step(it, w, dt) {
    if (!shut(it, w)) return
    if (counting(it, w, dt) === 2) {
      it.waits = true
      it.still = it.steps = 0
    }
    const { hero: h } = w
    // Light comes up in the slot while she waits, if the houses have all been told.
    const goal = it.waits && all(it) ? Math.max(w.quiet, it.still / patience) : 0
    it.shine += (goal - it.shine) * Math.min(1, dt * 6)
    if (!it.waits) return
    if (Math.hypot(h.x - it.x, h.y - it.y) > near) return void (it.waits = false)
    it.still = Math.abs(h.vx) + Math.abs(h.vy) > 4 && !h.sit ? 0 : it.still + dt
    // Somebody inside gets up and comes to the door.
    if (all(it) && it.still > 0.5 + it.steps * 0.45 && it.steps < 3) {
      it.steps++
      w.call('steps', it.x, it.y + 60, it, 200)
      ring(w, it.land, it.x, it.y + 14, { from: 2, to: 12 + 5 * it.steps, lasts: 0.5 })
    }
    if (it.still < 1.4 || (w.quiet < 1 && it.still < patience)) return
    it.waits = false
    if (all(it)) done(w, it, { x: it.x, y: it.y })
    else {
      // Nobody. The flap falls once more, all by itself.
      it.moved = w.time
      w.call('flap', it.x, it.y, it, 160)
    }
  },
  light: (it) => (it.shine > 0.1 ? { x: it.x, y: it.y, radius: 20 + 30 * it.shine } : null),
  paint(it, b, w) {
    if (!shut(it, w)) return
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    // Seen through the slot, the light of the round so far: a little wider for every house.
    const wide = R((slit * it.land.kept.round) / it.stops)
    if (wide) d(peach, x - 7, y + 3, wide, 2)
    if (it.shine > 0.05) {
      d(it.shine > 0.5 ? cream : peach, x - 7, y + 3, slit, 2)
      emit(b.ctx, x, y + 2, 14 + 26 * it.shine, 0xffd9a0, 0.3 + 0.7 * it.shine)
    }
    // Its lid of brass goes up and falls.
    const up = w.time - it.moved < 0.16
    d(ink, x - 9, y - (up ? 4 : 1), 18, up ? 4 : 2)
    d('#e0a052', x - 8, y - (up ? 3 : 1), 16, 1)
  },
  near: showKnocks,
}

/** Over the slot of Number 4: two knocks, and then somebody has to wait. `stops` houses come before it. */
export const four = ({ stops, ...more }) => ({
  kind,
  stops,
  sets: 'four',
  w: 24,
  h: 14,
  free: true,
  era: 'now',
  ...more,
})
