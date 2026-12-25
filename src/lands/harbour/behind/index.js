import { airs, perchers } from '../../kit/behind/index.js'
import { pullingArrow } from './arrow.js'
import { seaGap } from './gap.js'
import { hauling } from './hauling.js'
import { wildKite } from './kite.js'
import { removal } from './removal.js'
import { station } from './station.js'
import { writing } from './writing.js'

// Whatever goes on in the distance of the harbour, from the sky down to the nearest clouds. Places are squares of the
// land: something far away is in the middle of the picture when she stands there.
const x = (col) => 1840 + 16 * col
const y = (row) => -1916 + 16 * row
const area = (left, top, right, bottom) => ({
  left: x(left),
  top: y(top),
  right: x(right),
  bottom: y(bottom),
})

/** Empty layers between the clouds. `rope` lies exactly over the rocks that are tied to each other. */
export const stages = {
  bank: { name: 'bank', depth: 0.86, y: y(45) },
  rope: { name: 'rope', depth: 0.8, y: y(45) },
  brink: { name: 'brink', depth: 0.5, y: y(66) },
  near: { name: 'beside', depth: 0, y: y(36) },
}

// The third rock stands behind Lamp Rock: 1290 pixels from the left in its layer and 118 high.
const [rockX, rockHigh] = [1290, 118]
const rate = 1 - stages.rope.depth

export const actors = [
  writing({ on: 'bank', x: x(120), y: y(20), id: 'writing' }),
  wildKite({ on: 'bank', x: x(236), y: y(30), id: 'wild-kite' }),
  station({
    on: 'rope',
    id: 'far-station',
    x: rockX / rate,
    y: stages.rope.y - (rockHigh + 1) / rate,
  }),
  pullingArrow({ on: 'rope', id: 'arrow', rooms: [area(40, 0, 80, 38), area(100, 0, 158, 57)] }),
  removal({
    on: 'brink',
    id: 'removal',
    rooms: [area(56, 14, 74, 40), area(80, 0, 280, 24), area(100, 0, 158, 57), area(220, 20, 280, 34)],
  }),
  seaGap({ on: 'brink', id: 'sea-gap', x: x(149), y: y(63), rooms: [area(98, 44, 158, 60)] }),
  // On a rope from the bunkhouse to the mast. When she sits they look at the way into the loft over there.
  perchers({
    on: 'beside',
    x: 2834,
    y: y(31),
    high: 46,
    wide: 140,
    many: 9,
    foot: 2,
    air: airs.high.near,
    hint: { x: x(79), y: y(26) },
  }),
]

/** Nearer than she is. */
export const front = [hauling({ id: 'hauling', x: x(234), y: y(52), rooms: [area(219, 40, 242, 60)] })]
