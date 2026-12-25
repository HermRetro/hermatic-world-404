import { size, colOf, rowOf, leftOf, topOf, hidden, solid } from '../tiles.js'

// The light on an edge reaches this far into the rock behind it.
const rim = 18
// And in a land with deep edges as many squares.
const deepest = 3

// Corners of a land that are covered until she walks into them, as sets of squares.
export function veilsOf(land, w) {
  const { bits, cols, rows } = land.sheet
  const seen = new Set()
  const veils = []
  for (let first = 0; first < bits.length; first++) {
    if (!(bits[first] & hidden) || seen.has(first)) continue
    const cells = new Set([first])
    for (const i of cells) {
      const c = i % cols
      for (const n of [c ? i - 1 : -1, c + 1 < cols ? i + 1 : -1, i - cols, i + cols])
        if (n >= 0 && n < cols * rows && bits[n] & hidden && !(bits[n] & solid)) cells.add(n)
    }
    for (const i of cells) seen.add(i)
    const id = 'veil:' + land.id + '/' + (first % cols) + ',' + Math.floor(first / cols)
    const found = w.found.has(id)
    veils.push({ id, cells, found, open: found ? 1 : 0 })
  }
  return veils
}

/**
 * What the cover of a hidden place lies over, as rectangles: its squares, and the edge of the rock around
 * them. What is open beside it stays as it is, with everything that stands there.
 */
export function coverOf(land, { cells }) {
  const { bits, cols, rows } = land.sheet
  const rects = []
  for (const i of cells) {
    const [c, r] = [i % cols, Math.floor(i / cols)]
    const [x, y] = [leftOf(land.col0 + c), topOf(land.row0 + r)]
    rects.push([x, y, size, size])
    for (const dr of [-1, 0, 1])
      for (const dc of [-1, 0, 1]) {
        const beside = c + dc >= 0 && c + dc < cols && r + dr >= 0 && r + dr < rows
        if (beside && !(bits[i + dr * cols + dc] & solid)) continue
        rects.push([
          dc < 0 ? x - rim : dc ? x + size : x,
          dr < 0 ? y - rim : dr ? y + size : y,
          dc ? rim : size,
          dr ? rim : size,
        ])
      }
  }
  return rects
}

/**
 * The rock farther around a hidden place, which its light may reach in a land with deep edges. This part of the
 * cover lies under everything that stands there, since nothing but the rock itself could tell of the place.
 */
export function rockAround(land, { cells }) {
  const { bits, cols, rows } = land.sheet
  const around = new Set()
  for (const i of cells) {
    const [c, r] = [i % cols, Math.floor(i / cols)]
    for (let row = Math.max(0, r - deepest); row <= Math.min(rows - 1, r + deepest); row++)
      for (let col = Math.max(0, c - deepest); col <= Math.min(cols - 1, c + deepest); col++)
        if (bits[row * cols + col] & solid) around.add(row * cols + col)
  }
  return [...around].map((i) => [
    leftOf(land.col0 + (i % cols)),
    topOf(land.row0 + Math.floor(i / cols)),
    size,
    size,
  ])
}

const indexAt = (land, x, y) => (rowOf(y) - land.row0) * land.sheet.cols + colOf(x) - land.col0

/** Hidden corners keep their contents to themselves until they are found. */
export function veils(w) {
  w.covered = (it) => {
    const { land } = it
    if (!land.sheet) return false
    const index = indexAt(land, it.x, it.y - 4)
    return land.veils.some((v) => v.open < 0.5 && v.cells.has(index))
  }
}

export function unveil(w, h) {
  const land = w.plane.landAt(h.x, h.y - 10)
  if (!land) return
  const index = indexAt(land, h.x, h.y - 10)
  for (const v of land.veils) {
    if (v.open < 1 && (v.found || v.cells.has(index))) {
      if (!v.found) {
        v.found = true
        w.found.add(v.id)
        w.event ??= 'secret'
        w.noise('secret', h.x, h.y)
      }
      v.open = Math.min(1, v.open + 1 / 40)
    }
  }
}
