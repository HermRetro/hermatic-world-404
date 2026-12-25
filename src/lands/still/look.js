import { earth, masonry, timber } from '../kit/paint/matter.js'
import { growth } from '../kit/paint/fittings.js'
import { boards } from './look/boards.js'
import { buried, strata } from './look/strata.js'
import { around, blockwork, cave, papered, pegged, plastered } from './look/walls.js'
import { hung } from './look/roof.js'
import { motion } from './look/motion.js'
import { frayed, hinges } from './look/edges.js'

// Bone, pale gold and dust under a light that comes from low on the left and does not flicker. There is no
// green and no blue here but in the mountain, in the lightning and in the shadows.
const deep = '#2b2640'

// The rooms round the foot of the tower: its own wall inside, vaults below the road, and rock elsewhere.
const [west, east, end, road] = [7600 + 26 * 16, 7600 + 52 * 16, 7600 + 64 * 16, 1284 + 67 * 16]
const walls = {
  tower: blockwork(),
  vault: blockwork(['#3f3349', '#382d44', '#2b2439', '#4a3b50']),
  rock: cave(),
}
const stump = (x, y) =>
  y > road ? (x < end ? walls.vault : walls.rock) : x > west && x < east ? walls.tower : walls.rock

const rock = strata(
  earth({
    floor: ['#f6e7bd', '#d5c3a4', '#a8937f', '#75636a', '#574a60', '#3a3250'],
    floorDepths: [2, 5, 10, 17, 26, 38],
    roof: ['#a8937f', '#75636a', '#4f4459', '#3a3250'],
    roofDepths: [2, 6, 14, 24],
    side: ['#c9b698', '#8b7873', '#5d5062', '#3a3250'],
    sideDepths: [2, 6, 13, 24],
    deep,
    joint: '#574a60',
    every: 17,
    fleck: '#fff3bb',
  }),
  deep,
)

// Large calm blocks. What one stands on has the lightest edge of all.
const blocks = masonry({
  face: '#b8926f',
  light: '#d3ab7f',
  rim: '#e6c28a',
  mortar: '#7e6258',
  worn: '#a57f66',
  cap: ['#fff3bb', '#ffe3a3'],
  deep: '#4b3a48',
  course: 16,
  brick: 32,
  fade: 100,
})

export const look = {
  materials: {
    1: rock,
    2: blocks,
    // Doors.
    3: timber({
      face: '#8f4d49',
      light: '#c57351',
      rim: '#ffcc87',
      gap: '#2f1f36',
      dark: '#5a3142',
      nail: '#ffe3a3',
      deep: '#2f1f36',
    }),
    // The flagstones of the market.
    6: masonry({
      face: '#8a7168',
      light: '#a98d78',
      rim: '#c9ab88',
      mortar: '#4b3a48',
      worn: '#7b645f',
      cap: ['#ffe3a3', '#c9ab88'],
      deep: '#352c45',
      course: 8,
      brick: 48,
      fade: 26,
    }),
  },
  back: walls.rock,
  backs: {
    stump: around(stump),
    belfry: plastered(),
    supper: papered(),
    workshop: pegged(),
  },
  passes: [
    buried(),
    frayed(),
    hinges(),
    boards(),
    growth({ spikes: 0, roots: 0, stones: 0, roof: hung }),
  ],
  life: motion,
  // So deep the light of a floor goes into this rock, and so far covered places have to be covered.
  reach: 44,
  // Beside it and below it lies nothing yet, and the rock does not know that it ends.
  beyond: { left: 340, right: 340, bottom: 200, rock: true },
  air: false,
}
