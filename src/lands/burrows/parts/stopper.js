import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { speck } from '../../kit/paint/raster.js'

const R = Math.round

// How the ways look that are shut. Each fills its opening from edge to edge.
const looks = {
  /** Earth pushed into a hole, with a few stones in it. */
  earth(b, x, y, w, h) {
    for (let u = 0; u < w; u++) {
      const a = R(2 * Math.sin(u * 0.4))
      b.d('#41234b', x + u, y, 1, h)
      b.d(speck(u >> 2, 1, 3) < 0.5 ? '#5a2f4c' : '#4a2742', x + u, y + 3 + a, 1, h - 6)
    }
    for (let n = 0; n < (w * h) / 130; n++) {
      const [u, v] = [4 + speck(n, 2, 4) * (w - 8), 5 + speck(n, 3, 4) * (h - 10)]
      b.disk('#2a1830', x + u, y + v, 4, 3)
      b.disk('#7a3f49', x + u, y + v - 1, 3, 2)
    }
  },
  /** One large grey stone, wider than the hole that it closes. */
  stone(b, x, y, w, h) {
    for (let v = 0; v < h; v++) {
      const s = (2 * v) / h - 1
      const wide = (w / 2 + 7) * Math.sqrt(1 - s ** 4)
      const [left, right] = [x + w / 2 - wide + 1.5 * Math.sin(v * 0.21), x + w / 2 + wide + 2 * Math.sin(v * 0.13 + 2)].map(R) // prettier-ignore
      b.d(ink, left - 1, y + v, right - left + 2, 1)
      b.d('#41475c', left, y + v, right - left, 1)
      b.d('#59647a', left + 2, y + v, R((right - left) * 0.62), 1)
      if (v > 2) b.d('#8993ae', left, y + v, v < h * 0.4 ? 3 : 1, 1)
      if (v > 2 && v < 8) b.d('#8993ae', left + 2, y + v, right - left - 5, 1)
    }
    // It has been rolled before, and has kept a few marks of it.
    for (const [u, v, long] of [[0, 0.32, 9], [6, 0.55, 7], [-2, 0.74, 10]]) b.line('#2b3654', x + u, y + h * v, x + u + long, y + h * v + 4, 1) // prettier-ignore
  },
  /** Boards nailed over it. */
  boards(b, x, y, w, h) {
    b.d(ink, x, y, w, h)
    for (let v = 0; v < h; v += 11) {
      const lean = R((speck(v, 1, 2) - 0.5) * 3)
      b.d('#6d3945', x, y + v + 1 + lean, w, 9)
      b.d('#9f514b', x, y + v + 1 + lean, w, 4)
      b.d('#c57351', x, y + v + 1 + lean, w, 1)
      for (const u of [3, w - 5]) b.d('#ffcc87', x + u, y + v + 4 + lean, 2, 2)
    }
  },
  /** A plum curtain, nailed down. */
  cloth(b, x, y, w, h) {
    b.d(ink, x - 2, y - 2, w + 4, 5)
    b.d('#c57351', x - 2, y - 1, w + 4, 2)
    for (let u = 0; u < w; u++) {
      const fold = Math.sin(u * 0.9)
      b.d(
        fold > 0.4 ? '#a04a68' : fold < -0.5 ? '#512c51' : '#7a3458',
        x + u,
        y + 2,
        1,
        h - 3 + (u % 3 ? 1 : 0),
      )
    }
    for (const u of [1, w - 3]) b.d('#ffcc87', x + u, y + h - 4, 2, 2)
  },
  /** The back of somebody who eats well. */
  fur(b, x, y, w, h) {
    b.disk(ink, x + w / 2, y + h / 2, w / 2 + 1, h / 2)
    b.disk('#8d5a4c', x + w / 2, y + h / 2, w / 2 - 1, h / 2 - 1)
    b.disk('#a8705a', x + w / 2 + 1, y + h * 0.4, w / 2 - 4, h * 0.28)
    b.disk('#fff3bb', x + w / 2 + 3, y + h * 0.66, 6, 5)
    b.disk('#ffcc87', x + w / 2 + 4, y + h * 0.7, 4, 3)
  },
}

const kind = {
  start(it, w) {
    it.gap = w.meets(it) ? 1 : 0
  },
  box: (it) =>
    it.gap < 1
      ? { left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - it.h, bottom: it.y }
      : null,
  mark: (it) => (it.gap < 1 ? 'left' : null),
  step(it, w, dt) {
    if (w.meets(it)) it.gap = Math.min(1, it.gap + dt / 0.5)
    else if (it.gap) it.gap = 0
  },
  paint(it, b) {
    if (it.gap === 1) return
    const { ctx } = b
    const before = ctx.globalAlpha
    ctx.globalAlpha = before * (1 - it.gap)
    looks[it.look](b, R(it.x - it.w / 2), it.y - it.h, it.w, it.h)
    ctx.globalAlpha = before
  },
}

/**
 * Shuts an opening until its signal is on. It is what stands there as long as nothing better does: whoever
 * builds the puzzle puts the real thing in its place.
 *
 * - `when` the signals that open it
 * - `wide`, `tall` squares; its square is the lowest one in the middle, or left of the middle
 * - `look` 'earth', 'stone', 'boards', 'cloth', 'fur'
 */
export const stopper = ({ when, wide = 1, tall = 4, look = 'earth', ...more }) => ({
  kind,
  when,
  look,
  w: wide * size,
  h: tall * size,
  dx: wide % 2 ? 0 : size / 2,
  ...more,
})
