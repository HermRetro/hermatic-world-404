import { cream, peach } from '../../../../art/brush.js'
import { clear, dotted, last } from '../dotted.js'
import { inside } from './things-inside.js'
import { outside } from './things-outside.js'

// Small things that answer. None of them is good for anything, and none of them says a word.
const R = Math.round
const things = { ...outside, ...inside }
const drawings = new Map()
const kind = {
  layer: -1,
  reach: 2,
  first: last,
  passing: true,
  start(it) {
    it.at = -99
    it.n = 0
  },
  prompt: (it, w) => (clear(w, it) ? things[it.look].word : null),
  use(it, w) {
    const { noise, puff } = things[it.look]
    if (w.time - it.at < 0.25) return null
    it.at = w.time
    it.n++
    w.noise(noise, it.x, it.y - it.h / 2)
    if (puff && !w.reduced) w.puff({ x: it.x, y: it.y - it.h + 5, ...puff })
    return 'operate'
  },
  paint(it, b, w) {
    const { w: wide, h, paint, lasts } = things[it.look]
    const [x, y] = [R(it.x) - (wide >> 1), R(it.y) - h]
    if (!clear(w, it)) {
      if (!drawings.has(it.look))
        drawings.set(
          it.look,
          dotted(wide + (wide % 2), h, ({ d }) => paint(d, 1, 0), 4),
        )
      return drawings.get(it.look)(b.ctx, it.x, it.y, false)
    }
    const u = Math.min(1, (w.time - it.at) / lasts)
    const still = w.reduced && u < 1 ? 0.5 : u
    paint((tone, p, q, wd = 1, hi = 1) => b.d(tone, x + R(p), y + R(q), R(wd), R(hi)), still, it.n % 7)
  },
}
/** One of them by its name: clock, cairn, pot, pail, wheel, box, drawers, shell, dial, books, coat, mushroom, shard, dish. */
export const trifle = (look, more = {}) => ({
  kind,
  look,
  w: things[look].w,
  h: things[look].h,
  ...more,
})

const answering = {
  layer: 3,
  reach: 3,
  first: last,
  passing: true,
  start: (it) => (it.at = -99),
  prompt: (it, w) => (clear(w, it) ? it.word : null),
  use(it, w) {
    if (w.time - it.at < 0.25) return null
    it.at = w.time
    w.noise(it.noise, it.x, it.y - it.up)
    w.puff({
      x: it.x,
      y: it.y - it.up,
      count: 5,
      spread: 22,
      vy: -18,
      life: 0.7,
      colors: [cream, peach],
    })
    return 'operate'
  },
}
/** The same for something that already stands there: `up` how high over the ground it is touched. */
export const answers = (options) => ({ kind: answering, w: 14, h: 24, up: 12, free: true, ...options })
