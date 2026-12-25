import { at } from '../../kit/place.js'
import { lantern } from '../../kit/parts/loads/lantern.js'
import { person } from '../../kit/parts/people.js'
import { cap } from '../parts/cap.js'
import { bench } from '../parts/bench.js'
import { fenlamp } from '../parts/fenlamp.js'
import { rug } from '../parts/moths.js'
import { people } from '../texts.js'

// Puzzle 8. Three white caps are the only way up to the flap, and they fold when light falls on them. The one
// lamp here cannot be put out. Whoever wants it dark has to come with a second light and moths behind it.
const { fen } = people
const shade = (w, it) => (it.land.state.lampShade ?? 0) > 0.15
const covered = (w, it) => (it.land.things.find((one) => one.name === 'lamp')?.rug ?? 0) > 0.9

const says = [
  { say: fen.first, first: true },
  { say: fen.caps, when: 'moths' },
  { say: fen.dim, when: '!moths', test: covered },
  { say: fen.lantern, when: '!moths', carrying: 'lantern' },
  { say: fen.shadow, when: '!moths', test: shade },
  { say: fen.return, when: '!moths', first: false },
  { say: fen.giant, when: 'giant' },
  { say: fen.bloom, when: 'bloom', once: true },
  ...fen.later,
]

export const caps = [
  at(138, 55, fenlamp({ color: 0xff9a51 })),
  at(136, 55, bench({ dx: 8 })),
  at(134, 55, person({ id: 'fen', look: 'fen', act: 'sit', seat: 10, job: 'writes', says, dx: 6 })),
  at(131, 54, lantern({ id: 'spare-lantern' })),
  at(122, 48, rug({ sets: 'moths', dx: 4, dy: -4 })),
  at(146, 53, cap({ from: [0.6, 2], shy: true })),
  at(149, 50, cap({ from: [1.5, 0.6], shy: true })),
  at(146, 47, cap({ from: [4.5, 1.7], shy: true })),
]
