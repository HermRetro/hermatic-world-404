import { piece } from '../../kit/parts/pieces/index.js'
import { block } from '../look/mountain.js'
import { falls } from './times.js'

// Five by five squares of the icefall. They sat in the ceiling, too square to be rock, and went down through
// everything into the pit in the cellar. Nobody says so. Once it has gone home (`road/home-still`) an empty
// square of the same size falls in its place, and everything breaks as before.
export const mountain = piece({
  id: 'mountain',
  corner: [35, 1],
  map: Array(5).fill('====='),
  bare: true,
  draw: block,
  ...falls(
    [[0, 35]],
    [
      [0, 1],
      [3, 8],
      [24, 72],
    ],
  ),
})
