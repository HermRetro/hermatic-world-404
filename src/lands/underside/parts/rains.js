import { cream } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { seen } from '../../kit/paint/flood.js'
import { skins } from '../../kit/world/water.js'
import { air, colOf, rowOf } from '../../kit/tiles.js'
import { whole } from './whole.js'

// Water is wet on both its sides. Drops leap out of either skin and fall back to it, which says on both shores where
// down is; and now and then it rains on both, out of the sky under the land as well as from over it.
const R = Math.round
const S = Math.sin
const [cold, warm] = ['#9fd8d8', '#ffcc87']
const apart = 58
/** Seconds from one rain to the next, when the first begins, and how long it lasts. */
const [every, first, lasts] = [420, 150, 50]

const kind = {
  always: true,
  layer: 7,
  start(it) {
    it.sheets = it.land.things.filter((one) => one.two && one.pools)
    it.falls = 0
  },
  step(it, w, dt) {
    const weather = w.weather()
    const wet = (w.time + every - first) % every < lasts || weather === 'rain' || weather === 'storm'
    it.falls = Math.max(0, Math.min(1, it.falls + (wet ? dt : -dt) / 4))
    if (it.falls && w.landOf(w.hero.x, w.hero.y) === it.land)
      w.hold('water', { id: it.id, pitch: 8, gain: 0.1 * it.falls })
  },
  over(it, b, w, t) {
    const view = seen(b)
    for (const water of it.sheets)
      for (const pool of water.pools) {
        if (pool.right < view.left || pool.left > view.right) continue
        if (pool.bottom < view.top - 20 || pool.top > view.bottom + 20) continue
        for (let x = pool.left + 9; x < pool.right - 8; x += it.falls ? 17 : apart) {
          if (x < view.left - 8 || x > view.right + 8) continue
          leap(it, b, w, t, pool, x)
        }
      }
  },
  near(it, b, w, t) {
    if (!it.falls || w.reduced) return
    const view = seen(b)
    const { ctx } = b
    ctx.save()
    ctx.globalAlpha = 0.62 * it.falls
    for (let n = 0; n < 110; n++) {
      const up = n % 2 === 1
      const pace = 250 + 90 * speck(n, 1)
      const round = view.bottom - view.top + 40
      const wide = view.right - view.left
      const x =
        view.left +
        ((((speck(n, 2) * wide - view.left * (0.9 + 0.2 * speck(n, 3))) % wide) + wide) % wide)
      const run = (((t * pace + speck(n, 4) * round - (up ? -1 : 1) * view.top) % round) + round) % round
      const y = up ? view.bottom + 20 - run : view.top - 20 + run
      if (!(w.plane.bitsAt(colOf(R(x)), rowOf(R(y))) & air)) continue
      b.d(up ? warm : cold, x, y, 1, 7)
      b.d(up ? cream : '#dff4ee', x, up ? y : y + 6, 1, 1)
    }
    ctx.restore()
  },
}

// One place of a pool: a drop on its upper skin, then one on its lower, then nothing for a while.
function leap(it, b, w, t, pool, x) {
  const n = R(x)
  const pace = it.falls ? 1.1 : 3.4 + 2 * speck(n, 7)
  const lot = Math.floor(t / pace + speck(n, 8))
  const u = (t / pace + speck(n, 8) - lot) * pace
  const at = R(x + (speck(n, lot, 9) - 0.5) * 16)
  const both = skins(pool, at)
  if (!both || (w.reduced && !it.falls)) return
  for (const [side, y] of both.entries()) {
    const way = side ? 1 : -1
    // Only where there is air over it.
    if (w.plane.filled(at, y + way * 8, y + way * 8 + 1)) continue
    const v = w.reduced ? 0.5 : u - (side ? 0.45 : 0)
    if (v < 0 || v > 1) continue
    if (v < 0.55 && !it.falls) {
      const high = 11 * S((v / 0.55) * Math.PI)
      b.d(cream, at, y + way * R(high) - (side ? 0 : 1), 1, 2)
      if (v > 0.12) b.d(warm, at + 3, y + way * R(high * 0.55), 1, 1)
      continue
    }
    // And a ring where it came down.
    const wide = 2 + R((it.falls ? v : v - 0.55) * 16)
    const over = y + (way > 0 ? 2 : -3)
    b.d(cold, at - wide, over, 4, 1)
    b.d(cold, at + wide - 3, over, 4, 1)
    if (v < 0.75) b.d(cream, at - 1, over + way, 3, 1)
  }
}

export const rains = (land) => ({ id: 'rains', kind, ...whole(land) })
