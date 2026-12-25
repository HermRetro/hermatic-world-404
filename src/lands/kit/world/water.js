import { rowOf, topOf } from '../tiles.js'
import { sense } from '../body.js'

// Water from the map stands still. Pools rise and fall.
export function water(w) {
  w.surface = (h) => {
    const s = sense(h)
    return w.levelAt(Math.round(h.x), Math.round(h.y) - s, s, !!h.old)
  }
  w.levelAt = (x, y, s = 1, old = false) => {
    for (const pool of w.pools) {
      if (pool.era && (pool.era === 'then') !== old) continue
      if (x < pool.left || x >= pool.right || y < pool.top || y >= pool.bottom) continue
      return s > 0 ? pool.top : pool.bottom
    }
    if (!w.plane.wet(x, y, old)) return null
    let row = rowOf(y)
    if (s < 0) {
      while (w.plane.wet(x, topOf(row + 1), old)) row++
      return topOf(row + 1) - 3
    }
    while (w.plane.wet(x, topOf(row - 1), old)) row--
    return topOf(row) + 3
  }
}
