import { at } from '../../kit/place.js'
import { big } from '../../kit/parts/squares/big.js'
import { arm } from '../parts/arm.js'
import { flue, jamming } from '../parts/chimney.js'
import { enamel } from '../parts/enamel.js'
import { ringMoths } from '../parts/moths.js'
import { summitBell } from '../parts/summit-bell.js'
import { prints, signs } from '../texts.js'

// Puzzle 9: the lantern nobody may see. The chimney has to be sharp from its lip down to the hall, so a lantern
// has to burn in the arm on the summit. Glass with a burning lantern on it is a slide, so it has to come up in
// its coat of moths, and only up there the bell takes the coat off.
export const summit = [
  at(99, 73, jamming(big({ art: 'thumbnail', when: 'flue' }), prints.ride)),
  at(99, 32, flue),
  at(102, 21, enamel({ id: 'arm-plate', text: signs.arm, shows: prints.arm.shows })),
  at(104, 21, ...arm),
  at(107, 21, summitBell({ onRing: (it) => ringMoths(it.land) })),
]
