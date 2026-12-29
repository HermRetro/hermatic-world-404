import { hanging, high, long } from '../look/flags.js'
import { spring as settle } from '../../kit/parts/movers/machinery.js'

const clothKind = {
  layer: -3,
  // She stretches for its hem.
  reach: 17,
  start(it) {
    it.sway = it.swayV = 0
  },
  prompt: () => 'Tug',
  use(it, w, h) {
    it.swayV += h.x < it.x ? 120 : -120
    w.call('ropes', it.x, it.y, it, 120)
  },
  // Whoever runs past takes it along a little.
  touch(it, w, h) {
    it.swayV += h.vx * 0.012
  },
  step: (it, w, dt) => settle(it, 'sway', 0, dt, 30, 2),
  paint(it, b, w, t) {
    const breath = 1.4 * Math.sin(t * 0.7 + it.x)
    hanging(b, it.word, it.x, it.y - it.h, it.zoom, Math.max(-14, Math.min(14, it.sway)) + breath)
  },
}

/** A large old flag of a word nobody uses any more, hung up by its edge. Its square is the one its foot hangs in. */
export const cloth = ({ word, zoom = 2, ...more }) => ({
  kind: clothKind,
  w: long * zoom - 8,
  h: high * zoom,
  free: true,
  ...more,
  word,
  zoom,
})
