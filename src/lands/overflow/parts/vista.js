import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { drawn, place, walker } from '../look/first-screen.js'
import { begin } from './tally.js'

// A wide window in a room that belongs to nobody. In it is the place where everything begins, as it was before
// anybody came. Whoever sits down long enough sees somebody come.
const R = Math.round
const sits = 5
const pace = 9
const [from, fire] = [place.from, place.fire]
const walk = (fire - from) / pace
const rests = 1.6

const kind = {
  layer: -4,
  start(it, w) {
    it.tally = it.land.things.find((one) => one.name === it.of)
    it.since = w.kept(it) ? 99 : -1
  },
  step(it, w, dt) {
    if (it.since >= 0) {
      const before = it.since
      it.since += dt
      if (before < walk + rests && it.since >= walk + rests && !w.kept(it)) {
        done(w, it)
        begin(it.tally, w, '000001')
      }
      return
    }
    const h = w.hero
    if (h.sit > sits && Math.abs(h.x - it.x) < it.w / 2 + 20 && Math.abs(h.y - it.y) < 40) it.since = 0
  },
  paint(it, b, w, t) {
    drawn(b, it.x, it.y, w.reduced ? 0 : t)
    emit(b.ctx, it.x, it.y - 60, 110, '#f39a66', 0.55)
    if (it.since < 0) return
    const far = w.reduced ? (it.since > 1 ? fire : from) : Math.min(fire, from + it.since * pace)
    const here = far === fire
    walker(
      b,
      R(it.x) + R(far),
      R(it.y),
      here ? (it.since > walk + 0.8 || w.reduced ? 'sit' : 'stand') : it.since,
    )
  },
}

/** The window. Its place is the middle of the floor below it, `of` the tally that begins again. */
export const vista = ({ of, ...more }) => ({ kind, of, w: 168, h: 92, ...more })
