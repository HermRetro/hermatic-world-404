import { at } from '../../kit/place.js'
import { hatch } from '../../kit/parts/gates/hatch.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { finchGate } from '../parts/finchgate.js'
import { signs } from '../texts.js'

// Finches Only. It is not the door that is too small, she is too heavy, and there is one thing that makes her as
// light as a finch. Through the arch it draws just enough for that.
export const finchesOnly = [
  at(95, 35, finchGate({ id: 'finches', opens: 'flap', era: 'now' })),
  at(96, 36, hatch({ id: 'flap', when: 'flap', era: 'now' })),
  at(88, 35, sign({ id: 'finches-sign', text: signs.finches, width: 84, era: 'now' })),
]
