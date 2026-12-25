import {
  ashlar,
  bookcase,
  cast,
  coffer,
  foam,
  glass,
  oak,
  pebbles,
  placed,
  rafters,
  returned,
  rocks,
} from './look/matter.js'
import { battlements, pointed, toothpick } from './look/castle.js'
import { flags, parquet, under } from './look/floors.js'
import { chute, lattice, legs, lying, plasterwork, pressedIn, rods, windows } from './look/passes.js'
import { leaf, racks } from './look/low.js'
import { posts, treads } from './look/stairs.js'
import { sunken } from './look/sunken.js'
import { water } from './look/tones.js'
import {
  blank,
  bricks,
  charts,
  deepRock,
  filter,
  hollowCast,
  holes,
  quilt,
  slats,
  stacked,
  striped,
  walls,
} from './look/walls.js'
import { left, top } from './place.js'

// Two places in one frame: a library in sepia, and the sea that stands on its front desk, in teal. The rock is
// pressed paper on both sides; its edge is lit by lamps here and by the water there.
const stone = ashlar({
  rim: ['#ffcc87', '#c57351'],
  face: '#5f4250',
  light: '#8a6060',
  shade: '#4b3446',
  joint: '#241a35',
  dark: '#1a1530',
})
const drowned = ashlar({
  rim: ['#b7e3d0', '#5fb3ae'],
  face: '#33506a',
  light: '#4f7a88',
  shade: '#294059',
  joint: '#14203f',
  dark: '#111a36',
})

// Between the two sides lies nothing but paper, on both of them.
const between = [147, 48, 152, 51]
const soot = bricks({ tones: ['#17122a', '#241a32', '#2e2138', '#3b2a40'], reach: 34 })
const at = (usual, ...places) => walls(usual, [[blank(), ...between], ...places])(left, top)

const dryStacks = at(racks(), [soot, 40, 42, 51, 51], [leaf(), 120, 44, 159, 59])
const wetStacks = at(filter(), [deepRock(), 40, 42, 51, 51], [deepRock(), 120, 44, 159, 59])

// Every shelf and every table that has no ground right under it.
const hung = rods([
  ...[41, 45, 54].map((col) => ['now', col, col < 46 ? 6 : 4, 17]),
  ...[87, 97, 107, 116].map((col) => ['now', col, 3, 17]),
  ...[87, 90].map((col) => ['now', col, 19, 27]),
  ...[140, 148, 154, 158].map((col) => ['now', col, 22, 28]),
])
const stood = legs([
  ['now', 125, 36, 37],
  ['now', 128, 36, 37],
  ['now', 132, 34, 37],
  ['now', 137, 34, 37],
])

export const panes = [
  [47, 8, 52, 16],
  [64, 7, 69, 26],
  [77, 6, 82, 26],
  [94, 22, 99, 31],
  [100, 6, 105, 16],
  [57, 47, 64, 52],
  [80, 47, 87, 52],
  [141, 24, 146, 28],
  [130, 28, 133, 31],
  [173, 12, 178, 15],
  [178, 21, 185, 24],
  [184, 2, 187, 5],
]

// The posts of the winding stairs. The one in the hall has lost most of its treads, and the gallery it led to.
const stairs = [
  [60, 17, 37],
  [73, 40, 57],
  [165, 16, 57],
]

const dryRock = sunken(rocks.dry, ['#130f26', '#2a2140', '#362846', '#4d3a55', '#7a5f63'])
const wetRock = sunken(rocks.wet, ['#0c1430', '#1a2a4c', '#1f3457', '#305a74', '#4f7f8c'])
// Boards in the rooms people read in, flags in the cellars.
const floors = placed(dryRock, [
  [parquet(dryRock), 0, 18, 39, 19],
  [parquet(dryRock), 40, 38, 171, 39],
  [parquet(dryRock), 172, 38, 199, 39],
  [parquet(dryRock), 170, 18, 187, 19],
  [flags(dryRock), 38, 58, 122, 59],
])

export const look = {
  materials: {
    1: floors,
    2: placed(bookcase(), [[rafters(), 160, 0, 189, 17]]),
    3: stone,
    4: returned(),
    5: rocks.dry,
    6: placed(oak(), [[glass(), 173, 27, 190, 37]]),
  },
  back: stacked(),
  backs: {
    returns: holes(),
    hem: quilt(),
    hall: stacked(),
    stacks: dryStacks,
    rim: slats(),
    narrows: charts(),
    attic: slats(),
    castle: striped(),
    bottom: bricks(),
  },
  // To the west the Underside lies close by; below it there is room again.
  beyond: { left: 0, top: 160, right: 480, bottom: 320, rock: true },
  fringe: [{ at: [-30, 41], size: [30, 39], frays: 'left' }],
  passes: [
    pressedIn,
    under,
    lattice(151, 22, 159, 28),
    hung,
    stood,
    windows(panes),
    posts(stairs),
    treads(stairs, { tones: ['#a8714f', '#73463f', '#4a2f3a'], rim: '#ffcc87' }),
    lying,
    chute(4, 10),
  ],
  pages: {
    wet: {
      materials: {
        1: wetRock,
        2: cast(),
        3: drowned,
        4: pebbles(),
        5: foam(),
        6: coffer(),
      },
      back: deepRock(),
      backs: {
        returns: deepRock(),
        hem: deepRock(),
        hall: deepRock(),
        stacks: wetStacks,
        rim: deepRock(),
        narrows: deepRock(),
        attic: deepRock(),
        castle: walls(deepRock(), [[hollowCast(), 174, 28, 189, 37]])(left, top),
        bottom: deepRock({ tones: ['#0f1a38', '#132242', '#182c4c', '#1e3856'] }),
      },
      passes: [
        pressedIn,
        under,
        plasterwork([
          [84, 24, 1, 14, 'column'],
          [94, 30, 2, 6, 'bars'],
          [49, 35, 1.5, 2, 'lit'],
          [52, 35, 1.5, 2, 'lit'],
          [55, 35, 1.5, 2, 'lit'],
          [87, 22, 1, 1, 'crack'],
          [191, 28, 1, 3, 'slit'],
          [173, 30, 1, 3, 'slit'],
        ]),
        pointed([
          [175, 30, 177, 34],
          [186, 30, 188, 34],
        ]),
        battlements([
          [174, 177, 25],
          [183, 189, 25],
          [172, 173, 21],
          [190, 191, 21],
        ]),
        toothpick(187, 26),
        treads(stairs, { tones: ['#a9b5a6', '#6f7c88', '#3c4660'], rim: '#e6ddb8' }),
        lying,
      ],
    },
  },
  water: { skin: '#d5f2dc', glint: '#8fd6c4', shallow: water[4], deep: water[0] },
}
