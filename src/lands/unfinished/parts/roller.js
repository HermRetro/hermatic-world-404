import { ink, peach } from '../../../art/brush.js'
import { recallAll } from './ink.js'

// Half a wheel of wood with blotting paper round it. Rocked once it takes all ink back, and every pot stands on
// its shelf again. It needs nothing and nothing stands before it, so nobody can ever run out of ink.
const rocking = 0.9

const kind = {
  reach: 22,
  touchedBy: { key: true },
  start: (it) => (it.at = -9),
  prompt: () => 'Rock',
  wants: () => 'Rock',
  use(it, w) {
    it.at = w.time
    recallAll(it.land, w, it.home)
    w.call('creak', it.x, it.y, it, 200)
    return 'operate'
  },
  paint(it, { d, disk }, w) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    const age = w.time - it.at
    const tip =
      age < rocking && !w.reduced ? Math.round(Math.sin(age * 14) * 3 * (1 - age / rocking)) : 0
    // The desk it lies on.
    d(ink, x - 25, y - 16, 50, 5)
    d('#9f514b', x - 24, y - 15, 48, 3)
    d(peach, x - 24, y - 15, 48, 1)
    for (const u of [-21, 17]) {
      d(ink, x + u - 1, y - 11, 6, 11)
      d('#6d3945', x + u, y - 11, 4, 11)
      d('#9f514b', x + u, y - 11, 1, 11)
    }
    for (let v = 0; v < 9; v++) {
      const wide = Math.round(Math.sqrt(1 - (v / 9) ** 2) * 13)
      const u = x + Math.round((tip * (8 - v)) / 8) - tip
      d(ink, u - wide - 1, y - 25 + v, 2 * wide + 3, 1)
      if (v < 8) d(v > 5 ? '#a9cdf0' : '#c57351', u - wide, y - 25 + v, 2 * wide + 1, 1)
    }
    d(ink, x - 14 + tip, y - 27, 29, 3)
    d(peach, x - 13 + tip, y - 26, 27, 1)
    disk(ink, x + tip, y - 30, 4, 3)
    disk('#c57351', x + tip, y - 30, 3, 2)
    d(peach, x - 2 + tip, y - 32, 3, 1)
  },
}

/** `home` is the shelf beside it. */
export const roller = (options) => ({ kind, w: 48, h: 28, ...options })
