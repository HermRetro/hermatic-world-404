import { at } from '../../kit/place.js'
import { shyDoor } from '../parts/shy-door.js'
import { straw } from '../parts/straw.js'

// 3, the Shy Door. It is she who shuts it. Straw begins where others before her went down on their knees.
export const adit = [
  at(36, 35, shyDoor({ id: 'shy-door' })),
  at(32, 35, straw({ id: 'straw-adit', wide: 84 })),
  at(40, 35, straw({ id: 'straw-hall', wide: 52 })),
]
