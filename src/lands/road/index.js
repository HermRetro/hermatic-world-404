import { left, right } from '../../trails/atlas.js'
import { moleStop } from '../kit/parts/travel/index.js'
import { animals } from './animals.js'
import { behind, shows } from './behind.js'
import { blocks } from './blocks/index.js'
import { hearths } from './hearths.js'
import { holes } from './holes.js'
import { machinery } from './hollow.js'
import { lastscene } from './lastscene.js'
import { oddities } from './oddities.js'
import { folk } from './people.js'
import { pockets } from './pockets/index.js'
import { rides } from './rides.js'
import { shore } from './shore.js'

// The moles have dug on as far as the owl's hill. Whoever rings there once can come and go with their cart.
const moles = moleStop({ id: 'moles', stop: 'road', x: -985, y: 184, side: -1 })

// The old trails themselves, with everything that was set beside them.
export default {
  id: 'road',
  // What lives far behind it.
  ...behind,
  bounds: [left, -1000, right, 920],
  // The day somebody last saw the great arrow behind a land. There is one sighting a day.
  // And how often she has taken the hedgehog's seat.
  // And how many of its notes the goat has eaten.
  fresh: { arrow: -1, seat: 0, goat: 0 },
  things: [
    machinery,
    hearths,
    blocks,
    rides,
    pockets,
    moles,
    holes,
    folk,
    shows,
    animals,
    oddities,
    lastscene,
    shore,
  ],
}
