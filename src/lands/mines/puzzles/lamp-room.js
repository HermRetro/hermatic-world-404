import { at } from '../../kit/place.js'
import { greatLamps, numbered } from '../parts/great-lamps.js'
import { people } from '../texts.js'

const { flare, flareAfterLetter, interrupted } = people.una

// 6, One Too Many. The high stone at column 76 is what the beetle cannot bear.
export const lampRoom = [
  greatLamps({
    at,
    col: 57,
    row: 13,
    beetle: 6,
    spare: 3,
    keeper: 'una',
    lines: { flare, after: flareAfterLetter, bell: interrupted },
  }),
  at(50, 13, numbered({ id: 'forty-one', by: 'mines/una', dx: 2, dy: -24 })),
]
