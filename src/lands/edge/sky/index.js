import { airs, cursor, flock, stilt } from '../../kit/behind/index.js'
import { drawn } from './drawn.js'
import { geese } from './geese.js'
import { homes } from './homes.js'
import { leaving } from './leaving.js'
import { mover, rower, sinking } from './passers.js'
import { seeds } from './seeds.js'

// Whoever is on the way up there or down here, room by room. The left half of the sky belongs to the sheet from
// the terrace on, so what stays in one place stays in the other half.
const [left, top] = [9680, -1180]
const place = (col, row) => ({ x: left + col * 16, y: top + row * 16 })
const [heights, road, beyond] = [
  [
    [1, 0],
    [2, 0],
  ],
  [
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  [
    [4, 0],
    [4, 1],
  ],
]

/** @returns {any} */
const on = (layer) => ({ on: layer })

/** @param {{ rooms: any, far: any, mid: any }} given the tones of two distances, and the rooms up there */
export const passersby = ({ rooms, far, mid }) => [
  drawn({ on: 'paper', id: 'drawn', x: 0 }),
  leaving({
    on: 'far',
    air: far,
    id: 'leaving',
    ...place(214, 9),
    rooms: [
      [3, 0],
      [4, 0],
      [3, 1],
      [4, 1],
    ],
    comes: { after: 7, chance: 0.7, rest: 70 },
  }),
  // Sheets that have come loose from the great one have found out what one can do with two halves.
  flock({
    ...on('far'),
    kind: 'birds',
    many: 24,
    span: [150, 30],
    brisk: 0.7,
    air: { ...airs.high.far, shade: '#94a6d0', rim: '#e6ecfb' },
    light: '#ffffff',
    ...place(222, 6),
    rooms: [
      [4, 1],
      [5, 1],
    ],
  }),
  geese({
    on: 'mid',
    id: 'geese',
    y: top - 30,
    rooms: heights,
    comes: { after: 5, chance: 0.6, rest: 110 },
  }),
  geese({
    on: 'mid',
    id: 'geese-low',
    way: -1,
    y: top + 230,
    rooms: road,
    comes: { after: 9, chance: 0.5, rest: 150 },
  }),
  rower({
    on: 'mid',
    id: 'rower',
    y: top + 270,
    rooms: beyond,
    comes: { after: 4, chance: 0.7, rest: 90 },
  }),
  homes({ on: 'household', id: 'homes', ...rooms }),
  sinking({
    on: 'household',
    id: 'sinking',
    y: top + 370,
    rooms: [[3, 1]],
    comes: { after: 5, chance: 0.6, rest: 120 },
  }),
  cursor({
    on: 'household',
    air: { rim: '#fff6ea', back: '#e6c4c4' },
    hint: place(219, 16),
    rooms: [[5, 1]],
  }),
  mover({
    on: 'mid',
    id: 'mover',
    y: top + 300,
    rooms: [
      [0, 1],
      [1, 1],
    ],
    comes: { after: 6, chance: 0.6, rest: 160 },
  }),
  stilt({
    ...on('deep'),
    tall: 190,
    air: { ...airs.high.far, body: '#c39bae', shade: '#a487a3', rim: '#fff6ea' },
    rooms: [
      [2, 4],
      [3, 4],
      [4, 4],
    ],
    comes: { after: 12, chance: 0.5, rest: 240 },
  }),
]

export const close = [
  seeds({
    id: 'seeds',
    depth: -0.3,
    rooms: [[1, 0], ...road, [2, 2]],
    comes: { after: 8, chance: 0.5, rest: 130 },
  }),
]
