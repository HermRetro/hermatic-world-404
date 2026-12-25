// A room to try the tools of tools/lands on: empty, with only what a test draws into it.
import { blank } from '../../tools/lands/read.mjs'

/** The map of an empty room with `drawn` put into it: `[column, row, signs]`. */
export function map(...drawn) {
  const rows = blank()
  for (const [col, row, signs] of drawn)
    rows[row] = rows[row].slice(0, col) + signs + rows[row].slice(col + signs.length)
  return rows.join('\n')
}
/** A land by the name of `try`, whose upper left corner is 80000,6404. */
export const land = (rooms, more) => ({ id: 'try', at: [80000, 6404], rooms, ...more })
/** The same with one room. `rest` is what the land says besides. */
export const one = (text, things, more, rest) => land([{ at: [0, 0], map: text, things, ...more }], rest)
/** A kind that does nothing. */
export const lamp = { paint() {} }
