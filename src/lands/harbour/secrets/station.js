import { at } from '../../kit/place.js'
import { lensRing } from '../../kit/parts/instruments/index.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'

// Secret 13. An old lamp on a rock and before it a ring without a glass. With one the light goes out over the clouds,
// to where a mast stands that is not of this harbour.
export const station = [
  at(262, 21, lamp({ look: 'storm' })),
  at(
    264,
    21,
    lensRing({ id: 'lens-ring', aim: -24, sets: 'lens-lamp', keepGlass: true, stops: 'rock' }),
  ),
]
