import * as far from '../kit/behind/index.js'
import { batsEyes } from './behind/bats.js'
import { carts } from './behind/carts.js'
import { caveCricket, hook } from './behind/close.js'
import { lampsAlone, litTable } from './behind/lamps.js'
import { note } from './behind/note.js'
import { otherOne } from './behind/other-one.js'
import { eyelid } from './behind/watch.js'
import { airs, deck, ledge, trestles, wall } from './look/far.js'
import { watchmen } from './look/lamps.js'

// What is seen through the open squares, and who is there when nobody looks.
const [left, top] = [5040, 1284]
const spot = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })

const hall = [
  [1, 0],
  [1, 1],
  [2, 1],
  [1, 2],
  [2, 2],
]
const upper = [
  [0, 0],
  [2, 0],
]
const points = [[3, 1]]
const watch = [[3, 0]]
const gallery = [[1, 3]]
const open = hall.slice(1)
// Where her feet are in the lower hall, on the upper floor, at the points, on the ledge of the Night Watch and
// in the gallery.
const [floor, high, track, sill, low] = [2180, 1508, 1860, 1508, 2388]

const halls = wall({ air: airs.far, up: 900, seed: 3 })
const pillars = far.cavern({ air: airs.mid, pillars: 5, spikes: 40, shafts: 0, roof: 560, down: 260 })
const long = deck({ seed: 6 })

export const behind = {
  layers: [
    { name: 'depth', depth: 0.92, y: floor, rooms: hall, art: halls },
    {
      name: 'gantry',
      depth: 0.8,
      y: 1640,
      rooms: hall,
      art: deck({ air: airs.mid, gaps: 0.45, seed: 5 }),
    },
    { name: 'pillars', depth: 0.75, y: floor - 60, rooms: hall, art: pillars },
    { name: 'trestles', depth: 0.5, y: floor - 10, rooms: hall, art: trestles({ tall: 300, seed: 4 }) },
    {
      name: 'mist',
      depth: 0.4,
      y: floor + 10,
      rooms: hall,
      drift: 4,
      art: far.fog({ color: '#694aa0', high: 110, thick: 0.13, seed: 2 }),
    },
    // The windows of the upper floor and of the points look into the same depth, and one long deck crosses it.
    { name: 'high', depth: 0.92, y: high + 120, rooms: upper, art: halls },
    { name: 'high-deck', depth: 0.5, y: high - 60, rooms: upper, art: long },
    { name: 'far-points', depth: 0.92, y: track + 120, rooms: points, art: halls },
    { name: 'points-deck', depth: 0.5, y: track - 150, rooms: points, art: long },
    {
      name: 'below',
      depth: 0.7,
      y: low + 40,
      rooms: gallery,
      art: far.cavern({ air: airs.mid, seed: 7 }),
    },
    {
      name: 'nothing',
      depth: 0.97,
      y: sill,
      rooms: watch,
      art: wall({ air: airs.night, up: 460, from: -430, seed: 8 }),
    },
    { name: 'ledge', depth: 0.75, y: sill - 26, rooms: watch, art: ledge({ seed: 3 }) },
  ],
  actors: [
    watchmen({ on: 'ledge', id: 'watchmen', x: 7220, rooms: watch }),
    eyelid({ on: 'nothing', id: 'eyelid', x: 2600, y: -700, from: spot(146, 10), rooms: watch }),
    // The one the lantern looks for: over the rock that is not real.
    far.lanternFar({
      on: 'gantry',
      id: 'lantern:mines',
      from: spot(112, 36),
      hint: spot(115, 56),
      // Beside the heart. Behind her there is rock.
      x: 6340,
      rooms: hall,
    }),
    otherOne({
      on: 'depth',
      id: 'other-one',
      hint: spot(115, 55),
      rooms: open,
      comes: { rooms: open, from: 2, after: 20, chance: 0.5, rest: 720 },
    }),
    lampsAlone({
      on: 'depth',
      id: 'lamps-hall',
      y: 1600,
      rooms: open,
      comes: { rooms: open, after: 12, chance: 0.6, rest: 180 },
    }),
    lampsAlone({
      on: 'high',
      id: 'lamps-shaft',
      y: 1300,
      rooms: [[2, 0]],
      comes: { rooms: [[2, 0]], after: 8, chance: 0.6, rest: 180 },
    }),
    note({
      on: 'depth',
      id: 'note',
      rooms: open,
      comes: { rooms: open, quiet: true, after: 9, chance: 0.5, rest: 90 },
    }),
    note({
      on: 'depth',
      id: 'answer',
      answers: true,
      rooms: open,
      comes: { rooms: open, from: 3, hears: ['chime'], chance: 0.6, rest: 60 },
    }),
    carts({
      on: 'high-deck',
      id: 'carts-high',
      x: 6430,
      rooms: [[2, 0]],
      comes: { rooms: [[2, 0]], after: 5, chance: 0.7, rest: 240 },
    }),
    carts({
      on: 'points-deck',
      id: 'carts-points',
      comes: { after: 10, chance: 0.5, rest: 240 },
      rooms: points,
    }),
    litTable({ on: 'far-points', id: 'table', x: 8360, y: 540 }),
    far.dropout({ on: 'high', id: 'dropout', x: 6900, y: 1000, air: airs.far, rooms: [[0, 0]] }),
    batsEyes({ on: 'below', id: 'bats', x: 5820, y: 2300, hint: spot(104, 66), rooms: gallery }),
    far.cursor({
      on: 'pillars',
      mark: 'mines/cursor',
      hint: spot(78, 38),
      twice: true,
      air: { ...airs.mid, rim: '#6a6796' },
      rooms: open,
    }),
  ],
  front: [
    hook({ ...spot(52, 22), rooms: hall.slice(1, 3) }),
    hook({ ...spot(94, 21), rooms: hall.slice(1, 3) }),
    caveCricket({ id: 'cricket', depth: -0.5 }),
  ],
}
