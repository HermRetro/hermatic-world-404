import { still } from '../../kit/paint/decor.js'

// Where somebody has stood so often that the floor remembers it: two pale soles, and in the middle of them, where
// there was sitting to be done, the print of a seat. They lie on the front of the floor, just under its edge.
const [dent, worn, pale] = ['#17101c', '#dd9a62', '#ffe3a0']
/** Two soles, `x` between them and `y` the edge of what they stand on. */
export function soles({ d }, x, y) {
  // The edge is worn down where they go.
  for (const u of [-9, 2]) {
    d(dent, x + u - 1, y, 9, 2)
    d(dent, x + u, y + 2, 7, 8)
    d(worn, x + u + 1, y + 2, 5, 4)
    d(pale, x + u + 1, y + 2, 5, 1)
    d(worn, x + u + 2, y + 7, 3, 2)
    d(dent, x + u + 1, y + 6, 5, 1)
  }
}
const seated = (b, x) => {
  for (const u of [-18, 11]) {
    b.d(dent, x + u, 0, 8, 2)
    b.d('#b0684c', x + u + (u < 0 ? 1 : 0), 2, 7, 3)
    b.d(pale, x + u + (u < 0 ? 1 : 0), 2, 7, 1)
    b.d(dent, x + u, 5, 8, 1)
  }
}
const prints = {
  feet: still(40, 14, (b, w) => soles(b, w / 2, 0)),
  both: still(40, 14, (b, w) => {
    soles(b, w / 2, 0)
    seated(b, w / 2)
  }),
  seat: still(40, 14, (b, w) => seated(b, w / 2)),
}

const kind = {
  // Over the slits in which wheels turn beside them.
  layer: -1,
  paint: (it, b) => prints[!it.seat ? 'feet' : it.bare ? 'seat' : 'both'](b.ctx, it.x, it.y + 12),
}

/**
 * Its square is over the floor. `seat` leaves the print of somebody who sat there as well, `bare` that one alone.
 * @param {any} more
 */
export const footprints = (more = {}) => ({ kind, w: 40, h: 14, ...more })
