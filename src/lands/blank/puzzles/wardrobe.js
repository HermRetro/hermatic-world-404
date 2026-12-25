// The Wardrobe. It is not locked, it is only too late: on the old page its door stands open. Inside are Luz's
// eighth page and the last mark of a height, as high as she is.
import { described } from '../../words.js'
import { at } from '../../kit/place.js'
import { heightMarks } from '../../kit/parts/notes/heights.js'
import { note } from '../../kit/parts/notes/note.js'
import { isInside, itsFront, onceOpen, sideOfIt, wardrobe } from '../parts/wardrobe.js'

// Only whoever is inside sees the post, and only the fresh mark is worth a word.
function lastMark(more) {
  const says = described.heightNow(13).trim()
  const { kind, ...own } = heightMarks({ from: 12, to: 12, last: 13, says, ...more })
  return { ...own, kind: { ...kind, step: (it, w, dt) => isInside(it) && kind.step(it, w, dt) } }
}

export const theWardrobe = [
  at(34, 55, wardrobe({ id: 'wardrobe', dx: -8 })),
  // Where the page of today hangs, on the old one.
  at(33, 53, onceOpen({ era: 'then', free: true, dx: 14 })),
  at(33, 55, note({ id: 'page:crayon-8', lies: 'pinned', dx: 14, when: (w, it) => isInside(it) })),
  at(32, 55, lastMark({ id: 'last-mark', era: 'now' })),
  at(34, 55, itsFront({ era: 'now', dx: -8 })),
  at(36, 55, sideOfIt({ id: 'side-door', era: 'now' })),
]
