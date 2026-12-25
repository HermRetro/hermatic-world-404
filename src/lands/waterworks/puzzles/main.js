import { at } from '../../kit/place.js'
import { adrift, wet } from '../parts/afloat.js'
import { lampsBelow, lionOfStone, rodOfCopper } from '../parts/lanterns.js'

// Puzzle 7. The water is the wire. What drifts on it and what drips behind it belongs to the same water.
export const main = [at(82, 35, rodOfCopper()), lampsBelow(), at(156, 40, lionOfStone({ dy: 4 }))]

export const loose = [
  adrift('b', 'ring', 56, 20),
  adrift('b', 'duck', 61, 20, 40),
  adrift('b', 'barrel', 66, 20),
  adrift('n', 'hat', 126, 60, 60),
  adrift('n', 'crate', 98, 57, 14),
  adrift('n', 'bottle', 146, 60, 50),
  adrift('w', 'boot', 176, 74, 40),
  adrift('t', 'duck', 24, 60, 60),
  wet(),
]
