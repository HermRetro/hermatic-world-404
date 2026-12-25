import { air, ledge, solid, colOf, rowOf, topOf } from '../tiles.js'
import { sense } from '../sense.js'
import { away } from '../boxes.js'

const none = []
// Rain and sky further up than this make no difference to anybody.
const highest = 40

/**
 * Where the water of a pool begins and ends in one pixel column, or null where it has none. A pool is a
 * rectangle; it may say more about itself: `level`, its surface where that lies above the rectangle (a drowned
 * cellar), `under`, the same for its lower skin, and `ball: { x, y, r }` for water that is round.
 */
export function skins(pool, x) {
  const { ball } = pool
  if (!ball) return [pool.level ?? pool.top, pool.under ?? pool.bottom]
  const across = Math.abs(x + 0.5 - ball.x)
  if (across >= ball.r) return null
  const half = Math.sqrt(ball.r ** 2 - across ** 2)
  return [Math.round(ball.y - half), Math.round(ball.y + half)]
}

/** Whether a pool has water at a place. */
export function holds(pool, x, y) {
  if (x < pool.left || x >= pool.right || y < pool.top || y >= pool.bottom) return false
  if (!pool.ball) return true
  const ends = skins(pool, x)
  return !!ends && y >= ends[0] && y < ends[1]
}

/** Water from the map stands still. Pools rise and fall, and some have two sides. */
export function water(w) {
  /** The pools of a thing, always as a list. Several rectangles of one thing share one surface. */
  w.poolsOf = (it) => {
    const pools = it.kind.pool?.(it, w)
    if (!pools) return none
    if (!Array.isArray(pools)) return [pools]
    if (pools.length > 1 && pools.some((pool) => pool.level === undefined)) {
      const level = Math.min(...pools.map((pool) => pool.top))
      for (const pool of pools) pool.level ??= level
    }
    return pools
  }

  w.surface = (h) => {
    const s = sense(h)
    return w.levelAt(Math.round(h.x), Math.round(h.y) - s, s, !!h.old)
  }
  // `s` is the way up of whoever asks: with -1 it hears of the skin below.
  w.levelAt = (x, y, s = 1, old = false) => {
    for (const pool of w.pools)
      if (!away(pool, old) && holds(pool, x, y)) return skins(pool, x)[s > 0 ? 0 : 1]
    if (!w.plane.wet(x, y, old)) return null
    let row = rowOf(y)
    if (s < 0) {
      while (w.plane.wet(x, topOf(row + 1), old)) row++
      return topOf(row + 1) - 3
    }
    while (w.plane.wet(x, topOf(row - 1), old)) row--
    return topOf(row) + 3
  }

  /** The skin of the highest basin or vessel between two heights, as it stands now, or null. */
  w.skinBetween = (x, from, to) => {
    let first = null
    for (const pool of w.pools) {
      if (x < pool.left || x >= pool.right || away(pool, false)) continue
      const skin = skins(pool, x)?.[0]
      if (skin >= from && skin < (first ?? to)) first = skin
    }
    return first
  }

  /** Whether a place stays dry in the rain: under her umbrella, a roof, a deck, or indoors. */
  w.sheltered = (x, y) => {
    if (w.gear.tools.umbrella.covers(x, y)) return true
    for (const box of w.boxes) if (box.left <= x && box.right > x && box.top < y - 1) return true
    const col = colOf(x)
    for (let row = rowOf(y - 1), n = 0; n < highest; row--, n++) {
      const bits = w.plane.bitsAt(col, row)
      if (bits & (solid | ledge) || !(bits & air)) return true
    }
    // The curve of a hill may reach over a square that is open.
    return w.plane.filled(x, topOf(rowOf(y - 1)), Math.round(y) - 1)
  }
}
