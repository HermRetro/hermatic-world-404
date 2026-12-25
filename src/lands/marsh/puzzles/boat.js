import { at } from '../../kit/place.js'
import { square } from '../../kit/parts/squares/square.js'
import { reedBoat } from '../parts/reedboat.js'

// It comes to nobody before all who sleep there have had a look at her: see life/lookers.js.
const trust = (w, it) => !!it.land.state.lookedAt

// Lights out: the boat at the slip, and what lies on the bank of the cave it goes down to.
export const lightsOut = [reedBoat, at(258, 47, square({ art: 'marsh-2', trust }))]
