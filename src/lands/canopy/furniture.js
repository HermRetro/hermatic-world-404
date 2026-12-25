import { at } from '../kit/place.js'
import { sign } from '../kit/parts/notes/sign.js'
import { chimney } from './parts/chimney.js'
import { nook } from './parts/nook.js'
import { seat } from './parts/seat.js'
import { steam } from './parts/steam.js'
import { signs } from './texts.js'

// What says at first sight where one is. Kettles, cups, stalls and whatever else makes a room lived in come later.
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
].flat()
