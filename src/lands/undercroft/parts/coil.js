import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'

const kind = {
  layer: 1,
  reach: 12,
  prompt: (it, w) => (w.kept(it) ? null : 'Let down'),
  use(it, w) {
    done(w, it)
    w.noise('rope', it.x, it.y)
    return 'operate'
  },
  paint(it, b, w) {
    const { d } = b
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    // A ring in the masonry; the rope lies on the edge until somebody pushes it over.
    d(ink, x - 5, y - 7, 9, 8)
    d('#6f6680', x - 4, y - 6, 7, 6)
    d(ink, x - 2, y - 4, 3, 3)
    if (w.kept(it)) {
      d('#a9a0bd', x - 1, y - 3, 20, 2)
      return
    }
    for (const [v, half] of [
      [0, 9],
      [4, 8],
      [8, 6],
    ]) {
      d(ink, x + 7 - half, y - 5 - v, 2 * half, 5)
      d('#a9a0bd', x + 8 - half, y - 4 - v, 2 * half - 2, 3)
      for (let u = 9 - half; u < half + 5; u += 4) d('#6f6680', x + u, y - 4 - v, 1, 3)
    }
  },
}

/** A rope lies coiled at an edge. E pushes it over, for good. */
export const coil = (options) => ({ kind, w: 20, h: 14, ...options })
