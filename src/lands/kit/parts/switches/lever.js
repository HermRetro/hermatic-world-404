import { ink, cream } from '../../../../art/brush.js'
import { still } from '../../paint/decor.js'
import { looks, shelf, bar, pilot, spring } from '../movers/machinery.js'
import { prompts } from '../../../words.js'

const leverFoot = shelf((style) =>
  still(30, 14, (b) => {
    const c = looks[style]
    b.d(ink, 1, 9, 28, 5)
    b.d(c.dark, 2, 10, 26, 4)
    b.d(c.mid, 2, 10, 22, 2)
    b.d(c.rim, 2, 10, 24, 1)
    b.d(ink, 5, 1, 20, 10)
    b.d(c.base, 6, 2, 18, 8)
    b.d(c.mid, 6, 2, 15, 5)
    b.d(c.light, 6, 3, 2, 6)
    b.d(c.rim, 6, 2, 17, 1)
    b.d(ink, 10, 3, 10, 3)
    b.d(c.dark, 11, 4, 8, 1)
    for (const u of [4, 24]) b.d(c.light, u, 11, 2, 1)
  }),
)

const knobOf = ({ x, y, lean }) => {
  const a = Math.max(-1.25, Math.min(1.25, lean)) * 0.72
  return [x + 19 * Math.sin(a), y - 9 - 19 * Math.cos(a)]
}

const leverKind = {
  touchedBy: { bobbin: true, key: true },
  start(it, w) {
    it.on = !!w.on(it.land, it.sets)
    it.lean = it.on ? 1 : -1
    it.leanV = 0
  },
  prompt: (it) => (it.keep && it.on ? null : prompts.pull),
  use(it, w) {
    w.set(it.land, it.sets, !it.on, it.keep)
    w.call('creak', it.x, it.y - 10, it, 120)
    return 'operate'
  },
  step(it, w, dt) {
    // It follows its signal, so two levers for one thing always agree.
    const on = !!w.on(it.land, it.sets)
    if (on !== it.on) {
      it.on = on
      w.noise('lever', it.x, it.y - 12)
      w.puff({ x: it.x, y: it.y - 9, count: 3, spread: 16, colors: ['#ffcc87'], life: 0.3 })
    }
    spring(it, 'lean', on ? 1 : -1, dt, 210, 13)
  },
  // Its knob, for her hand.
  grip: (it) => knobOf(it),
  paint(it, b) {
    const { x, y, style } = it
    const [u, v] = knobOf(it)
    bar(b, ink, x - 2, y - 9, u - 2, v, 5)
    bar(b, '#656985', x - 1, y - 9, u - 1, v, 3)
    bar(b, '#efc49a', x - 1, y - 9, u - 1, v)
    b.disk(ink, u, v - 2, 5)
    b.disk('#a45658', u, v - 2, 4)
    b.disk('#ff8a66', u - 1, v - 3, 2)
    b.d(cream, u - 2, v - 5, 2, 1)
    leverFoot(style)(b.ctx, x, y)
    pilot(b, x, y - 1, it.on)
  },
}

/**
 * A lever. E throws it to the other side and turns its signal on or off. Two
 * levers with the same signal move together.
 *
 * - `sets` the signal
 * - `keep` once thrown it stays, and is remembered for good
 * - `style` 'wood', 'iron', 'stone', 'brass'; its foot
 *
 * @param {any} options
 */
export function lever({ sets, keep = false, style = 'iron', ...more }) {
  return { kind: leverKind, sets, keep, style, w: 18, h: 30, ...more }
}
