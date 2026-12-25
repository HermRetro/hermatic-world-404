import { at } from '../../kit/place.js'
import { escort } from '../parts/escort.js'

// The Round. Nobody says that it is one road: up the Ladder Tree on the wind, under the loft, up the gap before Old
// Hollow and over it, over the Hill, the inn's chimney and the nest, down to the stovepipe of Ash, through the Fork to
// Big Aunt, through her hall, over the Warm Heap, through the Eye and under where the Curtain was. In every place
// where air goes up there is one who waits.
const places = [
  [19, 16],
  [42, 8],
  [61, 5],
  [93, 5],
  [123, 6],
  [161, 20],
  [107, 26],
  [74, 26],
]
export const round = [at(100, 79, escort({ id: 'round', sets: 'round', places }))]
