import { retrace } from '../ground.js'
import { size, solid, veil, hidden } from '../tiles.js'

// A corner nobody has found yet must not show from outside. So the ground over it is painted from a page
// on which it is rock, with the lines, the rims and the growth that rock would have there.
const covered = veil | hidden
const made = new WeakMap()

const beside = ({ cols, rows }, i) => {
  const c = i % cols
  return [i - cols, i + cols, c ? i - 1 : -1, c + 1 < cols ? i + 1 : -1].filter(
    (n) => n >= 0 && n < cols * rows,
  )
}

/** Squares that look like rock while their corner is covered: also a gap between two covered ones. */
export function concealed({ cols, bits }, i) {
  const of = (n) => (bits[n] & covered) > 0
  if (of(i)) return true
  return !(bits[i] & solid) && ((of(i - 1) && of(i + 1)) || (of(i - cols) && of(i + cols)))
}

/** The page of a land as it looks to somebody who knows none of its hidden corners. */
export function sealed(land, page) {
  const { cols, rows, owner, changed } = page
  const known = made.get(page)
  if (known?.stamp === changed.length) return known.page
  const [bits, stuff, lean] = [page.bits.slice(), page.stuff.slice(), page.lean.slice()]
  const [floors, roofs] = [new Map(page.floors), new Map(page.roofs)]
  const now = { name: page.name, cols, rows, owner, changed, bits, stuff, lean, floors, roofs }
  const left = new Set()
  for (let i = 0; i < now.bits.length; i++) {
    if (page.bits[i] & solid || !concealed(page, i)) continue
    now.bits[i] = solid
    now.lean[i] = 0
    left.add(i)
  }
  const runs = []
  for (const i of left) {
    const [c, r] = [i % cols, Math.floor(i / cols)]
    const last = runs.at(-1)
    if (last?.[1] === r && last[2] === c) last[2]++
    else runs.push([c, r, c + 1, r + 1])
  }
  // It is of the kind of rock it touches, layer by layer from the outside.
  while (left.size) {
    const next = [...left].flatMap((i) => {
      const like = beside(now, i).find((n) => !left.has(n) && now.bits[n] & solid)
      return like === undefined ? [] : [[i, now.stuff[like]]]
    })
    if (!next.length) break
    for (const [i, kind] of next) {
      stuff[i] = kind
      left.delete(i)
    }
  }
  for (const run of runs) retrace(now, land.row0, land.natural, run)
  made.set(page, { stamp: changed.length, page: now })
  return now
}

// So many squares around a corner its rims, slopes and growth reach into the rock. The light on its edges may go
// deeper: a look says so in `reach`, in pixels.
const reach = 2
const areas = new WeakMap()

/** Every square that belongs to a corner, and how far it is from there: gaps in it and the rock around it too. */
function areaOf({ look, sheet }, corner) {
  const { cols, rows, bits, changed } = sheet
  const known = areas.get(corner)
  if (known?.stamp === changed.length) return known.area
  const far = Math.max(reach, Math.ceil((look?.reach ?? 0) / size))
  const area = new Map()
  for (const i of corner.cells) {
    const [c, r] = [i % cols, Math.floor(i / cols)]
    for (let y = Math.max(0, r - far); y <= Math.min(rows - 1, r + far); y++)
      for (let x = Math.max(0, c - far); x <= Math.min(cols - 1, c + far); x++) {
        const at = y * cols + x
        const away = Math.max(Math.abs(y - r), Math.abs(x - c))
        const rock = bits[at] & solid || (away < 2 && concealed(sheet, at))
        if (rock && away < (area.get(at) ?? Infinity)) area.set(at, away)
      }
  }
  areas.set(corner, { stamp: changed.length, area })
  return area
}

/**
 * The squares the cover of a corner lies over. The rock between it and one she has found belongs to the nearer
 * of them, and what is open beside it stays as it is.
 */
export function coverOf(land, corner) {
  const others = land.veils
    .filter((one) => one !== corner && one.open > 0)
    .map((one) => areaOf(land, one))
  const squares = []
  for (const [i, away] of areaOf(land, corner))
    if (!others.some((area) => area.get(i) <= away)) squares.push(i)
  return squares
}
