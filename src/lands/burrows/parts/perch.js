import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/parts/finds/rings.js'

const stool = still(20, 16, (b) => {
  b.d(ink, 0, 2, 20, 5)
  b.d('#a04a68', 1, 1, 18, 4)
  b.d('#d07a80', 2, 1, 14, 1)
  for (const u of [2, 14]) {
    b.d(ink, u, 7, 4, 9)
    b.d('#9f514b', u + 1, 7, 2, 8)
  }
})
const glasses = still(22, 40, (b) => {
  // Opera glasses on a turned foot, pointed at a crack in the bark.
  b.d(ink, 3, 37, 16, 3)
  b.d(ink, 9, 14, 5, 24)
  b.d('#c57351', 10, 14, 3, 23)
  b.d('#ffcc87', 10, 14, 1, 23)
  b.d(ink, 1, 3, 20, 11)
  b.d('#ffcf6d', 2, 4, 6, 9)
  b.d('#a04a68', 8, 5, 9, 3)
  b.d('#a04a68', 8, 9, 9, 3)
  b.d('#ffcf6d', 17, 4, 3, 9)
  b.d('#d8f4ff', 2, 6, 1, 5)
  b.d('#fff3bb', 4, 4, 3, 1)
})

const kind = {
  reach: 14,
  layer: 0,
  start: (it) => (it.looks = 0),
  prompt: () => 'Look',
  use(it, w) {
    const { x, y } = it.views[it.looks++ % it.views.length]
    w.noise('lens-click', it.x, it.y - 24)
    w.glance(x, y, 3)
    ring(w, it.land, x, y, { from: 4, to: 40, lasts: 2 })
    done(w, it, { y: it.y - 30 })
    return 'operate'
  },
  paint(it, b) {
    stool(b.ctx, it.x + 24, it.y)
    glasses(b.ctx, it.x, it.y)
  },
}

/**
 * A stool and a pair of opera glasses behind a crack in the bark. Every E looks at another of its `views`, places in
 * the world that one sees from nowhere else like this.
 */
export const perch = ({ views, ...more }) => ({ kind, views, w: 24, h: 40, ...more })
