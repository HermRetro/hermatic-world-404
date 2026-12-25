import { at } from '../../kit/place.js'
import { outline } from '../../kit/parts/instruments/outline.js'
import { drawnBoat, hull } from '../parts/boat.js'
import { slate } from '../parts/slate.js'

// 13, The Outlined Boat. It is drawn exactly on the line of lime at which the Nave has stood for years. Inked then
// it is afloat; with less water in the house it is real high up in the air, for a moment.
export const drawn = [
  at(95, 46, slate({ chain: 9 })),
  at(95, 44, outline({ ...hull, id: 'drawn-boat', becomes: 'boat', dy: 10 })),
  at(103, 44, drawnBoat({ id: 'boat', free: true })),
]
