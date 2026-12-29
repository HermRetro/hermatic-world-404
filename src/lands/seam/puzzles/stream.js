import { at } from '../../kit/place.js'
import { stool } from '../parts/stool.js'

// Puzzle 3. The second pin sticks where the river runs, and the river is stronger than she is. Furniture is
// stronger than the river. The stool belongs to the Low Stacks, where it is wanted for puzzle 5 as well.
export const stream = [at(66, 57, stool({ id: 'stool', dx: -14 }))]
