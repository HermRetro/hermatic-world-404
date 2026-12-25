import { at } from '../../kit/place.js'
import { cup } from '../../kit/parts/finds/cup.js'
import { lensRing } from '../../kit/parts/instruments/index.js'
import { glider } from '../parts/glider.js'
import { strip } from '../parts/strip.js'
import { people, signs } from '../texts.js'

// Puzzle 11. The lamps on top of the needle do not wait for a fire but for the evening itself, and the evening
// goes through a lens. With them lit the glider has a second place to come down.
const { ori } = people

export const landing = [
  at(
    88,
    33,
    lensRing({ id: 'lens', aim: [120.5, -7.4], light: 'sky', long: 130, sets: 'strip', keep: true }),
  ),
  at(209, 25, strip({ when: 'strip' })),
  at(206, 25, cup({ id: 'landing-cup' })),
  at(
    118,
    49,
    glider({
      when: 'flies',
      stops: { step: [227, 52], landing: [209, 26] },
      says: { plan: signs.flightPlan, landing: ori.landing, lastStep: ori.lastStep },
    }),
  ),
]
