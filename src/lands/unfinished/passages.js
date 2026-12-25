import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { hatch } from '../kit/parts/gates/hatch.js'
import { zip } from '../kit/parts/rides/index.js'
import { big } from '../kit/parts/squares/big.js'
import { cord } from '../kit/parts/switches/cord.js'
import { flight } from './parts/bird.js'
import { plane } from './parts/plane.js'

// As long as it is pinned down the square asks for nothing: what there is to do is beside her, at the pin.
const pinned = ({ kind, ...more }) => {
  const free =
    (of) =>
    (it, w, ...rest) =>
      w.meets(it) ? of(it, w, ...rest) : null
  const { prompt, wants, mark } = kind
  return { ...more, kind: { ...kind, prompt: free(prompt), wants: free(wants), mark: free(mark) } }
}

// Every way in and out, and what closes a way inside the land. World pixels are those of AGREED.md.
export const passages = [
  // Back to the Edge, for whoever came in by umbrella and finds no bridge. It asks for nothing.
  at(
    12,
    33,
    plane({
      id: 'plane',
      to: [[-8, -4, 4], { x: 13304, y: -348 }],
      into: 'edge',
      bore: false,
      calls: false,
    }),
  ),

  // The one thing in colour, over the brass of the ruler. It waits until its pin is out.
  at(129, 9, pinned(big({ art: 'unfinished', when: 'pin' }))),

  // From the top of tower A over First Things: its string. It hangs only while that tower stands.
  at(105, 17, zip({ id: 'string', to: [-44, 13], free: true, bore: false, calls: false })),

  // The bird to the Nest, once its wing is whole and it has ink.
  at(
    27,
    30,
    flight({
      id: 'bird-ride',
      to: [
        [-9, -14, 6],
        [2, -36, 8],
        [48, -32, 8],
        [60, -25],
      ],
      bore: false,
      calls: false,
    }),
  ),

  // Out of the cellar. A cord beneath it opens it, and it stays open.
  at(178, 36, hatch({ id: 'flap', when: 'flap', wide: 4 })),
  at(176, 38, cord({ id: 'flap-cord', sets: 'flap', keep: true, long: 1.5 })),

  at(48, 53, campfire({ n: 1 })),
  at(155, 35, campfire({ n: 2 })),
]
