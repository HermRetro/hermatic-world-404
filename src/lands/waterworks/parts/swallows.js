import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { px, py } from '../look/places.js'

// Four swallows folded from old tickets. Every half minute one comes home to them under the platform. Whoever sits
// down with them for a while sees one fly down the whole of the Nave and back.
const R = Math.round
const every = 30
const round = 11
const seats = [0, 22, 40, 66]

function swallow({ d }, x, y, dir, flap = null, tone = 0) {
  const paper = ['#fff3bb', '#e8c59a', '#cfeadb', '#ffb0a0'][tone]
  const s = (u, v, w, h, c) => d(c, dir > 0 ? x + u : x - u - w, y + v, w, h)
  if (flap === null) {
    // Folded: a beak, a back, a tail in two points, and a hole where the ticket was punched.
    s(-8, -6, 14, 6, ink)
    s(-7, -5, 11, 4, paper)
    s(4, -8, 6, 6, ink)
    s(4, -7, 4, 4, paper)
    s(8, -5, 3, 1, '#c57351')
    s(-12, -5, 5, 2, paper)
    s(-12, -2, 5, 1, paper)
    s(-2, -4, 2, 2, '#c57351')
    return
  }
  const up = R(flap * 6)
  s(-7, -3, 14, 4, ink)
  s(-6, -2, 13, 2, paper)
  s(-12, -3, 6, 1, paper)
  s(-12, 0, 6, 1, paper)
  s(-3, -3 - Math.max(0, up), 7, Math.abs(up) + 2, up > 0 ? paper : '#c9a06f')
  s(7, -2, 2, 1, '#c57351')
}

// Down the Nave between the chandeliers and the rope, round the last pillar, and back.
function way(u) {
  const a = u * 2 * Math.PI
  const x = px(98) + (px(150) - px(98)) * (0.5 - 0.5 * Math.cos(a))
  return [x, py(30) + 60 * Math.sin(a) + 14 * Math.sin(a * 3), a < Math.PI ? 1 : -1]
}
// In from below the platform, in two seconds.
const home = (u) => [
  px(107) - (px(107) - px(98)) * u,
  py(33) - 30 * Math.sin(u * Math.PI) - 34 * u,
  u > 0.96 ? 1 : -1,
]

const kind = {
  always: true,
  layer: 2,
  start(it) {
    it.sat = 0
    it.off = null
  },
  step(it, w, dt) {
    const h = w.hero
    const beside = Math.abs(h.x - it.x - 34) < 70 && Math.abs(h.y - it.y) < 6
    const print=w.gear.tools.pocket.print
    const empty=print && Math.abs(print.x-it.x-34)<48 && Math.abs(print.y-it.y)<6 && !beside
    it.sat = empty || (beside && h.sit > 0.2) ? it.sat + dt : 0
    if (it.off !== null && w.time - it.off > round) {
      it.off = null
      w.noise('flap', it.x, it.y, { soft: true })
    }
    if (it.sat > 2.2 && it.off === null) {
      it.off = w.time
      it.sat = -12
      w.noise('swallow', it.x, it.y - 8)
      done(w, it, { x: it.x + 30, y: it.y - 12 })
    }
    if (w.time % every < dt) w.noise('flap', px(106), py(32), { soft: true })
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    for (const [n, u] of seats.entries())
      if (n || it.off === null) swallow(b, x + u, y, n % 2 ? -1 : 1, null, n)
    const flap = w.reduced ? 0.5 : Math.sin(t * 13)
    if (it.off !== null) {
      const [u, v, dir] = way(w.reduced ? 0.25 : (w.time - it.off) / round)
      swallow(b, R(u), R(v), dir, flap, 0)
    }
    // The one that comes home, and the feather that falls past the platform.
    const age = w.time % every
    if (age < 2.2 && !w.reduced) {
      const [u, v, dir] = home(age / 2.2)
      swallow(b, R(u), R(v), dir, flap, 2)
    }
    if (age > 1 && age < 9 && !w.reduced) {
      const v = py(23) + (age - 1) * 34
      const u = px(108) + 6 + Math.sin(age * 2.2) * 9
      b.d('#fff3bb', R(u), R(v), 6, 1)
      b.d('#e8c59a', R(u) + 1, R(v) + 1, 4, 1)
    }
  },
}
/** Its square is that of the first of them. */
export const swallows = (more = {}) => ({ kind, id: 'swallows', w: 90, h: 16, ...more })
