import { ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'

// Light on it, and it is a bench with a view. Without light it is a lump one can sit on all the same.
const high = 16
const bench = still(44, 32, ({ d }) => {
  for (const x of [5, 35]) {
    d(ink, x, 1, 5, 31)
    d('#4f5a72', x + 1, 2, 3, 29)
    d('#8da0c0', x + 1, 2, 1, 29)
  }
  for (const y of [3, 9]) {
    d(ink, 0, y - 1, 44, 6)
    d(y < 6 ? '#b0805a' : '#9a6c56', 1, y, 42, 4)
    d(peach, 1, y, 42, 1)
  }
  d(ink, 0, 15, 44, 6)
  d('#c08a5e', 1, 16, 42, 4)
  d(peach, 1, 16, 42, 1)
})
const kind = {
  layer: -2,
  box: (it) => ({ left: it.x - 18, right: it.x + 18, top: it.y - high, bottom: it.y, ledge: true }),
  paint(it, b, w) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    if (w.plane.pageAt(x, y - 8) === 'now') return bench(b.ctx, x, y)
    b.d('#77575a', x - 16, y - high, 16, 16)
    b.d('#84614f', x, y - high, 16, 16)
    b.d('#a97a5b', x - 16, y - high, 32, 3)
  },
}
/** Two squares wide, the square is its left one. */
export const viewBench = { kind, w: 44, h: 32, dx: 8 }
