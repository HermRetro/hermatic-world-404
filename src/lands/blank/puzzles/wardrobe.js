// The Wardrobe. It is not locked, it is only too late: on the old page its door stands open. Inside are Luz's
// eighth page and the last mark of a height, as high as she is.
import { at } from '../../kit/place.js'
import { heightMarks } from '../../kit/parts/notes/heights.js'
import { note } from '../../kit/parts/notes/note.js'
import { isInside, itsFront, onceOpen, sideOfIt, wardrobe } from '../parts/wardrobe.js'

export const theWardrobe = [
  at(34, 55, wardrobe({ id: 'wardrobe', dx: -8 })),
  // Where the page of today hangs, on the old one.
  at(33, 53, onceOpen({ era: 'then', free: true, dx: 14 })),
  at(33, 55, note({ id: 'page:crayon-8', lies: 'pinned', dx: 14, when: (w, it) => isInside(it) })),
  at(32, 55, heightMarks({ id: 'last-mark', from: 12, to: 12, last: 13, era: 'now' })),
  at(34, 55, itsFront({ era: 'now', dx: -8 })),
  at(36, 55, sideOfIt({ id: 'side-door', era: 'now' })),
]
