import { fittings, growth } from '../kit/paint/fittings.js'
import { seams } from '../kit/paint/edges.js'
import { joined } from './look/boards.js'
import { broken, corbels, corners, hanging, level } from './look/edges.js'
import { materials } from './look/ground.js'
import { household } from './look/sunk.js'
import { back } from './look/walls.js'

// Everything here was a house or a street. Lilac plaster, grey cobbles, warm wood, and light only from windows
// and lamps; every edge she can stand on is as pale as dust.
export const look = {
  materials,
  back,
  passes: [
    household,
    broken,
    // The hill lies over the edges of the stone head.
    seams({ over: (a, z) => a === 1 && z === 5, edge: null, most: 13 }),
    corners,
    level,
    corbels,
    joined(
      fittings({
        plank: ['#c57351', '#9f514b', '#6d3945'],
        rim: '#ffcc87',
        cord: '#a9a0bd',
        prop: ['#5d5680', '#a9a0bd'],
      }),
    ),
    growth({ spikes: 0, roots: 0, stones: 0, roof: hanging }),
  ],
  water: { skin: '#a9d3d8', glint: '#6fa0b4', shallow: '#3b6484', deep: '#232f5c' },
}
