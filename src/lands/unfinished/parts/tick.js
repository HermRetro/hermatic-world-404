import { done } from '../../kit/parts/finds/done.js'

// Somebody goes through the sheet with a pencil and ticks off what has worked. It stays for good.
const lead = '#c9d4e8'
const line = [
  [-5, -7],
  [-2, -3],
  [6, -13],
]
const kind = {
  start(it, w) {
    it.at = w.kept(it) ? -9 : null
  },
  step(it, w) {
    if (it.at !== null || !it.once(w, it)) return
    it.at = w.time
    done(w, it)
    w.noise('pencil', it.x, it.y)
  },
  paint(it, b, w) {
    if (it.at === null) return
    const u = w.reduced ? 1 : Math.min(1, (w.time - it.at) / 0.5)
    const [a, c, e] = line.map(([x, y]) => [it.x + x, it.y + y])
    const part = (/** @type {number[]} */ [x, y], /** @type {number[]} */ [X, Y], n) =>
      b.line(lead, x, y, x + (X - x) * n, y + (Y - y) * n, 2)
    if (u > 0) part(a, c, Math.min(1, u * 3))
    if (u > 1 / 3) part(c, e, (u - 1 / 3) * 1.5)
  },
}

/** `once(w, it)` says when it has worked. */
export const tick = ({ once, ...more }) => ({ ...more, once, w: 14, h: 14, free: true, kind })
