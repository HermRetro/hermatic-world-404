import { ink } from '../../../art/brush.js'
import { roofOver, floorUnder } from '../../kit/parts/movers/machinery.js'

const R = Math.round
const gravity = 700

const fillOf = (it) => it.kind.fill ?? it.fill

/** Wets the highest thing under a place that takes water, one with `fill(it, w)`, but not `by`. Says which. */
export function wetBelow(w, x, y, far = 420, by = null) {
  let best = null
  for (const it of w.awake) {
    if (!fillOf(it) || it.gone || Math.abs(it.x - x) > it.w / 2 + 2 || it.y < y - 4 || it.y - y > far)
      continue
    if (it === by || it === w.carried || (best && best.y - best.h <= it.y - it.h)) continue
    best = it
  }
  if (best) fillOf(best)(best, w)
  return best
}

const kind = {
  layer: -1,
  start(it, w) {
    it.top = (it.from ?? roofOver(w, it.x, it.y - 20, 40) ?? it.y - 80) + 3
    it.foot = floorUnder(w, it.x, it.y - 6, 30) ?? it.y
    it.long = Math.sqrt((2 * (it.foot - it.top)) / gravity)
    it.fell = 0
  },
  step(it, w) {
    const n = Math.floor((w.time + it.every - it.after - it.long) / it.every)
    if (n === it.fell) return
    it.fell = n
    const hit = wetBelow(w, it.x, it.top)
    const y = hit ? hit.y - hit.h : it.foot
    w.noise('drip', it.x, y, { range: 240 })
    w.puff({ x: it.x, y: y - 1, vy: -34, spread: 22, count: 4, life: 0.35, gravity: 260, colors: ['#7fb6bd', '#dfeee0'] }) // prettier-ignore
  },
  paint(it, b, w) {
    const x = R(it.x)
    // A bit of root with its end cut off, and what gathers there.
    b.d(ink, x - 3, it.top - 6, 7, 6)
    b.d('#7b4442', x - 2, it.top - 6, 5, 5)
    b.d('#d08a5c', x - 2, it.top - 6, 1, 5)
    const t = (w.time + it.every - it.after) % it.every
    if (t < it.long && !w.reduced) {
      const y = R(it.top + (gravity * t * t) / 2)
      b.d('#7fb6bd', x - 1, y, 2, 4)
      b.d('#dfeee0', x - 1, y + 2, 1, 1)
    } else {
      const drop = Math.min(3, R(((t - it.long) / (it.every - it.long)) * 4))
      if (drop > 0) b.d('#7fb6bd', x - 1, it.top, 2, drop)
    }
  },
}

/**
 * Water that drips out of a root end in the roof, on the floor its square stands on. Whatever is under it and
 * has `fill(it, w)` is wetted, once a drop. `every` seconds a drop, the first `after` so many.
 * @param {{ every?: number, after?: number, [more: string]: any }} options
 */
export const drip = ({ every = 2, after = 0, ...more } = {}) => ({ kind, every, after, w: 8, ...more })
