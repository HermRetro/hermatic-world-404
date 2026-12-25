import { limb } from '../../kit/behind/marks.js'
import { speck } from '../../kit/paint/raster.js'
import { emit } from '../../../lighting/lights.js'

// What makes the rooms under the ground places of their own: a rail of hooks in the cloakroom, spoons and
// saucers under the roof where the small lights sleep, rails in the ghost train, and the flats of the hares.
// Columns and rows are those of the land.
const R = Math.round
const [left, top] = [-8400, -316]
const X = (col) => left + col * 16
const Y = (row) => top + row * 16
const ink = '#11172f'
const [wood, face, edge] = ['#4a4450', '#6d6262', '#c9b48c']
const brass = ['#694459', '#c57351', '#ffcc87']

/** A rail with hooks, and nothing on any of them. The last one is a little apart from the others. */
function cloakRail(b, x, y) {
  const long = 9 * 16 + 8
  // The post the room ends at.
  b.d(ink, X(102) - 5, Y(45), 7, 32)
  b.d(wood, X(102) - 4, Y(45), 5, 32)
  b.d(face, X(102) - 4, Y(45), 1, 32)
  b.d(ink, x - 6, y - 1, long, 9)
  b.d(wood, x - 5, y, long - 2, 7)
  b.d(face, x - 5, y, long - 2, 1)
  for (let n = 0; n < 8; n++) {
    const u = x + 4 + n * 17 + (n === 7 ? 10 : 0)
    b.d(ink, u - 1, y + 1, 4, 5)
    b.d(brass[1], u, y + 2, 2, 3)
    for (const [du, dv] of [
      [0, 5],
      [1, 7],
      [2, 8],
      [4, 8],
      [5, 6],
    ])
      b.d(dv > 7 ? brass[2] : brass[1], u + du, y + dv, 2, 2)
    // A number on a small plate over each.
    b.d(brass[0], u - 2, y - 9, 6, 5)
    b.d(brass[2], u - 1, y - 8 + (n % 3), 3 - (n % 2), 1)
  }
}

/** A cord with something at its end to lie down in. */
function bed(b, x, y, long, what) {
  b.d(ink, x - 1, y - 6, 3, long + 6)
  b.d(face, x, y - 6, 1, long + 6)
  const v = y + long
  if (what === 0) {
    // a spoon
    b.d(ink, x - 1, v, 3, 9)
    b.d(edge, x, v, 1, 8)
    b.disk(ink, x, v + 12, 5, 4)
    b.disk(face, x, v + 12, 4, 3)
    b.d(edge, x - 3, v + 10, 5, 1)
  } else if (what === 1) {
    // a saucer in three threads
    for (const side of [-1, 1]) b.line(face, x, v, x + side * 7, v + 8)
    b.d(ink, x - 9, v + 8, 19, 5)
    b.d('#3a6a70', x - 8, v + 8, 17, 2)
    b.d('#a9cfc4', x - 8, v + 8, 17, 1)
    b.d('#1d3d4a', x - 5, v + 10, 11, 2)
  } else {
    // a plain hook
    b.d(brass[1], x, v, 2, 5)
    b.d(brass[2], x + 1, v + 5, 4, 2)
    b.d(brass[1], x + 4, v + 2, 2, 3)
  }
}

// Under the roof of the cave they hang thick as washing, but not over the water, where the well comes down.
export const [bedsFrom, bedsTo] = [250, 263]
const roofOf = (col) => (col > 258 && col < 262 ? 43 : 42)

/** What hangs in one of the three places over a column, where whoever sleeps in it lies, or null. */
function bedOf(col, n) {
  if (speck(col, n, 71) > 0.93) return null
  const long = 6 + R(speck(col, n, 72) * 36)
  return { x: X(col) + 3 + n * 5, y: Y(roofOf(col)) + 2, long, what: R(speck(col, n, 73) * 2.98 - 0.49) }
}
export function bedAt(col, n) {
  const bed = bedOf(col, n)
  return bed && { x: bed.x, y: bed.y + bed.long + [10, 6, 4][bed.what] }
}
function beds(b) {
  for (let col = bedsFrom; col <= bedsTo; col++)
    for (const n of [0, 1, 2]) {
      const one = bedOf(col, n)
      if (one) bed(b, one.x, one.y, one.long, one.what)
    }
}

/** Rails on the floor of the ghost train. They stop at the edge of the drop, and go on where one lands. */
export function rails(b, s, k) {
  const [col, row] = [(s.x - 8 - left) / 16, (s.y - top) / 16]
  const inside = (col > 113 && col < 138 && row < 45) || (col > 109 && col < 138 && row > 54)
  if (s.is(0, -1, k.air) || row < 28 || !inside || s.open(0, 0) || !s.open(0, -1)) return
  if (col === 137 && row < 45) return
  for (let u = 0; u < 16; u++) {
    const y = s.floor(u)
    if ((s.col * 16 + u) % 9 < 5) {
      b.d(ink, s.x - 8 + u, y - 1, 1, 5)
      b.d(wood, s.x - 8 + u, y, 1, 3)
    }
    b.d(ink, s.x - 8 + u, y - 4, 1, 3)
    b.d(brass[1], s.x - 8 + u, y - 4, 1, 1)
  }
}
rails.along = 2

