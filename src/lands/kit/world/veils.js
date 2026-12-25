import { colOf, rowOf, hidden, solid } from '../tiles.js'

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
