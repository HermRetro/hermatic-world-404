import { sitting, cell } from './ground.js'
import { sill } from '../tiles.js'

// Painted ground is kept a little way around the camera. New cells are painted
// ahead of her, a few milliseconds a frame; only a cell already in sight is
// ever finished on the spot.
const clock = () => globalThis.performance?.now?.() ?? globalThis.__now?.() ?? 0

export function painted(budget = 3) {
  const cache = new Map()
  const queue = []

  function finish(entry, limit = Infinity) {
    while (!entry.image) {
      const { value, done } = entry.job.next()
      if (done) {
        entry.image = value
        entry.job = null
      } else if (clock() > limit) return false
    }
    return true
  }

  function want(land, x, y, variant, now) {
    const key = land.id + variant + x + ',' + y
    let entry = cache.get(key)
    if (!entry) {
      entry = {
        key,
        x,
        y,
        job: sitting(land, x, y, { old: variant === ' old ', cover: variant === ' cover ' }),
        image: null,
        used: 0,
      }
      cache.set(key, entry)
      if (!now) queue.push(entry)
    }
    if (now) finish(entry)
    entry.used = frame
    return entry
  }

  let frame = 0
  return {
    /** Calls `draw(image, x, y)` for every cell of a land inside the view. */
    show(land, view, variant, draw, reach = 1) {
      const { ox, oy, W, H } = view
      const x0 = Math.floor(ox / cell) * cell
      const y0 = Math.floor((oy - sill) / cell) * cell + sill
      for (let y = y0 - reach * cell; y < oy + H + reach * cell; y += cell) {
        if (y + cell <= land.top || y >= land.bottom) continue
        for (let x = x0 - reach * cell; x < ox + W + reach * cell; x += cell) {
          if (x + cell <= land.left || x >= land.right) continue
          const seen = x < ox + W && x + cell > ox && y < oy + H && y + cell > oy
          const entry = want(land, x, y, variant, seen)
          if (seen) draw(entry.image, x, y)
        }
      }
    },
    /** Spends what is left of the frame on what she will see next. */
    tidy() {
      frame++
      const limit = clock() + budget
      while (queue.length && clock() < limit) {
        const entry = queue[0]
        if (entry.image || finish(entry, limit)) queue.shift()
      }
      if (cache.size > 90)
        for (const [key, entry] of cache) if (frame - entry.used > 90) cache.delete(key)
    },
    clear() {
      cache.clear()
      queue.length = 0
    },
  }
}
