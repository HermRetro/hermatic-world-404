import { at } from '../../kit/place.js'
import { fired, steam, writing } from '../parts/steam.js'
import { signs } from '../texts.js'

// 14, Writing in Steam. Once the clockwork has its fire the boilers are warm as well, and the mirror in the Changing
// Rooms tells what one has to leave off to be lifted by the big one.
const when = 'clockwork/heat'

export const vapour = [
  at(32, 35, fired({ when })),
  at(37, 35, fired({ when })),
  at(24, 35, steam({ wide: 16, tall: 9, when })),
  at(41, 35, steam({ wide: 28, tall: 9, when })),
  at(55, 11, steam({ wide: 16, tall: 8, count: 5, when })),
  at(50, 30, writing(signs.mirror, { id: 'steam-writing', dx: 8, dy: -6, when })),
]
