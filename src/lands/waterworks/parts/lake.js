import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { done } from '../../kit/parts/finds/done.js'

// The room behind the organ has a wall of glass, and outside is the open lake at night. Once, while the organ plays
// far below, something answers from out there, as large again as whatever lives in the house.
const R = Math.round
const [wide, tall] = [176, 74]

const water = still(wide, tall, ({ d, disk }, w, h) => {
  const bands = ['#1b4a6c', '#17405f', '#133653', '#102d47', '#0d253c', '#0a1d31']
  for (let y = 0; y < h; y++) d(bands[Math.min(5, Math.floor((y / h) * 6))], 0, y, w, 1)
  for (let y = 0; y < h; y += 2)
    for (let x = 0; x < w; x += 2) if (speck(x, y, 9) < ((y / h) * 6) % 1 * 0.4) d(bands[Math.min(5, Math.floor((y / h) * 6) + 1)], x, y, 2, 1) // prettier-ignore
  // The moon, seen from below, broken up by the waves, and the light that falls from it.
  for (const [u, v, l] of [[120, 3, 26], [112, 6, 34], [124, 9, 18], [116, 12, 12]]) d('#eafff6', u, v, l, 1) // prettier-ignore
  for (let v = 14; v < h - 8; v++) if (v % 3) d('#235877', 112 - R(v * 0.5), v, 9, 1)
  for (let v = 14; v < h - 22; v++) if (v % 4) d('#1f5270', 134 - R(v * 0.42), v, 5, 1)
  // A bottom with stones, far down on the left.
  for (let x = 0; x < w; x++) d('#081626', x, h - 5 - R(5 * Math.sin(x * 0.045) ** 2 + 3 * speck(x >> 3, 1, 4)), 1, 14) // prettier-ignore
  disk('#0a1a2b', 26, h - 7, 13, 6)
})

const reeds = [6, 13, 19, 27, 38, 143, 151, 158, 167, 171]
// How long it takes: nothing, an answer, the way here, lying there.
const [waits, comes, lies] = [8, 9, 22]

// Only its outline: a head as wide as a door, a frill, a back that does not end.
function other(b, x, y, u, blink) {
  const { disk, d } = b
  for (let n = 40; n >= 0; n--) {
    const s = n * 6
    const half = n < 6 ? 15 : Math.max(3, 21 - Math.abs(n - 12) * 0.62)
    disk('#0a1b2e', x - s, y + 5 * Math.sin(n * 0.19 + u) + n * 0.16, 7, half)
  }
  for (let n = 1; n < 26; n++) {
    const half = n < 6 ? 15 : Math.max(3, 21 - Math.abs(n - 12) * 0.62)
    d('#2c6a83', x - n * 6 - 3, y + 5 * Math.sin(n * 0.19 + u) + n * 0.16 - half, 6, 1)
  }
  for (const [k, a] of [[0, -2], [1, -2.5], [2, -2.9]]) for (let r = 0; r < 26; r += 2) disk('#123049', x - 10 + Math.cos(a) * r, y - 8 + k * 6 + Math.sin(a + r * 0.01 * Math.sin(u)) * r, 2) // prettier-ignore
  disk('#0a1b2e', x + 6, y + 2, 25, 16)
  d('#2c6a83', x - 8, y - 14, 26, 1)
  if (blink) return d('#2c6a83', x + 5, y - 3, 12, 1)
  disk('#ed965b', x + 11, y - 3, 7)
  disk('#ffcc87', x + 11, y - 4, 6, 5)
  d(ink, x + 6, y - 4, 11, 3)
}

const kind = {
  layer: -5,
  start(it, w) {
    it.sat = 0
    it.since = w.kept(it) ? -Infinity : null
  },
  step(it, w, dt) {
    if (w.covered(it)) return
    const h = w.hero
    const here = Math.abs(h.x - it.x) < it.w / 2 + 8 && h.y <= it.y + 20 && h.y > it.y - it.h - 20
    if (it.since === null) {
      it.sat = here && h.sit > 0.3 ? it.sat + dt : 0
      if (it.sat && it.sat <= dt) w.noise('tune:tide', it.x, it.y + 200, { soft: true, range: 900 })
      if (it.sat < waits) return
      it.since = w.time
      w.noise('whale', it.x + 160, it.y - 40, { range: 900 })
      return
    }
    if (it.since === -Infinity) return
    const age = w.time - it.since
    if (age > comes && age - dt <= comes) {
      w.noise('great-breath', it.x, it.y - 30)
      done(w, it, { y: it.y - 40 })
    }
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const { ctx, d } = b
    const [left, top] = [x - wide / 2, y - tall]
    ctx.save()
    ctx.beginPath()
    ctx.rect(left, top, wide, tall)
    ctx.clip()
    water(ctx, x, y)
    if (it.since !== null) {
      // On every later day it lies there for a while, and is gone for a while.
      const kept = it.since === -Infinity
      const age = kept ? comes + (w.time % 90) : w.time - it.since
      const way = age < 2 ? 1 : age < comes ? 1 - (age - 2) / (comes - 2) : 0
      const off = Math.max(0, age - comes - lies)
      const u = w.reduced ? (way > 0.5 || off > 3 ? null : 0) : way * way * 330 + off * 22
      if (u !== null && u < 420) other(b, x + 40 + (off ? u : -u), y - 32 + way * 14, w.reduced ? 0 : t * 0.6, age % 7 < 0.2) // prettier-ignore
    }
    for (const [n, u] of reeds.entries()) {
      const sway = w.reduced ? 0 : Math.sin(t * 0.5 + n) * 3
      const high = 28 + 24 * speck(n, 3, 5)
      b.line('#0a1e2c', left + u, y, left + u + sway, y - high, 2)
      b.line('#123a48', left + u + 1, y, left + u + 1 + sway * 0.6, y - high * 0.7, 1)
    }
    for (let n = 0; n < 7; n++) {
      const v = w.reduced ? n / 7 : (t * 0.05 + n * 0.29) % 1
      d('#7fd0cf', left + ((n * 37) % wide), y - v * tall, 1, 1)
    }
    ctx.restore()
    // Ribs of brass between the panes.
    for (const v of [0, tall - 3]) (d(ink, left - 3, top + v - 1, wide + 6, 5), d('#a85c50', left - 2, top + v, wide + 4, 3)) // prettier-ignore
    for (let u = 0; u <= 4; u++) (d(ink, left + u * 43 - 1, top, 5, tall), d(u % 4 ? '#7a4348' : '#ed965b', left + u * 43, top, 3, tall)) // prettier-ignore
    emit(ctx, x + 30, y - 40, 110, '#7fc4e0', 0.5)
  },
}
/** The wall of glass; its square is under its middle. */
export const lake = (more = {}) => ({
  kind,
  id: 'lake',
  sets: 'other',
  w: wide,
  h: tall,
  free: true,
  ...more,
})
