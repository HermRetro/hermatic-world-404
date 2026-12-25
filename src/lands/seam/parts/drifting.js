import { speck } from '../../kit/paint/raster.js'
import { size } from '../../kit/tiles.js'
import { ink, paper, wood } from '../look/tones.js'
import { hemAt } from './line.js'
import { isWet } from './sides.js'

// What goes by. The river of the Narrows brings what giants have lost, one thing after another; and over the Hem
// there is a turtle of which nobody has ever seen more than its belly.
const R = Math.round
const S = Math.sin
const { max, min } = Math

const lost = [
  // A boat, folded. Nobody is in it.
  ({ d }, x, y) => {
    for (let n = 0; n < 8; n++) d(ink, x - 13 + n, y - 8 + n, 27 - 2 * n, 2)
    for (let n = 0; n < 7; n++) d(n % 3 ? paper.light : paper.shade, x - 11 + n, y - 7 + n, 23 - 2 * n)
    for (let n = 0; n < 9; n++) d(paper.face, x - 1 - (n >> 1), y - 17 + n, 2 + n)
  },
  // The stub of a pencil.
  ({ d }, x, y) => {
    d(ink, x - 14, y - 7, 25, 6)
    d(wood.gold, x - 9, y - 6, 15, 4)
    d(wood.rim, x - 9, y - 6, 15)
    d('#d98a86', x - 13, y - 6, 4, 4)
    d(paper.face, x + 6, y - 5, 3, 3)
    d(ink, x + 11, y - 5, 3, 2)
  },
  // Half of a pair of spectacles.
  ({ d, disk }, x, y) => {
    disk(ink, x, y - 8, 8, 7)
    disk('#c9dde0', x, y - 8, 7, 6)
    disk('#5f8f9c', x, y - 8, 6, 5)
    d('#c9dde0', x - 3, y - 11, 3, 2)
    d(ink, x + 7, y - 10, 9, 2)
  },
  // An umbrella for a drink, open.
  ({ d }, x, y, t) => {
    const lean = t ? R(S(t * 1.3) * 2) : 0
    for (let n = 0; n < 8; n++) d(ink, x - 3 - n * 2 + lean, y - 20 + n, 7 + 4 * n)
    for (let n = 1; n < 7; n++)
      for (let u = -n * 2; u <= n * 2; u += 2)
        d(((u + 40) >> 2) % 2 ? '#c4566a' : '#fff3bb', x + u + lean, y - 20 + n, 2)
    d(wood.gold, x, y - 13, 1, 13)
  },
  // A letter to somebody else.
  ({ d, line }, x, y) => {
    d(ink, x - 11, y - 14, 23, 14)
    d(paper.light, x - 10, y - 13, 21, 12)
    line(paper.shade, x - 10, y - 13, x, y - 7)
    line(paper.shade, x + 10, y - 13, x, y - 7)
    d('#9f514b', x - 1, y - 8, 3, 3)
  },
]
const every = 7

