import { at } from '../../kit/place.js'
import { beside } from '../notes.js'
import { tick } from '../parts/tick.js'
import { prints } from '../texts.js'

// 4. Draught. The bookcase has no bottom, and the ink runs out of it. The dog lies down in every gap beside which she
// sits. On top of the shelves stands the third pot.
export const dogRoom = [
  beside(92, 48, prints.dogRoom.dog),
  at(105, 42, tick({ id: 'draught', dx: -4, dy: 6, once: (w, it) => !!it.land.kept.pots[2] })),
]
