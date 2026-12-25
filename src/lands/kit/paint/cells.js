import { sitting, cell } from './ground.js'
import { cellsIn, lay, outdated, twin } from './leaves.js'

// Painted ground is kept a little way around the camera. New cells are painted
// ahead of her, a few milliseconds a frame; only a cell already in sight is
// ever finished on the spot. Every page has its own, so a border that moves or a
// page that turns only copies other parts of what is painted already.
const clock = () => globalThis.performance?.now?.() ?? globalThis.__now?.() ?? 0
const most = 120

export function painted(budget = 3) {
  const cache = new Map()
  const queue = []
  let frame = 0

  function finish(entry, limit = Infinity) {
    while (entry.job) {
      const { value, done } = entry.job.next()
      if (done) {
        entry.image = value
        entry.job = null
      } else if (clock() > limit) return false
    }
    return true
  }

  function want(land, wanted, x, y, cover, now) {
    const name = twin(land, wanted, x, y, cell)
    const key = [land.id, name, cover, x, y].join(' ')
    const { length } = land.pages.get(name).changed
    let entry = cache.get(key)
    let when = 'now'
    if (!entry) cache.set(key, (entry = { key, image: null, job: null, seen: -1, used: 0 }))
    else when = entry.seen < length ? outdated(land, name, entry.seen, x, y, cell) : null
    if (when) {
      // Until it is done the old picture stays, if only a shade or the end of a rope is wrong in it.
      if (when === 'now') entry.image = null
      entry.job = sitting(land, x, y, { page: name, cover })
      queue.push(entry)
    }
    entry.seen = length
    entry.used = frame
    if (now && !entry.image) finish(entry)
    return entry
  }

  return {
    /** Copies what shows of a land into the picture, `leaves` being its pages and their rectangles there. */
    show(ctx, land, leaves, cover = false) {
      for (const { name, rects } of leaves)
        for (const rect of rects)
          cellsIn(land, rect, cell, (x, y) =>
            lay(ctx, want(land, name, x, y, cover, true).image, x, y, cell, rect),
          )
    },
    /** Asks for what she may see next: the pages in sight a little further, and the others where she is. */
    expect(land, leaves, { ox, oy, W, H }) {
      const shown = leaves.map(({ name }) => name)
      const further = [ox - cell, oy - cell, W + 2 * cell, H + 2 * cell]
      for (const name of shown)
        cellsIn(land, further, cell, (x, y) => want(land, name, x, y, false, false))
      if (!land.def.page) return
      for (const name of land.pages.keys())
        if (name !== 'then' && !shown.includes(name))
          cellsIn(land, [ox, oy, W, H], cell, (x, y) => want(land, name, x, y, false, false))
    },
    /** Spends what is left of the frame on what she will see next. */
    tidy() {
      frame++
      const limit = clock() + budget
      while (queue.length && clock() < limit) if (finish(queue[0], limit)) queue.shift()
      if (cache.size > most)
        for (const [key, entry] of cache) if (frame - entry.used > 90) cache.delete(key)
    },
    clear() {
      cache.clear()
      queue.length = 0
    },
  }
}
