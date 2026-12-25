import { at } from '../../kit/place.js'
import { clock } from '../parts/clock.js'
import { bracket, mirror, olden, whistle } from '../parts/olden.js'

// The whistle. The train that waits for the signal is not the one she stands in.
export const departure = (land) => [
  olden(land),
  mirror(land),
  at(363, 31, whistle()),
  at(315, 33, clock),
  at(363, 24, { id: 'bracket', kind: bracket, w: 16, h: 16, free: true, era: 'now' }),
]
