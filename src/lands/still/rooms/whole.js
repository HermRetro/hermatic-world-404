import { belfryRows } from '../tower/belfry.js'
import { workshopRows } from '../tower/breaks.js'
import { supperRows } from '../tower/supper.js'

// What the handheld shows: the Long Table as it stood, with a road before it and a bridge behind it, and nothing gone
// through any of its floors. The storeys are the same maps they fall with, at the place they fell from.
const [wide, tall] = [40, 20]
const five = '====='
// Column, row and squares; what comes later lies over what was there.
/** @type {any[]} */
const parts = [
  [26, 13, belfryRows],
  [26, 26, supperRows],
  [26, 36, workshopRows],
  ...[13, 24, 25, 26, 35, 46, 56, 66, 67].map((row) => [35, row, [five]]),
  [47, 36, Array(9).fill('===')],
  [48, 62, Array(4).fill('====')],
  [18, 35, ['--------']],
  // The road was whole.
  [52, 66, ['='.repeat(36)]],
]

const plan = Array.from({ length: 80 }, () => Array(160).fill(' '))
for (const [col, row, rows] of parts)
  for (const [r, line] of rows.entries())
    for (const [c, sign] of [...line].entries())
      if (sign !== ' ') plan[row + r][col + c] = /[a-z]/.test(sign) ? '.' : sign

/** Adds to a room what was here then, if any of it was in this room. */
export function whole(room) {
  const [c0, r0] = [room.at[0] * wide, room.at[1] * tall]
  const rows = plan.slice(r0, r0 + tall).map((row) => row.slice(c0, c0 + wide).join(''))
  return rows.some((row) => row.trim()) ? { ...room, then: [{ at: [0, 0], map: rows }] } : room
}