// ---- the hares

// A house of many floors in the peat beside the shaft, no room in it larger than a hat. `lit` is the lamp.
const flats = [
  { at: [342, 33], lit: true, has: 'table' },
  { at: [346, 36], has: 'bed' },
  { at: [350, 32], lit: true, has: 'shelf' },
  { at: [343, 40], has: 'shelf' },
  { at: [348, 42], lit: true, has: 'bed' },
  { at: [353, 39], lit: true, has: 'table' },
  { at: [342, 46], lit: true, has: 'bed' },
  { at: [347, 49], has: 'table' },
  { at: [352, 47], has: 'bed' },
  { at: [343, 53], lit: true, has: 'table' },
  { at: [350, 54], lit: true, has: 'shelf' },
]
const ways = [
  [0, 1],
  [1, 2],
  [1, 3],
  [3, 4],
  [4, 5],
  [2, 5],
  [4, 6],
  [6, 7],
  [7, 8],
  [8, 5],
  [7, 9],
  [9, 10],
]
// Small round doors into the shaft, by the flat they belong to.
const doors = [
  [0, 32],
  [3, 41],
  [6, 45],
  [9, 52],
]
const spot = (flat) => [X(flat.at[0]), Y(flat.at[1])]

const inFlat = {
  table(b, x, y) {
    b.d('#8d6f74', x - 5, y + 2, 10, 1)
    b.d('#5b4654', x - 4, y + 3, 1, 4)
    b.d('#5b4654', x + 3, y + 3, 1, 4)
    b.d('#c57351', x + 1, y, 3, 2)
    b.d('#6f8a5e', x + 4, y - 1, 2, 1)
  },
  bed(b, x, y) {
    b.d('#5b4654', x - 8, y + 4, 16, 3)
    b.d('#9f514b', x - 5, y + 2, 12, 3)
    b.d('#e2d79a', x - 8, y + 1, 4, 3)
  },
  shelf(b, x, y) {
    b.d('#8d6f74', x - 8, y - 1, 9, 1)
    for (const [u, tone] of [
      [-7, '#c57351'],
      [-4, '#6f8a5e'],
      [-1, '#ffcc87'],
    ])
      b.d(tone, x + u, y - 4, 2, 3)
    b.d('#5b4654', x + 3, y + 2, 5, 5)
  },
}

function hares(b) {
  for (const [n, tone] of ['#0b1024', '#2c2433'].entries()) {
    const grow = 1.5 - 1.5 * n
    for (const [from, to] of ways) {
      const [x, y] = spot(flats[from])
      const [u, v] = spot(flats[to])
      const bow = [(x + u) / 2 + (v - y) * 0.22, (y + v) / 2 + 6]
      limb(b, tone, [[x, y + 3, 4], [...bow, 3.5], [u, v + 3, 4]], grow) // prettier-ignore
    }
    for (const [flat, row] of doors) {
      const [x, y] = spot(flats[flat])
      limb(b, tone, [[X(338) + 9, Y(row) + 6, 5], [(X(339) + x) / 2, y + 6, 4], [x, y + 3, 4]], grow) // prettier-ignore
    }
  }
  for (const flat of flats) {
    const [x, y] = spot(flat)
    b.disk('#0b1024', x, y, 14, 10)
    b.disk(flat.lit ? '#4a3340' : '#2f2735', x, y, 12, 8)
    if (flat.lit) b.disk('#6d4a4a', x, y - 1, 7, 5)
    b.d('#1d1826', x - 9, y + 6, 19, 1)
    inFlat[flat.has](b, x, y)
    if (!flat.lit) continue
    b.d('#8d6f74', x + 5, y - 8, 1, 3)
    b.d('#ffcc87', x + 4, y - 5, 3, 3)
    b.d('#fff3bb', x + 5, y - 4, 1, 1)
  }
  // The round doors have a frame, one has a mat.
  for (const [n, row] of doors) {
    b.disk('#c9b48c', X(338) + 13, Y(row) + 6, 6)
    b.disk('#2c2433', X(338) + 13, Y(row) + 6, 4)
    if (n === 3) b.d('#9f514b', X(338) + 8, Y(row) + 13, 9, 2)
  }
}

/** The lamps of the hares, every frame. They are turned down one after the other, and up again. */
export function haresLight(ctx, { ox, oy, W, H, t, w }) {
  for (const [n, flat] of flats.entries()) {
    if (!flat.lit) continue
    const [x, y] = spot(flat)
    if (x < ox - 40 || x > ox + W + 40 || y < oy - 40 || y > oy + H + 40) continue
    const awake = w.reduced || speck(n, Math.floor(t / 9 + n * 0.37), 88) > 0.25
    emit(ctx, x + 5, y - 3, awake ? 42 : 20, '#ffb45e', awake ? 0.9 : 0.3)
  }
}

export const below = [
  { at: [88, 43], draw: (b, x, y) => cloakRail(b, x, y + 4) },
  { at: [345, 44], draw: hares },
  { at: [256, 42], draw: beds },
]
