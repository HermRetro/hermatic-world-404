import { brazier } from '../../kit/parts/fire/brazier.js'
import * as life from '../../kit/parts/creatures/index.js'
import { at } from '../../kit/place.js'
import { handprints } from '../parts/handprints.js'
import { lake } from '../parts/lake.js'
import { measured } from '../parts/measured.js'
import { soot } from '../parts/soot.js'
import { swallows } from '../parts/swallows.js'
import { tray } from '../parts/tray.js'
import { chairs } from '../pieces/sunday.js'
import { chair } from '../../kit/parts/loads/chair.js'
import { prints } from '../texts.js'

// What there is to find in and around the Nave.
export const nave = [
  // Swallows folded from tickets, on the shelf behind the platform.
  at(95, 30, swallows()),
  // A chandelier let down for tea.
  tray(),
  // The stove of whoever played the organ. Fire comes to it only through the air.
  at(116, 35, soot({ dx: 6 })),
  at(116, 35, brazier({ id: 'stove', sets: 'stove', keep: true, look: 'basket', dx: 6 })),
  at(121, 35, life.cat({ id: 'organ-cat', dye: life.coats.soot, when: 'stove' })),
  // The Cubby.
  at(158, 43, measured({ words: prints.cubby, dx: 4 })),
  // The window that is an eye now and then.
  at(74, 49, handprints()),
  // The room at the end of the tallest pipe.
  at(130, 21, lake()),
  at(131, 21, { ...chair(), id: 'deck-chair' }),
  // Sunday in the winter hall.
  [125, 131, 139].map((col) => at(col, 43, chairs())),
]
