import { at } from '../kit/place.js'
import { thermal } from '../kit/parts/currents/winds.js'
import { lane } from './parts/wind.js'

/** Warm air over a floor in this row, up to another one. */
const warm = (col, floor, high, w) =>
  at(col, floor - 1, thermal({ w, h: (floor - high) * 16, source: 'none', free: true }))

// The whole weather map. Over the crowns the wind goes east, in the Street it comes back west, always. A crown that
// is let down into a lane holds it back from there on, and what is behind it stands still.
export const winds = [
  lane({
    id: 'roof-wind',
    // Under the loft, up the gap before Old Hollow, over the Hill and over the nest.
    parts: [
      [18, 43, 0, 15],
      [44, 125, 0, 12],
      [126, 146, 0, 6],
    ],
    dir: 1,
    speed: 240,
    crowns: [{ on: 'apple' }],
    // Old Hollow, the slope of the Hill, and the nest tree.
    climbs: [
      [41, 43, 2.5, 17],
      [44, 58, 2.5, 6],
      [62, 76, 2, 10],
      [121, 125, 1, 13],
    ],
  }),
  lane({
    id: 'street-wind',
    // Under the edge of the Hill, through the upper arches of the Fork and of Big Aunt, through the Eye.
    parts: [
      [166, 146, 15, 30],
      [145, 134, 19, 24],
      [133, 106, 22, 30],
      [105, 94, 21, 24],
      [93, 60, 21, 29],
      [59, 44, 24, 28],
      [43, 19, 15, 30],
    ],
    dir: -1,
    speed: 200,
    crowns: [{ on: 'draught' }, { on: 'draught-2' }, { on: 'curtain', rows: [1, 14] }],
    // The Fork, Big Aunt, the Eye, the Ladder Tree.
    climbs: [
      [146, 149, 20, 34],
      [106, 109, 22, 34],
      [60, 62, 25.7, 34],
      [17, 20, 11, 34],
    ],
  }),
  // From the Fork to the door of the inn. It is what the bees do not like.
  lane({
    id: 'draught-1',
    parts: [[145, 106, 31, 35]],
    dir: -1,
    speed: 160,
    crowns: [{ on: 'draught' }],
  }),
  // Out of the west arch of the inn, over the bridge, to Old Hollow.
  lane({
    id: 'draught-2-wind',
    parts: [[97, 60, 31, 35]],
    dir: -1,
    speed: 160,
    crowns: [{ on: 'draught-2' }],
  }),
  // Warm air: over the stovepipe of Ash, the Warm Heap, the breath of the Hill, its chimney, the loft of the inn.
  warm(161, 36, 17, 48),
  { ...warm(74, 70, 22, 112)[0], rise: 130 },
  warm(61, 15, 3, 44),
  { ...warm(93, 12, 3, 128)[0], rise: 150 },
  warm(100, 25, 23, 128),
].flat()
