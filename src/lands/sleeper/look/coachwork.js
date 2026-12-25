import { drift, speck, tint } from '../../kit/paint/raster.js'
import { carriageAt, colAt, rowAt } from './places.js'

// The body of the train, cut open: tin roofs that are wet, painted walls, floors of walnut on an iron frame,
// four hundred cases, a yellow house.
const paints = (list) =>
  Object.fromEntries(Object.entries(list).map(([name, tones]) => [name, tones.map((one) => tint(one))]))
const mod = (n, m) => ((n % m) + m) % m

const ink = tint('#11172f')

// Outline, light edge, face, groove, foot.
const body = paints({
  van: ['#ed965b', '#8a4650', '#6d3945', '#43253a'],
  third: ['#d4825f', '#7a4260', '#5a3158', '#38203f'],
  cold: ['#f0f6ee', '#a9d3d8', '#7fb6c6', '#3f7f97'],
  mail: ['#ed965b', '#a45658', '#84414f', '#4b2a3d'],
  lane: ['#fff3bb', '#ffcc87', '#ed965b', '#a85c50'],
  dining: ['#ffcc87', '#a5643c', '#7c4650', '#4b2a3d'],
  sleeping: ['#c9a0a8', '#555073', '#3f3a62', '#292747'],
  baggage: ['#d4825f', '#7c4650', '#5c344a', '#3a2233'],
  works: ['#c9e0b8', '#4f8a78', '#2f6b5f', '#1f4648'],
  engine: ['#a9b4c4', '#454f78', '#303a63', '#1d2547'],
  gangway: ['#d4825f', '#7a4260', '#41234b', '#2a1830'],
})

/** The walls of the carriages: upright boards between two mouldings. */
export const coachwork = {
  soft: false,
  deep: '#191a35',
  tone(x, y, up, down, across) {
    const [col, row] = [colAt(x), rowAt(y)]
    if (col >= 171 && col <= 188 && row <= 24) return tiles(x, y, up, down)
    // The corners of a roof are built of the same tin as the rest of it.
    if (row < 23) return tinwork.tone(x, y, up, down, across)
    const c = body[carriageAt(col)]
    const edge = Math.min(up, across)
    if (edge === 0 || down === 0) return ink
    if (up < 3) return c[0]
    if (across < 3) return c[across === 1 ? 0 : 1]
    if (down < 4) return c[down === 3 ? 1 : 3]
    const u = mod(x, 8)
    if (u === 0) return c[3]
    if (u === 1) return c[1]
    return drift(x * 0.2, y * 0.05, 4) > 0.72 ? c[3] : c[2]
  },
}

const clay = ['#d4825f', '#b0564e', '#8a4148', '#5c2f42', '#ffcc87'].map((one) => tint(one))
function tiles(x, y, up, down) {
  if (up < 2) return up ? clay[0] : clay[4]
  if (down < 2) return ink
  const row = Math.floor(y / 7)
  const v = mod(y, 7)
  const u = mod(x + (row % 2) * 5, 10)
  if (v === 6 || (v > 3 && (u === 0 || u === 9))) return clay[3]
  if (v === 0) return clay[0]
  return speck(Math.floor((x + (row % 2) * 5) / 10), row, 5) > 0.75 ? clay[2] : clay[1]
}

// ---- Roofs, the boiler, and the rails, which are all of iron

const tin = ['#8993ae', '#4d5a86', '#303a63', '#1d2547', '#11172f', '#c57351'].map((one) => tint(one))
const glasshouse = ['#c9e0b8', '#2f6b5f', '#1f4648'].map((one) => tint(one))
const snow = ['#ffffff', '#f0f6ee', '#a9d3d8', '#7fb6c6'].map((one) => tint(one))

export const tinwork = {
  soft: false,
  deep: '#11172f',
  tone(x, y, up, down, across) {
    const [col, row] = [colAt(x), rowAt(y)]
    if (row >= 38) return up < 1 ? tin[0] : tin[4]
    if (col >= 370 && row >= 17 && (row >= 25 || col >= 386))
      return iron(x, y, up, down, across, col, row)
    const name = carriageAt(col)
    if (up === 0) return name === 'cold' ? snow[0] : tin[0]
    if (name === 'cold' && up < 5 + 3 * drift(x * 0.06, 1, 7)) return snow[up < 3 ? 1 : 2]
    if (down === 0) return ink
    if (down < 3) return name === 'works' ? glasshouse[0] : body[name][0]
    if (down < 10) return down === 9 ? ink : body[name][down === 3 ? 1 : 2]
    if (across === 0) return ink
    // Sheets with a raised seam, and rain lying on them.
    const u = mod(x, 24)
    if (u === 0) return tin[4]
    if (u === 1) return tin[1]
    if (up < 3) return tin[1]
    if (name === 'works') return glasshouse[u > 12 ? 2 : 1]
    return drift(x * 0.05, y * 0.3, 8) > 0.62 ? tin[3] : tin[2]
  },
}

