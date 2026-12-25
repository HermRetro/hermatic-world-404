import { ink } from '../../../art/brush.js'

// The stair to the attic of the yellow house. It hangs folded behind the ceiling until Odile lets it down, and
// it ends over the kitchen table, because that is where she always gets on it.
const size = 16
const [col, floor] = [174, 28]
const steps = [
  { at: [col, floor], map: '--\n..', if: 'lift' },
  { at: [col, floor + 3], map: '--', if: 'lift' },
]
const R = Math.round

/** Opens the ceiling. Asked by the land in every step, and once more after loading. */
export function openLoft(land, w) {
  if (land.state.loft || !w.on(land, 'lane')) return
  land.state.loft = steps.map((one) => w.plane.put(land, one))
}

const kind = {
  layer: -1,
  start: (it) => (it.age = it.land.state.loft ? 9 : -1),
  step(it, w, dt) {
    if (!it.land.state.loft) return
    if (it.age < 0) {
      it.age = 0
      w.call('creak', it.x, it.y - 40, it, 300)
      w.puff({ x: it.x, y: it.y - 40, vy: 20, spread: 30, count: 9, colors: ['#a08090', '#c9a0a8'] })
    }
    it.age += dt
  },
  paint(it, { d, line }, w) {
    if (it.age < 0) return
    const [x, y] = [R(it.x), R(it.y)]
    const top = y - 3 * size
    const long = 3 * size * (w.reduced ? 1 : Math.min(1, it.age * 1.6) ** 2)
    // Light from upstairs, and the frame of the hole.
    d('#41234b', x - 15, top + 4, 30, 28)
    for (const u of [-17, 15]) {
      d(ink, x + u - 1, top, 4, 33)
      d('#c57351', x + u, top + 1, 2, 31)
    }
    for (const u of [-14, 10]) {
      line(ink, x + u + 2, top + 2, x + u + 2, top + 2 + long, 5)
      line('#d4825f', x + u + 2, top + 2, x + u + 2, top + 2 + long, 3)
    }
    for (let v = 12; v < long - 2; v += 12) {
      d(ink, x - 13, top + v, 26, 5)
      d('#ffcc87', x - 12, top + v + 1, 24, 1)
      d('#a85c50', x - 12, top + v + 2, 24, 2)
    }
  },
}

/** Its square is the lowest step. */
export const loft = () => ({ kind, id: 'loft', era: 'now', w: 32, h: 48, dx: 8, dy: -14, free: true })
/** Where that is. */
export const lowest = [col, floor + 3]
