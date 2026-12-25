import { ink, peach } from '../../../art/brush.js'
import { ring } from '../../kit/parts/finds/rings.js'

// One hole, used. Once Mr. Delve has his own case back he lays a sample out in the corridor, and it goes all
// the way through to the country below.
const [col, row, wide] = [245, 34, 2]
const size = 16

/** The squares under the sample. Asked in every step, and once more after loading. */
export function digOut(land, w) {
  if (land.state.sample || !w.on(land, 'case-delve')) return
  const air = ':'.repeat(wide)
  land.state.sample = w.plane.put(land, { at: [col, row], map: air + '\n' + air })
}

const kind = {
  layer: -1,
  start: (it) => (it.age = it.land.state.sample ? 9 : -1),
  step(it, w, dt) {
    if (!it.land.state.sample) return
    if (it.age < 0) {
      it.age = 0
      w.call('pop', it.x, it.y, it, 160)
      ring(w, it.land, it.x, it.y, { to: 30, lasts: 0.8 })
      w.puff({ x: it.x, y: it.y, vy: -30, spread: 34, count: 9, colors: ['#4a3458', '#7a4260', peach] })
    }
    it.age += dt
  },
  paint(it, b, w) {
    if (it.age < 0) return
    const { d } = b
    const open = w.reduced ? 1 : Math.min(1, it.age * 2.2)
    const half = Math.round(size * open)
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    // A seam all round, as on a buttonhole, and turned over at the edge.
    for (const side of [-1, 1]) {
      const u = x + side * half
      d(ink, u - 2, y - 2, 4, 34)
      d('#c57351', u - 1, y - 1, 2, 32)
      for (let v = 1; v < 30; v += 5) d(peach, u - 1, y + v, 2, 2)
    }
    if (open < 1) {
      d('#7a4260', x - 16, y, 16 - half, 32)
      d('#7a4260', x + half, y, 16 - half, 32)
    }
    // The price is still on it.
    d(ink, x + half + 3, y - 7, 8, 7)
    d('#fff6dc', x + half + 4, y - 6, 6, 5)
    d('#a93a3c', x + half + 6, y - 5, 2, 3)
  },
}

/** Lies over the two squares it opens; `digOut` opens them. */
export const hole = () => ({ kind, id: 'sample', w: 32, h: 32, free: true, dx: 8, dy: -16 })
