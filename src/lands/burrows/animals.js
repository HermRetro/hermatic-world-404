import { at } from '../kit/place.js'
import * as life from '../kit/parts/creatures/index.js'
import { balance } from './parts/balance.js'
import { beardMole } from './parts/beardmole.js'
import { doorstep } from './parts/doorstep.js'
import { gazer } from './parts/gazer.js'
import { occupied, purring, tea, ticking, warmLid } from './parts/oddcrate.js'
import { cot } from './parts/shadedlamp.js'
import { traveller } from './parts/traveller.js'

// Whoever lives here and has nothing to say about it. The mouse at the fire belongs to puzzle 1, the bats to the bell
// of the rafters, the moths to the lamp of the cellar, and the moles at work to people/works.js.
const moleEnd = [at(133, 11, traveller({ through: 'toast-root', id: 'traveller', free: true }))]

const rabbit = (more) => life.hare({ dye: life.rabbit, stays: 2.4, ...more })
// Six doors in the order of their numbers. Whoever knocks at one is answered at the next.
const row = [
  at(43, 14, doorstep({ n: 0 })),
  at(53, 15, doorstep({ n: 1, bell: true })),
  at(62, 14, doorstep({ n: 2 })),
  at(54, 9, doorstep({ n: 3 })),
  at(67, 9, doorstep({ n: 4 })),
  at(61, 4, doorstep({ n: 5, half: 11 })),
  at(48, 14, rabbit({ id: 'rabbit-1', den: -30, range: 40 })),
  at(65, 14, rabbit({ id: 'rabbit-2', range: 50 })),
  at(58, 9, rabbit({ id: 'rabbit-3', range: 40 })),
  at(73, 9, rabbit({ id: 'rabbit-4', range: 30 })),
  at(58, 14, life.mouse({ id: 'neighbour', range: 40, gathers: false })),
]

const west = [
  at(17, 14, gazer({ id: 'hare', dx: 4 })),
  at(16, 31, balance({ id: 'balance', dx: -2, era: 'now' })),
]

const hall = [
  // Once round the great root, along its floors, its bark and its roofs, with whoever likes to come along.
  at(80, 27, life.snail({ id: 'snail', way: 1, speed: 9 })),
  at(73, 55, life.mouse({ id: 'hall-mouse', range: 50, gathers: false })),
]

const backRooms = [
  at(2, 65, purring({ id: 'purring', dx: 10 })),
  at(3, 65, ticking({ id: 'ticking', dx: 12 })),
  at(4, 65, occupied({ id: 'occupied', dx: 14 })),
  at(6, 65, warmLid({ id: 'warm-lid' })),
  at(8, 65, cot({ id: 'guest-cot', lamp: false, dx: -6 })),
  at(12, 65, tea({ id: 'tea', dx: 2, up: 19 })),
  at(35, 74, life.mouse({ id: 'sock-mouse', range: 60, gathers: false })),
]

const cellars = [
  // It leaps to the gramophone of the larder, over there behind the gate.
  at(58, 70, { ...life.frog(), id: 'dam-frog', range: 40 }),
  at(127, 71, life.hedgehog({ id: 'hedgehog', range: 50 })),
]

const below = [
  // In his beard. Once he has turned over they have it all to themselves.
  at(28, 88, beardMole({ id: 'beard-1', n: 1, when: '!giant', him: true })),
  at(23, 89, beardMole({ id: 'beard-2', n: 5, when: '!giant', him: true })),
  at(60, 83, life.fireflies({ id: 'fireflies', count: 9 })),
  at(149, 91, life.digger({ id: 'digger' })),
]

export const animals = [moleEnd, row, west, hall, backRooms, cellars, below]
