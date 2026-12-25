import { ink, peach } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'

// Two small things without which somebody would fall: a tread where the ladder goes through the boards, and the
// gate of the station, which only the basket passes.
const R = Math.round

const treads = {
  grip: 1,
  box: (it) => ({
    left: it.x - it.w / 2,
    right: it.x + it.w / 2,
    top: it.y - it.h,
    bottom: it.y - it.h + 6,
    ledge: true,
  }),
  paint(it, b) {
    const [l, y] = [R(it.x - it.w / 2), R(it.y - it.h)]
    b.d(ink, l, y - 1, it.w, 9)
    b.d('#6d3945', l, y, it.w, 7)
    b.d('#c57351', l, y, it.w, 4)
    b.d(peach, l, y, it.w, 1)
    for (const u of [2, it.w - 4]) b.d(ink, l + u, y + 3, 1, 1)
  },
}
export const tread = (options) => ({ kind: treads, w: size, h: size, free: true, ...options })

const gates = {
  layer: 2,
  box: (it) => ({ left: it.x - 4, right: it.x + 4, top: it.y - it.h, bottom: it.y }),
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    for (let v = 6; v < it.h; v += 9) {
      b.line(ink, x - 3, y - v, x + 3, y - v - 7, 2)
      b.line('#8d4c47', x - 3, y - v, x + 3, y - v - 7)
      b.line('#d48a59', x + 3, y - v, x - 3, y - v - 7)
    }
    for (const u of [-5, 3]) {
      b.d(ink, x + u - 1, y - it.h, 4, it.h)
      b.d('#9f514b', x + u, y - it.h, 2, it.h)
      b.d(peach, x + u, y - it.h, 1, it.h)
    }
    b.d(ink, x - 7, y - it.h - 3, 15, 4)
    b.d(peach, x - 6, y - it.h - 2, 13, 1)
  },
}
/** A lattice as high as `tall` squares. Rides go through it, she does not. */
export const lattice = ({ tall, ...more }) => ({ kind: gates, w: 10, h: tall * size, ...more })
