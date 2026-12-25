import { retrace } from '../ground.js'
import { solid, veil, hidden } from '../tiles.js'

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
    if (!(now.bits[i] & covered) || now.bits[i] & solid) continue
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

// So far around a corner its rims, slopes and growth reach into the rock.
const reach = 2
const areas = new WeakMap()

/** The squares that are painted over while a corner is covered: its own, and the rock right around them. */
export function overlaid({ sheet }, corner) {
  const { cols, rows, bits, changed } = sheet
  const known = areas.get(corner)
  if (known?.stamp === changed.length) return known.squares
  const squares = new Set(corner.cells)
  for (const i of corner.cells) {
    const [c, r] = [i % cols, Math.floor(i / cols)]
    for (let y = Math.max(0, r - reach); y <= Math.min(rows - 1, r + reach); y++)
      for (let x = Math.max(0, c - reach); x <= Math.min(cols - 1, c + reach); x++)
        if (bits[y * cols + x] & solid) squares.add(y * cols + x)
  }
  areas.set(corner, { stamp: changed.length, squares })
  return squares
}
