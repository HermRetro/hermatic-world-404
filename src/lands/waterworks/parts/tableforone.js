import { ink } from '../../../art/brush.js'
import { brass } from '../pieces/metal.js'

// Half a floor down between two stations: a table for one, laid out of the lunch box. Once his mother has had an
// answer it is a table for two.
const R = Math.round
const plate = (d, x, y) => {
  d(ink, x - 6, y - 2, 12, 2)
  d('#e6eee6', x - 5, y - 2, 10, 1)
}
const kind = {
  layer: -1,
  paint(it, { d }, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const two = w.found.has('sent:toma')
    d(ink, x - 20, y - 20, 40, 4)
    d('#c4545c', x - 19, y - 19, 38, 2)
    for (let u = -18; u < 18; u += 8) d('#fff3bb', x + u, y - 19, 4, 2)
    for (const u of [-16, 13]) (d(ink, x + u - 1, y - 16, 5, 16), d(brass.light, x + u, y - 16, 3, 15))
    plate(d, x - 10, y - 20)
    d('#a8703f', x - 12, y - 24, 6, 2)
    // A pickle in a glass, for the middle.
    d(ink, x - 2, y - 30, 7, 10)
    d('#79b8b0', x - 1, y - 28, 5, 7)
    d('#4f7a5a', x, y - 28, 3, 6)
    if (!two) return
    plate(d, x + 13, y - 20)
    d('#e8c59a', x + 9, y - 25, 9, 3)
    d('#a8703f', x + 9, y - 25, 9, 1)
    d(ink, x + 7, y - 34, 1, 1)
  },
}
export const tableForOne = (more = {}) => ({ kind, w: 40, h: 34, ...more })
