import { at } from '../../kit/place.js'
import { bucket } from '../parts/bucket.js'
import { beside, tap } from '../parts/tap.js'

// The bath house has two of everything, so it has two taps with a bucket under each. Whoever has found out what a
// bucket is can be turned over anywhere: she throws it straight up and sits down.
const under = { dx: beside }
export const buckets = [
  at(126, 14, tap({ id: 'tap-floor' }), bucket({ id: 'bucket-floor', ...under })),
  at(
    126,
    5,
    tap({ id: 'tap-ceiling', turned: true, hang: true }),
    bucket({ id: 'bucket-ceiling', turned: true, hang: true, ...under }),
  ),
]
