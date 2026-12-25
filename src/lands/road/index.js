import { left, right } from '../../trails/atlas.js'
import { blocks } from './blocks/index.js'
import { hearths } from './hearths.js'
import { machinery } from './hollow.js'

// The old trails themselves, with everything that was set beside them.
export default {
  id: 'road',
  bounds: [left, -1000, right, 920],
  // The day somebody last saw the great arrow behind a land. There is one sighting a day.
  fresh: { arrow: -1 },
  things: [machinery, hearths, blocks],
}
