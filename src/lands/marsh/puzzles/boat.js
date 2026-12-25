import { at } from '../../kit/place.js'
import { square } from '../../kit/parts/squares/square.js'
import { reedBoat } from '../parts/reedboat.js'

// Lights out: the boat at the slip, and what lies on the bank of the cave it goes down to.
export const lightsOut = [reedBoat, at(258, 47, square({ art: 'marsh-2' }))]
