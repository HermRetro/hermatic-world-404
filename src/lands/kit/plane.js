import { contours, retrace } from './ground.js'
import {
  size,
  copyOf,
  solid,
  ledge,
  water,
  climb,
  thorn,
  air,
  nothing,
  rewrite,
  colOf,
  rowOf,
  leftOf,
  topOf,
} from './tiles.js'

/**
 * What lies around the lands: `filled` and `sky` as for their own ground, `boards` hold only from
 * above, and `ledge` names the ground at a height.
 * @typedef {{
 *   filled(x: number, from: number, to: number): boolean,
 *   sky(x: number, y: number): boolean,
 *   boards(x: number, y: number): boolean,
 *   ledge(x: number, y: number): any,
 * }} Outside
 */

// What nobody has drawn is rock.
/** @type {Outside} */
const nowhere = { filled: () => true, sky: () => false, boards: () => false, ledge: () => null }

/** The square of a land at a column and row of the shared grid, or -1 where none of its rooms lies. */
export function squareAt({ sheet, col0, row0 }, col, row) {
  const c = col - col0
  const r = row - row0
  if (c < 0 || c >= sheet.cols || r < 0 || r >= sheet.rows) return -1
  const i = r * sheet.cols + c
  return sheet.owner[i] < 0 ? -1 : i
}

/** Whether square `i` of a page is filled anywhere between two heights, `u` pixels from its left side. */
export function fills({ cols, rows, bits, lean, floors, roofs }, i, top, u, from, to) {
  const bottom = top + size
  if (bits[i] & solid) {
    const a = floors.get(i)?.[u] ?? top
    const b = roofs.get(i)?.[u] ?? bottom
    return Math.max(from, a) < Math.min(to, b)
  }
  if (lean[i]) {
    const a = floors.get(i)?.[u] ?? (lean[i] > 0 ? bottom - u : top + u + 1)
    if (Math.max(from, a) < Math.min(to, bottom)) return true
  }
  // A smoothed line can rise a little out of its own square.
  const mound = i + cols < rows * cols ? floors.get(i + cols)?.[u] : undefined
  if (mound !== undefined && mound < bottom && Math.max(from, mound) < to) return true
  const lip = i >= cols ? roofs.get(i - cols)?.[u] : undefined
  return lip !== undefined && lip > top && from < Math.min(to, lip)
}

// Whether no slope and no smoothed line passes through a square.
const cornered = ({ cols, lean, floors, roofs }, i) =>
  !lean[i] && !floors.has(i) && !roofs.has(i) && !floors.has(i + cols) && !roofs.has(i - cols)

/** Whether square `i` is rock anywhere on page `b` where it was open on page `a`. */
export function closes(a, b, i) {
  if (a === b) return false
  const [was, is] = [a.bits[i] & solid, b.bits[i] & solid]
  if (is && !was && !a.lean[i]) return true
  if (cornered(a, i) && cornered(b, i)) return false
  for (let u = 0; u < size; u++)
    for (let v = 0; v < size; v++)
      if (fills(b, i, 0, u, v, v + 1) && !fills(a, i, 0, u, v, v + 1)) return true
  return false
}

/**
 * Every loaded land lies in one plane, so a walk from one to the next is only
 * a walk. Pixels are the unit of collision: the painted edge and the edge she
 * stands on come from the same lines. Wherever no land has a room lies what is
 * `outside`: the old trails, with the sky above them and the rock below.
 *
 * A land may have several pages lying on top of each other. Which of them counts is asked for every pixel
 * column of every square, by feet and eyes alike. `old` says whether the asker looks through the handheld.
 */
