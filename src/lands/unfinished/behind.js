import { country, dusk, pages, pines } from './look/far.js'

// What lies behind the land. Nothing happens there yet: `actors` and `front` are for whoever brings life. The
// layer `country` is the one that will get its colours while she sits in the empty place.
const high = [
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 0],
  [4, 0],
  [5, 0],
  [0, 1],
  [1, 1],
  [2, 1],
  [3, 1],
  [4, 1],
  [5, 1],
]
const low = [
  [0, 2],
  [1, 2],
  [2, 2],
  [3, 2],
  [4, 2],
]
// Where her feet are above, and in the rooms below.
const [upper, under] = [-604, -316]

const lamp = dusk({
  tones: [
    '#0e1530',
    '#111b3d',
    '#14234a',
    '#1b3059',
    '#23406f',
    '#2d5283',
    '#3a6696',
    '#4d7da8',
    '#6793b8',
  ],
})
const hills = country({ tones: ['#1d3a68', '#1a3260', '#3f6fa6', '#8db8e0'] })
const hanging = pages({ tones: ['#1b3b70', '#152c58', '#4f86bd', '#6fa4d8'] })
const stuck = pines({ tones: ['#121d42', '#1c2e5c', '#35588c', '#28406f'] })

const set = (name, y, rooms) => [
  { name: 'lamp' + name, depth: 0.95, y, rooms, art: lamp },
  { name: 'country' + name, depth: 0.8, y: y - 74, rooms, art: hills },
  { name: 'sheets' + name, depth: 0.6, y: y - 30, rooms, art: hanging },
  { name: 'near' + name, depth: 0.35, y: y - 4, rooms, art: stuck },
]

export const behind = {
  layers: [...set('', upper, high), ...set('-low', under, low)],
}
