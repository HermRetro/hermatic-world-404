import * as life from '../../kit/parts/creatures/index.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { square } from '../../kit/parts/squares/square.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { at } from '../../kit/place.js'
import { crabs, shelvedCap } from '../parts/crabs.js'
import { airUp } from '../parts/mended.js'
import { framedPairs, mangle, sockLine } from '../parts/socks.js'
import { upwards } from '../parts/upwards.js'
import { wardrobe } from '../parts/wardrobe.js'
import { gloveShelf, pairs } from '../pieces/sunday.js'
import { signs } from '../texts.js'

// What there is to find on the low road, from the Laundry to Ren's bell.
const laundry = [
  at(2, 71, wardrobe({ dx: 4 })),
  at(7, 71, sockLine()),
  at(7, 67, pairs()),
  at(32, 71, framedPairs()),
  at(36, 71, mangle({ heap: -14 * 16 })),
]

const lost = [
  at(43, 71, crabs({ spare: [16, 2], era: 'now' })),
  at(62, 73, shelvedCap({ dy: -77, dx: 2 })),
  at(
    66,
    70,
    sign({ id: 'caps', text: signs.caps, look: 'panel', font: 'small', up: 16, dx: 30, free: true }),
  ),
  at(47, 71, gloveShelf()),
]

const seabed = [
  // Face down, until the sea goes out.
  at(126, 74, square({ art: 'waterworks-4', roam: 0, trust: (w, it) => it.land.kept.w === 0 })),
  at(150, 64, hole({ art: 'underside-2', view: 'eye' })),
  at(145, 73, airUp({ id: 'air-up', top: 63, when: 'home:underside-2' })),
  at(138, 74, upwards({ dx: 8 })),
]

// The one whose cushion was warm all the time, once there is a fire under the boilers.
const cat = at(26, 35, life.cat({ id: 'boiler-cat', dye: life.coats.soot, when: ['clockwork/heat', '!stove'] })) // prettier-ignore

export const lower = [laundry, lost, seabed, cat]
