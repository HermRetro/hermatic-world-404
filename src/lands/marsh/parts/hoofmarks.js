import { drift } from '../../kit/paint/raster.js'
import { edgeOf, middleOf } from './spot.js'

// Marks of hooves, pressed into old boards: round and round on the deck of the carousel, and one line of them
// that leaves it to the east, wet to this day, until it is at the place where it went into the water.
const R = Math.round
function mark(b, x, y, tone) {
  b.d(tone, x, y, 5, 1)
  b.d(tone, x, y, 1, 4)
  b.d(tone, x + 4, y, 1, 4)
}
const kind = {
  layer: -3,
  start(it) {
    const { land } = it
    it.x = middleOf(land, (it.from + it.to) / 2)
    it.y = edgeOf(land, 29)
    it.w = (it.to - it.from) * 16
    it.marks = []
    for (let x = middleOf(land, it.from); x < middleOf(land, it.deck); x += 11)
      it.marks.push([x, edgeOf(land, 27) + 4 + R(2 * drift(x * 0.3, 1, 5))])
    for (let x = middleOf(land, it.deck + 4), n = 0; x < middleOf(land, it.to); x += n++ % 2 ? 26 : 9)
      it.marks.push([x, edgeOf(land, 28) + 2])
  },
  paint(it, b) {
    for (const [x, y] of it.marks) {
      mark(b, R(x), y + 1, '#1a1a2e')
      mark(b, R(x), y, y < it.y - 20 ? '#a9847a' : '#a9cfc4')
    }
  },
}
/** Columns: `from` to `deck` on the carousel, then on to `to`. */
export const hoofmarks = (options) => ({
  id: 'hoofmarks',
  kind,
  free: true,
  x: 0,
  y: 0,
  w: 16,
  h: 30,
  ...options,
})
