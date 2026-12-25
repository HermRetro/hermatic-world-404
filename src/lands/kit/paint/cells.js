import { across, reaching } from './borders.js'
import { sitting, cell } from './ground.js'
import { cellsIn, lay, outdated, twin } from './leaves.js'
import { ahead, goOn } from './patience.js'
import { squares } from './squares.js'

// Painted ground is kept a little way around the camera. New cells are painted ahead of her, a few
// milliseconds a frame. What has not been painted yet when it comes into sight, because she was somewhere else a
// moment ago, shows in plain squares until it is. Every page has its own, so a border that moves or a page that
// turns only copies other parts of what is painted already.
const most = 120
// So many frames ahead it looks for cells in the direction she goes, and at most so many pixels.
const foresight = 45
const farthest = 2 * cell
// Where the camera moved farther than this in one frame it was set down somewhere else.
const leap = 64
const reach = (moved) =>
  Math.abs(moved) > leap ? 0 : Math.max(-farthest, Math.min(farthest, Math.round(moved * foresight)))

// Lands are told apart by themselves and not by their names: in a new game the same land is another one.
const numbers = new WeakMap()
let known = 0
const numberOf = (land) => {
  if (!numbers.has(land)) numbers.set(land, ++known)
  return numbers.get(land)
}

// A neighbour this near is in the picture of a cell.
const close = 64
/** Whether somebody has come or gone beside a cell since it was begun, or has changed something there. */
function beyondOf(land, { near: seen }, near, x, y) {
  if (seen.length !== near.length || seen.some(([border], n) => border !== near[n])) return 'now'
  for (const one of seen) {
    const other = across(one[0], land)
    const { length } = other.sheet.changed
    if (one[1] >= length) continue
    const when = outdated(other, 'now', one[1], x, y, cell)
    if (when) return when
    one[1] = length
  }
  return null
}

export function painted() {
  const cache = new Map()
  // What this frame has asked for and is not done, the most urgent first.
  let asked = []
  let frame = 0
  let last = null

  function want(land, wanted, x, y, cover = false) {
    const name = twin(land, wanted, x, y, cell)
    const key = [numberOf(land), name, cover, x, y].join(' ')
    const { length } = land.pages.get(name).changed
    let entry = cache.get(key)
    const near = reaching(land, x, y, x + cell, y + cell, () => close)
    // Until it is done the old picture stays.
    const start = (urgent) =>
      Object.assign(entry, {
        job: sitting(land, x, y, { page: name, cover }),
        urgent,
        seen: length,
        near: near.map((border) => [border, across(border, land).sheet.changed.length]),
      })
    if (!entry) {
      cache.set(key, (entry = { image: null, plain: null }))
      start(true)
    } else if (entry.seen < length && !(entry.job && entry.urgent)) {
      // Ground that changes all the time is painted to its end before it is begun anew.
      const when = outdated(land, name, entry.seen, x, y, cell)
      if (when) start(when === 'now')
      else entry.seen = length
    }
    if (near.length || entry.near.length) {
      const when = beyondOf(land, entry, near, x, y)
      if (when && !(entry.job && entry.urgent)) start(when === 'now')
    }
    entry.used = frame
    if (entry.job) asked.push(entry)
    return entry
  }

  function show(ctx, land, name, x, y, cover, rect) {
    const entry = want(land, name, x, y, cover)
    if (!entry.image || entry.urgent) goOn(entry)
    if (entry.image) {
      entry.plain = null
      return lay(ctx, entry.image, x, y, cell, rect)
    }
    entry.plain ??= squares(land, twin(land, name, x, y, cell), x, y, cover)
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.beginPath()
    ctx.rect(...rect)
    ctx.clip()
    ctx.drawImage(entry.plain, x, y, cell, cell)
    ctx.restore()
  }

  function soon(land, leaves, places, cover = false) {
    for (const [x, y, w = 1, h = 1] of places)
      for (const { name } of leaves)
        cellsIn(land, [x, y, w, h], cell, (u, v) => want(land, name, u, v, cover))
  }

  return {
    /** Asks for the cells of some places, `[x, y, w, h]`, on the pages in sight. */
    soon,
    /** Copies what shows of a land into the picture, `leaves` being its pages and their rectangles there. */
    show(ctx, land, leaves, cover = false) {
      for (const { name, rects } of leaves)
        for (const rect of rects)
          cellsIn(land, rect, cell, (x, y) => show(ctx, land, name, x, y, cover, rect))
    },
    /** Asks for what she may see next: where she is going, the pages in sight a little further, and the others. */
    expect(land, leaves, { ox, oy, W, H }) {
      const shown = leaves.map(({ name }) => name)
      const [dx, dy] = last ? [reach(ox - last.ox), reach(oy - last.oy)] : [0, 0]
      soon(land, leaves, [
        [ox + dx, oy + dy, W, H],
        [ox - cell, oy - cell, W + 2 * cell, H + 2 * cell],
      ])
      if (!land.def.page) return
      for (const name of land.pages.keys())
        if (name !== 'then' && !shown.includes(name))
          cellsIn(land, [ox, oy, W, H], cell, (x, y) => want(land, name, x, y))
    },
    /** The end of a frame: gives the cells asked for some more time, and remembers where the camera was. */
    tidy(view = null) {
      frame++
      last = view
      const limit = ahead()
      for (const entry of asked) if (!goOn(entry, limit)) break
      asked = []
      if (cache.size > most)
        for (const [key, entry] of cache) if (frame - entry.used > 90) cache.delete(key)
    },
    clear() {
      cache.clear()
      asked = []
    },
  }
}
