import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'

// The rubber plug of the whole bath, as wide as a cart. It keeps the plughole shut until its signal is on.
// Whoever builds what pulls it out puts the thing that moves in its place.
const R = Math.round
const kind = {
  layer: -1,
  mark: (it) => (it.out ? null : 'left'),
  start: (it, w) => (it.out = w.meets(it)),
  step: (it, w) => (it.out = w.meets(it)),
  box: (it) =>
    it.out ? null : { left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - it.h, bottom: it.y },
  paint(it, b) {
    if (it.out) return
    const [x, y] = [R(it.x), R(it.y - it.h)]
    const half = it.w / 2
    b.d(ink, x - half, y, it.w, it.h)
    for (let v = 1; v < it.h - 1; v++) {
      const side = half - 1 - R((v / it.h) * 6)
      b.d('#6d3945', x - side, y + v, 2 * side)
      b.d('#8a4d4c', x - side, y + v, R(side * 0.7))
    }
    b.d('#e79a7c', x - half + 1, y, it.w - 2, 2)
    b.d('#c57351', x - half + 1, y + 2, it.w - 2, 2)
    // The ring for the chain.
    b.disk(ink, x, y - 6, 8)
    b.disk('#ed965b', x, y - 6, 7)
    b.disk('#ffcc87', x - 1, y - 7, 5)
    b.disk('#10273a', x, y - 6, 4)
    b.d(ink, x - 7, y - 2, 14, 3)
    b.d('#a85c50', x - 6, y - 1, 12, 2)
  },
}

/** `when` the signal that takes it away, `wide` squares; its square is the one left of its middle. */
export const plug = ({ when, wide = 4, ...more }) => ({
  kind,
  when,
  w: wide * size,
  h: size,
  dx: size / 2,
  free: true,
  ...more,
})
