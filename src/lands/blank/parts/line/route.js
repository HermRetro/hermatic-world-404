// Which way the line goes on from a corner between squares. She goes straight on; Up takes the higher way
// and Down the lower. Where straight on is still white and nothing else begins there, a new stroke does.
import { tiltOf, kindOf } from './strokes.js'

/**
 * A stroke that begins at a corner, for whoever comes to it going `way` (1 is right).
 * @typedef {{ col: number, row: number, kind: number, tilt: number }} Stroke
 */

/** The stroke that leaves a corner that way: the corner is the left end of column `col` on the line of `row`. */
export const from = (col, row, way, tilt) => ({
  col: way > 0 ? col : col - 1,
  row: tilt < 0 ? row - 1 : row,
  kind: kindOf(tilt, way),
  tilt,
})

/** The corner at which a stroke ends for whoever follows it that way. */
export function endOf({ col, row, kind }, way) {
  const tilt = tiltOf(kind, way)
  return { col: way > 0 ? col + 1 : col, row: tilt > 0 ? row + 1 : row, tilt }
}

/**
 * The next stroke, or null where none begins or the ground takes her on.
 * @param {{ col: number, row: number, tilt: number }} corner where she is, and how her way ran so far
 * @param {number} way
 * @param {number} choice 1 with Up held, -1 with Down
 * @param {{ drawn(s: Stroke): boolean, free(s: Stroke): boolean, ground: number | null }} there
 *   `ground` is how the solid ground goes on from here, null where it ends
 * @returns {Stroke | null}
 */
export function onward({ col, row, tilt }, way, choice, { drawn, free, ground }) {
  const ways = [-1, 0, 1].map((one) => from(col, row, way, one))
  const straight = ways[tilt + 1]
  const known = ways.filter(drawn)
  if (choice) {
    if (!known.includes(straight) && free(straight)) known.push(straight)
    const best = known.sort((a, b) => (a.tilt - b.tilt) * choice)[0] ?? null
    return best && ground !== null && (ground - best.tilt) * choice <= 0 ? null : best
  }
  if (known.includes(straight)) return straight
  if (ground !== null) return null
  // Of two others that part evenly it is the lower one, as with everything she lets go of.
  known.sort((a, b) => Math.abs(a.tilt - tilt) - Math.abs(b.tilt - tilt) || b.tilt - a.tilt)
  return known[0] ?? (free(straight) ? straight : null)
}
