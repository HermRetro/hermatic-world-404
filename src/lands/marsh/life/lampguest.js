import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { drawn } from '../parts/smalllight.js'

// Now and then a shy light walks behind whoever goes to the hill, and nobody has ever turned round. If she goes all
// the way without looking it moves into the lamp up there. From then on that lamp has two notes: its own, and one
// a third above.
const R = Math.round
const glass = 77

const kind = {
  layer: 1,
  start: (it) => (it.lit = it.rung = -99),
  welcome(it, w) {
    it.lit = w.time
    done(w, it, { y: it.y - glass })
    hums(it, w)
  },
  step(it, w) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 40 && Math.abs(h.y - it.y) < 40
    if (near && !it.near && w.time - it.rung > 9) hums(it, w)
    it.near = near
    if (it.second && w.time >= it.second) {
      it.second = null
      w.play(it, 2, { name: 'lamp', sound: 'glass-note', up: glass, over: 16, range: 160 })
    }
  },
  paint(it, b, w, t) {
    if (!w.kept(it) || w.time - it.lit < 1) return
    const bob = w.reduced ? 0 : R(2 * Math.sin(t * 1.2))
    drawn(b, R(it.x) + 1, R(it.y) - glass + bob, 0.5, 0)
    emit(b.ctx, it.x, it.y - glass, 70, '#dff2d2', 0.8)
  },
}
function hums(it, w) {
  it.rung = w.time
  w.play(it, 0, { name: 'lamp', sound: 'glass-note', up: glass, over: 16, range: 160 })
  if (w.kept(it)) it.second = w.time + 0.5
}

/** Where the lamp of the hill stands. A small light with `into: 'lamp-guest'` may move in. */
export const lampGuest = { id: 'lamp-guest', kind, w: 18, h: glass + 10 }
