import { hatch } from '../../kit/parts/gates/hatch.js'
import { at } from '../../kit/place.js'
import { size, topOf } from '../../kit/tiles.js'
import { clamp } from '../parts/copper.js'
import { elevator, liftOf, plate, ring } from '../parts/elevator.js'
import { work } from '../parts/house.js'
import { jar } from '../parts/jar.js'
import { pot } from '../parts/pot.js'
import { puddle } from '../parts/puddle.js'
import { table, wheels } from '../parts/table.js'
import { swept } from '../parts/swept.js'

// Puzzle 6. The eel gives current where it sleeps, and its way through the house is the water's way back.
// Three jars are filled with it: the Pump's, the lift's and that of the small works on their table.
const pots = [
  at(42, 11, pot('b', { id: 'pot-baths' })),
  at(84, 35, pot('n', { id: 'pot-nave' })),
  at(164, 51, pot('w', { id: 'pot-pump' })),
]

const jars = [
  at(
    167,
    53,
    jar({
      id: 'jar-of-pump',
      keep: 'jar-pump',
      press: (w, land) => work(w, land, 'pump') === 'turns',
    }),
  ),
  at(87, 35, jar({ id: 'jar-of-lift', keep: 'lift', press: (w, land) => ring(w, land, 36) })),
]

// The boards over the shaft are open only while the car is in them. Else the way to the east would have a hole.
const passing = (w, it) =>
  w.on(it.land, 'lift') && liftOf(it.land).y < topOf(it.land.row0 + 16) + 4 * size
const lift = [
  at(89, 16, hatch({ id: 'lift-boards', when: passing, wide: 4 })),
  at(89, 15, elevator()),
  at(93, 15, plate(16)),
  at(86, 21, plate(22)),
  at(86, 51, plate(52)),
  at(86, 59, plate(60)),
  at(93, 73, plate(74)),
]

const engine = [
  // What the copper in the puddle has to say.
  at(172, 55, clamp({ id: 'puddle-clamp', to: 'puddle', path: [[172.4, 55.9], [183.2, 55.9]] })), // prettier-ignore
  at(184, 55, puddle({ id: 'puddle' })),
  // Over the roof and down with the flume.
  at(181, 55, swept({ id: 'stroke', dx: -10, when: 'jar-pump', to: [[-6.6, -1], [-6.6, -12, 1], [-13.6, -12, 1], [-13.6, -36.5, 1], [-17.6, -36.5, 1], [-17.6, -52.4, 1], [-23, -50.4, 1], [-61, -49], [-97, -47.8, 2], [-102, -46, 2], [-106, -44]] })), // prettier-ignore
]

// The small works. Their copper begins beside the pot of the Baths.
const works = [
  at(45, 11, clamp({ id: 'table-clamp', to: 'jar-of-table', path: [[45.5, 10.6], [45.5, 5.2], [123.5, 5.2], [123.5, 11.8]] })), // prettier-ignore
  at(123, 13, jar({ id: 'jar-of-table', keep: 'jar-table', takes: 'power' })),
  at(139, 13, table({ dx: 8 })),
  wheels.map((wheel, n) => at(130 + 5 * n, 13, wheel)),
]

export const upstream = [works, pots, jars, lift, engine]
