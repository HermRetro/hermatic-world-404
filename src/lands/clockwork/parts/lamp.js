import { emit } from '../../../lighting/lights.js'
import { chain } from '../../kit/parts/movers/machinery.js'
import { lamps } from '../look/lamps.js'

// A lamp on a long cord, as they hang over every bench here. On each full second it is a little brighter. Its square
// is the one under the roof. One that is `still` has no beat, and `lean` is how many pixels aside it has stopped.
// `look` is one of the drawings in look/lamps.js; two of them give no light at all.
const ink = '#17101c'

const kind = {
  layer: 1,
  light(it) {
    const { at, power = 1 } = lamps[it.look]
    return power ? { x: it.x + it.lean, y: it.y + it.cord - 14 + at, radius: it.radius } : null
  },
  paint(it, b, w) {
    const { draw, tall, at, wall, chain: links, color = 0xffb35c, power = 1 } = lamps[it.look]
    const { y, cord, lean } = it
    const x = it.x + lean
    const top = y + cord - 14
    if (wall) {
      b.d(ink, x - 4, top + tall - 7, 8, 8)
      b.d('#85494a', x - 3, top + tall - 6, 6, 6)
    } else if (lean) b.line(ink, it.x, y - 20, x, top, 2)
    else if (links) chain(b, x, y - 20, top + 1)
    else b.d(ink, x - 1, y - 20, 2, cord + 7)
    draw(b.ctx, x, top + tall)
    if (!power) return
    const on = !it.still && w.time % 1 < 0.2 && !w.reduced ? 1 : 0.9
    emit(b.ctx, x, top + at, it.radius, color, on * power)
  },
}

/** @param {any} [options] */
export const lamp = ({ look = 'tin', cord = 40, radius = 118, lean = 0, ...more } = {}) => ({
  kind,
  w: 30,
  h: 16,
  free: true,
  look,
  cord,
  radius,
  lean,
  ...more,
})
