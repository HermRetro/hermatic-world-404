import { ink } from '../../../art/brush.js'
import { block, brass } from '../furniture/wood.js'

// The Hill, a while ago: a finch of the usual size on one blue egg, sitting very upright.
const kind = {
  layer: 1,
  paint(it, { d, disk, line }, w) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    const t = w.reduced ? 0 : w.time
    for (let v = 0; v < 6; v++) {
      const half = 11 - (v * v) / 6
      d(ink, x - half - 1, y - 6 + v, half * 2 + 2)
      d(v < 2 ? '#d99a52' : '#8d4c47', x - half, y - 6 + v, half * 2)
    }
    disk(ink, x, y - 8, 5, 5)
    disk('#7cc3c9', x, y - 8, 4, 4)
    d('#b5e3dc', x - 2, y - 10, 2, 2)
    // She breathes as slowly as she does now, and looks at whoever comes.
    const up = Math.sin(t * 1.25) > 0.3 ? 1 : 0
    const side = Math.sign(w.hero.x - it.x) || 1
    disk(ink, x, y - 16 - up, 5, 6)
    disk('#4d7a56', x, y - 16 - up, 4, 5)
    d('#c98a68', x - 2, y - 15 - up, 5, 4)
    d('#8fae62', x - 2, y - 21 - up, 4, 1)
    d(ink, x + side * 2 - (side < 0 ? 1 : 0), y - 18 - up, 1, 2)
    block({ d }, x + side * 5 - 1, y - 17 - up, 2, 1, brass)
    line('#4d7a56', x - side * 4, y - 13, x - side * 8, y - 11, 2)
  },
}
export const oldFinch = (more = {}) => ({ kind, era: 'then', w: 26, h: 26, ...more })
