import { cream, ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { lineAt, wet } from './line.js'

// A brass safety pin, as long as she is tall, stuck through both sides. Only the side of its clasp can open it;
// from the other one sees the smooth back, and it rattles.
const R = Math.round
const brass = '#d6a066'
const shade = '#a8714f'

const sideOf = (w, h) => w.plane.pageAt(R(h.x), R(h.y) - 20)

const kind = {
  layer: 8,
  start(it, w) {
    it.x = lineAt(it.land, it.stop)
    it.out = w.on(it.land, it.id0) ? 1 : 0
    it.shake = 0
  },
  // From its back it only rattles, so whatever else is there comes first.
  first: (it, w) => (sideOf(w, w.hero) === it.clasp ? 8 : -30),
  prompt: (it) => (it.out ? null : 'Open'),
  use(it, w, h) {
    if (sideOf(w, h) !== it.clasp) {
      it.shake = 0.5
      w.call('clank', it.x, it.y - 10, it, 90)
      return 'locked'
    }
    it.out = 0.01
    w.set(it.land, it.id0, true, true)
    w.call('clank', it.x, it.y - 10, it, 200)
    return 'operate'
  },
  step(it, w, dt) {
    it.shake = Math.max(0, it.shake - dt)
    if (it.out > 0 && it.out < 1) it.out = Math.min(1, it.out + dt * 2)
  },
  over(it, b, w, t) {
    if (it.out === 1) return
    const { d, disk } = b
    const way = it.clasp === wet ? 1 : -1
    const wobble = it.shake && !w.reduced ? R(2 * Math.sin(t * 40) * it.shake) : 0
    const x = R(it.x) + wobble
    // Opened, it slides out to the side of its clasp and down.
    const y = R(it.y) - 14 + R(it.out * it.out * 30)
    const at = (u, wide) => (way > 0 ? x + u : x - u - wide)
    // The coil on one side, the two wires, and the cap that holds the point.
    disk(ink, x - way * 19, y, 6)
    disk(brass, x - way * 19, y, 5)
    disk(ink, x - way * 19, y, 2)
    d(ink, at(-18, 34), y - 6, 34, 4)
    d(brass, at(-18, 34), y - 5, 34, 2)
    d(cream, at(-18, 34), y - 5, 34, 1)
    d(ink, at(-18, 34), y + 2, 34, 4)
    d(shade, at(-18, 34), y + 3, 34, 2)
    d(ink, at(14, 11), y - 8, 11, 15)
    d(brass, at(15, 9), y - 7, 9, 13)
    d(cream, at(15, 9), y - 7, 9, 2)
    d(shade, at(15, 9), y + 4, 9, 2)
  },
}

/** `clasp` is the side that opens it: `wet` or `now`. It sets `<land>/<id>` for good. */
export const pin = ({ id, col, ...more }) => ({
  kind,
  id: 'pin-' + id,
  id0: id,
  stop: col,
  w: 2 * size,
  h: 44,
  // Whoever comes by on something that does not stop, a little above it, has to get at it as well.
  reach: 28,
  free: true,
  ...more,
})
