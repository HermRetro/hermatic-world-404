import { at } from '../../kit/place.js'
import { lilyBud, reedHead } from '../parts/reedheads.js'

// Puzzle 14. The way onto the carousel's roof grows beside it, and is shut as long as no bees live near.
export const inFlower = [
  at(80, 24, reedHead({ id: 'reed-head-1', n: 0, foot: 28, dx: 6, bend: -5 })),
  at(83, 21, reedHead({ id: 'reed-head-2', n: 1, foot: 33, dx: 4, bend: 6 })),
  at(80, 18, reedHead({ id: 'reed-head-3', n: 2, foot: 28, dx: -2, bend: -8, last: true })),
  ...[86, 90, 105].map((col, n) => at(col, 29, lilyBud({ id: 'lily-' + n, n }))),
]
