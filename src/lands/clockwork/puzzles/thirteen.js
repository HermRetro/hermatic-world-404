import { drawn } from '../../kit/text/pages.js'
import { note } from '../../kit/parts/notes/note.js'
import { at } from '../../kit/place.js'
import drawings from '../drawings.js'
import { greatBell } from '../parts/bell.js'
import { papers } from '../texts.js'

// Puzzle 12, Thirteen. The clock strikes only what is right; one stroke more is up to a visitor.
const leaves = drawn(papers, drawings)

export const thirteen = [
  at(148, 17, greatBell({ id: 'bell', paper: 'bell-paper', roof: -316 + 16 * 9 })),
  at(145, 17, note({ id: 'bell-paper', leaves: leaves.bell, when: 'rung', dx: 6 })),
]
