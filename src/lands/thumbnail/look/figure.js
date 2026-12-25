import { block, corner } from '../lattice.js'
import { lit, open, there, windows, within } from './window.js'

// Somebody in the distance, in both of its pictures: a few whole dots on the lines of the land in the dark, and
// where a lamp burns what those dots really are. It may well be something else.

/**
 * Which dot of `size` pixels a foot at `x`, `y` in the pixels of the layer stands on: `[col, row]`.
 * @returns {[number, number]}
 */
export const dotAt = (s, x, y, size) => [
  Math.floor((x + s.dx - corner[0]) / size),
  Math.round((y + s.dy - corner[1]) / size),
]

/**
 * Rows of signs as dots. `at` is the dot over which the middle of the lowest row stands, as `dotAt` gives it,
 * `inks` the colour of each sign, a blank stays empty. With `ever` they are the same dots in light. With
 * `whole` they stay together where the distance falls apart at the edge of the land.
 */
export function dotted(
  b,
  s,
  land,
  { at: [col, row], size, rows, inks, flip = false, ever = false, whole = false },
) {
  const wide = rows[0].length
  const c0 = col - (wide >> 1)
  const r0 = row - rows.length
  const shows = whole ? open : there
  for (const [r, line] of rows.entries())
    for (let c = 0; c < wide; c++) {
      const tone = inks[line[flip ? wide - 1 - c : c]]
      if (!tone) continue
      const [x, y] = [(c0 + c) * size, (r0 + r) * size]
      const [big, over] = [Math.floor(x / block), Math.floor(y / block)]
      if ((!ever && lit(big, over, land)) || !shows(big, over, land)) continue
      b.d(tone, corner[0] + x - s.dx, corner[1] + y - s.dy, size, size)
    }
}

/** What it is in light: `paint()` in the pixels of the layer, cut to the lit blocks round `box`. */
export function seenIn(s, land, { left, top, right, bottom }, paint) {
  s.lamplit ??= windows(s, land)
  const rows = s.lamplit.filter(
    ({ x, y, w }) => x < right && x + w > left && y < bottom && y + block > top,
  )
  within(s.ctx, rows, paint)
}
