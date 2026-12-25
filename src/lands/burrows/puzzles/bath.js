import { at } from '../../kit/place.js'
import { pour } from '../../kit/parts/currents/pour.js'
import { square } from '../../kit/parts/squares/square.js'
import { bathers, bathtub, fishpipe } from '../parts/bath.js'

// Puzzle 13. Nothing in this room helps: the shelf hangs too high over too little water. The pipe over it has the
// fish of the waterworks on it, and once their main is open the bath fills to its brim and lifts the tub.
const main = 'waterworks/main'

export const bath = [
  // Between it and the right bank there is just room for her to come up for air.
  at(65, 78, bathtub({ id: 'tub', dx: 6 })),
  // Asleep. It does not hear her down there, however still she sits.
  at(66, 67, square({ art: 'burrows-2', trust: (w, it) => w.hero.y < it.y + 20 })),
  at(63, 66, fishpipe({ dy: 2 })),
  at(63, 66, pour({ from: 'left', when: main, wide: 6 })),
  at(58, 70, bathers({ when: main, dx: 8, afloat: 40 })),
]
