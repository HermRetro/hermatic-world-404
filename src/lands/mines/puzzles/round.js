import { at } from '../../kit/place.js'
import { pointsEar, round, signalArm } from '../parts/round.js'

// 7, Behind You. From the Whistling Shaft past the ear at column 128, and then down over the fire to the
// Points or up through the hole to the last shift.
const before = [
  [15, 0, 2],
  [22, 3.5, 2],
  [26, 4.4, 1],
]
export const theRound = [
  at(
    102,
    15,
    round({
      id: 'cart',
      to: [...before, [31, 5.2, 2.5], [38, 19, 3], [40, 20]],
      up: [...before, [28, 4.4, 2], [34.5, -2, 2], [38, -2]],
      fork: 2,
    }),
  ),
  at(128, 20, pointsEar({ id: 'points-ear', dx: -4, layer: -7 })),
  at(103, 15, signalArm({ id: 'arm-shaft', dx: 7 })),
  at(145, 35, signalArm({ id: 'arm-points', h: 44, free: true, dy: 8 })),
  at(143, 13, signalArm({ id: 'arm-watch' })),
]
