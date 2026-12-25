import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { fields } from './furniture/fields.js'
import { foot } from './furniture/foot.js'
import { margin } from './furniture/margin.js'
import { valley } from './furniture/valley.js'
import { bin } from './parts/bin.js'
import { cube } from './parts/cube.js'
import { porthole } from './parts/porthole.js'
import { rule } from './parts/rule.js'

// Large pieces first, then what makes each part of the land lived in.
export const furniture = [
  at(87, 51, campfire({ n: 1 })),
  at(197, 55, campfire({ n: 2 })),
  at(141, 35, bin({ id: 'bin', dx: 8 })),
  at(97, 73, cube({ id: 'sea', wide: 12, tall: 12 })),
  at(237, 46, porthole({ id: 'round-window', dx: 6 })),
  // Whatever the hillside does behind it, there is always a way up and down beside the track.
  at(230, 55, rule({ id: 'rule', tall: 33 })),
  valley,
  margin,
  fields,
  foot,
]