const river = {
  layer: 3,
  start(it) {
    it.next = 0.5
    it.count = 0
    it.all = []
  },
  step(it, w, dt) {
    const { left, right } = it
    it.next -= dt
    if (it.next < 0) {
      it.next = every * (0.7 + 0.6 * speck(it.count, 3, 17))
      it.all.push({ x: right, y: it.homeY - 14 - 70 * speck(it.count, 4, 17), n: it.count, off: 0 })
      it.count++
    }
    const h = w.hero
    for (const one of it.all) {
      const near = Math.hypot(h.x - one.x, h.y - 16 - one.y)
      // It gives way to whoever swims there, politely and too late.
      if (near < 32) {
        if (!one.off) w.noise('swim', one.x, one.y, { soft: true })
        one.off = max(-60, min(60, one.off + (one.y < h.y - 16 ? -1 : 1) * 60 * dt))
      } else one.off -= max(-14 * dt, min(14 * dt, one.off))
      one.x -= (near < 32 ? 40 : 62) * dt
      one.gone =
        one.x < left || !isWet(w, one.x, one.y) || w.plane.filled(R(one.x) - 8, R(one.y) - 4, R(one.y))
    }
    it.all = it.all.filter((one) => !one.gone)
  },
  paint(it, b, w, time) {
    const t = w.reduced ? 0 : time
    for (const one of it.all) {
      const y = R(one.y + one.off + (t ? 3 * S(t * 1.2 + one.n) : 0))
      if (isWet(w, one.x - 14, y) && isWet(w, one.x + 14, y))
        lost[one.n % lost.length](b, R(one.x), y, t)
    }
  },
}
/** `cols` wide; its square is the bed of the river in the middle. */
export function driftage({ cols, ...options }) {
  return {
    kind: {
      ...river,
      start(it, w) {
        river.start(it)
        Object.assign(it, { left: it.homeX - (cols * size) / 2, right: it.homeX + (cols * size) / 2 })
      },
    },
    w: cols * size,
    h: 100,
    free: true,
    ...options,
  }
}

const belly = {
  always: true,
  layer: 2,
  start(it) {
    it.dir = 1
    it.row = 0
    it.x = it.homeX
  },
  step(it, w, dt) {
    const { land } = it
    const h = w.hero
    it.y = land.state.low - 4
    // The deeper the sea hangs the wider its floor, but there it is always the same few steps.
    const [from, to] = [land.left + 8 * size, land.left + 25 * size]
    const below = h.x < land.left + 38 * size && h.y > land.state.low && h.y < hemAt(land, 58)
    // Somebody sits down there. It stops over them, and thinks about that.
    const goal = below && h.sit > 0.5 ? max(from, min(to, h.x)) : null
    it.calm = goal !== null && Math.abs(goal - it.x) < 2
    if (it.calm) return
    if (goal !== null) it.dir = Math.sign(goal - it.x)
    else if (it.x > to) it.dir = -1
    else if (it.x < from) it.dir = 1
    const pace = goal === null ? 15 : min(34, Math.abs(goal - it.x) / dt)
    it.x += it.dir * pace * dt
    it.row += dt * (goal === null ? 1 : 2)
  },
  paint(it, { d, disk }, w) {
    const { land } = it
    const [x, y] = [R(it.x), R(it.y)]
    // Not before there is water enough for it.
    if (y - 26 < land.top + 22 * size || w.plane.filled(x - 22, y - 26, y - 4)) return
    const beat = w.reduced ? 0 : S(it.row * 1.6)
    for (const [u, v] of [
      [-19, -4],
      [15, -4],
    ])
      for (const n of [0, 1, 2, 3, 4, 5, 6]) {
        const X = x + u + R((u < 0 ? -1 : 1) * n * 1.6)
        const Y = y - 10 + v + R(n * 0.9 * beat * (u < 0 ? 1 : -1))
        d(ink, X - 1, Y - 1, 5, 6)
        d('#5f8f5a', X, Y, 3, 4)
      }
    disk(ink, x + it.dir * 25, y - 12, 7, 5)
    disk('#7aa86a', x + it.dir * 25, y - 12, 6, 4)
    d(ink, x + it.dir * 28, y - 13, 1, 2)
    disk(ink, x, y - 12, 21, 11)
    disk('#c9b27a', x, y - 12, 20, 10)
    disk('#e8d7a0', x, y - 11, 17, 7)
    for (const u of [-9, 0, 9]) d('#a08a58', x + u, y - 19, 1, 15)
    for (const v of [-14, -9]) d('#a08a58', x - 16, y + v, 33)
    // When it has stopped it puts its head down and looks.
    if (it.calm) d('#fff3bb', x + it.dir * 26, y - 11, 2, 2)
  },
}
export const turtleBelly = (options) => ({
  kind: belly,
  id: 'belly',
  w: 60,
  h: 24,
  free: true,
  ...options,
})
