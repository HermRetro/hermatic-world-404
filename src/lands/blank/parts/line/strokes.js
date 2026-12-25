// The strokes of the line: three bits for every square of the white front. The dark back has none of its
// own. It is the same sheet from behind, so every square there reads its opposite, the wrong way round.
import { size } from '../../../kit/tiles.js'
import { pack, unpack } from '../../../kit/world/pack.js'

/** One stroke is one square long: level along its top, or from corner to corner. */
export const level = 1
/** Rises to the right. */
export const rising = 2
/** Falls to the right. */
export const falling = 4
export const kinds = [level, rising, falling]

/** The sheet, in squares of the land. The fold is its left edge, and the back lies on the other side of it. */
export const sheet = { left: 100, right: 170, rows: 60 }
const wide = sheet.right - sheet.left
const count = wide * sheet.rows
/** Front column and back column that are the same place of the sheet. */
export const opposite = (col) => 2 * sheet.left - 1 - col

export const inFront = (col) => col >= sheet.left && col < sheet.right
export const behind = (col) => inFront(opposite(col))

const turnedOver = (bits) =>
  (bits & level) | (bits & rising ? falling : 0) | (bits & falling ? rising : 0)
export const asSeen = (col, kind) => (inFront(col) ? kind : turnedOver(kind))

/** How far below the top of its square a stroke runs, `u` pixels from the left. */
export const depthOf = (kind, u) => (kind === level ? 0 : kind === rising ? size - u : u + 1)
/** -1 where a stroke climbs for whoever goes that way (`way` 1 is right), 1 where it falls, 0 where it is level. */
export const tiltOf = (kind, way) => (kind === level ? 0 : kind === rising ? -way : way)
export const kindOf = (tilt, way) => (!tilt ? level : tilt * way < 0 ? rising : falling)

/** Everything drawn on the sheet. */
export function strokes(text = '') {
  const cells = Uint8Array.from(unpack(text, count))
  const cellOf = (col, row) => row * wide + col - sheet.left
  const at = (col, row) => {
    if (row < 0 || row >= sheet.rows) return 0
    if (inFront(col)) return cells[cellOf(col, row)]
    return behind(col) ? turnedOver(cells[cellOf(opposite(col), row)]) : 0
  }
  return {
    at,
    has: (col, row, kind) => (at(col, row) & kind) > 0,
    /** Draws one. True if there was none before. Nobody can draw on the back. */
    draw(col, row, kind) {
      if (!inFront(col) || at(col, row) & kind) return false
      cells[cellOf(col, row)] |= kind
      return true
    },
    /** Every stroke of the front as `[col, row, kind]`. */
    *all() {
      for (let i = 0; i < count; i++)
        for (const kind of kinds)
          if (cells[i] & kind) yield [sheet.left + (i % wide), Math.floor(i / wide), kind]
    },
    // Reading fills up what is missing at the end, and under the floor nobody ever draws.
    text() {
      let end = count
      while (end && !cells[end - 1]) end--
      return pack(cells.slice(0, end))
    },
  }
}
