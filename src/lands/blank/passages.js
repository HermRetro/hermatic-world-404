// Ways out of the land, and the fires where she can rest. The harbour is only a step away over the planks.
import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { sail } from './parts/sail.js'

export const passages = [
  at(106, 55, campfire({ n: 1 })),
  at(12, 39, campfire({ n: 2 })),
  // At the end of the planks a sheet of paper hangs on a nail, and the wind takes it home to the lake.
  at(6, 39, sail({ id: 'sail' })),
]
