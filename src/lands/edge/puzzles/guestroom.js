import { at } from '../../kit/place.js'
import { note } from '../../kit/parts/notes/note.js'
import { square } from '../../kit/parts/squares/square.js'
import { bed, candle, sill } from '../parts/guestroom.js'

// Puzzle 5: a floor that leaves is a lift, and this one has to be sent away from outside. What she sets into
// the slot in the chimney slides in and weighs on it.
const under = (land) => [land.left + 62 * 16 + 12, land.top + 22 * 16 - 14]

export const guestroom = [
  at(68, 19, sill({ id: 'slot' })),
  at(67, 19, candle({ id: 'candle', inside: [61, 67, 22], dx: -6, dy: 6 })),
  at(63, 21, bed({ id: 'bunk', dx: 8, pillow: (w) => !w.found.has('square:edge-4') })),
  at(63, 21, square({ art: 'edge-4', place: (w, it) => under(it.land), roam: 0 })),
  // Pinned beside the window, for the floor is no place to leave a paper.
  at(65, 21, note({ id: 'page:nell-8', lies: 'pinned', free: true, dx: 3 })),
]
