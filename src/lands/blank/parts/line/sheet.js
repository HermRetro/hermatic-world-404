// What a stroke meets on the sheet: things that stick on it, thin lines that were printed there before
// her, and the Picture, which is another paper.
import { ledge, leftOf, size, solid, topOf } from '../../../kit/tiles.js'
import { inFront, kinds, level, tiltOf } from './strokes.js'

/** The Picture, in squares of the land. Nothing can be drawn on it by walking. */
export const picture = { left: 106, top: 2, right: 134, bottom: 14 }
const onPicture = (col, row) =>
  col >= picture.left && col < picture.right && row >= picture.top && row < picture.bottom

/** The Wire: it holds, and she draws over it as on white. */
export const wire = { left: 142, right: 170, row: 18 }
export const onWire = (col, row) => row === wire.row && col >= wire.left && col < wire.right
/** Long ago the sheet was ruled, a thin line every four rows, and on the old page those hold as well. */
export const ruled = { first: 4, last: 52, every: 4 }
const isRuled = (row) =>
  row >= ruled.first && row <= ruled.last && (row - ruled.first) % ruled.every === 0

const printed = (col, row, kind, old) =>
  kind === level && inFront(col) && (old ? isRuled(row) : onWire(col, row))

// Nothing is drawn above the first row, where the batten is, nor into the floor.
const first = 1
const last = 55

/**
 * The sheet as she finds it, on today's page or the old one.
 * @param {any} w
 * @param {any} land
 * @param {boolean} old
 */
export function paper(w, land, old) {
  const { line } = land.state
  const bits = (col, row) => w.plane.bitsAt(land.col0 + col, land.row0 + row, old)
  // A slope or a rolling floor may fill a square only in part. What reaches its middle hides the paper.
  const hides = (col, row) => {
    const x = leftOf(land.col0 + col) + size / 2
    const y = topOf(land.row0 + row)
    return w.plane.filled(x, y, y + size / 2 + 1, old)
  }
  const covered = ({ col, row, kind }) =>
    kind === level
      ? (bits(col, row) & solid) > 0 && (bits(col, row - 1) & solid) > 0
      : (bits(col, row) & solid) > 0
  const holds = (s) =>
    (line.has(s.col, s.row, s.kind) || printed(s.col, s.row, s.kind, old)) && !covered(s)
  return {
    holds,
    /** Whether a new stroke may begin here. */
    free: ({ col, row }) =>
      inFront(col) &&
      row >= first &&
      row <= last &&
      !onPicture(col, row) &&
      !(bits(col, row) & (solid | ledge)) &&
      !hides(col, row),
    /** The height of a stroke in one pixel column of the world, or null beside it. */
    heightOf: ({ col, row, kind }, x, depth) =>
      topOf(land.row0 + row) + depth(kind, x - leftOf(land.col0 + col)),
    /** Every stroke that holds in a square. */
    in: (col, row, way = 1) =>
      kinds.map((kind) => ({ col, row, kind, tilt: tiltOf(kind, way) })).filter(holds),
  }
}
