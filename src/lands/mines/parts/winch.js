import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { beam, chain, wheel } from '../../kit/parts/rides/art.js'

// The winch over the slab. Its drum is torn, so that the chain runs out as soon as there is a hole for it.
const R = Math.round

const kind = {
  layer: -1,
  start(it, w) {
    it.out = w.meets(it) ? 1 : 0
  },
  step(it, w, dt) {
    if (it.out === 1 || !w.meets(it)) return
    const link = Math.floor((it.out * it.long * size) / 16)
    it.out = Math.min(1, it.out + dt / 1.2)
    if (Math.floor((it.out * it.long * size) / 16) !== link)
      w.noise('chain', it.x, it.y, { volume: 0.55 })
  },
  // Up to the wheel, where the beam stops her head: she hangs there and does not climb out into the air.
  rope: (it) => (it.out === 1 ? [it.x, it.y - 84, it.y + it.long * size] : null),
  box: (it) => ({ left: it.x - 65, right: it.x + 65, top: it.y - 101, bottom: it.y - 93 }),
  paint(it, b) {
    const [x, y] = [R(it.x), it.y]
    const top = y - 96
    // Two props on both sides of the slab and a beam across them.
    for (const side of [-1, 1]) {
      beam(b, x + side * 56, top, y + 2, 7)
      b.line(ink, x + side * 54, top + 26, x + side * 32, top + 4, 5)
      b.line('#6d3945', x + side * 54, top + 26, x + side * 32, top + 4, 3)
    }
    b.d(ink, x - 66, top - 6, 132, 10)
    b.d('#6d3945', x - 65, top - 5, 130, 8)
    b.d('#c57351', x - 65, top - 5, 130, 1)
    const long = R((it.long * size + 96) * it.out)
    chain(b, x, top + 12, Math.max(top + 30, top + long))
    wheel(b, x, top + 12, 12, it.out * 9)
  },
}

/** Its square stands on the floor over the hole. `long` squares of chain below that floor, once `when` holds. */
export const winch = (options) => ({ kind, w: 132, h: 96, free: true, ...options })
