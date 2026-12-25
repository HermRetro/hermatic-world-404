import { bump } from './root.js'
import { rabbitHead } from './rabbithead.js'

const R = Math.round
// Every so many seconds it makes the trip: that long on the way, and that long out at the other end.
const [every, trip, peeps] = [40, 2.4, 2]

const kind = {
  layer: -2,
  start(it) {
    // The first time soon after she has come down, when she stands before the fire.
    it.t = every - 9
    it.way = 1
  },
  step(it, w, dt) {
    const root = it.land.things.find((one) => one.name === it.through)
    if (!root || root.inside) return
    const near = Math.abs(w.hero.x - it.x) < 420 && Math.abs(w.hero.y - it.y) < 200
    // It sets off only where she can see it.
    if (it.t >= every && !near) return
    it.t += dt
    if (it.t < every) return
    const u = it.t - every
    if (u < dt) w.noise('hop', root.mouths[it.way > 0 ? 0 : 1].u, root.mouths[0].v, { soft: true })
    if (u >= trip && u - dt < trip) {
      const end = root.mouths[it.way > 0 ? 1 : 0]
      end.puffed = w.time
      w.noise('pop', end.u, end.v)
    }
    if (u < trip + peeps) return
    it.t = 0
    it.way = -it.way
  },
  paint(it, b, w) {
    const u = it.t - every
    const root = it.land.things.find((one) => one.name === it.through)
    if (u < 0 || !root || root.inside) return
    const { length } = root.line
    if (u < trip) {
      if (w.reduced) return
      const s = (it.way > 0 ? u / trip : 1 - u / trip) * length
      return s > 8 && s < length - 8 ? bump(root, b, w, s) : null
    }
    const end = root.mouths[it.way > 0 ? 1 : 0]
    const v = u - trip
    const shown = w.reduced ? 13 : R(13 * Math.max(0, Math.min(1, v / 0.12, (peeps - v) / 0.2)))
    const dir = Math.sign(w.hero.x - end.u) || 1
    if (it.way < 0) return rabbitHead(b, end.u, end.v + 7, { dir, wide: true, shown })
    // Out of a mouth that opens downwards it comes head first.
    const { ctx } = b
    ctx.save()
    ctx.translate(0, 2 * R(end.v))
    ctx.scale(1, -1)
    rabbitHead(b, end.u, end.v, { dir, wide: true, shown })
    ctx.restore()
  },
}

/**
 * A rabbit that takes the root called `through` every forty seconds, there and back again another time, and is
 * surprised at where it comes out. What she has put in goes first.
 */
export const traveller = ({ through, ...more }) => ({ kind, through, w: 12, h: 12, ...more })
