import { cream, ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { lineAt, wet } from './line.js'

// A brass safety pin, as long as she is tall, stuck through both sides. Only the side of its clasp can open it;
// from the other one sees the smooth back, and it rattles.
const R = Math.round
const brass = '#d6a066'
const shade = '#a8714f'

// A brass socket remains in the stone when the clasp comes away.
// On the other side of the cage its socket sits flush with the wall.
function socket(it, { d, disk }, w, x, y) {
  let bottom = R(it.y)
  const wall = w.plane.filled(x, y - 1, y + 1)
  if (wall) {
    disk(ink, x, y, 9)
    disk('#6a5660', x, y, 8)
    for (const dy of [-7, 7]) d(brass, x - 1, y + dy, 3, 1)
  } else {
    while (bottom < it.y + 3 * size && !w.plane.filled(x, bottom, bottom + 1) &&
      !w.plane.boards(x, bottom)) bottom++
    if (bottom >= it.y + 3 * size) return
    d(ink, x - 3, y, 7, bottom - y)
    d('#6a5660', x - 2, y, 5, bottom - y)
    d('#a8714f', x - 2, y + 1, 1, bottom - y - 1)
    d(ink, x - 7, bottom - 4, 15, 4)
    d(shade, x - 6, bottom - 3, 13, 2)
  }
  disk(ink, x, y, 4)
  disk('#6a5660', x, y, 3)
  disk(ink, x, y, 2)
}

const sideOf = (w, h) => w.plane.pageAt(R(h.x), R(h.y) - 20)

const kind = {
  layer: 8,
  toolPoint: (it) => ({ x: it.x + (it.clasp === wet ? 19 : -31), y: it.y - 14 }),
  touchedBy: { bobbin: (it, w, h) => kind.use(it, w, h) },
  acceptsTool: (it, w) => !it.out && sideOf(w, w.hero) === it.clasp,
  start(it, w) {
    it.x = lineAt(it.land, it.stop)
    it.out = w.on(it.land, it.id0) ? 1 : 0
    it.shake = 0
  },
  // From its back it only rattles, so whatever else is there comes first.
  first: (it, w) => (sideOf(w, w.hero) === it.clasp ? 8 : -30),
  prompt(it, w) {
    if (it.out) return null
    // At the west stop the clasp is on the right of the axle.
    if (it.id0 === 'pin1' && Math.abs(w.hero.x - it.x - 7) > 22) return null
    return 'Open'
  },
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
    const way = it.clasp === wet ? 1 : -1
    const axle = R(it.x) + (it.id0 === 'pin3' ? -12 : 0)
    socket(it, b, w, axle - way * 11, R(it.y) - 14)
    if (it.out === 1) return
    const { d, disk } = b
    const wobble = it.shake && !w.reduced ? R(2 * Math.sin(t * 40) * it.shake) : 0
    const x = axle + wobble + R(way * it.out * 12)
    // Opened, it slides out to the side of its clasp and down.
    const y = R(it.y) - 14 + R(it.out * it.out * 30)
    const at = (u, wide) => (way > 0 ? x + u : x - u - wide)
    // The coil on one side, the two wires, and the cap that holds the point.
    disk(ink, x - way * 11, y, 6)
    disk(brass, x - way * 11, y, 5)
    disk(ink, x - way * 11, y, 2)
    d(ink, at(-10, 26), y - 6, 26, 4)
    d(brass, at(-10, 26), y - 5, 26, 2)
    d(cream, at(-10, 26), y - 5, 26, 1)
    d(ink, at(-10, 26), y + 2, 26, 4)
    d(shade, at(-10, 26), y + 3, 26, 2)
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
