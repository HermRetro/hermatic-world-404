import { ink } from '../../../art/brush.js'

// A red string from the roof with nothing on it but what hangs there. It swings when somebody walks on the board.
const kind = {
  layer: 0,
  start: (it) => (it.swing = 0),
  step(it, w, dt) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 280 && Math.abs(h.y - it.y) < 40 && Math.abs(h.vx) > 20
    it.swing = near ? Math.min(1, it.swing + dt * 2) : Math.max(0, it.swing - dt * 0.4)
  },
  paint(it, b, w, t) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    const foot = y - 14
    const bow = w.reduced ? 0 : Math.sin(t * 3) * 3 * it.swing
    b.d(ink, x - 3, y - it.h, 6, 4)
    b.d('#ed965b', x - 2, y - it.h, 4, 3)
    for (let v = y - it.h + 4; v < foot; v += 2)
      b.d('#c4545c', x + Math.round(bow * Math.sin(((v - y + it.h) / (it.h - 14)) * Math.PI)), v, 1, 2)
  },
}
export const string = ({ tall, ...more }) => ({ kind, w: 8, h: tall, free: true, ...more })
