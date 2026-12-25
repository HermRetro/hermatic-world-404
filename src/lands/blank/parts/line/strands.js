// The line for whatever else stands on it: a chair, a cat, a bird. One floor for every row and every
// diagonal that has a stroke, because a floor has only one height in each column.
import { size, leftOf, topOf } from '../../../kit/tiles.js'
import { onWire, wire } from './sheet.js'
import { asSeen, depthOf, level, opposite, rising, sheet } from './strokes.js'

// The number a stroke shares with all that lie in one line with it.
const numberOf = (col, row, kind) => (kind === level ? row : kind === rising ? row + col : row - col)
const rowIn = (kind, number, col) =>
  kind === level ? number : kind === rising ? number - col : number + col

const strand = {
  floorAt: { kind: 'boards', firm: true, others: true },
  floor({ land, stroke, number }, x) {
    const col = Math.floor(x / size) - land.col0
    const row = rowIn(stroke, number, col)
    if (!land.state.line.has(col, row, stroke) && !(stroke === level && onWire(col, row))) return null
    return topOf(land.row0 + row) + depthOf(stroke, x - leftOf(land.col0 + col))
  },
}

/** All of them, growing with every stroke. */
export function strands(land) {
  const known = new Set()
  const list = []
  const middle = leftOf(land.col0 + sheet.left)
  const wide = 2 * (sheet.right - sheet.left) * size
  function add(col, row, kind) {
    const number = numberOf(col, row, kind)
    const key = kind + ' ' + number
    if (known.has(key)) return
    const it = { kind: strand, stroke: kind, number, x: middle, y: land.bottom, w: wide, h: size }
    known.add(key)
    list.push(Object.defineProperty(it, 'land', { value: land }))
  }
  // The Wire was there before her and holds a hat as well as her.
  add(wire.left, wire.row, level)
  return {
    all: () => list,
    /** A stroke of the front, and with it the one behind. */
    add(col, row, kind) {
      add(col, row, kind)
      add(opposite(col), row, asSeen(opposite(col), kind))
    },
  }
}
