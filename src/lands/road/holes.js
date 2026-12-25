import { greatHole } from '../kit/parts/squares/great-hole.js'
import { thumbnail } from './homes/thumbnail.js'

// What the old road is missing, and what has become of the places. The great holes lie at the squares of
// `src/lands/squares/list.js`; what belongs to each landmark is in `homes/`, a file for each.
export const holes = [greatHole({ art: 'thumbnail' }), thumbnail]
