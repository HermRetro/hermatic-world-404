import * as far from '../kit/behind/index.js'
import { homes, procession, threesome } from './behind/folk.js'
import { neighbour, strands } from './behind/near.js'
import { seamstress } from './behind/needle.js'
import { breathOf } from './parts/breath.js'
import { chamber, depth, haze, ridge, thick, warren } from './look/far.js'
import { bedstead, lying, turned } from './look/lying.js'

// What is seen through the open squares: a deep hall with a long ridge in it that rises and falls, roots as thick as
// houses, and the near wall where the moles have their windows. In the blue shaft a wall that is being sewn up, and
// down where he lies the bed he lies in, with somebody else breathing at the far end of it.
const hall = [{ left: -2720, top: 644, right: -1360, bottom: 1604 }]
const shaft = [{ left: -1360, top: 1540, right: -720, bottom: 2244 }]
const below = [{ left: -3280, top: 1924, right: -1360, bottom: 2244 }]
const floor = 1540
/** A place by its square, as she would stand there. */
const spot = (col, row) => ({ x: -3280 + col * 16 + 8, y: 644 + (row + 1) * 16 })

const swell = (deep) => (w) => (w.reduced ? 0 : -deep * (breathOf(w)?.level ?? 0))
// The other one draws breath while he lets it go.
const against = (deep) => (w) => (w.reduced ? 0 : -deep * (1 - (breathOf(w)?.level ?? 0)))
const has = (w, name) => w.on(w.lands.get('burrows'), name)

const layers = [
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
    art: lying(ridge),
    sways: swell(3),
    shows: (w) => (has(w, 'giant') ? 0 : 1),
  },
  {
    name: 'turned',
    depth: 0.75,
    y: floor - 190,
    rooms: hall,
    art: turned(ridge),
    sways: swell(3),
    shows: (w) => (has(w, 'giant') ? 1 : 0),
  },
  {
    name: 'roots',
    depth: 0.55,
    y: floor + 20,
    rooms: hall,
    art: far.roots({ air: thick, many: 4, thin: 16, high: 560, down: 240, seed: 2 }),
  },
  { name: 'warren', depth: 0.35, y: floor + 30, rooms: hall, art: warren() },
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
  {
    name: 'night',
    depth: 0.92,
    y: 2060,
    rooms: below,
    art: far.hollow({ air: chamber.far, high: 520, low: 260 }),
  },
  {
    name: 'other',
    depth: 0.8,
    y: 2110,
    rooms: below,
    art: turned(chamber.mid, 0.55),
    sways: against(5),
  },
  { name: 'bed', depth: 0.55, y: 2090, rooms: below, art: bedstead(chamber.near) },
]

const actors = [
  homes({ on: 'warren', id: 'homes', dark: spot(70, 24) }),
  threesome({ on: 'warren', id: 'three', x: spot(63, 0).x, hint: spot(44, 37) }),
  far.passing({
    on: 'warren',
    id: 'procession',
    rooms: hall,
    paint: procession,
    wide: 230,
    pace: 20,
    sits: 'stops',
    flees: ['bell'],
    large: true,
    comes: { after: 9, perVisit: true, rest: 200 },
  }),
  far.lanternFar({
    on: 'ridge',
    id: 'lantern:burrows',
    mark: 'lantern:burrows',
    from: spot(62, 29),
    hint: spot(48, 29),
  }),
  {
    ...far.dropout({ air: haze }),
    on: 'ridge',
    id: 'square',
    x: spot(94, 0).x,
    y: spot(0, 37).y,
    rooms: hall,
  },
  far.cursor({ on: 'haze', id: 'cursor', twice: true, hint: spot(70, 24), rooms: hall }),
  seamstress({ on: 'faraway', id: 'seam', x: spot(142, 0).x, y: spot(0, 62).y }),
]

const front = [
  neighbour({
    depth: -0.35,
    id: 'neighbour',
    rooms: hall,
    large: false,
    comes: { after: 15, perVisit: true, rest: 300 },
  }),
  strands({ depth: -0.3, id: 'west', ...spot(41, 23), many: [[0, 150, 7], [31, 90, 4]] }),
  strands({ depth: -0.3, id: 'east', ...spot(119, 27), many: [[0, 120, 6], [-27, 60, 3]] }),
  strands({ depth: -0.3, id: 'shaft', ...spot(148, 62), many: [[0, 130, 6], [22, 80, 4]] }),
] // prettier-ignore

export const behind = { layers, actors, front }
