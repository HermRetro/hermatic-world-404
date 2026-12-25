import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { prompts } from '../../words.js'
import { sitting } from '../parts/onlooker.js'
import { edgeOf, middleOf } from '../parts/spot.js'

// Among the glasses stands a boot that has none of their notes. Somebody lives in it. Asked once, a frog moves out;
// asked again, a smaller one; and asked a third time the boot moves out.
const R = Math.round
const drawing = still(24, 24, (b) => {
  b.d(ink, 4, 1, 12, 17)
  b.d('#603449', 5, 2, 10, 16)
  b.d('#98544e', 5, 2, 4, 15)
  b.d('#c57351', 5, 2, 1, 13)
  b.d(ink, 3, 0, 14, 4)
  b.d('#9f514b', 4, 1, 12, 2)
  b.d(ink, 4, 14, 19, 9)
  b.d('#603449', 5, 15, 17, 6)
  b.d('#98544e', 5, 15, 13, 3)
  b.d('#c57351', 15, 15, 5, 1)
  b.d('#1b2436', 4, 21, 19, 2)
  b.d('#4a4450', 5, 21, 17, 1)
  for (const v of [6, 9, 12]) b.d('#c9b48c', 10, v, 4, 1)
})
const hops = 0.46

const kind = {
  reach: 14,
  start(it, w) {
    Object.assign(it, { out: 0, asked: -9, frogs: [], goes: w.kept(it) ? it.way.length : 0, u: 0 })
    it.path = [
      [it.x, it.y],
      ...it.way.map(([col, row]) => [middleOf(it.land, col), edgeOf(it.land, row)]),
    ]
    if (it.goes) [it.x, it.y] = it.path.at(-1)
  },
  prompt: (it, w) => (w.time - it.asked < 0.7 || moving(it) ? null : prompts.poke),
  use(it, w, h) {
    it.asked = w.time
    w.noise('knock', it.x, it.y - 10)
    if (w.kept(it)) {
      // It lives here now, and only stamps.
      w.noise('settle', it.x, it.y)
      return 'operate'
    }
    it.out++
    if (it.out < 3) {
      const way = Math.sign(it.x - h.x) || 1
      it.frogs.push({ at: w.time, way, small: it.out === 2 })
      w.call('croak', it.x, it.y - 18, it, 60, { pitch: it.out * 3 })
      return 'operate'
    }
    it.goes = 1
    it.u = 0
    done(w, it, { sets: 'boot' })
    return 'mend'
  },
  step(it, w, dt) {
    if (!moving(it)) return
    const [from, to] = [it.path[it.leg], it.path[it.leg + 1]]
    const far = Math.max(1, Math.round(Math.abs(to[0] - from[0]) / 26))
    const before = Math.floor(it.u * far)
    it.u = Math.min(1, it.u + dt / (far * hops))
    if (Math.floor(it.u * far) !== before) w.noise('hop', it.x, it.y)
    it.x = from[0] + (to[0] - from[0]) * it.u
    it.y = from[1] + (to[1] - from[1]) * it.u
    it.lift = w.reduced ? 0 : Math.abs(Math.sin(it.u * far * Math.PI)) * 12
    if (it.u < 1) return
    it.leg++
    it.u = 0
    it.lift = 0
  },
  paint(it, b, w, t) {
    const age = w.time - it.asked
    const shake = age < 0.4 && !w.reduced ? R(Math.sin(age * 40)) : 0
    drawing(b.ctx, R(it.x) + shake, R(it.y - (it.lift ?? 0)))
    for (const one of it.frogs) leaves(it, one, b, w, t)
  },
}
const moving = (it) => (it.leg ??= it.goes ? it.path.length - 1 : 0) < it.path.length - 1 && it.goes > 0

// Up out of the shaft, down on the floor, and a while of looking back at it from there.
function leaves(it, one, b, w, t) {
  const u = Math.min(1, (w.time - one.at) / 0.7)
  const x = it.path[0][0] + one.way * (one.small ? 30 : 46) * u
  const y = it.path[0][1] - 16 * (1 - u) - Math.sin(u * Math.PI) * 24
  sitting(it, b, w, t, {
    x,
    y,
    dir: u < 1 ? one.way : -one.way,
    dye: one.small ? { F: '#a9b27a' } : undefined,
  })
}

/** `way` lists the columns and rows of the floors it hops to when it leaves. */
export const boot = (options) => ({ id: 'boot', kind, w: 20, h: 22, ...options })
