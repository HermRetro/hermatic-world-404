import { at } from '../../kit/place.js'
import { cords, railCord, runner } from '../parts/runner.js'

// 11, Half a Moon Home. The piece rolls towards the open roof through four walls, one of each programme, and every
// cord turns the land one programme on. A pull too many closes the next wall instead.
export const moon = [
  at(113, 15, runner({ id: 'runner', sets: 'rail', dx: -8 })),
  cords.map((col, n) => at(col, 15, railCord({ id: 'rail-cord-' + n }))),
]
