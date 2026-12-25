import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'

// A lamp under a green tin shade on a long cord, as they hang over every bench here. On each full second it is a
// little brighter. Its square is the one under the roof. One that is `still` has no beat, and `lean` is how many
// pixels aside it has stopped.
const ink = '#17101c'
const shade = still(30, 16, ({ d }) => {
  d(ink, 12, 0, 6, 3)
  for (let v = 2; v < 11; v++) {
    const w = 4 + v * 1.1
    d(ink, 15 - w - 1, v, 2 * w + 2, 1)
    d('#2f6d63', 15 - w, v, 2 * w, 1)
    d('#4fa088', 15 - w + 1, v, w * 0.5, 1)
    d('#1f4a4a', 15 + w * 0.5, v, w * 0.5, 1)
  }
  d(ink, 1, 11, 28, 2)
  d('#fff3bb', 5, 11, 20, 2)
  d('#ffcc87', 11, 13, 8, 2)
})

const kind = {
  layer: 1,
  light: (it) => ({ x: it.x + it.lean, y: it.y + it.cord + 6, radius: it.radius }),
  paint(it, b, w) {
    const { y, cord, lean } = it
    const x = it.x + lean
    const foot = y + cord
    if (lean) b.line(ink, it.x, y - 20, x, foot - 14, 2)
    else b.d(ink, x - 1, y - 20, 2, cord + 6)
    shade(b.ctx, x, foot)
    const on = !it.still && w.time % 1 < 0.2 && !w.reduced ? 1 : 0.9
    emit(b.ctx, x, foot + 6, it.radius, 0xffb35c, on)
  },
}

export const lamp = ({ cord = 40, radius = 118, lean = 0, ...more } = {}) => ({
  kind,
  w: 30,
  h: 16,
  free: true,
  cord,
  radius,
  lean,
  ...more,
})
