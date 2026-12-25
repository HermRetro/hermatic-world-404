import { chair } from '../look/rooms.js'
import { lone } from '../look/pair.js'
import { backroom } from '../parts/backroom.js'
import { telescope } from '../parts/telescope.js'

// The fire nobody lit. Among the stars under the land some are warm. They are the fires of the world, in their
// places, and there is one more than there should be: in the cliff, where only the basket goes by slowly enough.
const land = { at: [1200, 2564] }

export const nobody = [
  telescope({ land, col: 51, floor: 34 }),
  lone({ id: 'back-chair', land, col: 90.1, row: 22, ...chair }),
  backroom({ land, fire: [92, 22], edge: 88 }),
]
