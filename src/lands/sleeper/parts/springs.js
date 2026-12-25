import { cream, ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { spring } from '../../kit/parts/movers/spring.js'

// The bench by the gap in the racks. A piece is missing from its back, and for as long as that is so nobody is
// thrown anywhere: it only sinks and sighs.
const base = spring({ look: 'mattress', power: 9 })
const high = 17
const R = Math.round

const back = still(52, 40, ({ d }, w, h) => {
  for (const x of [3, w - 9]) {
    d(ink, x, 1, 6, h - 1)
    d('#7c4650', x + 1, 2, 4, h - 2)
  }
  // Buttoned plush in a frame, right to the edge of the hole.
  d(ink, 1, 0, w - 2, 25)
  d('#c57351', 2, 1, w - 4, 1)
  d('#7a4260', 2, 2, w - 4, 22)
  for (let x = 7; x < w - 4; x += 8) d('#5a3158', x, 3, 1, 20)
  for (let x = 7; x < w - 4; x += 8) d(peach, x, x % 16 < 8 ? 6 : 19, 1, 1)
})
const plush = still(50, 9, ({ d }, w, h) => {
  d(ink, 0, 0, w, h)
  d('#9f514b', 1, 1, w - 2, h - 2)
  d('#c57351', 1, 1, w - 2, 2)
  for (let x = 6; x < w; x += 9) d('#7a4260', x, 3, 1, h - 4)
})

const mended = (it, w) => w.found.has('home:sleeper-1')

const kind = {
  ...base.kind,
  layer: -5,
  box: (it) => ({
    left: it.x - 24,
    right: it.x + 24,
    top: it.y - high,
    bottom: it.y - high + 4,
    ledge: true,
  }),
  push(it, w, h, input) {
    if (mended(it, w)) return base.kind.push(it, w, h, input)
    if (h.ground === it && !it.held) w.noise('sigh', it.x, it.y - high, { soft: true })
    it.held = h.ground === it ? 1 : 0
  },
  paint(it, b, w) {
    const flat = Math.max(0, R(w.reduced ? 0 : it.flat))
    const [x, y] = [R(it.x), R(it.y)]
    back(b.ctx, x, y)
    const sunk = mended(it, w) ? flat : 3
    plush(b.ctx, x, y - 9 + Math.min(5, sunk))
    // What makes it a bench again.
    if (!mended(it, w)) return
    for (const u of [-15, 0, 15]) {
      b.d(ink, x + u - 3, y - 9, 7, 7)
      for (let v = 0; v < 6; v += 2) b.d(v % 4 ? '#8993ae' : cream, x + u - 2, y - 8 + v, 5, 1)
    }
  },
}

/** A bench that is a spring once `home:sleeper-1` lies in its back. */
export const springs = (more = {}) => ({ ...base, kind, w: 48, h: high, free: true, ...more })
