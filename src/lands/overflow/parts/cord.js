import { done } from '../../kit/parts/finds/done.js'

// A rope that lies rolled up on an edge until somebody lets it down. From then on it is a way up as well.
const ink = '#1a2347'
const [low, body, high] = ['#605878', '#a9a2c0', '#fff3d6']
const R = Math.round
const speed = 380

const drop = (it, w) => {
  if (!done(w, it)) return
  it.at = w.time
  w.call('rope', it.x, it.y, it, 260)
}
const reach = (it, w) =>
  !w.kept(it) ? 0 : w.reduced ? it.long : Math.min(it.long, Math.max(0, w.time - it.at) * speed)

const kind = {
  layer: -1,
  touchedBy: { bobbin: true },
  acceptsTool: (it, w) => w.hero.y <= it.y + 4,
  reach: 20,
  start: (it) => (it.at = -99),
  prompt: (it, w) => (it.own || w.kept(it) ? null : 'Let down'),
  use(it, w) {
    drop(it, w)
    return 'operate'
  },
  // One that comes down by itself does so for whoever stands up here.
  step(it, w) {
    if (!it.own || w.kept(it)) return
    const h = w.hero
    if (h.ground && Math.abs(h.x - it.x) < 40 && Math.abs(h.y - it.y) < 3) drop(it, w)
  },
  rope(it, w) {
    const long = reach(it, w)
    return long < it.long ? null : [R(it.x) + it.side * 15, R(it.y) - 8, R(it.y) + it.long]
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const over = x + it.side * 15
    // An iron in the edge that it is tied to.
    b.d(ink, x - 4, y - 7, 8, 8)
    b.d(low, x - 3, y - 6, 6, 6)
    b.d(high, x - 3, y - 6, 6, 1)
    const long = R(reach(it, w))
    if (!long) {
      // Coil upon coil, and its end already over the edge.
      const pile = x - it.side * 9
      for (const [n, r] of [9, 9, 8, 6].entries()) {
        const top = y - 4 * (n + 1)
        b.d(ink, pile - r - 1, top - 1, 2 * r + 2, 5)
        b.d(low, pile - r, top, 2 * r, 3)
        b.d(body, pile - r, top, 2 * r - 1, 2)
        for (let u = 1 - r; u < r - 1; u += 4) b.d(high, pile + u, top, 2, 1)
      }
      b.d(ink, x + it.side * 9 - 2, y - 5, 4, 14)
      b.d(body, x + it.side * 9 - 1, y - 5, 2, 13)
      b.d(low, x + it.side * 9 - 2, y + 7, 4, 2)
      b.line(body, x - it.side * 2, y - 5, x + it.side * 9, y - 5, 2)
      return
    }
    b.d(ink, Math.min(x, over) - 1, y - 6, 17, 4)
    b.d(body, Math.min(x, over), y - 5, 15, 2)
    b.d(ink, over - 2, y - 5, 4, long + 5)
    b.d(body, over - 1, y - 5, 2, long + 5)
    for (let v = 0; v < long; v += 4) b.d(low, over - 1 + ((v >> 2) % 2), y - 4 + v, 1, 2)
    for (let v = 18; v < long; v += 32) {
      b.d(ink, over - 3, y + v, 6, 6)
      b.d(low, over - 2, y + v + 1, 4, 4)
      b.d(high, over - 2, y + v + 1, 3, 1)
    }
    for (const u of [-2, 0, 2]) b.d(body, over + u - (u > 0 ? 1 : 0), y + long, 1, u ? 4 : 6)
  },
}

/**
 * A rope rolled up on the edge it is tied to. It hangs down one square beside its own and is a way up from
 * then on, for good.
 *
 * - `long` squares it reaches down, `side` -1 left of its square, 1 right of it
 * - `own` it comes down by itself as soon as she stands up here; otherwise E lets it down
 * - `sets` a signal for good
 * @param {{ id: string, long: number, side?: number, own?: boolean, sets?: string, [more: string]: any }} options
 */
export const cord = ({ long, side = -1, own = false, ...more }) => ({
  kind,
  w: 40,
  h: 16,
  long: long * 16,
  side,
  own,
  ...more,
})
