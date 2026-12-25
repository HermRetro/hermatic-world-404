import { coarseMap } from '../lattice.js'
import { rampRooms } from '../parts/secrets/bench-of-old.js'
import { cliff } from './cliff.js'
import { inside } from './inside.js'
import { top } from './top.js'
import { west } from './west.js'

const drawn = [...west, ...top, ...inside, ...cliff]
// Air all round the hill: she falls through it past the cliff, and it is seen from every edge.
// What falls out below lands on the road or in the marsh.
const names = ['Air', 'Over the Slope', '', 'Over the Path', 'Over the Terrace', 'Over the Jetty']
const air = [
  [0, 0],
  [1, 0],
  [3, 0],
  [4, 0],
  [5, 0],
  [0, 1],
  [5, 1],
].map(([col, row]) => ({
  at: [col, row],
  name: names[col] + (col && !row ? '' : ' ' + (row + 1)),
  fine: ['edge', 'pit'],
  map: Array(20).fill(':'.repeat(40)),
}))

const rowsOf = ({ map }) => (Array.isArray(map) ? map : map.trim().split('\n'))
const all = [...drawn, ...air]

// The whole land as one map, because what a block becomes depends on what lies round it.
const squares = Array.from({ length: 80 }, () => [])
for (const room of all)
  for (const [row, line] of rowsOf(room).entries())
    for (const [col, sign] of [...line].entries())
      squares[room.at[1] * 20 + row][room.at[0] * 40 + col] = sign

/** @type {Map<string, string>} */
const backs = new Map(all.map((room) => [String(room.at), 'back' in room ? String(room.back) : 'hall']))
/**
 * The name of the wall behind a block. It changes where the block lines are, and the hall goes on to its
 * eastern end, through the first columns of the two rooms beside it.
 */
export function backOf(col, row) {
  const [c, r] = [Math.floor(col / 20), Math.floor(row / 10)]
  return c === 3 && r > 1 && col < 64 ? 'hall' : (backs.get(c + ',' + r) ?? 'hall')
}

/** The land as lamps show it. */
export const fine = squares.map((line) => line.join(''))
/** The land in the dark, and the same with all block lines one square to the right. */
export const coarse = coarseMap(fine)
export const coarse1 = coarseMap(fine, 1)

// In the old days a ramp led up here from the jetty. For the feet everything else in the handheld is as it is
// today, in light and in the dark: looking never drops anybody.
const old = (map) =>
  map.map((line, row) => {
    const step = rampRooms.map[row - rampRooms.at[1]]
    const col = rampRooms.at[0]
    if (!step) return line
    // Nobody had thought of a board yet: it would lie across the upper end.
    const open = row === rampRooms.at[1] ? line.replaceAll('+', ':') : line
    return [...open].map((sign, c) => (step[c - col] ?? ' ').trim() || sign).join('')
  })
const pages = {
  coarse,
  coarse1,
  then: old(fine),
  'then-coarse': old(coarse),
  'then-coarse1': old(coarse1),
}

/** @type {(map: string[], at: number[]) => { at: number[], map: string[] }[]} */
const cut = (map, [col, row]) => [
  {
    at: [0, 0],
    map: map.slice(row * 20, row * 20 + 20).map((line) => line.slice(col * 40, col * 40 + 40)),
  },
]

export const rooms = all.map((room) => ({
  ...room,
  pages: Object.fromEntries(Object.entries(pages).map(([name, map]) => [name, cut(map, room.at)])),
}))
