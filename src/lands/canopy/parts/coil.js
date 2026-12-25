import { ink, peach } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { sling } from '../../kit/paint/fittings.js'

// A rope that lies rolled up on the boards it is tied to. She kicks it over the edge once, and it hangs there for
// good; whoever has climbed up stands on the boards, since it ends at a post beside them.
const kind = {
  always: true,
  start(it, w) {
    it.down = w.kept(it) || w.on(it.land, it.sets)
    it.end = it.down ? it.long : 0
  },
  prompt: (it) => (it.down ? null : 'Kick'),
  use(it, w) {
    it.down = true
    w.set(it.land, it.sets, true, true)
    w.noise('rope', it.x, it.y)
    return 'operate'
  },
  rope: (it) => (it.end > 2 * size ? [it.x, it.homeY - 34, Math.round(it.homeY + it.end)] : null),
  step(it, w, dt) {
    it.down ||= w.on(it.land, it.sets)
    if (it.down) it.end = Math.min(it.long, it.end + 420 * dt)
  },
  paint(it, b) {
    const [x, y] = [it.x, it.homeY]
    b.d(ink, x + 7, y - 40, 7, 40)
    b.d('#6d3945', x + 8, y - 39, 5, 39)
    b.d('#c57351', x + 8, y - 39, 1, 39)
    b.d(peach, x + 7, y - 40, 7, 1)
    b.d(ink, x - 1, y - 36, 10, 3)
    b.d('#d48a59', x, y - 35, 9, 1)
    if (it.end > 0) {
      const end = Math.round(y + it.end)
      for (let v = y - 35; v < end; v += size) sling(b, x, v, Math.min(end, v + size))
      b.d(ink, x - 3, end - 5, 7, 6)
      b.d('#d48a59', x - 2, end - 4, 5, 4)
      return
    }
    for (const [u, v, r] of [[-4, 5, 8], [3, 6, 8], [-1, 11, 7]]) {
      b.disk(ink, x + u, y - v, r + 1, r * 0.6 + 1)
      b.disk('#a45658', x + u, y - v, r, r * 0.6)
      b.disk('#d48a59', x + u, y - v - 1, r - 2, r * 0.3)
      b.disk(ink, x + u, y - v, 2, 1)
    } // prettier-ignore
  },
}

/** `long` squares it reaches below the floor of its square; `sets` is kept. */
export const coil = ({ long, sets, ...more }) => ({
  kind,
  sets,
  w: 20,
  h: 20,
  reach: 12,
  ...more,
  long: long * size,
})

const hanging = {
  layer: -1,
  rope: (it) => [it.x, it.y - it.h, it.y],
  paint(it, b) {
    for (let v = it.y - it.h; v < it.y; v += size) sling(b, it.x, v, Math.min(it.y, v + size))
    b.d(ink, it.x - 3, it.y - 5, 7, 6)
    b.d('#d48a59', it.x - 2, it.y - 4, 5, 4)
  },
}
/** A rope that simply hangs there, `long` squares down from its own. */
export const cord = ({ long, ...more }) => ({
  kind: hanging,
  w: 6,
  h: long * size,
  dy: (long - 1) * size,
  free: true,
  ...more,
})
