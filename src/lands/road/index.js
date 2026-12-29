import { left, right } from '../../trails/atlas.js'
import { moleStop, platform } from '../kit/parts/travel/index.js'
import { animals } from './animals.js'
import { behind, shows } from './behind.js'
import { blocks } from './blocks/index.js'
import { finds } from './finds.js'
import { footsteps, unpackRoad } from './footsteps.js'
import { hearths } from './hearths.js'
import { holes } from './holes.js'
import { handwork } from './handwork.js'
import { machinery } from './hollow.js'
import { lastscene } from './lastscene.js'
import { oddities } from './oddities.js'
import { folk } from './people.js'
import { pockets } from './pockets/index.js'
import { puzzles } from './puzzles/index.js'
import { rides } from './rides.js'
import { wetPost } from './second-post.js'
import { shore } from './shore.js'

// The moles have dug on as far as the owl's hill. Whoever rings there once can come and go with their cart.
const moles = moleStop({ id: 'moles', stop: 'road', x: -985, y: 167, side: -1, reach: 25, cutting: true })
// The night train of the Star Rail stops here. The boards lie on the level part of the rail, clear of the lift.
const train = platform({ id: 'train', stop: 'rail', x: 7898, y: -686 })

// The old trails themselves, with everything that was set beside them.
export default {
  id: 'road',
  // What lives far behind it.
  look: behind.look,
  start(land, w) {
    behind.start(land, w)
    unpackRoad(land, w)
  },
  step(land, w, dt) {
    behind.step(land, w, dt)
    footsteps(land, w)
  },
  bounds: [left, -1000, right, 920],
  // The day somebody last saw the great arrow behind a land. There is one sighting a day.
  // And how often she has taken the hedgehog's seat.
  // And how many of its notes the goat has eaten.
  // What the letterbox has swallowed and what lies in the nest, the roofs of the goat, and the stones that burn.
  // And which parts of the picture in the cabin she has seen painted, by their numbers.
  fresh: {
    tool: 'bobbin',
    arrow: -1,
    seat: 0,
    goat: 0,
    posted: [],
    nest: '',
    roofs: 0,
    stones: 0,
    moon: 0,
    hung: [],
    deliveries: 0,
    paths: '',
    stops: [],
  },
  things: [
    machinery,
    hearths,
    blocks,
    rides,
    pockets,
    moles,
    train,
    holes,
    folk,
    shows,
    animals,
    oddities,
    lastscene,
    shore,
    puzzles,
    finds,
    wetPost,
    handwork,
  ],
}
