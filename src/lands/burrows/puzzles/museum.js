import { at } from '../../kit/place.js'
import { gift } from '../../kit/parts/finds/gift.js'
import { moles } from '../../kit/parts/folk/moles.js'
import { label } from '../../kit/parts/notes/label.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { person } from '../../kit/parts/folk/person.js'
import { bell, cushion, tidyWall } from '../parts/bell.js'
import { booth, clod, shovel } from '../parts/booth.js'
import { loanCase, showcase } from '../parts/case.js'
import { exhibits } from '../parts/exhibits.js'
import { labels, signs } from '../texts.js'

// Puzzles 2 and 7. Whoever wants to get in has to bring something odd, and everything is. The twelve cases
// have a wrong first line and a true second one, which is all that the archive asks for.
const busy = (w, it) => !!it.land.things.find((one) => one.name === 'bell')?.phase
const porter = (id, n) => person({ id, look: moles[n], when: busy, free: true })

// Eight on the balcony, from the door on, and four below.
const places = [
  ...[25, 23, 21, 19, 17, 15, 13, 11].map((col) => [col, 47]),
  [24, 53],
  [22, 53],
  [14, 53],
  [12, 53],
]

export const museum = [
  at(36, 43, booth({ id: 'booth', sets: 'bar', dx: 8 })),
  at(36, 43, sign({ text: signs.booth, look: 'panel', stuff: 'wood', font: 'small', up: 64, dx: 8 })),
  at(39, 43, shovel()),
  at(39, 43, clod({ id: 'clod', dx: 6 })),
  at(28, 47, loanCase({ id: 'loan' })),
  places.map(([col, row], n) => at(col, row, showcase({ shows: exhibits[n] }))),

  at(8, 52, porter('porter', 0)),
  at(8, 52, porter('otherPorter', 2)),
  at(8, 52, gift({ id: 'gear:handheld', gear: 'handheld', from: cushion })),
  // To the left, down through the floor and into the room without a door.
  at(8, 52, bell({ id: 'bell', shows: 'gear:handheld', sets: 'caught', to: [[-2.5, 0], [-2.5, 13]] })), // prettier-ignore
  at(15, 65, tidyWall({ dx: 8, era: 'now' })),
  at(12, 65, label({ text: labels.backRoomBricks.join('\n'), look: 'card', width: 90, era: 'now' })),
]