export function plane(w, outside = nowhere) {
  const lands = []
  // Those with squares that say nothing lie on top, because there is something below them.
  const pierced = new Set()
  // Pages whose lines nobody has needed so far.
  const waiting = []
  let last = null

  function outline(page, row0, natural) {
    const draw = () => {
      const { floors, roofs } = contours(page, row0, natural)
      Object.defineProperty(page, 'floors', { value: floors })
      Object.defineProperty(page, 'roofs', { value: roofs })
    }
    for (const which of ['floors', 'roofs'])
      Object.defineProperty(page, which, {
        configurable: true,
        get() {
          draw()
          return page[which]
        },
      })
    waiting.push(page)
  }

  function lay(land, natural) {
    land.natural = natural
    for (const page of land.pages.values()) {
      page.changed = []
      outline(page, land.row0, natural)
      if (page.stuff.includes(nothing)) pierced.add(land)
    }
    lands.push(land)
  }

  /** Draws the lines of one page ahead of need, so that a land with many pages is no burden to any single step. */
  function ripen() {
    waiting.pop()?.floors
  }

  // Squares are asked at half their height, so everybody gets the same answer for the whole of them.
  function showing(land, x, y, old) {
    const { def, held, pages } = land
    const row = rowOf(y)
    let name = 'now'
    if (def.page) {
      const kept = held.size
        ? held.get((row - land.row0) * land.sheet.cols + colOf(x) - land.col0)
        : null
      name = kept ?? def.page(x, topOf(row) + size / 2, w, land) ?? 'now'
    }
    if (!old) return name
    return def.behind ? def.behind(name, w, land) : pages?.has('then') ? 'then' : name
  }

  function pageOf(land, name) {
    const page = land.pages.get(name)
    if (!page) throw Error(land.id + ' shows a page nobody has drawn: ' + name)
    return page
  }

  // The page that answers for a square, or null outside. `name` asks for a page whether it shows or not.
  // Afterwards `last` is its land and `square` the place in it.
  let square = -1
  function leaf(col, row, px, old, name) {
    for (const land of pierced) {
      const page = pageIn(land, col, row, px, old, name)
      if (!page) continue
      last = land
      return page
    }
    const page = last && pageIn(last, col, row, px, old, name)
    if (page) return page
    for (const land of lands) {
      const other = land === last ? null : pageIn(land, col, row, px, old, name)
      if (!other) continue
      last = land
      return other
    }
    return null
  }
  function pageIn(land, col, row, px, old, name) {
    square = squareAt(land, col, row)
    if (square < 0) return null
    const page = pageOf(land, name && land.pages.has(name) ? name : showing(land, px, topOf(row), old))
    return page.stuff[square] === nothing ? null : page
  }

  function bitsAt(col, row, old = false, px = leftOf(col) + size / 2) {
    const page = leaf(col, row, px, old)
    if (page) return page.bits[square]
    const y = topOf(row) + size / 2
    return outside.filled(px, y - 1, y + 1) ? solid : outside.sky(px, y) ? air : 0
  }

  // Is there any ground in this pixel column between two heights?
  function filled(px, from, to, old = false, name = undefined) {
    const col = colOf(px)
    const u = px - leftOf(col)
    const end = rowOf(to - 1)
    for (let row = rowOf(from); row <= end; row++) {
      const top = topOf(row)
      const page = leaf(col, row, px, old, name)
      if (
        page
          ? fills(page, square, top, u, from, to)
          : outside.filled(px, Math.max(from, top), Math.min(to, top + size))
      )
        return true
    }
    return false
  }

  /** Writes squares and draws their lines anew. Returns the area and a way back, or null if nothing differs. */
  function write(land, page, at, map) {
    const change = rewrite(page, at, map, land.id + ' ' + page.name + ' at ' + at)
    if (!change) return null
    const { area, undo } = change
    if (!page.first) undo((page.first = copyOf(page)))
    const again = () => retrace(page, land.row0, land.natural, area)
    again()
    page.changed.push(area)
    if (page.stuff.includes(nothing)) pierced.add(land)
    return {
      area,
      undo() {
        undo()
        again()
        page.changed.pop()
      },
    }
  }

  /** All squares of a land as its rooms drew them. */
  function restore(land) {
    let changed = false
    for (const page of land.pages.values()) {
      if (!page.first) continue
      for (const what of ['bits', 'stuff', 'lean']) page[what].set(page.first[what])
      const all = [0, 0, page.cols, page.rows]
      retrace(page, land.row0, land.natural, all)
      page.changed.push(all)
      page.first = null
      changed = true
    }
    return changed
  }

  const landAt = (x, y, old) => (leaf(colOf(x), rowOf(y), Math.floor(x), old) ? last : null)
  const has = (px, py, bit, old) => (bitsAt(colOf(px), rowOf(py), old, Math.floor(px)) & bit) > 0
  return {
    lands,
    lay,
    ripen,
    write,
    restore,
    showing,
    /** The name of the page at a place, or null where no land has a room. */
    pageAt: (x, y, old = false) => leaf(colOf(x), rowOf(y), Math.floor(x), old)?.name ?? null,
    landAt,
    bitsAt,
    filled,
    /** What the ground is made of there: the number of its material, 0 outside. */
    stuffAt: (x, y, old = false) => leaf(colOf(x), rowOf(y), Math.floor(x), old)?.stuff[square] ?? 0,
    // Boards hold her only from above, at the very top of their square.
    boards: (px, y, old) =>
      landAt(px, y, old) ? topOf(rowOf(y)) === y && has(px, y, ledge, old) : outside.boards(px, y),
    // The part of an old trail at this height, or null in the lands.
    ledge: (px, y, old) => (landAt(px, y, old) ? null : outside.ledge(px, y)),
    wet: (px, py, old) => has(px, py, water, old),
    sharp: (px, py, old) => has(px, py, thorn, old),
    rope: (px, py, old) => has(px, py, climb, old),
  }
}
