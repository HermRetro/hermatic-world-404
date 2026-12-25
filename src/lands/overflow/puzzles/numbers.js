import { at } from '../../kit/place.js'
import { carving } from '../../kit/parts/notes/carving.js'
import { strokes } from '../look/strokes.js'
import { number } from '../parts/number.js'
import { signs } from '../texts.js'

// 1, The Three: a floor that can count. Three landings and she is in the standing sea below it.
// 3, A hundred: one number and not three, so one landing opens the hundreds. Under the 1 is a shaft down to
// the counter, under the noughts a pocket.
export const numbers = [
  at(93, 58, number({ id: 'three', digits: '3', back: 9 })),
  at(76, 53, number({ id: 'hundred', digits: '100', back: 20 })),
  // Down there somebody has tried it with patience.
  at(73, 56, strokes(37)),
  at(77, 56, carving({ id: 'pocket', text: signs.pocket, up: 9, dx: 2 })),
]
