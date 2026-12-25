import { ink } from '../../../../art/brush.js'
import { inflate, isBalloon, recall, tie } from './balloon.js'

// Where a balloon hangs. What is untied here grows again after a moment.
const again = 3

const cleatKind = {
  cleat: true,
  layer: 0,
  reach: 12,
  start(it) {
    it.has = null
    it.tied = []
    it.asked = it.fills
    it.wait = 0
  },
  step(it, w, dt) {
    if (it.has?.gone) it.has = null
    if (it.has || !it.asked) return
    it.wait -= dt
    if (it.wait > 0) return
    inflate(it, w)
    it.wait = again
    it.asked = it.fills
  },
  seat: (it) => [Math.round(it.x), Math.round(it.y) - 7],
  prompt: () => null,
  wants: (it, w, one) => (!it.has && isBalloon(one) ? 'Tie' : null),
  use: (it, w) => tie(it, w),
  // BALLOON COME: one more, here. BALLOON NOT COME: away with those that are about.
  obey(it, w, order) {
    if (order.act !== 'come') return order.act === 'where' || !order.act
    if (order.turned) recall(it.land, w)
    else {
      it.asked = true
      it.wait = 0.3
    }
    return true
  },
  paint(it, b) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    b.d(ink, x - 6, y - 4, 13, 5)
    b.d('#6d3945', x - 5, y - 3, 11, 3)
    b.d('#c57351', x - 5, y - 3, 11, 1)
    b.d(ink, x - 6, y - 9, 13, 4)
    b.d(ink, x - 2, y - 6, 5, 3)
    b.d('#6b7ba6', x - 5, y - 8, 11, 2)
    b.d('#a9b6cf', x - 5, y - 8, 11, 1)
    b.d('#6b7ba6', x - 1, y - 6, 3, 2)
  },
}

/**
 * An iron cleat for one hand balloon. With `fills: false` there is one only when somebody asked for it with
 * BALLOON COME at the mast named in `by`.
 * @param {{ id?: string, mast?: string, fills?: boolean, dx?: number, dy?: number }} options
 */
export const cleat = ({ id, mast, fills = true, ...more }) => ({
  kind: cleatKind,
  id: 'cleat-' + (id ?? mast),
  w: 14,
  h: 9,
  fills,
  ...(mast ? { obeys: 'balloon', by: [mast] } : {}),
  ...more,
})
