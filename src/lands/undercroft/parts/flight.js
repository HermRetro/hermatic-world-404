import { speck } from '../../kit/paint/raster.js'
import { at } from '../../kit/place.js'
import { size } from '../../kit/tiles.js'

// A staircase one walks along the side of: its steps stand upright, its rail runs overhead. Every step she
// brushes past gives a note, the higher the higher. Whoever has played some and then keeps still hears
// somebody come down, who is used to the tower standing.

const R = Math.round
const each = 9
const pause = 2.2
const enough = 3

const top = (it, n) => R(6 + (it.up ? it.w - n * each : n * each) * it.slope)
/** The steps from the lowest to the highest. */
const order = (it) => {
  const all = it.steps.map((_, n) => n)
  return it.up ? all : all.reverse()
}

function ring(it, w, n, volume) {
  it.steps[n] = 1
  const high = 1 - top(it, n) / it.h
  w.noise('wood', it.x - it.w / 2 + n * each + 4, it.y - it.h + top(it, n) + 8, { pitch: 0.7 + 1.3 * high, volume }) // prettier-ignore
}

// From the top down to where she stands, a moment there, and up again, two steps at a time.
function walk(it, w, dt) {
  const { guest } = it
  if ((guest.wait -= dt) > 0) return
  const way = order(it)
  const last = way.length - 1
  if (guest.up && guest.at > last) {
    it.guest = null
    return
  }
  const n = way[guest.at]
  ring(it, w, n, 0.7)
  it.prints[n] = 1
  w.puff({ x: it.x - it.w / 2 + n * each + 4, y: it.y - it.h + top(it, n) + 15, count: 2, wide: 4, spread: 6, vy: 8, life: 0.7, colors: ['#8d82a6', '#675d85'] }) // prettier-ignore
  if (guest.at === 0 && !guest.up) Object.assign(guest, { up: true, wait: 1.6 })
  else guest.wait = guest.up ? 0.09 : 0.2
  guest.at += guest.up ? 2 : -1
}

const kind = {
  layer: -4,
  start(it) {
    it.slope = (it.h - 22) / it.w
    it.steps = Array(Math.ceil(it.w / each)).fill(0)
    it.prints = [...it.steps]
    it.under = -1
    it.played = it.quiet = it.since = 0
    it.guest = null
  },
  step(it, w, dt) {
    const h = w.hero
    const n = Math.floor((h.x - it.x + it.w / 2) / each)
    const near = n >= 0 && n < it.steps.length && h.y <= it.y + 4 && h.y > it.y - it.h
    for (let k = 0; k < it.steps.length; k++) {
      it.steps[k] = Math.max(0, it.steps[k] - 2.5 * dt)
      it.prints[k] = Math.max(0, it.prints[k] - dt / 6)
    }
    it.since += dt
    const y = near && it.y - it.h + top(it, n)
    if (near && n !== it.under && it.since > 0.05 && y + 14 > h.y - 42 && y < h.y - 4) {
      ring(it, w, n, 0.5)
      it.since = 0
      if (!it.guest) it.played++
    }
    it.under = near ? n : -1
    if (it.guest) return walk(it, w, dt)
    if (!near) it.played = 0
    it.quiet = near && h.ground && Math.abs(h.vx) < 4 ? it.quiet + dt : 0
    if (it.played < enough || it.quiet < pause) return
    it.played = 0
    it.guest = { at: it.steps.length - 1, up: false, wait: 0 }
  },
  paint(it, b, w) {
    const { d, line } = b
    const [left, high] = [R(it.x - it.w / 2), R(it.y - it.h)]
    for (let n = 0; n < it.steps.length; n++) {
      const x = left + n * each
      const lit = it.steps[n] > 0.35
      const y = high + top(it, n) + (lit && !w.reduced ? 1 : 0)
      d('#1c1934', x, y - 1, 9, 17)
      d(lit ? '#5d5680' : '#3d355d', x, y, 8, 14)
      d(lit ? '#a9a0bd' : '#544c74', x, y, 1, 14)
      d('#322b55', x + 5, y + 2, 3, 12)
      // A sole in the dust, heel first.
      if (it.prints[n] > 0.05) {
        const c = it.prints[n] > 0.5 ? '#cfc5d2' : '#8d82a6'
        d(c, x + 1, y + 3 + R(speck(n, 3, 5)), 3, 5)
        d(c, x + 1, y + 10, 3, 2)
      }
    }
    for (let x = 5; x < it.w; x += each) {
      const y = R(6 + (it.up ? it.w - x : x) * it.slope)
      if (y > 24) d('#574a72', left + x, high + y - 20, 1, 20)
    }
    const far = it.w * it.slope - 14
    const [from, to] = it.up ? [far, -14] : [-14, far]
    line('#1c1934', left, high + from, left + it.w, high + to, 4)
    line('#4f3452', left, high + from + 1, left + it.w, high + to + 1, 2)
  },
}

/** Over the columns `from` to `to`, on the first solid row `floor`. `up`: it rises to the right. */
export const flight = (from, to, floor, up) =>
  at(from, floor - 1, {
    kind,
    up,
    w: (to - from + 1) * size,
    h: 128,
    dx: ((to - from) * size) / 2,
    free: true,
    era: 'now',
  })
