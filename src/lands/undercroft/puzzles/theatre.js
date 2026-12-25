import { at } from '../../kit/place.js'
import { note } from '../../kit/parts/notes/note.js'
import { poster } from '../../kit/parts/notes/poster.js'
import { actress, audience } from '../parts/actress.js'
import { slot } from '../parts/slot.js'
import { canvasDoor, cardboardFire, comedy, moths, sandbag, starring } from '../parts/stage.js'
import { prints } from '../texts.js'

// 8. A Girl Arrives. The poster names five moments, the crosses say where, and on the old page an actress plays
// them for ever. What she plays is how all this began, and the last of it nobody can play for her.

const [title, ...lines] = prints.poster.split('\n')

export const theatre = [
  at(124, 35, poster({ id: 'comedy-poster', look: 'show', title, text: lines.join('\n'), art: starring, width: 122, tall: 28, up: 10, worn: false, era: 'now' })), // prettier-ignore
  at(147, 32, comedy({ id: 'comedy', sets: 'stage', dx: 8 })),
  at(143, 32, cardboardFire({ dx: 8, era: 'now' })),
  at(148, 32, canvasDoor({ for: 'comedy', era: 'now' })),
  at(138, 32, slot({ dx: 2 })),
  at(151, 36, sandbag({ when: 'stage', high: 228, climbs: 116 })),
  at(136, 35, moths()),
  at(147, 32, actress()),
  at(130, 35, audience({ seats: 14, w: 16 * 15 })),
  at(154, 36, note({ id: 'page:crayon-3', lies: 'leaning', era: 'now' })),
]
