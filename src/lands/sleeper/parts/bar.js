import { cream, ink } from '../../../art/brush.js'

// The lower edge of the barrier: a striped bar across the way, with nothing below it. Whoever walks against it
// makes it rattle.
const long = 34
const high = 11

const kind = {
  layer: 1,
  always: true,
  start: (it) => Object.assign(it, { jolt: 0, met: false }),
  step(it, w, dt) {
    it.jolt = Math.max(0, it.jolt - dt)
    it.gate ??= it.land.things.find((one) => one.name === 'barrier')
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 19 && Math.abs(h.y - it.y) < 40 && !h.low
    if (near && !it.met && !w.on(it.land, 'barrier')) {
      it.jolt = 0.35
      w.noise('clank', it.x, it.y - 34)
    }
    it.met = near
  },
  paint(it, b, w) {
    if (!it.gate || it.gate.open > 2) return
    const shake = it.jolt > 0 && !w.reduced ? Math.sign(Math.sin(it.jolt * 60)) : 0
    const [x, y] = [Math.round(it.x) - long / 2 + shake, Math.round(it.gate.y) - high]
    b.d(ink, x - 1, y - 1, long + 2, high + 2)
    b.d(cream, x, y, long, high)
    for (let v = 0; v < high; v++)
      for (let u = 0; u < long; u++) if ((u + v) % 14 < 7) b.d('#c75b55', x + u, y + v, 1, 1)
    b.d('#5a3158', x, y + high - 1, long, 1)
  },
}

/** Set it on the floor below the gate called `barrier`. */
export const bar = () => ({ kind, id: 'barrier-bar', w: long, h: 48, free: true, era: 'now' })
