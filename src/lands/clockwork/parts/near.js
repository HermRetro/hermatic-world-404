import { solid, colOf, rowOf } from '../../kit/tiles.js'

/** Whether there is anything solid within so many pixels to the sides, above and a little below. */
export function bitsAround(w, x, y, aside, above) {
  for (const u of [x - aside, x, x + aside])
    for (const v of [y - above, y - above / 2, y + 6])
      if (w.plane.bitsAt(colOf(u), rowOf(v)) & solid) return true
  return false
}
