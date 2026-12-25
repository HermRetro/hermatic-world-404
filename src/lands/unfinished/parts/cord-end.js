import { cream, ink } from '../../../art/brush.js'

// The cord of the lamp behind everything. It comes down from the ceiling, and where there should be a plug there are two
// bare wires. While the cable holds them they are straight.
const R = Math.round
const kind = {
  layer: -4,
  paint(it, { d }, w, t) {
    const [x, y] = [R(it.x), R(it.y) - 10]
    const [a, c] = [x + it.to[0], y + it.to[1]]
    const fed = w.on(it.land, 'unplugged')
    const sway = w.reduced || fed ? 0 : Math.sin(t * 0.8)
    for (let v = c; v < y; v++) {
      const u = (v - c) / (y - c)
      const at = R(a + (x + 9 - a) * u ** 3 + 2 * sway * u * u)
      d(ink, at - 1, v, 4, 1)
      d(v % 6 < 3 ? '#a85c50' : '#ed965b', at, v, 2, 1)
    }
    const end = R(x + 9 + 2 * sway)
    d(ink, end - 2, y - 1, 6, 4)
    d('#ffcc87', end - 1, y + 3, 1, 4)
    d('#c9d4dc', end + 2, y + 3, 1, fed ? 4 : 3)
    d(cream, end + (fed ? 0 : 3), y + (fed ? 7 : 6))
  },
}
/** `to` where it comes from, in pixels from its end. */
export const cordEnd = (options) => ({ kind, w: 10, h: 10, free: true, ...options })
