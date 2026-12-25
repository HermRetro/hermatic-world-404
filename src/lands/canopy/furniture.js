import { at } from '../kit/place.js'
import { sign } from '../kit/parts/notes/sign.js'
import { atAsh } from './furniture/ash.js'
import { atCorner } from './furniture/corner.js'
import { atCrown } from './furniture/crown.js'
import { atFall } from './furniture/fall.js'
import { atInn } from './furniture/inn.js'
import { atProperty } from './furniture/property.js'
import { atStation } from './furniture/station.js'
import { atTrunk } from './furniture/trunk.js'
import { chimney } from './parts/chimney.js'
import { oldFinch } from './parts/oldfinch.js'
import { nook } from './parts/nook.js'
import { seat } from './parts/seat.js'
import { softLeaf } from './parts/softleaf.js'
import { steam } from './parts/steam.js'
import { signs } from './texts.js'

// What says at first sight where one is, and room by room in furniture/ whatever makes it lived in.
export const furniture = [
  // The bench of Ash, turned away from the biggest view there is, and the one on the Hill.
  at(175, 28, seat({ id: 'ash-bench', on: 'bench' })),
  at(84, 10, seat({ id: 'hill-bench', on: 'hill', aside: [-96, 32], era: 'now' })),
  at(97, 11, sign({ id: 'hill-sign', text: signs.hill })),
  at(177, 54, sign({ id: 'landing-sign', text: signs.landing })),
  // The fire of the market comes out of the Hill.
  at(93, 12, chimney({ id: 'chimney' })),
  at(73, 69, steam({ id: 'warm-heap' })),
  // One chair, one wall.
  at(16, 52, nook({ id: 'chair-below' })),
  // The Long Fall has three leaves for whoever is in no hurry to arrive.
  at(66, 46, softLeaf({ id: 'leaf-1', from: -108 })),
  at(86, 52, softLeaf({ id: 'leaf-2', from: 104 })),
  at(74, 60, softLeaf({ id: 'leaf-3', from: -236 })),
  // What sat on the Hill before it was one.
  at(85, 15, oldFinch({ id: 'old-finch' })),
  atStation,
  atCrown,
  atTrunk,
  atInn,
  atCorner,
  atAsh,
  atFall,
  atProperty,
].flat()
