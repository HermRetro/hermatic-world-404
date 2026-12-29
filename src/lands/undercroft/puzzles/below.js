import { chalkFish } from '../parts/chalk.js'
import { at } from '../../kit/place.js'
import { piece, today } from '../furniture/piece.js'
import { slot } from '../parts/slot.js'
import { sealedHatch, slipperySoap, soapShelves } from '../parts/soap.js'
import { fishes, wornRing } from '../parts/well.js'

// Water has two sides here. 3, the dry bath: it is only there today, and what it holds up falls as soon as she
// looks at the day before. 4, the well: that one was full then, and carries her up to the street.

const bath = [
  at(29,49,chalkFish({id:'diver',run:126})),
  piece(28, 31, 59, 14, sealedHatch, { ...today, light: { y: -12, radius: 34, color: 0x8fb4dc, hot: false, power: 0.7 } }), // prettier-ignore
  at(35, 45, slot()),
  // The cellar under the lit pane. Nobody has ever left with one.
  piece(22, 27, 63, 48, soapShelves, {
    light: { x: 38, y: -36, radius: 76, color: 0xffb070, hot: false },
  }),
  [
    [25, 29, -6, 3],
    [23, 13, -3, 4],
    [27, 13, -2, 1],
  ].map(([col, up, dx, n]) =>
    at(col, 62, slipperySoap({ id: 'soap-' + n, up, dx, n, from: 22, to: 27 })),
  ),
]

const well = [
  at(83,55,chalkFish({id:'swimmer',dx: -4, up:true,run:268})),
  piece(82, 85, 56, 112, fishes, today),
  piece(82, 85, 57, 14, wornRing, today),
  at(86, 55, slot({ dx: 6 })),
]

export const below = [bath, well]
