import { at } from '../kit/place.js'
import * as life from '../kit/parts/creatures/index.js'
import { source } from '../sound/source.js'
import { errand } from './parts/errand.js'
import { pointer } from './parts/pointer.js'
import { shawlMice } from './parts/shawl.js'
import { strayLamp } from './parts/stray-lamp.js'

// Small life. What lives in a mine is pale, goes by its ears and is seldom in the way. The frog of the shelf, the
// beetle among the lamps and the Old One belong to their puzzles.
const white = { a: '#d6c6d2', b: '#efe4e0', c: '#a98f9e', e: '#efe4e0' }

export const animals = [
  // The Shy Door is open to whoever makes no sound. This one goes there and back once a minute.
  at(33, 35, errand({ id: 'errand', far: 15 * 16 })),
  at(53, 13, shawlMice({ id: 'shawl-mice', who: 'una' })),
  at(74, 9, life.moths({ id: 'moths-lamps', count: 9, keen: 200, era: 'now' })),
  at(102, 4, life.bats({ id: 'bats-shaft', over: [48, 16], count: 7 })),
  at(144, 9, life.moths({ id: 'moths-watch', count: 7, keen: 200, era: 'now' })),
  at(130, 35, life.mouse({ id: 'mouse-points', range: 60, gathers: false, era: 'now' })),
  at(47, 37, life.snail({ id: 'snail-balcony', way: 1, era: 'now' })),
  at(118, 32, life.moths({ id: 'moths-balcony', count: 8, keen: 200, era: 'now' })),
  // The trestle has nobody else until somebody sings on it, and it creaks when it thinks itself alone.
  at(78, 43, life.mouse({ id: 'mouse-trestle', range: 90, gathers: false, era: 'now' })),
  at(
    87,
    47,
    source({ id: 'trestle-creak', sound: 'creak', every: 17, range: 320, volume: 0.35, free: true }),
  ),
  at(54, 55, life.frog({ id: 'frog-hall', era: 'now' })),
  at(103, 55, strayLamp({ id: 'stray-lamp', far: 12 * 16, era: 'now' })),
  at(24, 55, pointer({ id: 'mole', era: 'now' })),
  at(31, 65, life.snail({ id: 'snail-felt', era: 'now' })),
  at(107, 67, life.beetles({ id: 'beetles', to: [64], era: 'now' })),
  at(52, 73, life.mouse({ id: 'mouse-road', range: 60, gathers: false, era: 'now' })),
  // White, blind, and fond of whoever hangs still. They point at the stump.
  at(140, 50, life.fish({ id: 'fish', dye: white, count: 11, points: [-96, 72], era: 'now' })),
  at(132, 73, life.frog({ id: 'frog-cup', era: 'now' })),
]
