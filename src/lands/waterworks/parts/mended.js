import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { shiftY } from '../../kit/body.js'
import { px, py } from '../look/places.js'
import { surface } from '../waters.js'

// What comes back once a loose square lies in its hole again: the line of waves on the wall begins to run, the last
// gauge gets its glass, and air comes up beside Ren's bell.
const R = Math.round

// The wave of the wall, 32 pixels long and drawn once. See `tiled` in look/walls.js.
const [from, to, wave] = [px(41), px(82), 32]
const crests = still(to - from + wave, 18, ({ d }, w) => {
  d('#143a44', 0, 0, w, 18)
  for (let x = 0; x < w; x++) {
    const u = (x % wave) - 16
    const y = R(8 - Math.abs(u) * 0.42 + (u > 6 ? (u - 6) * 0.5 : 0))
    d('#cfeadb', x, y, 1, 3)
    d('#5fb7a2', x, y + 3, 1, 2)
    d('#2f7f7a', x, y + 7, 1, 1)
    if (x % 16 === 15) d('#0b2430', x, y + 8, 1, 10)
  }
})
const lamps = [px(43) + 8, px(60) + 8, px(78) + 8]
const waves = {
  layer: -7,
  always: true,
  start: (it, w) => (it.up = w.meets(it) ? 1 : 0),
  step(it, w, dt) {
    if (!w.meets(it) || it.up === 1) return
    it.up = Math.min(1, it.up + dt / 3)
    if (it.up === 1) w.noise('lapping', px(70), py(31), { soft: true })
  },
  paint(it, b, w, t) {
    if (!it.up) return
    // They begin at the square that has come home, and go on to the other end.
    const left = R(to - (to - from) * it.up)
    const run = w.reduced ? 0 : R(t * 14) % wave
    b.ctx.save()
    b.ctx.beginPath()
    b.ctx.rect(left, py(31), to - left, 18)
    b.ctx.clip()
    crests(b.ctx, (from + to) / 2 + run - wave / 2, py(32) + 2)
    b.ctx.restore()
    for (const x of lamps) if (x > left) emit(b.ctx, x, py(29) + 6, 120, '#ffcc87', 0.55)
  },
}
/** The line of waves in the Changing Rooms. */
export const runningWaves = (more = {}) => ({
  kind: waves,
  id: 'running-waves',
  x: (from + to) / 2,
  y: py(32),
  w: to - from,
  h: 20,
  free: true,
  ...more,
})

// A second, small cork in the last gauge. It has a tail, and floats only as long as somebody is at home.
const cork = {
  layer: -2,
  paint(it, b, w, t) {
    if (!w.meets(it)) return
    const home = it.land.kept.newt === 't'
    const nod = w.reduced ? 0 : R(Math.sin(t * 1.1) * 2)
    const [x, y] = [R(it.x) - 1, R(it.y) - 10 - (home ? 9 + nod : 0)]
    b.d(ink, x - 3, y - 3, 6, 5)
    b.d('#c57351', x - 2, y - 2, 4, 3)
    b.d('#ffcc87', x - 2, y - 2, 1, 1)
    b.d('#173a42', x + 2, y, 2, 1)
    b.d('#173a42', x + 4, y - 1 - (nod > 0 ? 1 : 0), 1, 1)
  },
}
export const tailedCork = (more = {}) => ({
  kind: cork,
  id: 'tailed-cork',
  w: 20,
  h: 60,
  free: true,
  ...more,
})

// Air that comes out under the rim of the bell and takes up whoever swims into it, faster than anybody swims.
const lift = 230
const bubbles = {
  layer: 5,
  always: true,
  start: (it) => (it.on = null),
  step(it, w) {
    if (!w.meets(it)) return
    const h = w.hero
    const level = py(surface(it.land.kept, 'w'))
    it.level = Math.max(level, py(it.top))
    const inside = Math.abs(h.x - it.x) < it.w / 2 && h.y > it.level && h.y < it.y + 4
    if (Math.abs(h.x - it.x) < 500 && it.level < it.y - 20)
      w.hold('water', { id: it.id, gain: 0.35, pitch: 9, x: it.x, y: it.y - 60 })
    if (inside && !it.on) w.noise('bubble', h.x, h.y)
    it.on = inside
  },
  push(it, w, h, input, dt) {
    if (
      it.on &&
      h.swimming &&
      !((w.carried?.weight ?? 0) > 1) &&
      !input.holdDown &&
      h.y > it.level + 20
    ) {
      h.vy = Math.max(-lift, h.vy - 900 * dt)
      shiftY(w, h, -90 * dt)
    }
  },
  paint(it, b, w, t) {
    if (!w.meets(it) || it.level === undefined || it.level > it.y - 20) return
    const high = it.y - it.level
    for (let n = 0; n < 34; n++) {
      const u = w.reduced ? n / 34 : (t * (0.45 + (n % 5) * 0.06) + n * 0.377) % 1
      const x = it.x + Math.sin(n * 2.4 + u * 9) * (5 + 14 * u) * ((n % 3) - 1 || 0.4)
      const s = 1 + (n % 4)
      b.d(n % 4 ? '#5fb7c6' : '#d8f4ff', R(x), R(it.y - u * high), s, s)
      if (s > 2) b.d('#17486a', R(x) + 1, R(it.y - u * high) + 1, s - 2, s - 2)
    }
  },
}
/** Rises from its square up to the surface, or to the row `top` where rock is. */
export const airUp = (more = {}) => ({ kind: bubbles, w: 36, h: 230, top: 60, free: true, ...more })
