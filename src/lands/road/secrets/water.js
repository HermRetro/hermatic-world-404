import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { ink, peach, cream } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { socket } from '../../kit/parts/sockets/socket.js'
import { homeOf } from '../homes/landmark.js'
import { at, eased, near, stands } from './watch.js'

// 23 and 26: what is under the water of the cave lake, and in the ice of the high railway.
const R = Math.round

// ---- the drowned street

const [west, east, level] = [1060, 1322, 328]
const lamps = [1072, 1104, 1138, 1170, 1204, 1236, 1268, 1300]
const street = still(east - west, 26, (b) => {
  const { d } = b
  // Roofs, and windows nobody has looked out of for a long time.
  for (const [n, u] of [4, 44, 88, 122, 168, 206].entries()) {
    const wide = 24 + ((n * 7) % 13)
    const high = 10 + ((n * 5) % 8)
    d('#1d3a55', u, 26 - high, wide, high)
    for (let v = 0; v < 6; v++) d('#1d3a55', u + v * 2, 20 - high + v, Math.max(1, wide - v * 4), 1)
    d('#2f5f78', u, 26 - high, wide)
    d('#142a44', u + 5, 30 - high, 4, 4)
    d('#142a44', u + wide - 9, 30 - high, 4, 4)
  }
})
const lakelamps = {
  layer: -3,
  start: (it, w) => (it.lit = w.kept(it) ? 1 : 0),
  step(it, w, dt) {
    const on = w.on(it.land, 'lake-power') || w.kept(it)
    it.lit = eased(it.lit, on, dt, 3)
    if (it.lit === 1) done(w, it, { y: level - 8 })
  },
  paint(it, b, w, t) {
    const { ctx, d } = b
    if (it.lit > 0.05) {
      ctx.globalAlpha = 0.85 * it.lit
      street(ctx, (west + east) / 2, level)
      ctx.globalAlpha = 1
    }
    for (const [n, x] of lamps.entries()) {
      const on = it.lit * lamps.length > n
      const sway = w.reduced ? 0 : R(Math.sin(t * 0.9 + n * 1.3) * 0.8)
      d('#142a44', x, level - 15, 1, 15)
      d(on ? peach : '#4d6d82', x - 1 + sway, level - 18, 3, 3)
      if (!on) continue
      d(cream, x + sway, level - 17, 1, 1)
      emit(ctx, x, level - 16, 26, n % 3 ? undefined : cool, 0.7)
    }
  },
}
/** A little wheel under the thin fall. It has turned for nothing for years. */
const wheel = {
  layer: -1,
  atop(it, b, w, t) {
    const { d, disk } = b
    const [x, y] = [R(it.x), R(it.y) - 12]
    disk(ink, x, y, 11)
    disk('#4a2f3f', x, y, 9)
    disk(ink, x, y, 6)
    const turn = w.reduced ? 0.3 : t * 2.4
    for (let n = 0; n < 6; n++) {
      const a = turn + (n * Math.PI) / 3
      const [u, v] = [Math.cos(a), Math.sin(a)]
      b.line('#a45658', x, y, x + 9 * u, y + 9 * v, 1)
      d('#d48a59', x + 9 * u - 1, y + 9 * v - 1, 3, 3)
    }
    disk(peach, x, y, 1)
    d(ink, x - 1, y + 10, 3, 5)
  },
}

// ---- somebody in the ice

const [eye, high] = [8172, -354]
const fish = {
  start: (it) => Object.assign(it, { sides: 0, since: [0, 0] }),
  step(it, w, dt) {
    const h = w.hero
    if (w.on(it.land, homeOf('still'))) return
    for (const [n, side] of [-1, 1].entries()) {
      const there =
        stands(h) &&
        (h.x - eye) * side > 16 &&
        near(h, eye, at(h.x), 150, 40) &&
        Math.abs(h.y - at(h.x)) < 8
      it.since[n] = there ? it.since[n] + dt : 0
      if (it.since[n] > 0.8) it.sides |= 1 << n
    }
    if (it.sides === 3) done(w, it, { x: eye, y: high })
  },
  atop(it, b, w) {
    // As soon as the ice has gone, so has it.
    if (w.on(it.land, homeOf('still'))) return
    const { d, disk } = b
    // A long shadow, and an eye as large as a plate that looks at her from wherever she is.
    b.ctx.globalAlpha = 0.45
    disk('#23456f', eye + 14, high + 3, 27, 13)
    for (let u = 0; u < 14; u++) d('#23456f', eye + 38 + u, high + 3 - R(u * 0.8), 1, R(u * 1.6) + 2)
    d('#1a3558', eye - 9, high + 9, 13, 2)
    b.ctx.globalAlpha = 1
    disk('#1a3558', eye, high, 8)
    disk('#dff7ee', eye, high, 6)
    const [dx, dy] = [w.hero.x - eye, w.hero.y - 20 - high]
    const long = Math.hypot(dx, dy) || 1
    const [u, v] = [R((dx / long) * 3), R((dy / long) * 3)]
    disk('#1f4a5e', eye + u, high + v, 3)
    d(ink, eye + u - 1, high + v - 1, 3, 3)
    d('#ffffff', eye + u - 1, high + v - 2)
  },
}

export const waterFinds = [
  { kind: lakelamps, id: 'lakelamps', x: 1190, y: level, w: east - west, h: 30, free: true },
  { kind: wheel, id: 'fall-wheel', x: 1204, y: at(1204) + 1, w: 24, h: 26 },
  socket({ id: 'fall-power', gives: 'power', look: 'generator', x: 1182, y: at(1182) }),
  socket({ id: 'lake-socket', takes: 'power', sets: 'lake-power', look: 'post', x: 1112, y: at(1112) }),
  { kind: fish, id: 'fish', x: 8195, y: at(8195), w: 120, h: 130 },
]
