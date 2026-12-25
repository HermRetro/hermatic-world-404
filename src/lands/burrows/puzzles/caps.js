import { at } from '../../kit/place.js'
import { lantern } from '../../kit/parts/loads/lantern.js'
import { cap } from '../parts/cap.js'
import { bench } from '../parts/bench.js'
import { fenlamp } from '../parts/fenlamp.js'
import { rug } from '../parts/moths.js'

// Puzzle 8. Three white caps are the only way up to the flap, and they fold when light falls on them. The one
// lamp here cannot be put out. Whoever wants it dark has to come with a second light and moths behind it.
export const caps = [
  at(138, 55, fenlamp({ color: 0xff9a51 })),
  at(136, 55, bench({ dx: 8 })),
  at(131, 54, lantern({ id: 'spare-lantern' })),
  at(122, 48, rug({ sets: 'moths', dx: 4, dy: -4 })),
  at(146, 53, cap({ from: [0.6, 2], shy: true })),
  at(149, 50, cap({ from: [1.5, 0.6], shy: true })),
  at(146, 47, cap({ from: [4.5, 1.7], shy: true })),
]
