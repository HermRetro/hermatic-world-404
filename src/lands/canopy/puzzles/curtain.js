import { at } from '../../kit/place.js'
import { skySquare } from '../../kit/parts/finds/skysquare.js'
import { mural } from '../parts/mural.js'
import { cloth, piece } from '../parts/pile.js'
import { windDoor } from '../parts/winddoor.js'

// The Curtain. Every lee so far had to be made, this one has to be unmade. What the Pair have piled up on the bough
// presses its vines down into the wind of the Street, and behind them a round door waits for that wind.
const pile = [
  at(35, 10, cloth({ on: 'curtain', era: 'now' })),
  at(34, 10, piece('anvil', { on: 'curtain', id: 'pile-anvil', era: 'now', dx: 6 })),
  at(36, 10, piece('crate', { on: 'curtain', id: 'pile-crate', era: 'now', dx: -8 })),
  at(37, 10, piece('stone', { on: 'curtain', id: 'pile-stone', era: 'now', dx: -4 })),
]

export const curtainPuzzle = [
  pile,
  at(15, 28, windDoor({ id: 'wind-door', waits: 'curtain', dx: -8 })),
  // Behind it nothing stirs. Who makes the wind is painted on the wall, and a corner of it has come off.
  at(8, 28, mural({ id: 'mural', since: 'curtain', dx: 8, dy: -18 })),
  at(6, 28, skySquare({ sky: 'wind' })),
].flat()
