import { at } from '../kit/place.js'
import { gate } from '../kit/parts/gates/gate.js'
import { hatch } from '../kit/parts/gates/hatch.js'
import { weatherDoor } from '../kit/parts/gates/weatherdoor.js'
import { paddles } from '../kit/parts/rides/paddles.js'
import { tube } from '../kit/parts/rides/tube.js'
import { moleStop } from '../kit/parts/travel/molestop.js'
import { cuckoo, cuckooMap, parlour, parlourFeet, parlourMap } from './look/drums.js'
import { bob } from './parts/bob.js'
import { coil, threeTurns } from './parts/coil.js'
import { bellCord, drum } from './parts/drum.js'
import { lastWheel } from './parts/lastwheel.js'
import { screw } from './parts/screw.js'
import { goingWeight } from './parts/weight.js'
import { parlourWay } from './puzzles/parlour.js'

// Every way in and out, and what closes a way inside the land. World pixels are those of AGREED.md.

// The two rooms that turn. Hers goes by a cord, the other by the clock.
const parlourDrum = drum({
  id: 'parlour',
  name: 'parlour',
  map: parlourMap,
  corner: [53, 43],
  keeps: 'parlour',
  ladder: true,
  feet: parlourFeet,
  art: parlour,
})
const cuckooDrum = drum({
  id: 'cuckoo',
  name: 'cuckoo',
  map: cuckooMap,
  corner: [173, 43],
  follow: (w) => Math.floor(w.sky.clock()) % 4,
  sets: 'cuckoo-up',
  shafts: [[178, 37, 181, 42]],
  art: cuckoo,
})
export const drums = [parlourDrum, cuckooDrum]

// Under Mott's floor and up to the end of the line.
const tubeUp = [
  [2.6, 0, 1.3],
  [2.6, 5, 2],
  [-24, 5, 2],
  [-24, -36, 1.5],
  [-29, -36],
]
// Under the Case and up behind its right wall.
const tubeOver = [
  [-2.6, 0, 1.3],
  [-2.6, 7.6, 2],
  [87, 7.6, 2],
  [87, -31, 2],
  [104, -31, 2],
  [104, -36, 1.5],
  [99, -36],
]

export const passages = [
  // From the snowshed on the old road.
  screw({ id: 'screw', x: 6376, y: 260, from: { x: 6360, y: 98 }, to: { x: 6376, y: 260 } }),
  // The moles' cart, and the coal that goes up to the boiler.
  at(8, 93, moleStop({ stop: 'clockwork', side: -1 })),
  at(25, 93, paddles({ id: 'pails', to: [0, -19], turn: -1, gap: 5, holds: [''] })),

  at(60, 49, { ...parlourDrum.thing, era: 'now' }),
  at(180, 49, cuckooDrum.thing),
  // Cords: in the middle of the room, in both corridors and above.
  at(59, 49, bellCord({ id: 'cord', era: 'now', turns: 'parlour', way: parlourWay, dx: 8, long: 74 })),
  at(51, 50, bellCord({ id: 'cord-left', era: 'now', turns: 'parlour', way: parlourWay })),
  at(68, 50, bellCord({ id: 'cord-right', era: 'now', turns: 'parlour', way: parlourWay })),
  at(57, 34, bellCord({ id: 'cord-top', era: 'now', turns: 'parlour', way: parlourWay, long: 64 })),
  // The shop's floor opens when the room below is open to it.
  // Nobody's eyes are drawn to it: it does so three times a day.
  at(180, 36, hatch({ id: 'trap', when: ['cuckoo-up', '!watch'], wide: 4, shown: true })),

  // The pendulum, for ever. When all this was a toy shop its clock was slow and small.
  bob({ id: 'bob', x: 8240, y: 340, era: 'now' }),
  // Down from the Face, once the clock goes.
  at(96, 37, goingWeight({ id: 'weight', when: 'hour', to: [0, 20], dx: -8, free: true })),
  // To the lowest floor, and nobody knows how it came loose.
  at(101, 75, coil({ id: 'coil', to: threeTurns })),

  // The lowest wheel lets nobody through until it stands.
  lastWheel({ id: 'last-wheel', x: 7792, y: 1188, when: 'beat' }),

  // A door for a room nobody is meant to find at once. The Green Room's is in puzzles/four.js.
  at(142, 66, gate({ id: 'hollow', when: 'hollow', tall: 5, style: 'wood' })),
  at(185, 17, weatherDoor({ id: 'snow-door', sky: 'snow', inside: 'left', also: 'snow-door' })),

  // The post goes by tube, and so does she once she knows how to ask: to the Turntable, and to the shop.
  at(63, 71, tube({ id: 'tube-line', buried: true, when: 'errand', to: tubeUp })),
  at(69, 71, tube({ id: 'tube-shop', buried: true, when: 'errand', to: tubeOver })),
]
