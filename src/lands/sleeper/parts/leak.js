import { ink } from '../../../art/brush.js'
import { about } from './leaves.js'

// A leak. It drips by itself as long as there is rain on the roofs, and runs when the Water goes by.
const G = 520

const kind = {
  layer: -1,
  start(it) {
    it.t = 0
    it.rest = 1
    it.y0 = it.speed = null
  },
  step(it, w, dt) {
    const dry = !!it.land.kept.dry
    if (it.y0 === null) {
      it.t += dt
      if (dry || it.t < it.rest) return
      it.t = 0
      it.y0 = it.speed = 0
      // Never quite in time.
      it.rest = about(it.land, 'a', it.room) ? 0.12 : 1.3 + ((w.ticks * 7) % 11) * 0.12
      return
    }
    it.speed += G * dt
    it.y0 += it.speed * dt
    if (it.y0 < it.long * 16) return
    it.y0 = null
    const [x, y] = [it.x, it.y + it.long * 16]
    w.noise('drip', x, y, { soft: true })
    w.puff({ x, y: y - 1, vy: -26, spread: 30, count: 3, life: 0.3, gravity: 160, colors: ['#a9d3d8'] })
  },
  paint(it, { d }, w) {
    const [x, y] = [it.x, it.y]
    const wet = !it.land.kept.dry
    // A damp place above, and a puddle below.
    d('#41234b', x - 7, y, 15, 2)
    if (!wet) return
    const swell = it.y0 === null ? Math.round(3 * Math.min(1, it.t / it.rest)) : 0
    d('#7fb6c6', x - 1, y, 2, 2 + swell)
    const foot = y + it.long * 16
    d(ink, x - 13, foot - 1, 27, 1)
    d('#4f8fa8', x - 11, foot - 1, 23, 1)
    d('#a9d3d8', x - 6, foot - 1, 6, 1)
    if (it.y0 === null) return
    d('#a9d3d8', x - 1, Math.round(y + it.y0), 2, 5)
  },
}

/** Its square is the one under the damp place, `long` squares over the floor; `room` is the carriage. */
export const leak = ({ long, room, ...more }) => ({
  kind,
  long,
  room,
  free: true,
  w: 16,
  h: 16,
  ...more,
})
