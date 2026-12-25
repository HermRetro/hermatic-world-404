import { piece } from '../../kit/parts/pieces/index.js'
import { broken, falls } from './times.js'

// The footbridge from the supper to the Loft: four lengths of board that drop into the gap one by one, the
// nearest to the tower first, and end up as part of its floor.
const from = 35
// A board is seven pixels thick and lies on the ground with all of them.
const floor = 66 - 7 / 16

const drop = (n) => {
  const start = broken.workshop + 0.35 * (3 - n)
  const keys = Array.from({ length: 9 }, (_, i) => {
    const u = i / 8
    return [start + 4.6 * u, from + (floor - from) * u * u]
  })
  return falls([[start, 18 + 2 * n]], keys)
}

export const bridge = Array.from({ length: 4 }, (_, n) =>
  piece({ id: 'board-' + n, corner: [18 + 2 * n, from], map: ['__'], ...drop(n) }),
)
