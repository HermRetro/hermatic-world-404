import { left, right } from '../../trails/atlas.js'
import { hearths } from './hearths.js'
import { machinery } from './hollow.js'

// The old trails themselves, with everything that was set beside them.
export default {
  id: 'road',
  bounds: [left, -1000, right, 920],
  things: [machinery, hearths],
}
