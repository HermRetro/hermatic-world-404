import { ink } from '../../../art/brush.js'

// The very last line: it thins out, becomes dots and stops. Whoever stands at its end can put one more dot there. They
// stay, and nobody will ever know how far it goes.
const most = 40
const white = '#dfeeff'
const R = Math.round

const kind = {
  layer: 2,
  reach: 16,
  start: (it) => (it.at = -9),
  prompt: (it, w) => (it.land.kept.dots < most && w.time - it.at > 0.5 ? 'Draw' : null),
  wants: () => null,
  use(it, w) {
    it.at = w.time
    it.land.kept.dots++
    w.noise('pencil-paper', it.x, it.y)
    w.noise('plip', it.x, it.y, { soft: true, note: it.land.kept.dots % 5 })
    return 'operate'
  },
  paint(it, { d, disk }, w) {
    const [x, y] = [R(it.x) + it.to[0], R(it.y) + it.to[1]]
    const { dots } = it.land.kept
    for (let n = 0; n < dots; n++) {
      // Up and away over the roll of paper, as a hill would go that nobody has thought of yet.
      const u = n / most
      const [a, c] = [x + n * 6, y - R(26 * Math.sin(u * 3.6) + 10 * u)]
      const age = w.time - it.at
      const fresh = n === dots - 1 && age < 0.6 && !w.reduced
      // On the paper a dot is white on blue, and beyond it there is only the evening.
      d(ink, a - 1, c - 1, 4, 4)
      if (fresh) disk(white, a + 1, c + 1, 1 + R(2 * (1 - age / 0.6)))
      else d(white, a, c, 2, 2)
    }
  },
}
/** `to` where the first dot is, in pixels from its foot. */
export const dots = (options) => ({ kind, w: 16, h: 20, ...options })
