import { at } from '../../kit/place.js'
import { col, row } from '../look/place.js'
import { pane, windows } from '../look/houses.js'
import { evening } from '../parts/evening.js'
import { gift } from '../parts/gift.js'
import { maybe } from '../people.js'

// 8. Supper for one. The drawings are in `outlines/supper.js`; here is what they are together.
const [c, r] = [172, 35]
/** From the middle of the foot of that square, in pixels. */
const from = (x, y) => ({ x: (x - c) * 16 - 8, y: (y - r - 1) * 16 })
const ring = (name, x, y) => ({ name, ...from(x + 0.5, y + 0.5) })
const { x: u, y: v } = from(171.1, 33.6)
const near = (/** @type {number[]} */ [x, y]) => Math.hypot(x - 161, y - 31)

export const supper = [
  at(
    c,
    r,
    evening({
      id: 'supper',
      sets: 'supper',
      rings: [
        ring('lamp', 161, 34),
        ring('somebody', 168, 33),
        ring('table', 172, 33),
        ring('chair', 174, 34),
      ],
      lamp: { name: 'lamp', ...from(161.5, 31.8) },
      chair: { name: 'chair', x: from(173.9, 0).x, high: 16 },
      host: { name: 'maybe', drawing: 'somebody' },
      spout: [u, v],
      windows: [...windows]
        .sort((a, b) => near(a) - near(b))
        .map((/** @type {any} */ [x, y]) => /** @type {[any, any]} */ ([col(x), row(y)])),
      pane,
    }),
  ),
  at(168, 35, maybe),
  // From between the cups to the edge she sits at.
  at(
    171,
    35,
    gift({ id: 'gift', by: 'maybe', when: 'supper', gives: 'item:ink', high: 28, dx: -8, to: 21 }),
  ),
]
