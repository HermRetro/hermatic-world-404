import { earth, masonry, timber } from '../kit/paint/matter.js'
import { growth } from '../kit/paint/fittings.js'
import { clockChain } from '../kit/paint/links.js'
import { boards } from './look/boards.js'
import { buried, strata } from './look/strata.js'
import { sunken } from './look/sunken.js'
import {
  around,
  blockwork,
  cave,
  overgrown,
  pale,
  papered,
  pegged,
  plastered,
  tiled,
  vaulted,
} from './look/walls.js'
import { hung } from './look/roof.js'
import { motion } from './look/motion.js'
import { rain } from './look/rain.js'
import { frayed, hinges } from './look/edges.js'

// Bone, pale gold and dust under a light that comes from low on the left and does not flicker. There is no
// green and no blue here but in the mountain, in the lightning and in the shadows.
const deep = '#2b2640'

const colAt = (col) => 7600 + 16 * col
const rowAt = (row) => 1288 + 16 * row

const cavern = cave()
// Through the handheld the storeys stand where they stood, one over the other.
const storeys = [
  [36, pegged(rowAt(36))],
  [26, papered(undefined, rowAt(26))],
  [13, plastered(rowAt(13))],
]
const walls = {
  tower: blockwork(),
  vault: vaulted(
    [
      [42, 45],
      [53, 55],
      [64, 66],
    ].map((one) => one.map(colAt)),
    rowAt(69) + 6,
    rowAt(75),
  ),
  old: overgrown(blockwork(['#463a50', '#3e3349', '#2f2740', '#554759']), cavern),
  rock: cavern,
}

// The tower's own wall inside of it, vaults below the road, and in the cliff on the left the stairwell of an
// older one.
function stump(x, y) {
  if (y > rowAt(67)) return x < colAt(64) ? walls.vault : walls.rock
  if (x > colAt(26) && x < colAt(52)) return walls.tower
  return x < colAt(18) && y > rowAt(47) ? walls.old : walls.rock
}

// The one room on the solid side that was built has the paper of the dining room.
const tiles = tiled(cavern, rowAt(11))
const parlour = papered(pale, rowAt(61), 46)
const porch = (x, y) => (x > colAt(142) && y > rowAt(60) ? parlour : walls.rock)

function standing(x, y) {
  const inside = x > colAt(26) && x < colAt(50) && y < rowAt(46)
  return (
    (inside && storeys.find(([row]) => y >= rowAt(row))?.[1]) || (y < rowAt(46) ? cavern : stump(x, y))
  )
}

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

// The chain of the clockwork goes on through the shaft.
const hanging = (b, s, k) => {
  if (s.flags & k.climb) clockChain(b, s, k)
}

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
  back: cavern,
  pages: { then: { back: around(standing) } },
  backs: {
    stump: around(stump),
    stop: around((x) => (x > colAt(124.5) && x < colAt(136) ? tiles : cavern)),
    porch: around(porch),
    belfry: plastered(),
    supper: papered(),
    workshop: pegged(),
  },
  passes: [
    sunken(),
    buried(),
    frayed(),
    hinges(),
    boards(),
    hanging,
    growth({ spikes: 0, roots: 0, stones: 0, roof: hung }),
  ],
  life: motion,
  front: rain,
  // So deep the light of a floor goes into this rock, and so far covered places have to be covered.
  reach: 44,
  // Beside it and below it lies nothing yet, and the rock does not know that it ends.
  beyond: { left: 340, right: 340, bottom: 200, rock: true },
  air: false,
}
