import { still } from '../../kit/paint/decor.js'

// Where somebody has stood so often that the floor remembers it: two pale soles, and in the middle of them, where
// there was sitting to be done, the print of a seat. They lie on the front of the floor, just under its edge.
const pair = (seat) =>
  still(40, 14, ({ d }, w) => {
    const x = w / 2
    const dent = '#17101c'
    // The edge is worn down where the soles go.
    for (const u of [-9, 2]) {
      d(dent, x + u - 1, 0, 9, 2)
      d(dent, x + u, 2, 7, 8)
      d('#dd9a62', x + u + 1, 2, 5, 4)
      d('#ffe3a0', x + u + 1, 2, 5, 1)
      d('#dd9a62', x + u + 2, 7, 3, 2)
      d(dent, x + u + 1, 6, 5, 1)
    }
    if (!seat) return
    for (const u of [-18, 11]) {
      d(dent, x + u, 0, 8, 2)
      d('#b0684c', x + u + (u < 0 ? 1 : 0), 2, 7, 3)
      d('#ffe3a0', x + u + (u < 0 ? 1 : 0), 2, 7, 1)
      d(dent, x + u, 5, 8, 1)
    }
  })
const [plain, seated] = [pair(false), pair(true)]

const kind = {
  layer: -4,
  paint: (it, b) => (it.seat ? seated : plain)(b.ctx, it.x, it.y + 12),
}

/** Its square is over the floor. `seat` leaves the print of somebody who sat there as well. */
export const footprints = (more = {}) => ({ kind, w: 40, h: 14, ...more })
