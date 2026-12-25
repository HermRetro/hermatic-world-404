import { ink, plum, rose, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { load } from './load.js'

function paintLantern(b, w, h, lit) {
  const { d } = b
  d(ink, 3, -4, 6, 1)
  d(ink, 2, -3, 1, 3)
  d(ink, 9, -3, 1, 3)
  d(rose, 4, -4, 3)
  d(ink, 1, 0, 10, 12)
  d(lit ? '#87404a' : plum, 2, 2, 8, 8)
  d(lit ? '#ff994c' : '#2b3050', 3, 2, 6, 7)
  if (lit) {
    d('#ffdf85', 4, 3, 4, 6)
    d(cream, 5, 5, 2, 3)
  } else {
    d('#65708e', 3, 3, 1, 4)
    d(ink, 6, 6, 1, 3)
  }
  for (const y of [0, 9]) {
    d(ink, 0, y, 12, 3)
    d(rose, 1, y + (y ? 1 : 0), 10)
    d(peach, 1, y + (y ? 1 : 0), 5)
  }
}
const lanterns = [(b, w, h) => paintLantern(b, w, h, true), (b, w, h) => paintLantern(b, w, h, false)]

/**
 * A lantern lights whatever is near it, on her head or on the ground. Water puts it out;
 * a fire, a burning stick or a brazier lights it again. `lit: false` starts it dark.
 *
 * @param {{ lit?: boolean, radius?: number, id?: string } & Record<string, any>} [options]
 */
export const lantern = ({ lit = true, radius = 92, ...more } = {}) =>
  load({
    name: 'lantern',
    w: 12,
    h: 12,
    weight: 0.5,
    paint: lanterns,
    start(it) {
      it.lit = lit
      it.pose = lit ? 0 : 1
    },
    step(it, w) {
      if (!it.lit || w.levelAt(it.x, it.y - 4) === null) return
      it.lit = false
      it.pose = 1
      w.noise('hiss', it.x, it.y)
      w.puff({
        x: it.x,
        y: it.y - 10,
        vy: -30,
        spread: 10,
        gravity: -30,
        colors: ['#8993ae', '#dff7ee'],
      })
    },
    cold: (it, w) => !it.lit && w.levelAt(it.x, it.y - 4) === null,
    kindle(it, w) {
      if (it.lit || w.levelAt(it.x, it.y - 4) !== null) return false
      it.lit = true
      it.pose = 0
      w.puff({ x: it.x, y: it.y - 8, count: 4, glow: true })
      return true
    },
    light: (it) => (it.lit ? { x: it.x, y: it.y - 6, radius } : null),
    live(it, b, w, t, x, y) {
      if (!it.lit) return
      if (!w.reduced) b.d('#ffffff', x - 1 + (Math.sin(t * 5 + it.homeX) > 0 ? 1 : 0), y - 8)
      emit(b.ctx, x, y - 6, radius, undefined, 1.15)
    },
    ...more,
  })
