import { speck } from '../../kit/paint/raster.js'
import { brass, dim, ink, iron, piece, slab, today, wood } from './piece.js'

// The rooms under the lane.

// ---- Number 8

// Where the cupboards were made to measure. The next one has not been measured yet.
function workbench({ d, line }, w, h) {
  for (const u of [5, w - 12]) {
    d(ink, u - 1, h - 20, 9, 20)
    d(wood[1], u, h - 20, 7, 20)
    d(wood[2], u, h - 20, 2, 20)
  }
  d(ink, 5, h - 9, w - 12, 4)
  d(wood[1], 5, h - 8, w - 12, 2)
  slab({ d }, 1, h - 24, w - 2, 5, dim)
  // A plane and what it took off, and a saw on its nail.
  d(ink, 12, h - 32, 18, 8)
  d(wood[2], 13, h - 31, 16, 6)
  d(ink, 19, h - 35, 4, 4)
  for (let n = 0; n < 9; n++) d('#e69a63', 32 + n * 3, h - 26 - (n % 3), 3, 1)
  line(iron[3], w - 28, h - 17, w - 12, h - 11, 3)
  for (let n = 0; n < 14; n++) d('#c57351', 14 + n * 3, h - 1 - (n % 4 === 1 ? 1 : 0), 3, 2)
}

// ---- the inn

function hearth({ d }, w, h) {
  const mid = w / 2
  for (let y = 0; y < h; y++) {
    const up = h - y
    const half = up < 62 ? mid - 2 : Math.max(24, mid - 2 - Math.round((up - 62) * 0.55))
    d(ink, mid - half - 1, y, 2 * half + 2)
    const row = Math.floor(y / 9)
    for (let x = mid - half; x < mid + half; x++) {
      const k = Math.floor((x + (row % 2) * 8) / 17)
      const joint = y % 9 === 0 || (x + (row % 2) * 8) % 17 === 0
      const s = speck(k, row, 31)
      d(
        joint
          ? '#241d3d'
          : y % 9 === 1
            ? '#675d85'
            : ['#423b5f', '#4a4368', '#544c74'][Math.floor(s * 3)],
        x,
        y,
      )
    }
  }
  // The fireplace, black with years of suppers.
  for (let y = h - 46; y < h; y++) {
    const half = y < h - 36 ? 17 + Math.round(Math.sqrt(100 - (h - 36 - y) ** 2)) : 27
    d(ink, mid - half - 1, y, 2 * half + 2)
    d(y > h - 14 ? '#3a1f2e' : '#1a1226', mid - half, y, 2 * half)
  }
  d(ink, 0, h - 63, w, 8)
  d(wood[1], 1, h - 62, w - 2, 6)
  d(wood[2], 1, h - 62, w - 2, 3)
  for (const [n, u] of [8, 19, 27, 58, 68].entries()) {
    const tall = 7 + ((n * 5) % 6)
    d(ink, u - 1, h - 63 - tall, 7, tall)
    d(['#857a9f', '#b9743f', '#8a4a5b'][n % 3], u, h - 62 - tall, 5, tall - 1)
  }
}

// Laid for twelve. The chairs on the far side look over the table.
function table({ d }, w, h) {
  const board = h - 32
  for (let n = 0; n < 6; n++) {
    const x = 10 + n * 29
    for (const u of [0, 12]) {
      d(ink, x + u - 1, board - 17, 4, 48)
      d(dim[3], x + u, board - 16, 2, 46)
    }
    for (const v of [16, 11]) {
      d(ink, x, board - v - 1, 14, 5)
      d(dim[n % 2 ? 3 : 4], x, board - v, 14, 3)
    }
    d(ink, x - 1, board + 13, 16, 4)
    d(dim[4], x, board + 14, 14, 2)
  }
  for (const x of [22, w / 2, w - 24]) {
    d(ink, x - 3, board + 5, 7, 27)
    d(wood[1], x - 2, board + 5, 5, 26)
    d(wood[2], x - 2, board + 5, 1, 26)
    d(ink, x - 9, h - 5, 19, 5)
    d(wood[2], x - 8, h - 4, 17, 4)
  }
  // A cloth that was ironed for today.
  for (let u = 0; u < w; u++) {
    const v = 9 + Math.round(3 * Math.abs(Math.sin(u * 0.13)))
    d(ink, u, board + 5, 1, v + 1)
    d(u % 23 < 2 ? '#a9a0bd' : '#cfc5d2', u, board + 5, 1, v)
    if (u % 6 < 3) d('#8a4a5b', u, board + 3 + v, 1, 1)
  }
}

// Everybody's mug on a beam that hangs from the roof.
const mugs = ({ d }, w, h) => {
  for (const [u, from] of [
    [14, 0],
    [w - 14, 16],
  ]) {
    for (let v = from; v < h - 24; v += 4) {
      d(ink, u - 1, v, 3, 4)
      d(iron[3], u, v, 1, 3)
    }
    d(iron[2], u - 2, h - 26, 5, 10)
  }
  const top = h - 24
  d(ink, 0, top, w, 8)
  d(wood[1], 1, top + 1, w - 2, 5)
  d(wood[2], 1, top + 1, w - 2, 1)
  for (let n = 0; n < w / 15 - 1; n++) {
    const u = 8 + n * 15
    // One is missing. It is at the end of the table.
    d(brass[2], u + 2, top + 7, 1, 4)
    if (n === 4) continue
    d(ink, u - 2, top + 10, 10, 11)
    d(['#5d5680', '#5f7478', '#8a5236'][n % 3], u - 1, top + 11, 6, 9)
    d('#a9a0bd', u - 1, top + 11, 1, 8)
    d('#857a9f', u + 6, top + 13, 1, 4)
  }
}

// ---- the store of doors

// Doors that lie on each other: one sees their edges, and the handle of each.
const stack = (rows) => (b, w, h) => {
  const { d } = b
  const each = h / rows
  const tones = [wood[2], '#4d5a78', '#8a4a5b', '#5d5680', '#5f7478']
  for (let n = 0; n < rows; n++) {
    const y = Math.round(n * each)
    const [a, z] = n ? [Math.round(speck(n, w, 3) * 3), Math.round(speck(n, w, 4) * 3)] : [0, 0]
    d('#17142c', 0, y, w, each)
    d(tones[(n + rows + (w >> 4)) % 5], a, y + (n ? 1 : 0), w - a - z, each - (n ? 1 : 0))
    d(n ? '#8d82a6' : '#ffe9cf', a, y + (n ? 1 : 0), w - a - z, 1)
    d('#2a2140', a + 12, y + 2, 1, each - 2)
    d('#2a2140', w - z - 14, y + 2, 1, each - 2)
    const u = n % 2 ? a + 7 : w - z - 9
    d(brass[4], u, y + 3, 3, 2)
  }
}

export const deep = [
  // Number 8
  piece(97, 100, 78, 40, workbench, today),
  // The inn
  piece(150, 154, 76, 192, hearth),
  piece(126, 136, 76, 52, table),
  piece(137, 145, 70, 96, mugs, { layer: -3 }),
  // The store of doors
  piece(128, 130, 94, 16, stack(2)),
  piece(126, 130, 96, 32, stack(4)),
  piece(151, 154, 96, 32, stack(4)),
]
