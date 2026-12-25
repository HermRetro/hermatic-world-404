import { earth, masonry, timber } from '../kit/paint/matter.js'
import { seams } from '../kit/paint/edges.js'
import { fittings, growth } from '../kit/paint/fittings.js'
import { rowOf } from '../kit/tiles.js'
import { brass } from './look/brass.js'
import { written } from './look/text-rock.js'
import { heaped } from './look/heap.js'
import { stairs } from './look/stairs.js'
import { hung, jambs, mouths, anchors } from './look/joinery.js'
import { rope, roots } from './look/growing.js'
import { dangling } from './look/dangling.js'
import { buried, settled } from './look/sunk.js'
import { booking, leaf, papered, pigeonholes, print } from './look/walls.js'
import { shaft } from './look/light.js'

// Pieces of every other place, bleached by light from very far above. What faces up is nearly white,
// shadows are blue and never black. Colour is full only near a fire, in the lake and in the Window.
const deep = '#131a38'

const hangs = (...all) => {
  roots(...all)
  dangling(...all)
}

export const look = {
  materials: {
    // Pale stone.
    1: settled(
      earth({
        floor: ['#e4f0f5', '#a9bfd6', '#6f86ad', '#3d4f7c', '#2a3765', '#1f2a50'],
        floorDepths: [3, 8, 14, 22, 33, 46],
        roof: ['#6f86ad', '#4a5d8c', '#34447a', '#24305a'],
        roofDepths: [2, 7, 16, 28],
        side: ['#a9bfd6', '#6f86ad', '#3d4f7c', '#28345f'],
        sideDepths: [2, 7, 15, 28],
        deep,
        joint: '#3d4f7c',
        fleck: '#ffffff',
        stones: ['#0f1530', '#1c2549', '#28345f', '#3d4f7c'],
      }),
    ),
    // Slabs and boxes: dark, squared, with a cream edge.
    2: masonry({
      face: '#3a3656',
      light: '#605878',
      rim: '#7d7497',
      mortar: '#1a1c38',
      worn: '#302e4c',
      cap: ['#fff3d6', '#a9a2c0'],
      deep,
      course: 16,
      brick: 32,
      fade: 40,
    }),
    // Boards that hang or were a bedroom once.
    3: timber({
      face: '#7a6480',
      light: '#a58a97',
      rim: '#fff3d6',
      gap: '#2a2648',
      dark: '#5d4c6c',
      nail: '#fff3d6',
      deep: '#242644',
    }),
    // The heap under the hole: letters, buttons, coins and keys.
    4: settled(
      earth({
        floor: ['#fff3bb', '#ffcc87', '#c9a08a', '#9f514b', '#694459', '#453653'],
        floorDepths: [1, 3, 7, 12, 20, 30],
        roof: ['#694459', '#453653', '#2b2a4d'],
        side: ['#9f514b', '#694459', '#453653'],
        sideDepths: [2, 8, 18],
        deep,
        joint: '#694459',
        fleck: '#ffffff',
        stones: ['#2b2a4d', '#453653', '#694459', '#9f514b'],
      }),
    ),
    5: written({ deep }),
    // The casing of the great counter.
    6: brass({ lip: 67 + rowOf(2564) }),
  },
  back: print(),
  backs: {
    margin: leaf(),
    six: papered(),
    hall: pigeonholes(),
    counter: booking(),
  },
  passes: [
    buried(),
    jambs(),
    mouths(print()),
    anchors(),
    // The heap lies over the edge of the stone it has fallen on.
    seams({ over: (a, z) => a === 4 && z === 1, edge: '#2b2a4d', most: 15 }),
    fittings({
      plank: ['#a58a97', '#7a6480', '#4d4060'],
      rim: '#fff3d6',
      cord: '#a9a2c0',
      vine: rope,
      prop: ['#605878', '#a9a2c0'],
    }),
    hung(),
    stairs(),
    growth({ spike: ['#1a2347', '#4a5d8c'], spikes: 0.1, roots: 0, stones: 0, roof: hangs }),
    heaped(),
  ],
  life: shaft,
  // Over it lies the earth of the burrows, which crumbles away into this rock, and that of the works.
  fringe: [
    { at: [0, -10], size: [120, 10], frays: 'left top' },
    { at: [116, -20], size: [124, 20], frays: 'left right', joins: 'waterworks' },
  ],
  water: { skin: '#a5f3ee', glint: '#5fb7c6', shallow: '#2f7f97', deep: '#1b3a63' },
}
