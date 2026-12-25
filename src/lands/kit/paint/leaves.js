import { beyond } from '../../../lighting/air.js'
import { ripple } from '../ground.js'
import { air, colOf, rowOf, leftOf, solid, topOf } from '../tiles.js'
import { fringeOf } from './fringe.js'

// Which page of a land is painted where, and which painted cells a changed square concerns.

/**
 * What of a land lies in a view, as rectangles for each page that shows there: `[{ name, rects: [[x, y, w, h]] }]`
 * in world pixels. Eyes ask the same question as feet, for every pixel column of a square; only a strip that lies
 * between two edges of one square, narrower than it, is overlooked.
 */
export function leaves(w, land, view, old = false) {
  const pages = shown(w, land, view, old)
  // A piece past the edge shows the page that lies next to it.
  for (const part of fringeOf(land)) {
    const [x, y] = [Math.max(view.ox, part.left), Math.max(view.oy, part.top)]
    const [right, bottom] = [
      Math.min(view.ox + view.W, part.right),
      Math.min(view.oy + view.H, part.bottom),
    ]
    if (x >= right || y >= bottom) continue
    const inside = (n, from, to) => Math.max(from, Math.min(to - 1, n))
    const name = w.plane.showing(
      land,
      inside(x, land.left, land.right),
      inside(y, land.top, land.bottom),
      old,
    )
    const page = pages.find((one) => one.name === name)
    if (!page) pages.push({ name, rects: [] })
    ;(page ?? pages.at(-1)).rects.push([x, y, right - x, bottom - y])
  }
  return pages
}

/**
 * The same for what goes on around a land (`look.beyond`): everywhere the page that shows at the nearest edge.
 * @param {any} w
 * @param {any} land
 * @param {{ ox: number, oy: number, W: number, H: number }} view
 */
export function around(w, land, view) {
  const { left, top, right, bottom } = beyond(land)
  const pages = new Map()
  const add = (name, x0, y0, x1, y1) => {
    const [x, y] = [Math.max(view.ox, x0), Math.max(view.oy, y0)]
    const [wide, tall] = [Math.min(view.ox + view.W, x1) - x, Math.min(view.oy + view.H, y1) - y]
    if (wide <= 0 || tall <= 0) return
    if (!pages.has(name)) pages.set(name, [])
    pages.get(name).push([x, y, wide, tall])
  }
  // A line of pixels along the edge says it; the ends of the upper and lower one go on into the corners.
  const along = (edge, from, to) => {
    if (from >= to || view.oy >= to || view.oy + view.H <= from) return
    const ox = Math.max(land.left, Math.min(land.right - 1, view.ox))
    const line = { ox, oy: edge, W: Math.max(1, view.ox + view.W - ox), H: 1 }
    for (const { name, rects } of shown(w, land, line, false))
      for (const [x, , wide] of rects)
        add(name, x === land.left ? left : x, from, x + wide === land.right ? right : x + wide, to)
  }
  const beside = (edge, from, to) => {
    if (from >= to || view.ox >= to || view.ox + view.W <= from) return
    const line = { ox: edge, oy: view.oy, W: 1, H: view.H }
    for (const { name, rects } of shown(w, land, line, false))
      for (const [, y, , tall] of rects) add(name, from, y, to, y + tall)
  }
  along(land.top, top, land.top)
  along(land.bottom - 1, land.bottom, bottom)
  beside(land.left, left, land.left)
  beside(land.right - 1, land.right, right)
  return [...pages].map(([name, rects]) => ({ name, rects }))
}

function shown(w, land, { ox, oy, W, H }, old) {
  const x0 = Math.max(ox, land.left)
  const y0 = Math.max(oy, land.top)
  const x1 = Math.min(ox + W, land.right)
  const y1 = Math.min(oy + H, land.bottom)
  if (x0 >= x1 || y0 >= y1) return []
  const nameAt = (x, y) => w.plane.showing(land, x, y, old)
  if (!land.def.page) return [{ name: nameAt(x0, y0), rects: [[x0, y0, x1 - x0, y1 - y0]] }]

  // One row of squares, as runs of the same page.
  function across(y) {
    const runs = [{ name: nameAt(x0, y), x: x0 }]
    const look = (x) => {
      const name = nameAt(x, y)
      if (name !== runs.at(-1).name) runs.push({ name, x })
    }
    for (let x = x0; x < x1; x = leftOf(colOf(x) + 1)) {
      const end = Math.min(x1, leftOf(colOf(x) + 1)) - 1
      const { name } = runs.at(-1)
      if (nameAt(x, y) !== name || nameAt(end, y) !== name) for (let u = x; u <= end; u++) look(u)
    }
    return runs
  }

  const pages = new Map()
  let above = []
  for (let y = y0; y < y1; y = topOf(rowOf(y) + 1)) {
    const tall = Math.min(y1, topOf(rowOf(y) + 1)) - y
    const runs = across(y)
    const same =
      runs.length === above.length &&
      runs.every((run, n) => run.name === above[n].name && run.x === above[n].x)
    if (same) for (const { rect } of above) rect[3] += tall
    else {
      above = runs.map((run, n) => ({ ...run, rect: [run.x, y, (runs[n + 1]?.x ?? x1) - run.x, tall] }))
      for (const { name, rect } of above) {
        if (!pages.has(name)) pages.set(name, [])
        pages.get(name).push(rect)
      }
    }
  }
  return [...pages].map(([name, rects]) => ({ name, rects }))
}