function iron(x, y, up, down, across, col, row) {
  const edge = Math.min(up, across, down)
  if (edge === 0) return up === 0 ? tin[0] : tin[4]
  if (row < 25) {
    // The funnel, with a brass lip.
    if (row < 18) return body.dining[y % 5 < 1 ? 3 : across < 5 ? 0 : 1]
    return across < 3 ? tin[1] : mod(y, 22) < 2 ? tin[4] : tin[across > 20 ? 3 : 2]
  }
  if (up < 3) return tin[1]
  const u = mod(x, 48)
  // Brass bands round the boiler, and the fall of light on its upper side.
  if (u < 5) return body.dining[u === 0 ? 0 : u < 3 ? 1 : 3]
  if (mod(x, 12) === 0 && mod(y, 16) === 6) return tin[1]
  const n = y + 1836 + 5 * drift(x * 0.02, y * 0.2, 6)
  return tin[n < 16 ? 1 : n < 44 ? 2 : n < 90 ? 3 : 4]
}

// ---- Floors

const wood = ['#ffcc87', '#a85c50', '#7c4650', '#5c344a', '#3a2233'].map((one) => tint(one))
// Light rim, face, and shade of the iron frame below; where somebody has painted it, it has their colour.
const frames = paints({
  van: ['#7a5a78', '#3f3358', '#2b2444'],
  third: ['#7a5a88', '#403060', '#2c2247'],
  cold: ['#a9d3d8', '#3f7f97', '#24476b'],
  mail: ['#a45658', '#5c344a', '#3a2240'],
  lane: ['#a9b27a', '#5c3f44', '#3a2838'],
  dining: ['#d4825f', '#5a3040', '#3c2036'],
  sleeping: ['#7a78a8', '#353262', '#232148'],
  baggage: ['#a5743c', '#4b3040', '#322034'],
  works: ['#7fb08a', '#285a58', '#1a3d42'],
  engine: ['#8993ae', '#303a63', '#1d2547'],
  gangway: ['#4d5a86', '#303a63', '#1d2547'],
})
const frost = ['#f0f6ee', '#a9d3d8', '#7fb6c6', '#2f7f97', '#24476b'].map((one) => tint(one))

export const floors = {
  soft: false,
  deep: '#21162a',
  tone(x, y, _, down) {
    // Counted from the floor itself: cases and boxes standing on it are one body with it.
    const up = y + 1692
    const c = carriageAt(colAt(x)) === 'cold' ? frost : wood
    if (up < 2) return c[up]
    if (up < 9)
      return mod(x + 13 * Math.floor(x / 90), 45) === 0
        ? ink
        : up === 8
          ? c[4]
          : c[drift(x * 0.08, y, 3) > 0.6 ? 3 : 2]
    // The frame underneath.
    if (up < 11 || down === 0) return ink
    const frame = frames[carriageAt(colAt(x))]
    if (up === 11) return frame[0]
    if (down < 3) return frame[2]
    const u = mod(x, 32)
    if (u === 0) return ink
    return (u === 6 || u === 26) && up === 18 ? frame[0] : frame[u < 3 ? 1 : 2]
  },
}

// ---- Luggage

const leather = [
  ['#d4825f', '#a85c50', '#7c4650', '#4b2a3d'],
  ['#c57351', '#8a4650', '#66344a', '#3a2233'],
  ['#a08090', '#7a4260', '#563050', '#321d3a'],
  ['#e0b070', '#a5743c', '#7c5040', '#4b2a3d'],
  ['#7fa0a0', '#4a6a72', '#34495c', '#202a44'],
  ['#d08a70', '#a45658', '#7a3a4c', '#43253a'],
].map((list) => list.map((one) => tint(one)))
const lock = tint('#ffcc87')

/** Cases of all sizes, one on the other. */
export const luggage = {
  soft: false,
  deep: '#191a35',
  tone(x, y, up, down, across) {
    const row = Math.floor((y - 4) / 24)
    const v = mod(y - 4, 24)
    const long = 46 + Math.floor(20 * speck(row, 3, 11))
    const from = Math.floor(speck(row, 5, 12) * long)
    const n = Math.floor((x + from) / long)
    let u = mod(x + from, long)
    let wide = long
    let which = speck(n, row, 13)
    // Some are two small ones side by side.
    if (which > 0.7) {
      wide = long >> 1
      if (u >= wide) {
        u -= wide
        which = speck(n, row, 14)
        wide = long - wide
      } else which = speck(n, row, 15)
    }
    const c = leather[Math.floor(which * 5.99)]
    if (up === 0 && down > 3) return lock
    if (up < 3) return c[0]
    if (u === 0 || v === 23) return ink
    // Deep in the heap only the edges catch light.
    const buried = Math.min(up, down, across) > 40
    if (v === 0 || u === 1) return buried ? c[2] : c[0]
    if (v < 3) return buried ? c[3] : c[1]
    const strap = Math.floor(wide / 4)
    if (Math.abs(u - strap) < 2 || Math.abs(u - wide + strap) < 2)
      return v > 9 && v < 13 ? (buried ? c[1] : lock) : c[3]
    if (v === 11) return c[3]
    if (v > 7 && v < 11 && Math.abs(u - wide / 2) < 5) return buried ? c[3] : c[0]
    return buried ? c[3] : c[drift(x * 0.1, y * 0.1, 16) > 0.6 ? 1 : 2]
  },
}
