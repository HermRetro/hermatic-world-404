import { size, colOf, rowOf, leftOf, topOf, hidden, solid } from '../tiles.js'

// The light on an edge reaches this far into the rock behind it.
const rim = 18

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

/** Squares that look like rock while their place is covered: also a gap between two covered ones. */
export function concealed({ cols, bits }, i) {
  const of = (j) => (bits[j] & hidden) > 0
  if (of(i)) return true
  return !(bits[i] & solid) && ((of(i - 1) && of(i + 1)) || (of(i - cols) && of(i + cols)))
}

// The squares a cover lies over, and how far each is from the hidden place: the place itself, gaps in it, and
// the rock around it as far as the light on its edges goes, which a look may say in `reach`.
function squaresOf({ look, sheet }, cells) {
  const { cols, rows, bits } = sheet
  const far = Math.ceil((look?.reach ?? rim) / size)
  const all = new Map()
  for (const i of cells)
    for (let r = -far; r <= far; r++)
      for (let c = -far; c <= far; c++) {
        const [col, row] = [(i % cols) + c, Math.floor(i / cols) + r]
        const at = row * cols + col
        const away = Math.max(Math.abs(r), Math.abs(c))
        if (col < 0 || col >= cols || row < 0 || row >= rows) continue
        if (!(bits[at] & solid) && !(away < 2 && concealed(sheet, at))) continue
        if (away < (all.get(at) ?? Infinity)) all.set(at, away)
      }
  return all
}

/**
 * What the cover of a hidden place lies over, as rectangles: its squares, and the rock around them. What is
 * open beside it stays as it is, with everything that stands there, and so does a place she has found.
 */
export function coverOf(land, veil) {
  for (const v of land.veils) v.hides ??= squaresOf(land, v.cells)
  const others = land.veils.filter((v) => v !== veil && v.open > 0)
  const rects = []
  for (const [i, away] of veil.hides) {
    // The rock between two places belongs to the nearer one.
    if (others.some((v) => v.hides.get(i) <= away)) continue
    const c = i % land.sheet.cols
    const r = Math.floor(i / land.sheet.cols)
    rects.push([leftOf(land.col0 + c), topOf(land.row0 + r), size, size])
  }
  return rects
}

const indexAt = (land, x, y) => (rowOf(y) - land.row0) * land.sheet.cols + colOf(x) - land.col0

/** Hidden corners keep their contents to themselves until they are found. */
export function veils(w) {
  w.covered = (it) => {
    const { land } = it
    if (!land.sheet) return false
    // What hangs has its place on the roof, and is itself below it.
    const places = [it.y - 4, it.hang ? it.y + 8 : it.y - 4].map((y) => indexAt(land, it.x, y))
    return land.veils.some((v) => v.open < 0.5 && places.some((index) => v.cells.has(index)))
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
