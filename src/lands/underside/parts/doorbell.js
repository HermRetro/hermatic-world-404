import { ink } from '../../../art/brush.js'
import { ring } from '../../kit/ring.js'
import { size } from '../../kit/tiles.js'

// The bell of a front door that lies in a ceiling. Its post stands on the side one hangs on, so it points down
// into the sky, and it is rung by whoever stands on the leaf.
const R = Math.round
const [plum, copper, brass, light] = ['#5c344a', '#a85c50', '#ed965b', '#ffcc87']
const swings = 1.1

const kind = {
  layer: 5,
  reach: 17,
  sign: { x: 0, y: 10 },
  touchedBy: { bobbin: true, key: true, fork: true },
  start: (it) => (it.rung = -9),
  prompt: () => 'Ring',
  use(it, w) {
    it.rung = w.time
    w.call('bell', it.x, it.y - 6, it, 420)
    ring(w, it.land, it.x, it.y - 8, { from: 4, to: 30, lasts: 0.8, color: light })
    it.answers(w, it)
    return 'use'
  },
  paint(it, b, w) {
    const x = R(it.x)
    const top = R(it.y - it.h)
    const age = w.time - it.rung
    const lean = !w.reduced && age < swings ? R(3 * Math.cos(age * 17) * (1 - age / swings)) : 0
    b.d(ink, x - 5, top, 10, 3)
    b.d(copper, x - 4, top, 8, 2)
    b.d(ink, x - 2, top + 2, 4, 21)
    b.d(brass, x - 1, top + 2, 1, 20)
    b.d(copper, x, top + 2, 1, 20)
    // The arm goes over the leaf, and the bell stands on it the way she does: with its mouth to the ground.
    b.d(ink, x - 9, top + 21, 11, 3)
    b.d(brass, x - 8, top + 22, 9, 1)
    const u = x - 8 + (w.reduced ? 0 : lean)
    for (let v = 0; v < 8; v++) {
      const half = v < 1 ? 5 : v < 3 ? 4 : v < 6 ? 3 : 2
      b.d(ink, u - half - 1, top + 12 + v, 2 * half + 2, 1)
      b.d(v < 1 ? light : brass, u - half, top + 12 + v, 2 * half, 1)
      b.d(plum, u + half - 2, top + 12 + v, 2, 1)
    }
    b.d(light, u - 1 - lean, top + 9, 2, 3)
  },
}

/** Its post stands on the lower face of `row`. `answers(w, it)` is what happens when it is rung. */
export const doorbell = ({ land, col, row, ...more }) => ({
  id: 'doorbell',
  kind,
  x: land.at[0] + col * size,
  y: land.at[1] + (row + 1) * size + 24,
  w: 12,
  h: 24,
  turned: true,
  ...more,
})
