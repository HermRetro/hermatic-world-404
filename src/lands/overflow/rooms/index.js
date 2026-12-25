import { fall } from './fall.js'
import { fields } from './fields.js'
import { foot } from './foot.js'
import { margin } from './margin.js'
import { valley } from './valley.js'

const row = '#'.repeat(40)
/** Rooms of nothing but rock: they are there to be seen past the edges of the others. */
const rock = (...places) => places.map((at) => ({ at, map: Array(20).fill(row) }))

export const rooms = [
  ...fall,
  ...margin,
  ...valley,
  ...fields,
  ...foot,
  ...rock([0, 0], [4, 0], [5, 0], [3, 3], [4, 3], [5, 3]),
]
