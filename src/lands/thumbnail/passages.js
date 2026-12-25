import { at } from '../kit/place.js'
import { door } from '../kit/parts/gates/door.js'
import { hatch } from '../kit/parts/gates/hatch.js'
import { big } from '../kit/parts/squares/big.js'

// Ways out and ways that open. The basket from the canopy comes down at column 230, floor 52; the canopy
// builds it. The cable passes over the stack at columns 236 and 237.
export const passages = [
  // A piece of the windmill's shaft. It only jolts until `flue` is on, when the chimney is sharp to the top.
  at(99, 73, big({ art: 'thumbnail', when: 'flue' })),
  // Out of the last chamber of the album into the pit, barred on the inside.
  at(152, 41, door({ id: 'album-door', side: 'left', tall: 3 })),
  // The way down into the smallest room, once `stamps` is on.
  at(182, 32, hatch({ id: 'small-hatch', when: 'stamps', wide: 2 })),
]
