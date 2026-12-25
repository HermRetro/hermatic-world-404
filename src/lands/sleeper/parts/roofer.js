import { cream, ink, peach } from '../../../art/brush.js'
import { at } from '../../kit/place.js'

// Somebody leans out over the roof of the Works and paints the evening that is just going by. Whoever comes near
// finds a shut lid and a drop of fresh paint, and nobody on board will have seen anything.
const [near, far] = [110, 170]
const wet = ['#d4744a', '#8a62a0', '#3f8a7a', '#dca440']

const kind = {
  layer: -1,
  reach: 14,
  start: (it) => Object.assign(it, { up: 1, knocked: 99, brush: 0 }),
  step(it, w, dt) {
    const gap = Math.hypot(w.hero.x - it.x, w.hero.y - it.y)
    if (gap < near) it.shy = true
    else if (gap > far) it.shy = false
    const was = it.up
    it.up = Math.max(0, Math.min(1, it.up + (it.shy ? -4 : 0.8) * dt))
    if (was && !it.up) w.noise('knock', it.x, it.y, { soft: true })
    it.knocked += dt
    it.brush += dt
  },
  prompt: (it) => (it.up || it.knocked < 3 ? null : 'Knock'),
  use(it, w) {
    it.knocked = 0
    w.call('knock', it.x, it.y, it, 160)
    return 'operate'
  },
  paint(it, b, w) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    const { d } = b
    if (it.up > 0) somebody(b, x, y, it, w.reduced)
    // Knocked at, a hand puts the brush out, and takes it in again.
    const out = it.up ? 0 : Math.max(0, Math.min(1, 6 * (it.knocked - 0.7), 6 * (2.2 - it.knocked)))
    if (out) {
      const v = y - 6 - Math.round(17 * out)
      d(ink, x + 1, v, 4, y - v)
      d('#d4a27c', x + 2, v + 6, 2, y - v - 6)
      d(ink, x, v - 1, 6, 8)
      d(wet[1], x + 1, v, 4, 6)
      d('#9a6248', x, y - 12, 6, 4)
    }
    // The hatch, its lid thrown back or resting on whatever comes out of it.
    d(ink, x - 15, y - 6, 30, 6)
    d('#4f8a78', x - 14, y - 5, 28, 4)
    d('#c9e0b8', x - 14, y - 5, 28, 1)
    if (it.up > 0.4) {
      d(ink, x - 20, y - 26, 6, 22)
      d('#2f6b5f', x - 19, y - 25, 4, 20)
    } else {
      d(ink, x - 16, y - 10 - Math.round(3 * out), 32, 5)
      d('#2f6b5f', x - 15, y - 9 - Math.round(3 * out), 30, 3)
      d('#c9e0b8', x - 15, y - 9 - Math.round(3 * out), 30, 1)
    }
    d(wet[0], x + 18, y - 1, 5, 1)
    d(wet[0], x + 25, y - 1, 2, 1)
  },
}

// Seen from behind: the woollen hat, a red coat, and an arm with a brush that is longer than she is.
function somebody({ d, disk, line }, x, y, it, still) {
  const foot = y - 4
  const rise = Math.round(26 * it.up)
  const v = foot - rise
  d(ink, x - 8, v + 9, 17, rise - 9)
  d('#a45658', x - 7, v + 10, 15, rise - 10)
  d('#c75b55', x - 7, v + 10, 3, rise - 10)
  disk(ink, x, v + 4, 7)
  disk('#9a6248', x, v + 5, 6)
  d(ink, x - 7, v - 3, 15, 7)
  d('#7fb6a8', x - 6, v - 2, 13, 5)
  d(cream, x - 6, v + 2, 13, 1)
  d(peach, x - 1, v - 5, 3, 3)
  if (it.up < 0.7) return
  const u = still ? 0.4 : 0.5 + 0.5 * Math.sin(it.brush * 1.9)
  const [a, c] = [x + 21 + Math.round(6 * u), v - 20 + Math.round(16 * u)]
  line(ink, x + 5, v + 12, x + 13, v + 5, 5)
  line('#a45658', x + 6, v + 13, x + 13, v + 6, 3)
  line(ink, x + 12, v + 5, a, c, 3)
  line('#d4a27c', x + 13, v + 6, a, c + 1, 1)
  d(ink, a - 1, c - 6, 6, 8)
  d(wet[Math.floor(it.brush / 9) % 4], a, c - 5, 4, 6)
}

export const roofer = at(336, 19, { id: 'roofer', kind, w: 32, h: 40, free: true, era: 'now' })
