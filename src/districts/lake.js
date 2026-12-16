import { sites } from './lake-sites.js'
import { reeds, boatyard, pier } from './lake/boatyard.js'
import { clay, pottery, kiln, whistles } from './lake/pottery.js'

const painters = {
  'lake-reeds': reeds,
  'lake-skiff': boatyard,
  'lake-launch': pier,
  'lake-clay': clay,
  'lake-birds': pottery,
  'lake-kiln': kiln,
  'lake-whistles': whistles,
}

export function paint(b, f) {
  for (const { id, x } of sites) {
    if (x + 72 < f.left || x - 72 >= f.right) continue
    const y = f.ground(x)
    if (y + 25 < f.top || y - 134 >= f.bottom) continue
    painters[id](b, f, x, y)
  }
}
