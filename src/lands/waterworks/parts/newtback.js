import { done } from '../../kit/parts/finds/done.js'
import { slide } from '../../kit/parts/movers/machinery.js'
import { px, py } from '../look/places.js'
import { surface } from '../waters.js'

// It comes up if you do not want it to. Whoever floats in the middle of the full Nave and touches nothing is lifted
// out of the water by the big one, slowly, until the Swallow Shelf is within a jump.
const patience = 4
const forward = 150
const hump = 48
/** How long its back is there, in pixels to either side, and how far behind its head the top of it is. */
export const saddle = { at: forward, half: 44 }

const spot = (it, h) =>
  h.x > px(103) && h.x < px(113) && h.swimming && h.y < py(41) && it.newt.where === 'n'
const still = (h) => !h.choice && Math.abs(h.vx) < 6 && Math.abs(h.vy) < 30
// How high it lifts her: a jump under the shelf.
const top = (it) => py(surface(it.land.kept, 'n')) + 3 - it.up

const kind = {
  always: true,
  start(it) {
    it.newt = it.land.things.find((one) => one.name === 'newt')
    it.waited = it.up = it.alone = 0
    it.busy = false
    it.x = px(108)
    it.y = py(60)
  },
  box: (it) =>
    it.up > 0 ? { left: it.x - saddle.half, right: it.x + saddle.half, top: it.y - it.h, bottom: it.y, ledge: true } : null, // prettier-ignore
  step(it, w, dt) {
    const { newt, land } = it
    const h = w.hero
    if (!it.busy) {
      const here = land.kept.n === 3 && spot(it, h) && still(h) && !newt.errand
      it.waited = here ? it.waited + dt : 0
      // Little bubbles on either side converge when the ripples stop.
      // They give away the size of the back before the first lift.
      if (here && it.waited < patience && w.ticks % 66 === 0) {
        const spread = 8 + Math.round(saddle.half*(1-it.waited/patience))
        for (const side of [-1,1]) w.puff({x:h.x+side*spread,y:h.y+6,count:2,wide:3,vy:-22,spread:4,life:0.8,colors:['#a5f3ee']})
        w.noise('bubble',h.x,h.y+8,{soft:true})
      }
      if (it.waited < patience) return
      it.busy = true
      it.waited = 0
      const way = newt.x0 < h.x ? 1 : -1
      it.x = Math.round(h.x)
      newt.errand = { lifts: true, way, to: [it.x + way * forward, py(39)], pace: 110 }
      w.noise('muffled', h.x, h.y + 60, { soft: true })
      return
    }
    const off = !newt.errand?.lifts || newt.where !== 'n' || land.kept.n < 3
    const on = w.rests(h.ground, it)
    if (it.up === 0 && !newt.errand?.ready) {
      // Wanting it to come is enough to make it turn away.
      if (!off && spot(it, h) && still(h) && Math.abs(h.x - it.x) < 40) return
      return leave(it)
    }
    it.alone = on || it.up < 20 ? 0 : it.alone + dt
    it.sinks ||= off || it.alone > 1.5
    const goal = it.sinks ? 0 : hump
    it.up += Math.max(-26 * dt, Math.min(17 * dt, goal - it.up))
    if (it.up < 0.5 && it.sinks) return leave(it)
    const y = top(it) + it.h
    // It is under her before she notices that the water is falling off her.
    if (
      !on &&
      h.swimming &&
      !it.sinks &&
      h.vy >= -1 &&
      Math.abs(h.x - it.x) < saddle.half &&
      h.y >= y - it.h - 1
    ) {
      it.y = Math.round(y)
      h.y = it.y - it.h
      h.vy = 0
      h.ground = it
      return
    }
    slide(w, it, it.x, y)
    if (it.up > hump - 1 && on) done(w, it)
  },
}
function leave(it) {
  if (it.newt.errand?.lifts) it.newt.errand = null
  it.busy = it.sinks = false
  it.up = it.alone = 0
}

/** How far the back is bent upwards `s` pixels behind the head. */
export const bent = (it, s) => (it?.up ? Math.exp(-(((s - forward) / 78) ** 2)) : 0)

/** One is enough; it finds the big one by its name. */
export const back = (more = {}) => ({
  kind,
  id: 'newt-back',
  w: 2 * saddle.half,
  h: 10,
  free: true,
  era: 'now',
  ...more,
})
