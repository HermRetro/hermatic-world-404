import { at } from '../../kit/place.js'
import { bootRack, looseBoot, paperWindow } from '../parts/porch.js'

// Puzzle 7: light brings the paper wall with it, so whoever carries a lantern never gets past it. Something has to
// stand in its place first.
export const porch = [
  at(169, 51, bootRack),
  at(166, 51, looseBoot),
  at(172, 51, paperWindow({ id: 'paper-wall', wants: 'lantern-1' })),
]
