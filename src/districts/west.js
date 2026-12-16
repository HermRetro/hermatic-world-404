import { sites } from './west-sites.js'
import { clearings } from './west/clearings.js'
import { hives, chandler, vigil, theater } from './west/candles.js'
import { recipes, mill, orchard, oven, feast } from './west/supper.js'

// Include asymmetric overhangs such as the lamp string east of the tent
// and the whole supper hall west of its bell.
const painters = {
  'west-wax': { draw: hives, radius: 40 },
  'west-tapers': { draw: chandler, radius: 59 },
  'west-vigil': { draw: vigil, radius: 116 },
  'west-show': { draw: theater, radius: 28 },
  'west-recipe': { draw: recipes, radius: 42 },
  'west-flour': { draw: mill, radius: 79 },
  'west-plums': { draw: orchard, radius: 68 },
  'west-pie': { draw: oven, radius: 39 },
  'west-feast': { draw: feast, radius: 119 },
}

export function paint(b, f) {
  clearings(b, f)
  for (const { id, x } of sites) {
    const { draw, radius } = painters[id]
    if (x + radius < f.left || x - radius > f.right) continue
    const y = f.ground(x)
    if (y + 75 < f.top || y - 220 > f.bottom) continue
    draw(b, f, x, y, f.layer === 'live' && f.done(id))
  }
}
