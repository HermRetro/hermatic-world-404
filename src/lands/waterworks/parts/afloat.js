import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { leftOf, size, topOf } from '../../kit/tiles.js'
import { levelOf } from './house.js'

// What drifts on the four waters. It goes up and down with them, and lies about on the floor when a room is dry.
const R = Math.round
const pictures = {
  ring(b, x, y, flat) {
    if (flat) {
      b.d(ink, x - 13, y - 6, 26, 6)
      b.d('#e6f4ec', x - 12, y - 5, 24, 4)
      for (const u of [-9, 3]) b.d('#c4545c', x + u, y - 5, 6, 4)
      return
    }
    b.disk(ink, x, y - 2, 14, 5)
    b.disk('#e6f4ec', x, y - 2, 13, 4)
    b.disk('#17486a', x, y - 2, 7, 2)
    for (const u of [-11, 6]) b.d('#c4545c', x + u, y - 4, 5, 5)
  },
  duck(b, x, y) {
    b.disk(ink, x, y - 5, 9, 6)
    b.disk('#ffcc87', x, y - 5, 8, 5)
    b.d('#ed965b', x - 6, y - 2, 12, 2)
    b.disk(ink, x + 6, y - 13, 6)
    b.disk('#ffcc87', x + 6, y - 13, 5)
    b.d(ink, x + 8, y - 14, 2, 2)
    b.d('#a45658', x + 11, y - 12, 5, 2)
  },
  barrel(b, x, y) {
    b.d(ink, x - 14, y - 15, 28, 15)
    b.d('#7a4348', x - 13, y - 14, 26, 13)
    b.d('#a85c50', x - 13, y - 14, 26, 5)
    b.d('#ed965b', x - 12, y - 14, 24, 1)
    for (const u of [-9, 6]) b.d('#30465e', x + u, y - 15, 3, 15)
  },
  hat(b, x, y) {
    b.d(ink, x - 11, y - 4, 22, 4)
    b.d('#c98a5e', x - 10, y - 3, 20, 2)
    b.d(ink, x - 6, y - 10, 12, 7)
    b.d('#e8a86e', x - 5, y - 9, 10, 5)
    b.d('#c4545c', x - 5, y - 5, 10, 1)
  },
  crate(b, x, y) {
    b.d(ink, x - 12, y - 12, 24, 12)
    b.d('#a85c50', x - 11, y - 11, 22, 10)
    b.d('#ed965b', x - 11, y - 11, 22, 1)
    for (const v of [-8, -4]) b.d('#6d3945', x - 11, y + v, 22, 1)
  },
  boot(b, x, y) {
    b.d(ink, x - 5, y - 13, 9, 13)
    b.d(ink, x - 5, y - 6, 15, 6)
    b.d('#c4545c', x - 4, y - 12, 7, 11)
    b.d('#c4545c', x - 4, y - 5, 13, 3)
    b.d('#fff3e6', x - 4, y - 12, 7, 2)
  },
  bottle(b, x, y, flat) {
    b.d(ink, x - 9, y - 6, 14, 6)
    b.d('#5fb7a2', x - 8, y - 5, 12, 4)
    b.d(ink, x + 4, y - 5, 5, 4)
    b.d('#c98a5e', x + 6, y - 4, 3, 2)
    if (!flat) b.d('#fff3bb', x - 5, y - 4, 6, 2)
  },
}

const kind = {
  always: true,
  layer: 1,
  start(it) {
    it.y = where(it)
    it.drift = 0
  },
  step(it, w, dt) {
    const foot = topOf(it.land.row0 + it.floor)
    const level = Math.min(foot, levelOf(it.land, it.of) + 4)
    const before = it.y
    // It falls no faster than the water, and comes up no faster than a cork.
    it.y += Math.max(-120 * dt, Math.min(150 * dt, level - it.y))
    it.flat = it.y > foot - 1
    if (it.flat && before <= foot - 1) w.noise('thud', it.x, it.y, { soft: true })
    if (!it.flat && !w.reduced) it.drift = Math.sin(w.time * 0.13 + it.salt * 9) * it.range
    it.x = it.homeX + it.drift
  },
  paint(it, b, w) {
    const bob = it.flat || w.reduced ? 0 : R(1.4 * Math.sin(w.time * 1.3 + it.salt * 7))
    pictures[it.picture](b, R(it.x), R(it.y) + bob, it.flat)
  },
}
const where = (it) => Math.min(topOf(it.land.row0 + it.floor), levelOf(it.land, it.of) + 4)

/** Something light on the water `of` a vessel, above column `col`, over the row of a `floor`. */
export const adrift = (of, picture, col, floor, range = 22) => ({
  kind,
  of,
  picture,
  floor,
  range,
  salt: speck(col, floor, 2),
  id: 'adrift-' + of + '-' + picture,
  square: [col, floor - 1],
  w: 28,
  h: 16,
  free: true,
  era: 'now',
})

// Whatever stood under water is wet for a while: where the surface has gone down it drips from every edge.
const [lasts, falls] = [26, 210]
const edges = {
  b: [46, 47, 69, 70],
  n: [82, 87.7, 102.2, 103.8, 119.2, 120.8, 134.2, 135.8, 150, 157.5],
  w: [164.2, 169.8, 191.4, 194.8],
  t: [10.2, 20, 58, 59.6],
}
const names = { plug: 'b', sluice: 'n', pump: 'w', screw: 'n', tap: 't' }
const wetness = {
  always: true,
  layer: 3,
  // Large enough to be painted wherever she is in the house.
  start(it) {
    const { left, right, top, bottom } = it.land
    Object.assign(it, { spells: [], x: (left + right) / 2, y: bottom, w: right - left, h: bottom - top })
  },
  marked(it, w, busy) {
    const of = names[busy.control]
    it.spells = it.spells.filter((one) => one.of !== of)
    it.spells.push({ of, at: w.time, from: levelOf(it.land, of) })
  },
  step(it, w) {
    it.spells = it.spells.filter((one) => w.time - one.at < lasts)
    if (it.spells.length && w.ticks % 50 === 0) {
      const one = it.spells.at(-1)
      const h = w.hero
      if (w.time - one.at > 3) w.noise('drip', h.x + ((w.ticks / 50) % 2 ? 120 : -90), levelOf(it.land, one.of), { soft: true }) // prettier-ignore
    }
  },
  paint(it, b, w) {
    for (const { of, at, from } of it.spells) {
      const to = levelOf(it.land, of)
      const age = w.time - at
      const left = 1 - age / lasts
      if (to < from + 6) continue
      for (const [n, col] of edges[of].entries()) {
        const x = R(leftOf(it.land.col0) + col * size)
        // A thin shine that dries from above.
        const dry = from + (to - from) * Math.max(0, 1 - left * 1.6)
        if (to > dry) b.d('#5fb7c6', x, R(dry), 1, R(to - dry))
        for (let k = 0; k < 3; k++) {
          if (speck(n, k, 6) > left) continue
          const run = w.reduced
            ? speck(n, k, 3)
            : (w.time * (0.5 + speck(n, k, 3) * 0.4) + speck(n, k, 4)) % 1
          const y = from + run * run * falls
          if (y < to) b.d(k ? '#a5f3ee' : '#d8f4ff', x + (k - 1) * 3, R(y), 1, 3)
        }
      }
    }
  },
}
export const wet = () => ({ kind: wetness, id: 'wet', x: 0, y: 0, free: true })
