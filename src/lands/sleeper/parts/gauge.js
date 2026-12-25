import { ink } from '../../../art/brush.js'
import { leftOf, lineOf } from '../line.js'

// The loading gauge: the only fixed thing as high as the country is. Whoever stands on what goes by is held
// back by its bar and left behind on the roof; sitting, she fits under it, and so does the lamp, which bows.
const size = 16
const bells = 6

const kind = {
  always: true,
  layer: 4,
  box: (it) => ({ left: it.x - 20, right: it.x + 20, top: it.y, bottom: it.y + size }),
  push(it, w, h) {
    // On a rope both hands are over her head, and the bar takes it out of them.
    if (
      !h.hold ||
      h.hold.kind === 'seat' ||
      Math.abs(h.x - it.x) > 32 ||
      h.y < it.y - 4 ||
      h.y - 40 > it.y + size
    )
      return
    h.hold = null
    h.grip = 0.5
    it.rung = 1
  },
  step(it, w, dt) {
    it.rung = Math.max(0, (it.rung ?? 0) - dt)
    const line = lineOf(it.land)
    // The lamp of the platform touches it, once a lap.
    const lamp = leftOf(it.land, line.hooks.indexOf('h')) + 8 * size + 40
    const near = Math.abs(lamp - it.x) < 20
    if (near && !it.near && line.speed) {
      it.rung = 1
      w.call('glass', it.x, it.y, it, 260)
    }
    it.near = near
  },
  paint(it, b, w, t) {
    const { d } = b
    const [x, y] = [it.x, it.y]
    const foot = it.land.top + 22 * size
    d(ink, x + 24, y - 14, 10, foot - y + 14)
    d('#4b5580', x + 25, y - 13, 8, foot - y + 13)
    d('#a9b4c4', x + 25, y - 13, 1, foot - y + 13)
    for (let v = y + 24; v < foot; v += 28) d(ink, x + 28, v, 3, 3)
    d(ink, x + 20, foot - 6, 18, 6)
    d('#8993ae', x + 21, foot - 5, 16, 2)
    // The arm, a strut under its root, and the bar in the colours of a warning.
    b.line(ink, x + 26, y + 40, x + 8, y + 15, 5)
    b.line('#4b5580', x + 26, y + 40, x + 8, y + 15, 3)
    d(ink, x - 21, y - 1, 48, 18)
    d('#7c4650', x - 20, y, 46, 16)
    d('#ed965b', x - 20, y, 46, 1)
    for (let u = -20; u < 20; u += 10)
      for (let v = 0; v < 13; v++) d('#ffcc87', x + u + (v >> 1), y + 2 + v, 4, 1)
    for (let n = 0; n < bells; n++) {
      const swing = it.rung && !w.reduced ? Math.round(3 * it.rung * Math.sin(t * 17 + n)) : 0
      const u = x - 17 + n * 7
      d(ink, u, y + 16, 1, 4)
      d(ink, u - 2 + swing, y + 19, 6, 6)
      d('#ffcc87', u - 1 + swing, y + 20, 4, 4)
      d('#fff3bb', u - 1 + swing, y + 20, 1, 2)
    }
  },
}

/** Its square is the middle of the bar. */
export const gauge = (land) => ({
  kind,
  id: 'gauge',
  x: land[0] + 12 * size + 8,
  y: land[1] + 14 * size,
  free: true,
  w: 60,
  h: 140,
})
