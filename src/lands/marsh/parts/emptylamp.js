import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { still } from '../../kit/paint/decor.js'

// A lamp on an iron stand with nothing in it: no wick, no oil, only a small door that stands open. It is a
// house, and somebody has to want to live in it.
const [wide, tall] = [30, 50]
const drawing = (home) =>
  still(wide, tall, (b, w, h) => {
    const { d } = b
    const x = w / 2
    const iron = ['#3a3656', '#555073', '#978677']
    d(ink, x - 9, h - 4, 18, 4)
    d(iron[1], x - 8, h - 3, 16, 2)
    d(iron[2], x - 8, h - 3, 9, 1)
    d(ink, x - 3, h - 26, 6, 23)
    d(iron[0], x - 2, h - 26, 4, 23)
    d(iron[1], x - 2, h - 26, 1, 23)
    for (const v of [9, 17]) d(iron[2], x - 3, h - v, 6, 1)
    // The glass house: a foot, four bars, a roof with a ring on it.
    d(ink, x - 9, h - 28, 18, 4)
    d('#9f514b', x - 8, h - 27, 16, 2)
    d('#ffcc87', x - 8, h - 27, 9, 1)
    d(ink, x - 8, h - 43, 16, 16)
    d(home ? '#5f8f86' : '#1b2436', x - 7, h - 42, 14, 14)
    if (home) d('#a9cfc4', x - 4, h - 39, 8, 9)
    else {
      d('#3a6a70', x - 5, h - 40, 1, 8)
      d('#3a6a70', x + 3, h - 38, 1, 3)
      // The hook on which something small could sit.
      d(iron[2], x - 1, h - 42, 1, 6)
      d(iron[2], x - 1, h - 36, 3, 1)
    }
    d(iron[1], x - 3, h - 43, 1, 15)
    for (let n = 0; n < 5; n++) {
      d(ink, x - 10 + n * 2, h - 44 - n, 20 - n * 4, 1)
      if (n < 4) d(n ? '#694459' : '#9f514b', x - 9 + n * 2, h - 44 - n + 1, 18 - n * 4, 1)
    }
    d(ink, x - 2, h - 50, 4, 3)
    if (home) return
    // Its door stands open.
    d(ink, x + 7, h - 42, 7, 14)
    d('#22304a', x + 8, h - 41, 5, 12)
    d('#3a6a70', x + 9, h - 39, 1, 6)
  })
const [empty, full] = [drawing(false), drawing(true)]

const kind = {
  layer: 1,
  start: (it) => (it.lit = -9),
  /** Somebody small has found it. */
  welcome(it, w) {
    it.lit = w.time
    done(w, it, { y: it.y - 36 })
  },
  light: (it, w) => (w.kept(it) ? { x: it.x, y: it.y - 35, radius: 96 } : null),
  paint(it, b, w, t) {
    const home = w.kept(it)
    ;(home ? full : empty)(b.ctx, it.x, it.y)
    if (!home) return
    const bob = w.reduced ? 0 : Math.round(2 * Math.sin(t * 1.3))
    b.disk('#dff2d2', it.x, it.y - 35 + bob, 3)
    b.d('#fff3bb', it.x - 1, it.y - 36 + bob, 3, 2)
    emit(b.ctx, it.x, it.y - 35, 96, '#dff2d2', 1.1)
  },
}

/** `sets` a signal for good once a small light has moved in. */
export const emptyLamp = (options) => ({ kind, w: 18, h: 46, ...options })
