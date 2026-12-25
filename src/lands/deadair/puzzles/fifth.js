import { at } from '../../kit/place.js'
import { note } from '../../kit/parts/notes/note.js'
import { oldSeat, starChart, twinkle } from '../parts/alcove.js'
import { sol } from './sol.js'

// 12, The Fifth. Sol gives the knob a fifth click for a nightcap. On it four stars lead from the ledge up to the old
// seat, and they are only to be seen by somebody who stands still, because they are the only thing that twinkles.
export const fifth = [
  sol,
  at(51, 49, starChart({ id: 'star-chart' })),
  at(48, 49, oldSeat({ id: 'old-seat', dx: 8 })),
  [
    [58, 57],
    [62, 55],
    [58, 53],
    [56, 51],
  ].map(([col, row], n) =>
    at(col, row, twinkle({ id: 'star-' + n, dy: 5, page: 'fifth', beat: n * 1.7 })),
  ),
  at(50, 49, note({ id: 'page:sol-1', lies: 'leaning' })),
]
