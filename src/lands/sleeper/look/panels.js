import { drift, tint } from '../../kit/paint/raster.js'
import { carriageAt, colAt, isCorner, rowAt } from './places.js'

// Behind the seats: paper above, panels below, and a rail between them. Close tones, so that whatever stands
// before it can be read.
const mod = (n, m) => ((n % m) + m) % m
const pal = (...list) => list.map((one) => tint(one))

const stripes = (x) => (mod(x, 16) < 2 ? 1 : mod(x, 16) === 8 ? 2 : 0)
const diamonds = (x, y) => {
  const [u, v] = [Math.abs(mod(x, 20) - 10), Math.abs(mod(y, 20) - 10)]
  return u + v === 10 ? 2 : u + v < 3 ? 1 : 0
}
const boards = (x) => (mod(x, 12) === 0 ? 3 : mod(x, 12) === 1 ? 1 : 0)
const buttons = (x, y) => {
  const [u, v] = [mod(x + (Math.floor(y / 12) % 2) * 9, 18), mod(y, 12)]
  return u === 9 && v === 5 ? 2 : Math.abs(u - 9) === Math.abs(v - 5) + 3 ? 1 : 0
}
const slabs = (x, y) => (mod(y, 24) === 0 || mod(x + (Math.floor(y / 24) % 2) * 20, 40) === 0 ? 3 : 0)
const plates = (x, y) =>
  mod(x, 40) === 0 || mod(y, 32) === 0 ? 3 : mod(x, 40) === 4 && mod(y, 32) === 4 ? 2 : 0

// Paper, its pattern in two tones, joints; then the same for the panels.
const rooms = {
  van: [
    pal('#3a2136', '#44283d', '#5a3345', '#29182b'),
    stripes,
    pal('#4b2a3d', '#5c344a', '#6d3945', '#2f1b30'),
  ],
  third: [
    pal('#33203f', '#3d284a', '#523357', '#251730'),
    diamonds,
    pal('#41234b', '#4e2c52', '#5a3158', '#2a1830'),
  ],
  cold: [
    pal('#1d3f5e', '#24476b', '#2f5a7c', '#152c48'),
    slabs,
    pal('#1a3854', '#24476b', '#2f6080', '#12263f'),
  ],
  mail: [
    pal('#3a2740', '#452c48', '#5c3a50', '#281a30'),
    boards,
    pal('#3a2233', '#4b2a3d', '#5c344a', '#21162a'),
  ],
  lane: [
    pal('#8a5048', '#96594c', '#a86a54', '#6d3f44'),
    stripes,
    pal('#7c4650', '#8a5050', '#a85c50', '#5c344a'),
  ],
  dining: [
    pal('#4b2540', '#56304a', '#7a4250', '#351a32'),
    diamonds,
    pal('#5c344a', '#6d3f48', '#7c4650', '#3a2233'),
  ],
  sleeping: [
    pal('#282448', '#302b55', '#443d6b', '#1c1a38'),
    buttons,
    pal('#2f2540', '#3a2c4c', '#4e3a5c', '#1f1a34'),
  ],
  baggage: [
    pal('#2f2236', '#39283e', '#4b3346', '#20182b'),
    boards,
    pal('#33202f', '#3f2838', '#523344', '#20182b'),
  ],
  works: [
    pal('#1f3f48', '#27494f', '#3a6460', '#163038'),
    boards,
    pal('#24403f', '#2f4f4a', '#3f6a5a', '#182e34'),
  ],
  engine: [
    pal('#20264a', '#292f55', '#3a4270', '#171c38'),
    plates,
    pal('#241f3c', '#2f2848', '#41365c', '#191a35'),
  ],
  gangway: [
    pal('#2a1830', '#331d3a', '#41234b', '#1f1228'),
    (x) => (mod(x, 8) < 2 ? 3 : mod(x, 8) === 3 ? 2 : 0),
    pal('#2a1830', '#331d3a', '#41234b', '#1f1228'),
  ],
}
const rail = pal('#c57351', '#7c4650')
const night = pal('#141430', '#1b1838')
const quilt = pal('#4b2a4a', '#5a3158', '#8a4650', '#3a2140')
const attic = pal('#5c3a44', '#66424a', '#7c5250', '#452a3a')
const tiny = pal('#4b3040', '#573848', '#6d4650', '#352234')

export const panels = {
  tone(x, y, gap) {
    const [col, row] = [colAt(x), rowAt(y)]
    if (isCorner(col, row)) return 0
    const name = carriageAt(col)
    const shade = gap < 5 || (gap < 12 && drift(x * 0.08, y * 0.08, 2) > gap / 14)
    if (col >= 376 && col <= 391 && row >= 28) return quilt[shade ? 3 : diamonds(x, y)]
    if (name === 'lane' && row < 28) return attic[shade ? 3 : boards(x)]
    if (col >= 288 && col <= 297 && row < 28) return tiny[shade ? 3 : boards(x)]
    if (row > 35) return night[drift(x * 0.05, y * 0.05, 1) > 0.5 ? 1 : 0]
    const [paper, pattern, low] = rooms[name]
    // The rail runs at the height of a hand, two and a half squares over every carriage floor.
    const up = 34 * 16 - 2236 - y
    if (name !== 'gangway' && name !== 'cold' && up >= 38 && up < 41) return rail[up === 40 ? 0 : 1]
    const c = up < 38 ? low : paper
    if (shade) return c[3]
    return c[up < 38 ? (name === 'gangway' ? pattern(x, y) : boards(x)) : pattern(x, y)]
  },
}
