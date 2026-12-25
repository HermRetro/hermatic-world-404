import { at } from '../kit/place.js'
import { hatch } from '../kit/parts/gates/hatch.js'
import { flume, paddles, slide, tube, zip } from '../kit/parts/rides/index.js'
import { cord } from '../kit/parts/switches/cord.js'
import { moleStop } from '../kit/parts/travel/index.js'
import { through } from './parts/chain.js'
import { eyeDoor } from './parts/eyedoor.js'
import { plug } from './parts/plug.js'

// Every way through the house that is more than a floor, and what shuts one. World pixels are agreed with
// the other lands.
const rides = [
  // From the Sunken Wharf, in with one breath and out with the next.
  at(98, 15, tube({ id: 'arrival', to: [{ x: 856, y: 1010 }, { x: 610, y: 860 }, { trail: 'Sunken Wharf', x: 610 }] })), // prettier-ignore
  // A coat hanger across the Nave.
  at(104, 23, zip({ id: 'hanger', to: [50, 12] })),
  // Pails without an end, from the Rain Room to the bottom of the Well.
  at(188, 73, paddles({ id: 'long-chain', to: [0, -61], holds: ['', 'boot', '', '', 'fish', '', 'plant', '', '', 'crab'] })), // prettier-ignore
  // The Pump lifts water into it with its first stroke.
  at(165, 4, flume({ id: 'flume', to: [[-7, 0.6], [-45, 2], [-81, 3, 2], [-86, 5, 2], [-90, 7]], when: 'pumped' })), // prettier-ignore
  // Laundry sticks in it until the pool runs over. Whoever comes from below pulls it out with the rope.
  at(6, 35, slide({ id: 'chute', to: [[0, 22, 3], [14, 33]], when: (w, it) => w.on(it.land, 'chute') || w.on(it.land, 'peg'), back: 'peg' })), // prettier-ignore
  at(24, 63, cord({ id: 'peg', sets: 'peg', long: 3, keep: true, style: 'brass' })),
  at(74, 73, moleStop({ stop: 'waterworks', side: 1 })),
]

const doors = [
  at(58, 20, eyeDoor({ eye: 'grate', tall: 1, lies: true })),
  at(70, 19, eyeDoor({ eye: 'half-room' })),
  at(70, 59, eyeDoor({ eye: 'throat' })),
  at(100, 60, eyeDoor({ eye: 'nave-hatch', tall: 1, lies: true })),
  at(88, 60, eyeDoor({ eye: 'lift-flaps', wide: 4, tall: 1, lies: true })),
  at(159, 51, eyeDoor({ eye: 'east-step' })),
  at(120, 73, eyeDoor({ eye: 'back-door' })),
  at(52, 60, eyeDoor({ eye: 'tank-hatch', tall: 1, lies: true })),
]

const holes = [
  // Boards over the lift's shaft until it runs.
  at(89, 16, hatch({ id: 'lift-boards', when: 'lift', wide: 4 })),
  at(109, 74, plug({ id: 'plug', when: 'drain' })),
  at(52, 70, through({ id: 'tank-chain', tall: 13 })),
  at(58, 33, through({ id: 'grate-chain', tall: 16, when: 'cup' })),
]

export const passages = [rides, doors, holes]
