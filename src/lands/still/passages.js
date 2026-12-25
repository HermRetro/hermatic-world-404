import { at } from '../kit/place.js'
import { door } from '../kit/parts/gates/door.js'
import { gate } from '../kit/parts/gates/gate.js'
import { homeward } from './parts/homeward.js'
import { rail } from './parts/rail.js'
import { mountain } from './tower/mountain.js'

// Every way in and out, and what closes a way inside the land. The shaft from the clockwork (columns 138 to
// 143) is open; the chain in it, column 140, is built by the clockwork and has to reach down to row 32.
export const passages = [
  // Up through the ceiling and home to the icefall, `road/home-still`.
  { ...homeward(mountain[0]), free: true, x: 0, y: 0 },

  // The Stop. Its door has an ear and waits for `ear`, which nobody says yet.
  at(136, 10, gate({ id: 'ear-door', when: 'ear', tall: 3, style: 'stone', dx: 8 })),
  rail({ from: 17, to: 119, row: 6, cut: [34.4, 40.6] }),

  // The west door of the stump. Its bar is lifted from inside, and then it stays open.
  at(26, 65, door({ id: 'west-door', side: 'right', tall: 3, dx: 8 })),
]
