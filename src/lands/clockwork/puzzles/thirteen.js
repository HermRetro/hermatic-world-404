import { drawn } from '../../kit/text/pages.js'
import { note } from '../../kit/parts/notes/note.js'
import { at } from '../../kit/place.js'
import drawings from '../drawings.js'
import { greatBell } from '../parts/bell.js'
import { rockingChair, wayLight, workshop } from '../parts/evening.js'
import { papers } from '../texts.js'

// Puzzle 12, Thirteen. The clock strikes only what is right; one stroke more is up to a visitor.
const leaves = drawn(papers, drawings)

export const thirteen = [
  at(148, 17, greatBell({ id: 'bell', paper: 'bell-paper', roof: -316 + 16 * 9 })),
  at(145, 17, note({ id: 'bell-paper', leaves: leaves.bell, when: 'rung', dx: 6 })),
  // Down the rope, along the gallery and into the shop.
  at(148, 17, { ...wayLight(0), dx: -30 }),
  ...[148, 150, 152, 154, 156, 158].map((col, n) => at(col, 31, wayLight(n + 1))),
  at(160, 31, rockingChair({ id: 'rocker', dx: 6 })),
  at(182, 29, workshop({ id: 'maker', dx: 8 })),
]
