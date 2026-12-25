import { at } from '../kit/place.js'
import * as life from '../kit/parts/creatures/index.js'
import { clip } from './parts/clip.js'
import { commas } from './parts/commas.js'
import { leaper } from './parts/leaper.js'
import { cafe, geraniums, railing } from './parts/oldtown.js'
import { counter, queue } from './parts/queue.js'
import { sockPost } from './parts/sockpost.js'

const [left, top] = [-2640, 2564]
const cabinet = { x: left + 19.5 * 16, y: top + 36 * 16 }

// Who lives here. The Arrow and the mouse belong to the puzzles, see `puzzles/told.js`; this is the letter for
// them, everybody on the old page, and all the small ones that have moved in.
const post = [sockPost(cabinet)]

const before = [
  at(72, 66, queue({ moves: 'girl:overflow', dx: -4 })),
  at(54, 69, counter({ dx: 8 })),
  at(141, 35, { ...geraniums(), dx: 8 }),
  { ...cafe(), ...cabinet },
  at(173, 35, { ...railing(192), dx: 8 }),
  at(188, 35, { ...railing(160), dx: 8 }),
]

const small = [
  // The Address, the cliff and its lines.
  at(46, 25, commas({ count: 3, w: 40, seed: 2 })),
  at(48, 35, commas({ count: 5, w: 90, seed: 3 })),
  at(58, 41, commas({ count: 4, w: 70, seed: 4 })),
  at(66, 47, commas({ count: 4, w: 60, seed: 5 })),
  // The Heap has two that walk about on foot and look for something among the letters.
  at(105, 55, life.pigeon({ id: 'pigeon-one' })),
  at(110, 55, life.pigeon({ id: 'pigeon-two', dx: 6 })),
  at(138, 57, clip({ walks: 60 })),
  at(155, 35, commas({ count: 4, w: 80, seed: 6 })),
  at(164, 35, commas({ count: 4, w: 90, seed: 7 })),
  at(168, 55, clip({ walks: 40 })),
  at(184, 55, commas({ count: 6, w: 120, seed: 8 })),
  at(204, 55, commas({ count: 3, w: 60, seed: 9 })),
  // Round the great counter somebody has always brought birds.
  at(68, 66, life.pigeon({ id: 'counter-pigeon' })),
  at(38, 75, clip({ walks: 30 })),
  // Beside the sea and on it.
  at(90, 73, leaper({ leap: -26, rise: 150 })),
  at(100, 73, life.duck({ id: 'rubber-duck', rubber: true, dy: -192 })),
  at(112, 74, { ...life.crab({ wears: null }), id: 'crab' }),
]

export const people = [post, before, small]
