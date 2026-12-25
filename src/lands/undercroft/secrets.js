import { keyhole } from '../kit/parts/instruments/keyhole.js'
import { rings } from '../kit/parts/instruments/rings.js'
import { duck } from '../kit/parts/creatures/index.js'
import { at } from '../kit/place.js'
import { piece, today } from './furniture/piece.js'
import { landing, nailedHole, nightPigeon, relief } from './parts/company.js'
import { scenery, sceneryCord } from './parts/flyloft.js'
import { innerEar, lastLeaf, orchestrion, returned, stampHorse } from './parts/places.js'
import { breathing, justNow, rattles } from './parts/justnow.js'
import { storeDoor } from './parts/storedoor.js'
import { ink, wood, brass, slab } from './furniture/piece.js'
import { murmurs } from './texts.js'

// What nobody has to find, and what is glad to be found. The numbers are those of section 6 of the plan. Those
// that hang on a square stand in finds.js, those that hang on people in people.js.

// 4. The attic behind a wall that is one square too short
const attic = [piece(104, 105, 22, 48, returned, today), at(106, 21, stampHorse({ id: 'horse', dx: 4 }))]

// 9. Moon, cloud, moon. As long as the moon is up it hangs before the loft.
const loft = [
  at(153, 32, scenery({ id: 'scenery', sets: 'scenery' })),
  at(140, 32, sceneryCord({ of: 'scenery', what: 'moon' })),
  at(155, 32, sceneryCord({ of: 'scenery', what: 'cloud' })),
]

// 13. The glass that hums, and what lay under it
const glass = [
  at(108, 95, lastLeaf({ id: 'dry-leaf', when: 'glass' })),
  at(108, 95, rings({ id: 'bell-jar', of: 'glass', sets: 'glass', era: 'now' })),
]

// 14. The store of doors. All of them stood in a house once, and one stands somewhere still.
const [round, feet, boots, sideways] = murmurs.doors
const doors = [
  at(124, 95, storeDoor({ id: 'door-1', color: 'blue', says: round })),
  at(136, 95, storeDoor({ id: 'door-2', color: 'green', says: feet })),
  at(142, 95, storeDoor({ id: 'warm-door', warm: true, sets: 'warm-door' })),
  at(157, 95, storeDoor({ id: 'door-3', color: 'red', says: boots })),
  at(132, 95, storeDoor({ id: 'door-4', says: sideways })),
]

// 17. The chair of the guard, with his cushion
const guardChair = ({ d }, w, h) => {
  const x = (w >> 1) - 9
  for (const u of [1, 14]) {
    d(ink, x + u - 1, h - 11, 4, 11)
    d(wood[1], x + u, h - 11, 2, 10)
  }
  d(ink, x + 13, h - 30, 5, 22)
  d(wood[2], x + 14, h - 29, 3, 20)
  slab({ d }, x, h - 11, 17, 3, wood)
  d(ink, x, h - 15, 14, 4)
  d('#8a4a5b', x + 1, h - 14, 12, 2)
  d('#b8645f', x + 1, h - 14, 12)
  d(brass[3], x + 14, h - 31, 3, 2)
}

export const secrets = [
  attic,
  // 15. Under the stone over the ear
  at(61, 88, innerEar({ id: 'ear' })),
  loft,
  glass,
  doors,
  piece(17, 17, 36, 34, guardChair, today),
  at(17, 35, relief({ id: 'guard' })),
  // 18. Under the stage
  at(147, 36, orchestrion({ id: 'orchestrion', plays: 'orchestrion-runs', dx: 8 })),
  at(
    144,
    36,
    keyhole({ id: 'orchestrion-key', sets: 'orchestrion-runs', seconds: 60, up: 16, era: 'now' }),
  ),
  // 19. It goes where she goes
  at(15, 47, duck({ id: 'rubber-duck', free: true, rubber: true, when: '!duck-ashore', era: 'now' })),
  at(5, 46, duck({ id: 'real-duck', when: 'duck-ashore', range: 24, era: 'now' })),
  at(6, 46, landing({ id: 'duck', of: 'rubber-duck', sets: 'duck-ashore', from: 2656, to: 3000 })),
  // 20. One nail is bent
  at(92, 33, nailedHole({ id: 'nailed-hole', dx: 8 })),
  at(65, 1, nightPigeon({ of: 'heavy-bob' })),
  // Not secrets, only for whoever stays a moment
  at(95, 35, breathing({ dx: 8 })),
  at(111, 49, justNow({})),
  at(131, 73, rattles({ w: 176 })),
]
