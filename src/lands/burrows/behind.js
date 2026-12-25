import * as far from '../kit/behind/index.js'
import { breathOf } from './parts/breath.js'
import { daylight, depth, haze, ridge, thick, warren } from './look/far.js'

// What is seen through the open squares: a deep hall with a long ridge in it that rises and falls, roots as
// thick as houses, and the near wall where the moles have their windows. Over the hare it is day.
const hall = [{ left: -2720, top: 644, right: -1360, bottom: 1604 }]
const shaft = [{ left: -1360, top: 1540, right: -720, bottom: 2244 }]
const day = [{ left: -3280, top: 644, right: -2720, bottom: 964 }]
const floor = 1540
const swell = (deep) => (w) => -deep * (breathOf(w)?.level ?? 0)

export const behind = {
  layers: [
    {
      name: 'haze',
      depth: 0.9,
      y: floor,
      rooms: hall,
      art: far.hollow({ air: haze, high: 620, low: 260 }),
    },
    {
      name: 'ridge',
      depth: 0.75,
      y: floor - 190,
      rooms: hall,
      art: far.hills({ air: ridge, high: 46, trees: 0, down: 420, seed: 3 }),
      sways: swell(3),
    },
    {
      name: 'roots',
      depth: 0.55,
      y: floor + 20,
      rooms: hall,
      art: far.roots({ air: thick, many: 4, thin: 16, high: 560, down: 240, seed: 2 }),
    },
    { name: 'warren', depth: 0.35, y: floor + 30, rooms: hall, art: warren() },
    { name: 'day', depth: 0.95, y: 700, rooms: day, art: daylight },
    {
      name: 'depth',
      depth: 0.8,
      y: 2100,
      rooms: shaft,
      art: far.hollow({ air: depth, high: 700, low: 300 }),
    },
    {
      name: 'faraway',
      depth: 0.5,
      y: 2116,
      rooms: shaft,
      art: far.rockface({
        air: { ...depth, body: '#263150', shade: '#1f2740', rim: '#40537a' },
        bed: 34,
        seed: 4,
      }),
    },
  ],
}
