import { at } from '../../kit/place.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { highdiver } from '../parts/highdiver.js'
import { overhead } from '../parts/overhead.js'
import { signs } from '../texts.js'

// One flies out of the lake as far as one has fallen into it. From the shore that is nothing; from the hatch over
// it, it is as far as the sand on the ceiling of the beach.
const land = { at: [1200, 2564] }
export const deep = [
  highdiver({ land, col: 109, rows: [14, 24, 32], far: 8 }),
  at(113, 13, sign({ id: 'sign-hatch', text: signs.hatch, stuff: 'red' })),
  at(116, 23, sign({ id: 'sign-upper', text: signs.upperShore, stuff: 'red' })),
  overhead({ land, id: 'sign-lower', col: 89, row: 31, text: signs.lowerShore, stuff: 'red' }),
]
