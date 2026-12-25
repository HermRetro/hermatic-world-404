import { at } from '../../kit/place.js'
import { bellows } from '../parts/bellows.js'
import { jam } from '../parts/jam.js'
import { scouts } from '../parts/scouts.js'

// A Step That Goes By. The heap on Baggage is five squares high and she jumps four; the platform of Little
// Wanting goes past it once a lap. Inside, the whole mountain hangs on one case with a rope round it.
export const gangway = [
  at(282, 33, jam()),
  at(279, 29, bellows({ id: 'bellows-6', note: 6, when: 'gangway' })),
  at(285, 14, scouts()),
]
