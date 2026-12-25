import { between } from './times.js'

// Where the belfry is at any time: columns and rows of its upper left corner. Until T 10 it is the top of the
// tower. Then it slides off, sails over the valley, and comes down.
export const cols = [
  [10, 26],
  [16, 34],
  [20, 62],
  [24, 92],
  [33, 94],
]
export const rows = [
  [11.2, 13],
  [16, 14],
  [20, 17],
  [24, 23],
  [35, 53],
]
/** A place in the belfry, in its own columns and rows, as one of the land at a time. */
export const inBelfry = (col, row, t) => [col + between(cols, t), row + between(rows, t)]
