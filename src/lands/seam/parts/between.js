import { still } from '../../kit/paint/decor.js'
import { emit } from '../../../lighting/lights.js'
import { prints } from '../texts.js'
import { gravel, ink, paper, water, wood } from '../look/tones.js'

// Between: six squares of paper with nothing on it. Two windows, one into each side, a chair, a sewing basket.
// Whoever sits down there puts out both lamps, and then behind both windows it is the same.
const R = Math.round
const seat = 9
const sill = { wide: 20, high: 44 }

const chair = still(26, 32, ({ d }, w, h) => {
  d(ink, 1, 0, 24, 26)
  d('#7a3a52', 2, 1, 22, 24)
  d('#a4566a', 2, 1, 22, 2)
  for (const [u, v] of [
    [7, 7],
    [13, 7],
    [19, 7],
    [10, 13],
    [16, 13],
  ])
    d('#5a2a40', u, v, 1, 1)
  d(ink, 0, h - 14, 26, 11)
  d('#a4566a', 1, h - 13, 4, 9)
  d('#a4566a', 21, h - 13, 4, 9)
  d('#d98a86', 5, h - 10, 16, 3)
  d('#a4566a', 5, h - 7, 16, 3)
  for (const u of [3, 21]) {
    d(ink, u - 1, h - 4, 4, 4)
    d(wood.light, u, h - 4, 2, 3)
  }
})

const warm = still(sill.wide, sill.high, ({ d }, w, h) => {
  d(wood.shade, 0, 0, w, h)
  for (let v = 2; v < h - 8; v += 9) {
    for (let u = 0; u < w; u += 2)
      d([wood.face, wood.light, wood.gold, '#9f514b'][(u * 3 + v) % 4], u, v, 2, 7)
    d(wood.dark, 0, v + 7, w, 2)
  }
  d(wood.light, 0, h - 7, w, 7)
})
const cold = still(sill.wide, sill.high, ({ d }, w, h) => {
  for (let v = 0; v < h; v++) d(water[Math.max(1, 5 - Math.floor(v / 9))], 0, v, w)
  d(gravel[2], 0, h - 6, w, 6)
  d(gravel[3], 0, h - 6, w)
  for (let v = 0; v < 18; v++) d('#1f6656', 4 + R(1.5 * Math.sin(v * 0.6)), h - 7 - v, 2)
})

function window(it, b, w, side) {
  const { d, ctx } = b
  const x = R(it.x + side * 35)
  const y = R(it.y) - 8
  d(ink, x - 11, y - sill.high - 1, 22, sill.high + 2)
  ;(side < 0 ? warm : cold)(ctx, x, y)
  // Somebody large goes by, if there is somebody large.
  if (side > 0 && w.on(it.land, 'whale') && it.dim < 0.5) {
    const u = w.reduced ? 0 : ((w.time * 5) % 60) - 20
    for (let n = 0; n < 14; n++) {
      const at = R(u + n)
      if (at < 0 || at >= sill.wide) continue
      const thick = n < 3 ? 2 : 5
      d('#1c3a5a', x - 10 + at, y - 26 - (thick >> 1), 1, thick)
    }
  }
  if (it.dim > 0) {
    ctx.globalAlpha = it.dim
    d('#0a0f22', x - 10, y - sill.high, sill.wide, sill.high)
    ctx.globalAlpha = 1
  }
  if (it.dim > 0.75) {
    // The same light in both, and as far away.
    d('#ffda56', x, y - 19, 1, 2)
    emit(ctx, x, y - 18, 12, 0xffda56, (it.dim - 0.75) * 2.4)
  }
  d(paper.shade, x - 11, y, 22, 2)
  d(paper.light, x - 11, y, 22, 1)
  d(paper.shade, x - 1, y - sill.high, 1, sill.high)
  if (it.dim < 0.95) emit(ctx, x, y - 24, 40, side < 0 ? 0xffcc87 : 0x5fb3ae, 0.45 * (1 - it.dim))
}

const room = {
  layer: -1,
  start: (it) => (it.dim = 0),
  step(it, w, dt) {
    const h = w.hero
    const sits = h.sit > 0.3 && Math.abs(h.x - it.x) < 14 && Math.abs(h.y - it.y) < 12
    if (sits && it.dim === 0) w.noise('switch', it.x, it.y - 30)
    it.dim = Math.max(0, Math.min(1, it.dim + (sits ? 0.8 : -1.6) * dt))
  },
  // The chair is a chair, not a picture of one.
  floor: (it, x) => (Math.abs(x - it.x) < 11 ? it.y - seat : null),
  paint(it, b, w) {
    window(it, b, w, -1)
    window(it, b, w, 1)
    chair(b.ctx, it.x, it.y)
    if (it.dim <= 0) return
    b.ctx.globalAlpha = it.dim * 0.55
    b.d('#1a1530', it.x - 48, it.y - 64, 96, 64)
    b.ctx.globalAlpha = 1
  },
}
/** Its square is the left one of the two in the middle of the room. */
export const between = (options) => ({ kind: room, w: 26, h: 32, dx: 8, ...options })

const basket = {
  layer: 1,
  reach: 14,
  prompt: (it, w) => (w.on(it.land, 'ticket') ? null : 'Take'),
  use(it, w) {
    w.set(it.land, it.sets, true, true)
    w.event = 'found'
    w.say(prints.ticket, w.hero, { murmur: true })
    w.noise('paper', it.x, it.y - 8)
    w.puff({ x: it.x, y: it.y - 12, vy: -20, spread: 24, count: 7, colors: [paper.light, paper.face] })
    return 'found'
  },
  paint(it, { d, disk }, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    for (let a = 0; a <= 3.1416; a += 0.1)
      d(wood.shade, x + 6 * Math.cos(a), y - 8 - 7 * Math.sin(a), 2, 2)
    // A ball of cream thread and a pair of needles.
    disk(ink, x - 3, y - 9, 4)
    disk(paper.face, x - 3, y - 9, 3)
    d(paper.light, x - 5, y - 10, 4)
    d('#d5f2dc', x + 1, y - 14, 1, 7)
    if (!w.on(it.land, 'ticket')) {
      const up = w.reduced ? 0 : R(Math.max(0, Math.sin(t * 1.7)))
      d(ink, x + 1, y - 17 - up, 8, 11)
      d(paper.light, x + 2, y - 16 - up, 6, 9)
      d('#9f514b', x + 2, y - 16 - up, 6, 2)
      d(wood.shade, x + 3, y - 12 - up, 4, 1)
    }
    d(ink, x - 8, y - 8, 17, 8)
    d(wood.light, x - 7, y - 7, 15, 6)
    for (let u = 0; u < 15; u++)
      for (let v = 0; v < 3; v++) if ((u + v) % 2) d(wood.gold, x - 7 + u, y - 6 + v * 2)
    d(wood.rim, x - 7, y - 7, 15)
  },
}
export const sewing = (options) => ({ kind: basket, w: 16, h: 18, sets: 'ticket', ...options })
