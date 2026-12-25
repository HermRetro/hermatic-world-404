import { at } from '../../kit/place.js'
import { tidePost } from '../parts/tide.js'

// Quicker wet. What begins in the air is slow in the water as well, what begins in the water is three times as
// fast. The white ring on the post is where the slow sound is when the quick one has to set out.
export const pool = [at(144, 57, tidePost({ id: 'tide-post' }))]
