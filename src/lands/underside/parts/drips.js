import { cream } from '../../../art/brush.js'
import { sense } from '../../kit/sense.js'

// Whoever comes out of the shower drips for a while, and what drips off her falls the way she would.
const long = 2

const kind = {
  start(it) {
    it.left = 0
    it.side = null
  },
  step(it, w, dt) {
    const h = w.hero
    const inside = Math.abs(h.x - it.x) < it.w / 2 && h.y > it.y - it.h - 40 && h.y < it.y + 40
    if (inside && it.side !== null && !!h.turned !== it.side) it.left = long
    it.side = !!h.turned
    if (it.left <= 0) return
    // Two drops leave her coat after the splash, towards whichever floor now bears her.
    const before = it.left
    it.left -= dt
    for (const left of [1.45, 0.55])
      if (before > left && it.left <= left)
        w.noise('plip', h.x, h.y, { note: h.turned ? -2 : -5, volume: left * 0.3 })
    if (w.ticks % (w.reduced ? 48 : 14)) return
    const s = sense(h)
    w.puff({
      x: h.x + (((w.ticks / 14) * 5) % 13) - 6,
      y: h.y - s * 20,
      vy: s * 40,
      gravity: s * 500,
      spread: 4,
      count: 1,
      life: 0.7,
      size: 1,
      colors: ['#ffb07a', '#ffcc87', cream],
    })
  },
  paint() {},
}

/** Lies over a curtain of the same size. */
export const drips = (more) => ({ kind, free: true, ...more })
