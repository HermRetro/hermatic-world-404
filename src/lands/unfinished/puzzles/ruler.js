import { at } from '../../kit/place.js'
import { pin } from '../parts/pin.js'
import { blank } from '../parts/blank.js'

// 7. The one in colour. It is held by a pin, high over the Hall, and the tower that leads there leaks.
export const ruler = [
  at(129, 4, pin({ id: 'pin', sets: 'pin', dy: -10, falls: -56, deep: 31 * 16 + 10 })),
  at(129, 9, blank({ id: 'blank', of: 'big' })),
]
