// Not Nailed. Three of the thirteen letters have no strut behind them. They can be asked from both sides of
// the sheet; whichever side it happens on, afterwards they are missing on both.
import { at } from '../../kit/place.js'
import { letters } from '../parts/letters.js'

export const notNailed = [
  at(22, 39, letters({ id: 'letters', rolls: true })),
  at(177, 39, letters({ id: 'letters-behind', rolls: false })),
]
