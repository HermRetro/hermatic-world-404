import { size } from '../../kit/tiles.js'
import { span } from '../../kit/parts/movers/machinery.js'

const ink = '#0e1530'
const step = 3 * size

const marks = (it) =>
  Array.from({ length: Math.ceil(it.h / step) - 1 }, (_, n) => it.y - (n + 1) * step - (it.lift ?? 0))

const measure = {
  layer: -3,
  box: (it) =>
    marks(it).map((top) => ({ left: it.x - 15, right: it.x + 15, top, bottom: top + 5, ledge: true })),
  paint(it, b) {
    const top = it.y - it.h
    b.d(ink, it.x - 6, top, 12, it.h)
    b.d('#7d7497', it.x - 5, top, 10, it.h)
    b.d('#a9a2c0', it.x - 5, top, 3, it.h)
    b.d('#fff3d6', it.x - 5, top, 1, it.h)
    for (let y = it.y - size; y > top; y -= size) b.d(ink, it.x - 1, y, 6, 1)
    for (const y of marks(it)) {
      b.d(ink, it.x - 16, y - 1, 32, 8)
      b.d('#7d7497', it.x - 15, y, 30, 5)
      b.d('#fff3d6', it.x - 15, y, 30, 1)
      b.d('#3a3656', it.x - 15, y + 4, 30, 1)
    }
  },
}

/** A measuring rod as high as a tower. Every third mark is wide enough to stand on. */
export const rule = ({ tall, ...more }) => ({
  kind: measure,
  h: tall * size,
  free: true,
  ...more,
  ...span(2, more),
})
