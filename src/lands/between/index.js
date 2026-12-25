import { look } from './look.js'
import { rooms, dug } from './rooms.js'

// The hollows in the rock beside the rides of the old road. It is a land only because its ground is made of squares:
// it has no name and no place on the map, and what lies in it belongs to the road.
export default {
  id: 'between',
  at: [-1712, 244],
  rooms,
  look,
  // The mole's hole is not there before he has dug that far.
  page: (x, y, w) => (x < dug.right && x > dug.left && !w.on(null, 'road/dug') ? 'before' : 'now'),
}
