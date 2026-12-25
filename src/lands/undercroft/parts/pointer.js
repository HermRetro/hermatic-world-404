import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { spring } from '../../kit/parts/movers/machinery.js'
import { done } from '../../kit/parts/finds/done.js'
import { brass, ink, iron } from '../furniture/piece.js'

// The pointer behind a lid of the sundial. All six turn together, and once one was turned they go with the sun.
const pointer = {
  layer: -2,
  // In the lowest she has to put her arm in.
  reach: 28,
  start(it, w) {
    it.turned = w.on(it.land, 'sundial') ? 1 : 0
    it.turnedV = 0
  },
  prompt: (it, w) => (w.on(it.land, 'sundial') || !(it.lid?.up > 0.9) ? null : 'Turn'),
  use(it, w) {
    done(w, it)
    w.noise('great-bell', it.x, it.y - 16, { soft: true })
    w.puff({ x: it.x, y: it.y - 18, count: 14, wide: 14, spread: 20, vy: -14, life: 1, colors: [brass[4], brass[3]] }) // prettier-ignore
    return 'operate'
  },
  step(it, w, dt) {
    if (!it.lid)
      Object.defineProperty(it, 'lid', {
        value: it.land.things.find((one) => one !== it && one.of === it.of && one.n === it.n),
      })
    spring(it, 'turned', w.on(it.land, 'sundial') ? 1 : 0, dt, 60, 7)
  },
  paint(it, b, w) {
    const { x } = it
    const y = it.y - 17
    const on = w.on(it.land, 'sundial')
    b.disk(ink, x, y, 8)
    b.disk(iron[2], x, y, 7)
    b.disk(iron[1], x, y, 5)
    const a = -2.2 + it.turned * 2.2 + (on ? ((w.hour() % 12) / 6) * Math.PI : 0)
    b.line(ink, x, y, x + 7 * Math.sin(a), y - 7 * Math.cos(a), 3)
    b.line(brass[4], x, y, x + 7 * Math.sin(a), y - 7 * Math.cos(a), 1)
    b.d(ink, x - 1, y - 1, 3, 3)
    b.d(ink, x - 2, y + 8, 5, 9)
    b.d(brass[2], x - 1, y + 8, 3, 9)
    if (on || it.lid?.up > 0.5) emit(b.ctx, x, y, 26, gold, 0.8)
  },
}
export const dialPointer = (options) => ({
  kind: pointer,
  w: 14,
  h: 26,
  free: true,
  sets: 'sundial',
  ...options,
})
