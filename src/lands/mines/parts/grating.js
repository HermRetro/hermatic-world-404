import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { sprite } from '../../kit/parts/rides/art.js'

// The iron grating in Una's floor. It bears her. Once the leaves below it are there for good its flaps hang
// loose: she comes up through them, and Down lets her through.
const wide = 8 * size
const lattice = sprite(wide, 14, ({ d }) => {
  d(ink, 0, 0, wide, 9)
  d('#605878', 0, 1, wide, 6)
  d('#d6c6d2', 0, 0, wide, 1)
  for (let u = 3; u < wide - 2; u += 8) {
    d('#0a0e20', u, 2, 5, 5)
    d('#a9a2c0', u + 5, 2, 1, 5)
  }
  for (const u of [0, 62, wide - 6]) {
    d(ink, u - 1, 7, 8, 7)
    d('#3a3656', u, 7, 6, 6)
    d('#a9a2c0', u, 7, 6, 1)
  }
})

const kind = {
  layer: -1,
  box: (it, w) => ({
    left: it.x - wide / 2,
    right: it.x + wide / 2,
    top: it.y - size,
    bottom: it.y - size + 9,
    ledge: w.meets(it),
  }),
  paint: (it, b) => lattice(b.ctx, it.x, it.y - 2),
}

/** Its square is the fourth of the eight it covers. `when` loosens it. */
export const grating = (options) => ({ kind, w: wide, h: size, dx: 8, free: true, ...options })