/** The wall behind a place past the edge of a land, or null where the land ended in rock or open air. */
export function wallPast({ look, def, sheet, col0, row0 }, x, y) {
  const { bits, owner, cols, rows } = sheet
  const c = Math.max(0, Math.min(cols - 1, colOf(x) - col0))
  const r = Math.max(0, Math.min(rows - 1, rowOf(y) - row0))
  const i = r * cols + c
  return bits[i] & (solid | air) ? null : (look.backs?.[def.rooms[owner[i]]?.back] ?? look.back)
}

const looks = new WeakMap()
/** How a page looks: like its land, with whatever `look.pages[name]` says instead. */
export function lookOf({ look }, name) {
  const own = look.pages?.[name]
  if (!own) return look
  if (!looks.has(own)) looks.set(own, { ...look, ...own })
  return looks.get(own)
}

// Squares around a cell that matter for it: those its edges are measured by, and those its boards, ropes and roots
// ask how far it is to the next wall. Only its own squares and their neighbours change what somebody stands on.
const close = ripple + 3
function area(land, name, x, y, cell, wide) {
  const { passes = [] } = lookOf(land, name)
  const most = (what, usual) => Math.max(close, ...passes.map((pass) => 2 * (pass[what] ?? usual)))
  const [across, along] = wide ? [most('across', 5), most('along', 6)] : [1, 1]
  return [
    colOf(x) - land.col0 - across,
    rowOf(y) - land.row0 - along,
    colOf(x + cell - 1) - land.col0 + across + 1,
    rowOf(y + cell - 1) - land.row0 + along + 1,
  ]
}
const meet = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]

/**
 * What the squares written since `seen` mean for a painted cell: 'now' if it has to be painted before it is looked
 * at again, 'soon' if at most a shade or the end of a rope on it is different, or null.
 */
export function outdated(land, name, seen, x, y, cell) {
  const news = land.pages.get(name).changed.slice(seen)
  for (const wide of [false, true]) {
    const mine = area(land, name, x, y, cell, wide)
    if (news.some((one) => meet(one, mine))) return wide ? 'soon' : 'now'
  }
  return null
}

const alike = new WeakMap()
/** The first page of a land that is painted the same in a cell, so it need not be painted twice. */
export function twin(land, name, x, y, cell) {
  if (name === 'now' || land.look.pages?.[name]) return name
  let known = alike.get(land)
  const stamp = [...land.pages.values()].reduce((sum, page) => sum + page.changed.length, 0)
  if (known?.stamp !== stamp) alike.set(land, (known = { stamp, names: new Map() }))
  const key = name + ' ' + x + ',' + y
  if (!known.names.has(key)) known.names.set(key, first(land, name, area(land, name, x, y, cell, true)))
  return known.names.get(key)
}

function first(land, name, squares) {
  const [c0, r0, c1, r1] = squares
  const page = land.pages.get(name)
  const { cols, rows } = page
  const [left, right] = [Math.max(0, c0), Math.min(cols, c1)]
  for (const other of land.pages.values()) {
    if (other === page) return name
    if (land.look.pages?.[other.name]) continue
    let same = true
    for (let r = Math.max(0, r0); same && r < Math.min(rows, r1); r++)
      for (let i = r * cols + left; same && i < r * cols + right; i++)
        same =
          page.bits[i] === other.bits[i] &&
          page.stuff[i] === other.stuff[i] &&
          page.lean[i] === other.lean[i]
    if (same) return other.name
  }
  return name
}

/** Where a land's ground is painted: in the land, and past it where `look.beyond` says that its rock goes on. */
const extent = (land) => (land.look?.beyond?.rock ? beyond(land) : land)

/** All of it: the land with what goes on around it first, then the single pieces past its edge. */
export const grounds = (land) => [extent(land), ...fringeOf(land)]

/**
 * Calls `visit(x, y)` for the cells that touch a rectangle and lie where the land's ground is painted.
 * @param {any} land
 * @param {number[]} rect
 * @param {number} cell
 * @param {(x: number, y: number) => void} visit
 */
export function cellsIn(land, rect, cell, visit) {
  const [left, top, wide, tall] = rect
  const shift = topOf(0)
  const own = grounds(land)
  for (let y = Math.floor((top - shift) / cell) * cell + shift; y < top + tall; y += cell)
    for (let x = Math.floor(left / cell) * cell; x < left + wide; x += cell)
      if (
        own.some(
          (part) => x + cell > part.left && x < part.right && y + cell > part.top && y < part.bottom,
        )
      )
        visit(x, y)
}

/**
 * Copies a square piece of an image, or as much of it as lies inside a rectangle.
 * @param {number[]} rect
 */
export function lay(ctx, image, x, y, cell, rect, fromX = 0, fromY = 0) {
  const [left, top, wide, tall] = rect
  const u = Math.max(0, left - x)
  const v = Math.max(0, top - y)
  const w = Math.min(cell, left + wide - x) - u
  const h = Math.min(cell, top + tall - y) - v
  if (w > 0 && h > 0) ctx.drawImage(image, fromX + u, fromY + v, w, h, x + u, y + v, w, h)
}
