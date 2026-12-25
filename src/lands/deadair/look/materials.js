import { earth, masonry, plate, timber } from '../../kit/paint/matter.js'
import { tint } from '../../kit/paint/raster.js'
import { calmAt, mastWall } from '../places.js'
import { backs, cards, isobars, layers, seats } from './sunk.js'

// In the noise ground is light and air is dark, the other way round than everywhere else. Every material is
// therefore lighter than the cut of the snow, right to its middle, and has an edge that comes out plain.
const lit = '#fff8e0'

/** A bright line on every open side, one pixel wide. */
const edged = (material, line = lit) => ({
  ...material,
  tone: (x, y, up, down, across) =>
    Math.min(up, down, across) === 0 ? tint(line) : material.tone(x, y, up, down, across),
})

/** Something in the depth of a material: `shape(x, y)` from 0 to 1 is taken from the list of `inks`. */
function holding(material, shape, inks, from = 22) {
  const line = inks.map((one) => tint(one))
  return {
    ...material,
    tone(x, y, up, down, across) {
      const deep = Math.min(up, down, across) + ((x ^ y) & 3)
      if (deep < from) return material.tone(x, y, up, down, across)
      return line[Math.min(line.length - 1, Math.floor(shape(x, y) * line.length))]
    },
  }
}

/** One look in the snow and others where it is calm, by the name of the place. */
const places = (snowy, quiet) => ({
  ...snowy,
  tone(x, y, up, down, across) {
    const place = calmAt(x, y)
    const material = place ? (quiet[place.name] ?? quiet.usual) : snowy
    return material.tone(x, y, up, down, across)
  },
})

const frame = holding(
  edged(
    earth({
      floor: ['#f1f3f6', '#c9d3e6', '#a4b1d2', '#8593b9', '#6d7ba4'],
      floorDepths: [2, 5, 10, 17, 27],
      roof: ['#c9d3e6', '#8d9cc4', '#6f7ea8'],
      roofDepths: [3, 9, 18],
      side: ['#c9d3e6', '#8d9cc4', '#6f7ea8'],
      sideDepths: [3, 9, 18],
      deep: '#5c6991',
      joint: '#6d7ba4',
      fleck: '#ffffff',
    }),
  ),
  cards,
  ['#535f89', '#5c6991', '#6f7ea8', '#98a6cb', '#cdd6e8'],
)
// Under felt and floorboards the same rock is dark and warm.
const cellar = holding(
  earth({
    floor: ['#ffcc87', '#c57351', '#9f514b', '#694459', '#41234b', '#2c1a38'],
    floorDepths: [1, 3, 6, 11, 18, 28],
    roof: ['#9f514b', '#694459', '#41234b', '#2a1b38'],
    roofDepths: [1, 4, 11, 21],
    side: ['#9f514b', '#694459', '#41234b', '#2a1b38'],
    sideDepths: [1, 4, 11, 21],
    deep: '#1c1a30',
    joint: '#694459',
    fleck: '#fff3bb',
  }),
  backs,
  ['#141226', '#1c1a30', '#251f38', '#30243d', '#573850'],
  26,
)
// Below the snow nothing is lit, not even under the floor of the hidden room.
const buried = { ...cellar, tone: (x, y) => cellar.tone(x, y, 99, 99, 99) }
const ink = earth({
  floor: ['#a9a2c0', '#3a3656', '#1b1a30'],
  floorDepths: [1, 3, 7],
  roof: ['#605878', '#1f1d36'],
  roofDepths: [1, 4],
  side: ['#605878', '#1f1d36'],
  sideDepths: [1, 4],
  deep: '#0b0d1d',
  joint: '#1b1a30',
  fleck: '#a9a2c0',
})

const iron = edged(
  plate({
    face: '#7a7296',
    light: '#a9a2c0',
    rim: '#d9d3e6',
    seam: '#645d7e',
    dark: '#6d6688',
    deep: '#6d6688',
  }),
)
const lattice = plate({
  face: '#3a3656',
  light: '#605878',
  rim: '#a9a2c0',
  seam: '#11172f',
  dark: '#2d2b49',
  deep: '#242644',
  across: 32,
})
const floorboards = timber({
  face: '#694459',
  light: '#8b4c50',
  rim: '#ffcc87',
  gap: '#2a1c33',
  dark: '#573a52',
  nail: '#c57351',
  deep: '#2c1a38',
  fade: 26,
})
// A floor is only so thick. Behind its boards the rock goes on, with its cables and all.
const thick = 26
const calmIron = {
  soft: false,
  tone(x, y, up, down, across) {
    const material = mastWall(x) ? lattice : Math.min(up, down, across) < thick ? floorboards : cellar
    return material.tone(x, y, up, down, across)
  },
}

const house = edged(
  masonry({
    face: '#a5585a',
    light: '#bf7161',
    rim: '#d48a59',
    worn: '#935059',
    mortar: '#804a58',
    deep: '#935059',
    cap: ['#ffdc92', '#ffdc92'],
    course: 16,
    brick: 32,
    fade: 90,
  }),
)

const cloud = holding(
  edged(
    earth({
      floor: ['#eef2f8', '#dbe3f1', '#c2cce4', '#a7b4d6'],
      floorDepths: [3, 8, 15, 24],
      roof: ['#b7c3e0', '#8d9cc4', '#7888b4'],
      roofDepths: [3, 8, 16],
      side: ['#c9d3e6', '#a7b4d6', '#8494be'],
      sideDepths: [3, 9, 17],
      deep: '#7888b4',
      joint: '#c2cce4',
      fleck: '#ffffff',
    }),
  ),
  isobars,
  ['#5c6b98', '#7181ad', '#8797c1', '#cfd8ea'],
  17,
)
const moor = holding(
  edged(
    earth({
      floor: ['#e8c9a0', '#c9c39a', '#a3ab91', '#7f978c'],
      floorDepths: [2, 6, 12, 20],
      roof: ['#a3ab91', '#6f8a86'],
      roofDepths: [2, 9],
      side: ['#c9c39a', '#8c9f90', '#6f8a86'],
      sideDepths: [2, 7, 14],
      deep: '#5f7a7a',
      joint: '#8c9f90',
      fleck: '#fff3bb',
    }),
  ),
  layers,
  ['#506a6e', '#62807d', '#8fa495', '#d8d3b0'],
  14,
)
const stage = holding(
  edged(
    masonry({
      face: '#4a70b4',
      light: '#6f94cf',
      rim: '#ed965b',
      mortar: '#4263a3',
      worn: '#4568aa',
      cap: ['#fff3bb', '#ed965b'],
      deep: '#4263a3',
      course: 16,
      brick: 32,
      fade: 90,
    }),
  ),
  seats,
  ['#3d5c9b', '#4668a8', '#6f94cf', '#b4c8e8'],
  9,
)

/** 1 rock, 2 the house of the Serial, 3 iron, 4 the Weather, 5 Nature, 6 the Quiz. */
export const materials = {
  1: places(frame, { usual: cellar, spot: ink, below: buried }),
  2: house,
  3: places(iron, { usual: calmIron }),
  4: cloud,
  5: moor,
  6: stage,
}
