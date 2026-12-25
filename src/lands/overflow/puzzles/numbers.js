import { at } from '../../kit/place.js'
import { number } from '../parts/number.js'

// 1, The Three: a floor that can count. Three landings and she is in the standing sea below it.
// 3, A hundred: one number and not three, so one landing opens the hundreds. Under the 1 is a shaft down to
// the counter, under the noughts a pocket.
export const numbers = [
  at(93, 58, number({ id: 'three', digits: '3', back: 9 })),
  at(76, 53, number({ id: 'hundred', digits: '100', back: 20 })),
]
