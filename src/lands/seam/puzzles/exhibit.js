import { at } from '../../kit/place.js'
import { label } from '../../kit/parts/notes/label.js'
import { labels } from '../texts.js'
import { cord } from '../parts/cord.js'
import { dry } from '../parts/line.js'
import { lantern, showcase } from '../parts/showcase.js'

// Puzzle 10. A glass case without a door, on top of the bookcase at columns 104 to 109. A book gets into it the way
// a ship gets into a bottle: as something else. But a fish would have to stop there, and by day they do not.
export const exhibit = [
  at(56, 34, cord({ id: 'cord', dx: 12 })),
  at(107, 31, showcase({ id: 'showcase' })),
  at(107, 33, label({ text: labels.exhibit, look: 'card', page: dry, dy: 14, up: 0, free: true })),
  at(104, 31, lantern({ id: 'projector', screen: 107, hangs: 13 * 16 })),
]
