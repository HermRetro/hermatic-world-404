import { cream, ink, peach } from '../../../art/brush.js'
import { spring } from '../../kit/parts/movers/machinery.js'

// A bell on a bracket of the arm's post, with a cord down to where she reaches it. Whoever sits on a lamp up
// here leaves it when it rings.

const R = Math.round
const range = 900
const kind = {
  layer: -1,
  reach: 12,
  sign: { x: 0, y: -8 },
  start: (it) => (it.lean = it.leanV = 0),
  touchedBy: { fork: true, bobbin: true },
  prompt: () => 'Ring',
  use(it, w) {
    it.leanV = (w.hero.x < it.x ? 1 : -1) * 26
    w.call('bell', it.x, it.y - 26, it, range, { sound: 'bell' })
    it.onRing?.(it, w)
    return 'operate'
  },
  step: (it, w, dt) => spring(it, 'lean', 0, dt, 90, 2.2),
  paint(it, b, w) {
    const { d, line } = b
    const [x, y] = [R(it.x), R(it.y)]
    const lean = w.reduced ? 0 : R(it.lean)
    // The bracket reaches over from the post.
    const from = x - it.arm
    d('#11172f', from, y - 48, it.arm + 5, 5)
    d('#4f5a72', from, y - 47, it.arm + 4, 3)
    d('#8da0c0', from, y - 47, it.arm + 4, 1)
    line('#11172f', from, y - 34, from + 12, y - 45, 3)
    d(ink, x - 1, y - 44, 3, 4)
    const u = x + lean
    d(ink, u - 4, y - 41, 9, 6)
    d(ink, u - 6, y - 36, 13, 8)
    d(ink, u - 8, y - 29, 17, 4)
    d('#c9744c', u - 3, y - 40, 7, 5)
    d('#c9744c', u - 5, y - 35, 11, 7)
    d('#ef9954', u - 7, y - 28, 15, 2)
    d(peach, u - 3, y - 40, 3, 11)
    d(cream, u - 7, y - 28, 9, 1)
    d(ink, u - lean - 1, y - 25, 4, 4)
    for (let v = -21; v < 0; v += 3)
      d(v % 2 ? '#a45658' : peach, x + R((lean * (v + 21)) / -42), y + v, 1, 2)
    d(ink, x - 3, y - 2, 6, 7)
    d('#a45658', x - 2, y - 1, 4, 5)
    d(peach, x - 2, y - 1, 4, 1)
  },
}

/** Its square is the floor below it; `arm` how far the bracket reaches from the left, in pixels. */
export const summitBell = (options) => ({
  id: 'summit-bell',
  kind,
  w: 14,
  h: 40,
  dy: -30,
  arm: 44,
  free: true,
  ...options,
})
