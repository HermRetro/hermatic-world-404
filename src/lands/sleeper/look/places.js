import { colOf, rowOf } from '../../kit/tiles.js'
import { rooms } from '../rooms/index.js'

// Which part of the train a pixel belongs to: every carriage has its own paint, panels and light.
const [left, top] = [435, -140]

export const colAt = (x) => colOf(x) - left
export const rowAt = (y) => rowOf(y) - top

const carriages = [
  'van',
  'third',
  'cold',
  'mail',
  'lane',
  'dining',
  'sleeping',
  'baggage',
  'works',
  'engine',
]

/** The name of the carriage at a column of the land; the leather between two of them is `gangway`. */
export function carriageAt(col) {
  const u = col % 40
  if ((u < 2 || u > 37) && col > 2) return 'gangway'
  return carriages[Math.max(0, Math.min(9, Math.floor(col / 40)))]
}

// The cut corners of the roofs: beside the tin there is sky in them, not the wall of a room.
const corners = new Set()
for (const { at, map } of rooms)
  for (const [row, line] of map.trim().split('\n').entries())
    for (const [col, sign] of [...line].entries())
      if (sign === '[' || sign === ']') corners.add((at[1] * 20 + row) * 400 + at[0] * 40 + col)

export const isCorner = (col, row) => corners.has(row * 400 + col)
