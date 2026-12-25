import { at } from '../../kit/place.js'
import { keyhole } from '../../kit/parts/instruments/index.js'
import { carousel } from '../parts/carousel.js'
import { hoofmarks } from '../parts/hoofmarks.js'

// Puzzle 13. Six horses, a bare pole, and marks of hooves that lead away over the boards. With her key it runs
// for a while; whoever stays in the saddle long enough is taken along to the top of the Needle.
export const ridingOut = [
  carousel({ col: 70, at: 27, lies: { x: -8400 + 66 * 16 + 8, y: -316 + 33 * 16 + 8 } }),
  at(70, 26, keyhole({ id: 'carousel-key', sets: 'carousel', seconds: 45, again: false, up: 16 })),
  hoofmarks({ from: 63, deck: 77, to: 104 }),
]
