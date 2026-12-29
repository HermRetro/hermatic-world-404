import { at } from '../../kit/place.js'
import { decor } from '../../kit/paint/decor.js'
import { stone } from '../../kit/parts/loads/stone.js'
import { washing } from '../../kit/parts/currents/washing.js'
import { queen, swarm } from '../parts/bees.js'
import { comb, hive, knot } from '../parts/hive.js'

// 5. The Move: out of the draught at Hob's Corner, sixty-eight squares along the Street, into Old Hollow. Two boughs
// can be let down to hold the wind back, and there is one stone for both.

// By the fire of the inn a box has often stood. The boards are worn round there.
const worn = decor({
  w: 34,
  h: 6,
  layer: -1,
  paint(b) {
    b.d('#ffcc87', 6, 0, 22, 1)
    b.d('#6d3945', 3, 1, 28, 1)
    b.d('#e59a6a', 5, 2, 24, 2)
    b.d('#6d3945', 8, 4, 18, 1)
  },
})

export const move = [
  at(148, 35, stone({ id: 'street-stone', solid: false, seat: 14 })),
  // One line hangs in the lee, one in the draught, and only the bough above it changes that.
  at(153, 35, washing({ dx: -3, w: 40, up: 54, first: 1 })),
  at(125, 35, washing({ w: 52, up: 54, first: 0 })),
  at(130, 35, hive({ id: 'old-hive', dx: -22 })),
  at(130, 35, queen({ id: 'queen', dx: 2 })),
  at(130, 33, swarm({ id: 'move', sets: 'bees', deep: 40 })),
  at(102, 35, { kind: worn, w: 34, h: 6, dy: 4 }),
  at(60, 35, knot({ id: 'knot', sets: 'bees', dx: 2, reach: 26 })),
  at(88, 28, comb({ on: 'draught-2', since: 'bees' })),
].flat()
