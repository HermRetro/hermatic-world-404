import { at } from '../../kit/place.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { cart } from '../../kit/parts/rides/index.js'
import { emptyLamp } from '../parts/emptylamp.js'
import { smallLight } from '../parts/smalllight.js'

// The ghost train. At its far end stands a lamp with nobody in it; before its mouth there is a small light that
// backs away from everybody and goes after whoever leaves. She has to lead it in without ever looking round.
const shy = smallLight({
  id: 'shy-light',
  nature: 'shy',
  home: [144, 25.6],
  room: [141, 157],
  into: 'end-lamp',
})

const end = at(135, 55, emptyLamp({ id: 'end-lamp', sets: 'train' }))

// Afterwards somebody has paid the bill: there is light from the mouth down to the lift.
const bulb = (col, row, cord) => at(col, row, lamp({ look: 'bulb', hang: true, cord, when: 'train' }))
const row = [
  bulb(133, 24, 10),
  bulb(127, 28, 12),
  bulb(124, 31, 12),
  bulb(116, 50, 14),
  bulb(125, 49, 14),
]

// And the train runs again, over every bump of its floor.
const train = at(
  132,
  27,
  cart({
    id: 'ghost-train',
    when: 'train',
    bore: false,
    // Down the shaft it is nailed to its wall, and what crosses it there are ledges to climb by.
    trestles: false,
    to: [
      [-2, 0],
      [-18, 16, 2],
      [-20, 17, 1],
      [-20, 28, 2],
      [-14, 28],
      [-12, 27],
      [-9, 27],
      [-7, 28],
      [-5, 26.6],
      // Down from the last bump, and out level before the lamp.
      [-1.2, 26],
      [0.2, 27.7],
      [1, 28],
      [1.8, 28],
    ],
  }),
)

export const ghostTrain = [shy, end, row, train].flat(2)
