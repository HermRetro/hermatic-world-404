import { growth } from '../../kit/paint/fittings.js'
import { haresLight, rails } from './below.js'
import { boards } from './boards.js'
import { materials } from './ground.js'
import { moss, reeds, sedge } from './growth.js'
import { supports } from './stands.js'
import { walls } from './walls.js'

// Inside the hollow trunk, and the one shelf outside it. In squares of the world.
const grown = (col, row) => col >= -242 && col <= -232 && row < 5 && row !== 1

export const look = {
  materials,
  back: walls,
  water: { skin: '#a9cfc4', glint: '#3a6a70', shallow: '#1d3d4a', deep: '#0e1530' },
  life: haresLight,
  // Its turf and its peat crumble into the earth of the wood, where the old road begins.
  fringe: [{ at: [360, 28], size: [5, 32], frays: 'right' }],
  passes: [
    reeds,
    ...supports,
    rails,
    boards({ grown }),
    growth({ floor: sedge, roof: moss, spike: ['#0e1428', '#2a3743'], spikes: 0.3, roots: 0 }),
  ],
}
