import { at } from '../../kit/place.js'
import { knocking, muttering } from '../parts/knocks.js'

// Tuesday's knock: the Old Mouth says it, the boarded door above it waits for it.
export const knock = [
  at(5, 32, muttering({ id: 'tuesday', mouth: 'old-mouth', dx: 8 })),
  at(12, 29, knocking({ id: 'boards', sets: 'tuesday' })),
]
