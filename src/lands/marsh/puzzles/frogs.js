import { skySquare } from '../../kit/parts/finds/skysquare.js'
import { at } from '../../kit/place.js'
import { choir } from '../parts/choir.js'
import { gentleman } from '../parts/gentlemen.js'
import { dragonfly, pad } from '../parts/pads.js'

// Frog Hall. Five pads and a stump between the boards and the roots: two of the pads hold, because somebody
// sits on them. And the three who sit there sing, which is how the weather of the marsh is made.
const pads = [
  at(303, 29, pad({ dy: 4, id: 'pad-1', dx: 8 })),
  at(307, 29, pad({ dy: 4, id: 'pad-middle', cols: 3, held: true })),
  at(309, 29, pad({ dy: 4, id: 'pad-2', dx: 14 })),
  at(313, 29, pad({ dy: 4, id: 'pad-small', cols: 3, held: true })),
  at(315, 29, pad({ dy: 4, id: 'pad-3', dx: 14 })),
]
const gentlemen = [
  at(313, 29, gentleman({ id: 'small', size: 1, on: 'pad-small', dx: -14 })),
  at(307, 29, gentleman({ id: 'middle', size: 2, on: 'pad-middle', dx: -11 })),
  at(300, 27, gentleman({ id: 'big', size: 3, on: null, face: 1 })),
]

/** Middle, Big, Small, Small, Big, Middle, Big: read from the lamps of the west, from the hill homeward. */
export const lowTide = [2, 0, 4, 4, 0, 2, 0]

/** Where the rain goes that they order: on the step at the far end of the cellar under the drain. */
const reward = at(312, 49, skySquare({ sky: 'rain' }))

export const frogHall = [
  pads,
  gentlemen,
  at(308, 30, choir({ id: 'choir', songs: { low: lowTide } })),
  at(306, 28, dragonfly({ over: ['pad-2', 'pad-1', 'pad-3'] })),
  reward,
].flat(2)
