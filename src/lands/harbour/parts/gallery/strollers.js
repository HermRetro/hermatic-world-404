import { rope } from '../../../kit/parts/movers/machinery.js'
import { size } from '../../../kit/tiles.js'
import { puffin } from '../../look/puffins.js'
import { balloon } from '../../look/silk.js'

// Two of the crew who like to take their walk on biscuit. Each has a small balloon on its scarf, and that is all
// there is to it. Where a biscuit is missing they simply walk on.
const R = Math.round
const pace = 17
const rest = 2.5

const strollersKind = {
  layer: 2,
  start(it) {
    it.walks = it.from.map((x, n) => ({ x, dir: n % 2 ? -1 : 1, rests: n * 2, way: 0 }))
  },
  step(it, w, dt) {
    for (const one of it.walks) {
      if ((one.rests = Math.max(0, one.rests - dt)) > 0) continue
      const x = one.x + one.dir * pace * dt
      one.way += pace * dt
      if (x < 0 || x > it.w) {
        one.dir = -one.dir
        one.rests = rest
      } else one.x = x
    }
  },
  regard(it, w, x) {
    for (const one of it.walks) {
      one.dir = Math.sign(x - it.x + it.w / 2 - one.x) || 1
      one.rests = rest
    }
  },
  paint(it, b, w, t) {
    const [left, y] = [R(it.x) - it.w / 2, R(it.y)]
    for (const [n, one] of it.walks.entries()) {
      const x = R(left + one.x)
      const lean = w.reduced ? 0 : R(Math.sin(t * 1.5 + n * 2))
      const step = one.rests || w.reduced ? 0 : 1 + (Math.floor(one.way / 5) % 2)
      const top = y - 32
      rope(b, x + lean, top, y - 11)
      balloon(b, x + lean, top + 1, 6, 7, 0)
      puffin(b, x, y, one.dir, 'stand', { step })
    }
  },
}

/**
 * Their way is `wide` squares, its middle is their square.
 * @param {{ wide?: number, [more: string]: any }} [options]
 */
export const strollers = ({ wide = 18, ...more } = {}) => ({
  kind: strollersKind,
  w: wide * size,
  h: 3 * size,
  free: true,
  from: [3 * size, 13 * size],
  ...more,
})
