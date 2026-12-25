import { ink } from '../../../art/brush.js'

// Two mice live in Una's shawl, one at each end. They look out when it is quiet and are gone when it is not.
const R = Math.round
const kind = {
  layer: 2,
  animal: true,
  start(it) {
    it.shy = 0
    it.of = null
  },
  hear(it, w, { name }) {
    if (name !== 'step') it.shy = w.time + 1.6
  },
  step(it) {
    it.of ??= it.land.things.find((one) => one.name === it.who)
    Object.assign(it, { x: it.of.x, y: it.of.y })
  },
  paint(it, b, w) {
    if (!it.of || it.of.away) return
    for (const side of [-1, 1]) {
      const turn = (w.time * 0.17 + (side > 0 ? 0.5 : 0)) % 1
      const out = w.time < it.shy ? 0 : turn < 0.62 ? 3 : 1
      if (!out) continue
      const [x, y] = [R(it.x) + side * 9, R(it.y) - 21]
      b.d(ink, x - 2, y - out, 5, out + 1)
      b.d('#a9a2c0', x - 1, y - out + 1, 3, out)
      if (out < 3) continue
      b.d('#e29a90', x - 2, y - out - 1, 1, 2)
      b.d('#e29a90', x + 2, y - out - 1, 1, 2)
      b.d(ink, x + side, y - 1, 1, 1)
    }
  },
}
/** `who` the id of the one whose shawl it is. */
export const shawlMice = (options) => ({ kind, w: 24, h: 34, free: true, ...options })
