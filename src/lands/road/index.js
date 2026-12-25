import { left, right } from '../../trails/atlas.js'
import { blocks } from './blocks/index.js'
import { hearths } from './hearths.js'
import { machinery } from './hollow.js'
import { pockets } from './pockets/index.js'
import { rides } from './rides.js'

// The old trails themselves, with everything that was set beside them.
export default {
  id: 'road',
  bounds: [left, -1000, right, 920],
  // The day somebody last saw the great arrow behind a land. There is one sighting a day.
  // And how often she has taken the hedgehog's seat.
  // And how many of its notes the goat has eaten.
  fresh: { arrow: -1, seat: 0, goat: 0 },
  things: [machinery, hearths, blocks, rides, pockets],
}
