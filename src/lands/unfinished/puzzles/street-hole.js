import { at } from '../../kit/place.js'
import { chair, daylight } from '../parts/cellar.js'
import { tick } from '../parts/tick.js'

// 5. Mind. Ink has always given her something to stand on. This time it takes away what she stands on, and she comes
// down beside the fourth pot.
export const streetHole = [
  at(164, 37, daylight({ id: 'daylight', through: 'manhole' })),
  at(167, 47, chair()),
  at(165, 32, tick({ id: 'minded', dx: 2, dy: 13, once: (w, it) => !!it.land.kept.pots[3] })),
]
