import { mount, strideBy } from './behind/close.js'
import { farHill } from './behind/far-hill.js'
import { four } from './behind/four.js'
import { thumbs } from './behind/frame.js'
import { heron } from './behind/heron.js'
import { lanternHere } from './behind/lantern.js'
import { overThere } from './behind/lights-over-there.js'
import { farBench, rideHome, slip, wink } from './behind/passes.js'
import { corner } from './lattice.js'
import { range, sky } from './look/far.js'
import { ranges } from './look/scene.js'

// What lies behind the hill and who lives there. Everybody is a few dots, and somebody else when a lamp shines on
// them. `x` and `y` are places in the world: something is in the middle when she stands there.
const jetty = -1084
const x = (col) => corner[0] + col * 16 + 8
const y = (row) => corner[1] + row * 16
// Places in the pixels of a layer, as `scene.js` has them, brought back into the world.
const rate = { far: 0.14, mid: 0.28, near: 0.5 }

const heights = ['The Point', 'The Moth Gallery', 'The Glass Slope', 'The Flock Terrace', 'The Jetty']
// The lawn is the quiet place. Nothing large happens there, and nobody gives a hint.
const open = [
  ...heights,
  'The Album',
  'Over the Path',
  'Over the Terrace',
  'Over the Jetty',
  'Over the Jetty 2',
]

const lamps = ['lamp-b', 'nook-lamp', 'cellar-lamp', 'lamp-a', 'lamp-c', 'porch-lamp', 'flock-lamp', 'board-lamp'] // prettier-ignore

export const behind = {
  layers: [
    { name: 'sky', depth: 0.94, y: jetty - 40, art: sky() },
    { name: 'far', depth: 0.86, y: jetty - 80, art: range(ranges.far) },
    { name: 'mid', depth: 0.72, y: jetty - 40, art: range(ranges.mid) },
    { name: 'near', depth: 0.5, y: jetty + 16, art: range(ranges.near) },
  ],
  actors: [
    thumbs({ on: 'sky', comes: { rooms: open, from: 2, after: 5, chance: 0.5, rest: 500 } }),
    wink({ on: 'sky', comes: { rooms: open, still: 9, rest: 240 } }),
    // The first four are seen from the lawn, the others from the jetty.
    ...lamps.map((lamp, n) => overThere({ on: 'far', lamp, x: (-1121 + (n - 3) * 62) / rate.far })),
    slip({ on: 'far' }),
    rideHome({ on: 'far', id: 'ride-home', comes: { rooms: heights, when: 'road/home-thumbnail', after: 3, once: true } }), // prettier-ignore
    farHill({ on: 'mid', id: 'far-hill', x: -1745 / rate.mid, from: x(203), span: 56, rooms: ['The Flock Terrace', 'The Jetty', 'Over the Jetty', 'Over the Terrace'] }), // prettier-ignore
    farHill({ on: 'mid', id: 'far-slope', x: -2395 / rate.mid, from: x(78), rooms: ['The Glass Slope', 'The Moth Gallery', 'The Point'] }), // prettier-ignore
    lanternHere({
      on: 'mid',
      id: 'lantern:thumbnail',
      from: { x: x(176), y: y(32) },
      hint: { x: x(182) + 8, y: y(31) },
      x: -1874 / rate.mid,
    }),
    heron({ on: 'near', pace: 24, comes: { rooms: ['The Last Stack', 'Under the Stack', 'The Glass Slope', 'The Jetty', 'Under the Jetty'], after: 5, chance: 0.5, rest: 160 } }), // prettier-ignore
    four({ on: 'mid', comes: { after: 3, chance: 0.7, rest: 70 } }),
    four({ on: 'mid', way: -1, comes: { after: 9, chance: 0.4, rest: 130 } }),
    farBench({ on: 'near', x: -3188 / rate.near }),
  ],
  front: [
    mount({ x: x(113), y: y(33) }),
    strideBy({ comes: { rooms: ['The Bottom of the Hall', 'The Jetty'], after: 9, chance: 0.35, rest: 260 } }), // prettier-ignore
  ],
  silence: 40,
}
