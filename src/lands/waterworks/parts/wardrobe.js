import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'

// It stands before the crack in the west wall, and something very large breathes behind it. There is nothing in it
// and never was.
const R = Math.round
const [wide, tall] = [44, 66]
const breath = 4.2

const shell = still(wide, tall, ({ d }, w, h) => {
  d(ink, 0, 0, w, h)
  d('#6d3945', 1, 1, w - 2, h - 2)
  d('#0a1826', 4, 7, w - 8, h - 14)
  d('#9f514b', 0, 1, w, 5)
  d('#ed965b', 0, 1, w, 1)
  d('#a85c50', 5, 13, w - 10, 2)
  d(ink, 1, h - 6, w - 2, 2)
  for (const x of [3, w - 9]) d(ink, x, h - 3, 6, 3)
})
const kind = {
  layer: 0,
  start(it) {
    it.open = 0
    it.goal = 0
    it.at = -99
    it.sigh = 0
  },
  prompt: (it) => (it.goal ? 'Close' : 'Open'),
  use(it, w) {
    it.goal = 1 - it.goal
    it.at = w.time
    w.noise(it.goal ? 'creak' : 'shut', it.x, it.y - 30)
    return 'operate'
  },
  step(it, w, dt) {
    it.open += Math.sign(it.goal - it.open) * Math.min(Math.abs(it.goal - it.open), dt * 3)
    if (Math.abs(w.hero.x - it.x) > 260) it.goal = 0
    const n = Math.floor(w.time / breath)
    if (n !== it.sigh) {
      it.sigh = n
      if (Math.abs(w.hero.x - it.x) < 420)
        w.noise('snore', it.x - 60, it.y - 20, { soft: true, size: 3 })
    }
  },
  paint(it, b, w) {
    const u = (w.time % breath) / breath
    const swell = Math.max(0, Math.sin(u * 2 * Math.PI))
    const shake = w.reduced || u > 0.5 ? 0 : R(Math.sin(w.time * 30) * swell * 0.8)
    const [x, y] = [R(it.x) + shake, R(it.y)]
    shell(b.ctx, x, y)
    // One hanger, and it swings a little with whoever breathes there.
    const lean = w.reduced ? 0 : R(2 * Math.sin(u * 2 * Math.PI))
    b.line('#c5b6b1', x, y - 52, x + lean, y - 48, 1)
    b.line('#c5b6b1', x + lean - 8, y - 43, x + lean, y - 48, 1)
    b.line('#c5b6b1', x + lean + 8, y - 43, x + lean, y - 48, 1)
    b.d('#c5b6b1', x + lean - 8, y - 43, 17, 1)
    const leaf = Math.max(3, R(18 * (1 - it.open)))
    for (const side of [-1, 1]) {
      const left = side < 0 ? x - 19 : x + 19 - leaf
      b.d(ink, left, y - 59, leaf + 1, 52)
      b.d('#9f514b', left + 1, y - 58, leaf - 1, 50)
      b.d('#c57351', left + 1, y - 58, leaf - 1, 1)
      if (leaf < 10) continue
      b.d('#6d3945', left + 4, y - 53, leaf - 7, 17)
      b.d('#6d3945', left + 4, y - 31, leaf - 7, 19)
      b.d('#ffcc87', side < 0 ? left + leaf - 3 : left + 2, y - 34, 2, 3)
    }
  },
}
export const wardrobe = (more = {}) => ({ kind, id: 'wardrobe', w: wide, h: tall, ...more })
