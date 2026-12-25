import { duct, interval } from './behind.js'
import { hall } from './hall.js'
import { aerials, deck, moon, spot } from './mast.js'
import { snow, standby } from './snow.js'

// Rock she never gets into. It is only there to be seen past the walls of the rooms beside it.
const rock = [
  [1, 0],
  [1, 1],
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 4],
].map((at) => ({ at, map: Array(20).fill('#'.repeat(40)) }))

// To the right the mountain ends: `[row, width]` of its flank, and beyond it the sky.
const flank = [
  [0, 1],
  [1, 3],
  [4, 5],
  [10, 7],
  [16, 13],
  [24, 17],
  [30, 23],
  [40, 28],
  [60, 33],
  [99, 38],
]
function widthAt(row) {
  const n = flank.findIndex(([last]) => last >= row)
  const [to, wide] = flank[n]
  const [from, narrow] = flank[n - 1] ?? [to - 1, wide]
  return Math.round(narrow + ((wide - narrow) * (row - from)) / (to - from))
}
const slope = Array.from({ length: 5 }, (_, n) => ({
  at: [4, n],
  map: Array.from({ length: 20 }, (_, r) => {
    // A little of its own air on the slope, or the steps would stay without an edge. The last column
    // stays free, because past it lies the open country.
    return ('#'.repeat(widthAt(n * 20 + r)) + ':::').slice(0, 39).padEnd(40, '*')
  }),
}))

// The top of the mountain: `[last column, how many rows of sky lie over it]`. The mast stands on its summit.
const skyline = [
  [40, 0],
  [47, 3],
  [55, 2],
  [62, 1],
  [70, 2],
  [81, 1],
  [92, 2],
  [97, 1],
  [106, 2],
  [115, 1],
  [124, 2],
  [133, 1],
  [146, 0],
  [156, 1],
]
/** The same room with the sky over it instead of a straight upper edge. */
function crowned(room) {
  const under = (map) =>
    map.map((row, r) =>
      [...row]
        .map((sign, i) => {
          const [, sky] = skyline.find(([last]) => last >= room.at[0] * 40 + i) ?? [0, 0]
          return r < sky && sign === '#' ? ':' : sign
        })
        .join(''),
    )
  const pages = Object.entries(room.pages ?? {}).map(([name, [page]]) => [
    name,
    [{ ...page, map: under(page.map) }],
  ])
  return { ...room, map: under(room.map), ...(pages.length ? { pages: Object.fromEntries(pages) } : {}) }
}

export const rooms = [
  crowned(moon),
  crowned(deck),
  spot,
  aerials,
  hall,
  interval,
  duct,
  snow,
  standby,
  // The crest of the summit goes on into the room beside it. Nobody ever walks there.
  ...rock.map((room) => (room.at[1] ? room : crowned({ ...room, fine: ['edge 39,0'] }))),
  ...slope,
]
