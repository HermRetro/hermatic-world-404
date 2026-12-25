import * as far from '../kit/behind/index.js'
import { airs, ledge, trestles, wall } from './look/far.js'
import { watchmen } from './look/lamps.js'

// What is seen through the open squares. `front` and more `actors` are for whoever brings life.
const hall = [
  [1, 0],
  [2, 0],
  [1, 1],
  [2, 1],
  [1, 2],
  [2, 2],
]
const watch = [[3, 0]]
// Where her feet are in the lower hall, and on the ledge of the Night Watch.
const [floor, sill] = [2180, 1508]

export const behind = {
  layers: [
    {
      name: 'depth',
      depth: 0.92,
      y: floor,
      rooms: hall,
      art: wall({ air: airs.far, up: 900, seed: 3 }),
    },
    {
      name: 'pillars',
      depth: 0.75,
      y: floor - 60,
      rooms: hall,
      art: far.cavern({ air: airs.mid, pillars: 5, spikes: 40, shafts: 0, roof: 560, down: 260 }),
    },
    { name: 'trestles', depth: 0.5, y: floor - 10, rooms: hall, art: trestles({ tall: 300, seed: 4 }) },
    {
      name: 'mist',
      depth: 0.4,
      y: floor + 10,
      rooms: hall,
      drift: 4,
      art: far.fog({ color: '#694aa0', high: 110, thick: 0.13, seed: 2 }),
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
  actors: [watchmen({ on: 'ledge', id: 'watchmen', x: 7220, rooms: watch })],
}
