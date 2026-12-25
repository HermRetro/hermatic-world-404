import { at } from '../kit/place.js'
import { keepsakeFor, person } from '../kit/parts/people.js'
import { people as words } from './texts.js'

// Who lives here. So far only Ori, with what the glider needs of him.
const { ori } = words

export const people = [
  at(91, 49, person({ id: 'ori', look: 'ori', says: [...ori.first, ...ori.again], when: '!aloft' })),
  // His flight coat from Cloudreach has something in its pocket.
  at(89, 49, keepsakeFor({ who: 'ori', item: 'coat', sets: 'flies', says: ori.coat, when: '!aloft' })),
]
