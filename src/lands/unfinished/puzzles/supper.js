import { at } from '../../kit/place.js'
import { col, row } from '../look/place.js'
import { supper as drawings, seat } from '../outlines/supper.js'
import { pane, windows } from '../look/houses.js'
import { evening } from '../parts/evening.js'
import { gift } from '../parts/gift.js'
import { maybe } from '../people.js'

// 8. Supper for one. The drawings are in `outlines/supper.js`; here is what they are together.
const [c, r] = [172, 35]
/** From the middle of the foot of that square, in pixels. */
const from = (x, y) => ({ x: (x - c) * 16 - 8, y: (y - r - 1) * 16 })
const { x: u, y: v } = from(171.1, 33.6)
const near = ({ x, y }) => Math.hypot(x - 161, y - 31)

export const supper = [
  at(
    c,
    r,
    evening({
      id: 'supper',
      sets: 'supper',
      rings: drawings.flat().map(({ id, square: [x, y], ring: [dx, dy] }) => ({
        name: id,
        x: (x - c) * 16 + dx,
        y: (y - r) * 16 + dy,
      })),
      lamp: { name: 'lamp', ...from(161.5, 31.8) },
      chair: { name: 'chair', x: from(173.9, 0).x, high: seat },
      host: { name: 'maybe', drawing: 'somebody' },
      spout: [u, v],
      windows: [...windows]
        .sort((a, b) => near(a) - near(b))
        .map(({ x, y, forRing }) => [col(x), row(y), forRing]),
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
