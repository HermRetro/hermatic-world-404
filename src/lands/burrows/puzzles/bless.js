import { at } from '../../kit/place.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { person } from '../../kit/parts/people.js'
import { flying } from '../parts/cork.js'
import { drip } from '../parts/drip.js'
import { feather } from '../parts/feather.js'
import { mossAt } from '../parts/moss.js'
import { nose } from '../parts/nose.js'
import { pot } from '../parts/pot.js'
import { root } from '../parts/root.js'
import { sleeper } from '../parts/sleeper.js'
import { bed, spareBed, stool } from '../parts/ward.js'
import { people } from '../texts.js'

// Puzzle 10. A cork that can only be blown out, by somebody who has to be tickled first. What tickles is in the
// pillow of the free bed, and the way to his nose is a grey root, or one's own feet.
const { nurse, sleeper: him } = people
const x = (col) => -3280 + 16 * col + 8
const y = (floor) => 644 + 16 * floor

const potGone = (w, it) => it.land.kept.pots.includes('burrows/pot-4')
const says = [
  { say: nurse.first, first: true },
  { say: nurse.giant, when: 'giant' },
  { say: nurse.sneeze, when: 'sneeze', test: (w, it) => !w.on(it.land, 'giant') },
  { say: nurse.bed, when: 'home:burrows-2' },
  { say: nurse.pot, test: potGone },
  { say: nurse.cork, when: '!sneeze', first: false },
  { say: nurse.feather, when: '!sneeze', first: false },
  { say: nurse.return, first: false },
  { say: nurse.hill, when: '!giant', first: false },
  ...nurse.sock.map((say) => ({ say, first: false })),
  ...nurse.later,
]

const beds = [0, 1, 2, 3, 4, 5].map((n) => at(85, 71, bed({ n, dx: 4 + 22 * n })))
const grey = (id, to, ends) => root({ id, grey: true, to, ends })

export const bless = [
  beds,
  // The third drop falls into a pot, or on somebody's nose.
  at(89, 71, drip({ every: 3, dx: 6, from: y(65) + 5 })),
  at(89, 71, pot({ id: 'pot-4', sort: 'large', dx: 13 })),
  at(98, 71, spareBed({ dx: 8 })),
  at(97, 71, hole({ art: 'burrows-2', place: (w, it) => [x(99), mossAt(it, w, x(99))] })),
  at(97, 70, feather({ id: 'feather', free: true, dx: 14 })),
  at(93, 71, stool({ who: 'nurse', dx: 4 })),
  at(93, 71, person({ id: 'nurse', look: 'nurse', act: 'sit', seat: 10, job: 'knits', says, dx: 4 })),
  at(95, 69, flying({ when: 'sneeze', who: 'nurse', says: nurse.sneeze })),
  at(51, 75, grey('grey-root', [[0, 3, 2], [-39, 3, 2], [-39, 6]], [{ face: 'front', out: 1 }, { face: 'roof' }])), // prettier-ignore
  at(6, 14, grey('fog-root', [[0, 2.5, 1], [-5.6, 2.5, 2], [-5.6, 64.4, 2], [7, 64.4, 1], [7, 67]], [{ face: 'front', out: 1 }, { face: 'roof' }])), // prettier-ignore
  at(12, 92, nose({ sets: 'sneeze', hole: [14, -1], free: true })),
  at(17, 91, sleeper({ free: true, sets: 'giant', says: him.giant, ward: { x: x(95), y: y(69) } })),
]
