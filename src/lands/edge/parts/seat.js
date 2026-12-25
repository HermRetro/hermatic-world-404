import { done } from '../../kit/parts/finds/done.js'
import { toward } from '../../kit/parts/machinery.js'
import { chalk, ink, silk, wood } from '../look/tones.js'

// Somebody's chair, as far out as there is a floor. A cup beside it steams, and nobody has ever been seen here.
// Whoever sits down for a while sees the evening get one tone deeper, and finds that half a biscuit was left.
const R = Math.round
const S = Math.sin
const near = 26
const settles = 1.6

const kind = {
  layer: -1,
  start: (it, w) => Object.assign(it, { sat: 0, deep: 0, shown: w.kept(it) }),
  step(it, w, dt) {
    const h = w.hero
    const here = h.sit > 0 && Math.abs(h.x - it.x) < near && Math.abs(h.y - it.y) < 20
    it.sat = here ? it.sat + dt : 0
    it.deep = toward(it.deep, it.sat > settles ? 1 : 0, dt / (here ? 5 : 3))
    it.land.state.deeper = it.deep
    if (it.sat < settles + 2 || it.shown) return
    it.shown = true
    w.noise('porcelain', it.x + 18, it.y - 12, { soft: true })
    done(w, it, { x: it.x + 18, y: it.y - 12 })
  },
  // Sitting here lets the evening go on, as beside a fire.
  rests: () => true,
  prompt: (it, w) => (w.hero.sit ? null : 'Touch'),
  wants: () => null,
  use(it, w) {
    w.noise('wood', it.x, it.y - 20)
    return 'operate'
  },
  paint(it, { d, line }, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    // Turned to the west, with a blanket over its back.
    line(ink, x + 10, y, x + 13, y - 38, 4)
    line(wood[1], x + 10, y, x + 13, y - 38, 2)
    line(ink, x - 10, y, x - 8, y - 15, 4)
    line(wood[2], x - 10, y, x - 8, y - 15, 2)
    d(ink, x - 12, y - 17, 25, 5)
    d(wood[1], x - 11, y - 16, 23, 3)
    d(wood[0], x - 11, y - 16, 23, 1)
    d(ink, x + 7, y - 37, 9, 19)
    d(silk[2], x + 8, y - 36, 7, 17)
    for (let v = 0; v < 17; v += 5) d(silk[0], x + 8, y - 34 + v, 7, 1)
    // A crate turned over, for the cup.
    d(ink, x + 17, y - 11, 18, 11)
    d(wood[2], x + 18, y - 10, 16, 9)
    d(wood[0], x + 18, y - 10, 16, 1)
    d(wood[3], x + 18, y - 6, 16, 1)
    d(ink, x + 19, y - 18, 8, 7)
    d(chalk[0], x + 20, y - 17, 6, 5)
    d(chalk[2], x + 24, y - 17, 2, 5)
    d(ink, x + 27, y - 16, 2, 3)
    if (it.shown) {
      d(ink, x + 28, y - 13, 6, 3)
      d(silk[1], x + 29, y - 13, 4, 2)
    }
    for (let n = 0; n < 9; n++) {
      const rise = w.reduced ? n : (n + ((t * 5) % 1)) % 9
      const u = R(1.6 * S(n * 0.8 + (w.reduced ? 0 : t)))
      if (n < 7) d(n < 4 ? '#fff6ea' : chalk[1], x + 23 + u, R(y - 20 - rise * 1.6), 1, 1)
    }
  },
}

/** The quiet place of this land. How much deeper the evening is stands in `land.state.deeper`, 0 to 1. */
export const seat = () => ({ kind, id: 'chair', era: 'now', w: 40, h: 40 })
