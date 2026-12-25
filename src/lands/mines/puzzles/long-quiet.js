import { at } from '../../kit/place.js'
import { oldOne } from '../parts/old-one.js'

// 8, Out of Bed. It lies on the way down to the seam and fills the tunnel. What blocks the way is also the way:
// call it to the dip at column 26, sit on its back, and crawl home along it to an empty bed.
export const longQuiet = [
  at(
    11,
    73,
    oldOne({
      id: 'old-one',
      reaches: [4, 119],
      hatch: [8, 12],
      over: 'skip',
      sets: 'hatch',
      aside: 132,
      era: 'now',
    }),
  ),
]
