import { hollow, town } from './look/far.js'

// What lies behind the land. Nothing happens there yet: `actors` and `front` are for whoever brings life.
const square = [
  [0, 1],
  [1, 0],
  [1, 1],
  [2, 1],
  [3, 1],
  [0, 2],
  [1, 2],
  [2, 2],
  [3, 2],
]
const below = [
  [0, 3],
  [1, 3],
  [1, 4],
]
// Where her feet are on the floor of the hall, and in the cave of the head.
const [floor, cave] = [1860, 2510]

const bands = ['#1f1b3a', '#262144', '#2e2850', '#38305c', '#443a69', '#524677', '#625485']
// wall, shade, light, line, glass, lit, roof, tiles, earth
const dim = [
  '#37305c',
  '#322b55',
  '#483f70',
  '#2b2549',
  '#2a2448',
  '#d28f62',
  '#3c2c55',
  '#33254a',
  '#2e2850',
]
const mid = [
  '#2d274e',
  '#272146',
  '#40375f',
  '#1f1b3a',
  '#1c1834',
  '#ed965b',
  '#35233f',
  '#2a1c36',
  '#211c3c',
]

const far = [
  [90, 20, 0.15, 124, 124],
  [260, 10, 3.6, 94, 164],
  [420, 60, 1.1, 124, 84],
  [560, -10, 0.4, 94, 84],
  [700, 20, 3.9, 154, 124],
  [890, 70, 2.2, 94, 84],
  [1010, 10, 0.1, 94, 164],
  [1160, 30, 3.3, 124, 84],
]
const close = [
  [60, 60, 0.35, 154, 124],
  [330, 90, 3.2, 124, 84],
  [610, 70, 3.85, 124, 124],
  [860, 110, 1.4, 154, 84],
  [1120, 60, 0.1, 94, 84],
]

const layers = (rooms, y, name = '') => [
  { name: 'dusk' + name, depth: 0.92, y: y - 190, rooms, art: hollow({ tones: bands }) },
  {
    name: 'town' + name,
    depth: 0.8,
    y: y - 110,
    rooms,
    art: town({ houses: far, tones: dim, seed: 3 }),
  },
  { name: 'street' + name, depth: 0.55, y: y - 10, rooms, art: town({ houses: close, tones: mid, seed: 8, burning: 0.1 }) }, // prettier-ignore
]

export const behind = { layers: [...layers(square, floor), ...layers(below, cave, ' below')] }
