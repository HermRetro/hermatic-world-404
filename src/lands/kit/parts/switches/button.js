import { clamp } from '@hermretro/hermatic-engine/core/math'
import { ink, peach, cream } from '../../../../art/brush.js'
import { looks, sheet, shelf, bar, pilot } from '../movers/machinery.js'
import { toward } from '../../numbers.js'
import { prompts } from '../../../words.js'

const mint = '#86ffdc'
const R = Math.round

const clockFace = shelf((style) =>
  sheet(29, 45, (b) => {
    const c = looks[style]
    b.d(ink, 5, 26, 19, 19)
    b.d(c.base, 6, 27, 17, 17)
    b.d(c.mid, 6, 27, 14, 9)
    b.d(c.light, 6, 28, 2, 14)
    b.d(c.dark, 6, 41, 17, 3)
    b.d(ink, 3, 42, 23, 3)
    b.d(c.light, 4, 43, 20, 1)
    b.disk(ink, 14, 14, 14)
    b.disk(c.base, 14, 14, 13)
    b.disk(c.light, 13, 13, 12)
    b.disk(c.rim, 14, 13, 11)
    b.disk(ink, 14, 14, 11)
    b.disk('#1a2140', 14, 14, 10)
  }),
)

const deepOf = (it) => R(3 * Math.min(1.3, it.pressed))

const buttonKind = {
  touchedBy: { bobbin: true, key: true },
  always: true,
  runsOn: true,
  start(it, w) {
    it.on = !!w.on(it.land, it.sets)
    it.left = it.on ? it.seconds : 0
    it.pressed = it.on ? 1 : 0
  },
  prompt: (it) => (it.on && it.keep ? null : prompts.push),
  use(it, w) {
    it.on = true
    it.left = it.seconds
    it.pressed = 1.6
    w.set(it.land, it.sets, true, it.keep)
    w.call('knock', it.x, it.y - 12, it, 90)
    return 'operate'
  },
  step(it, w, dt) {
    it.pressed = toward(it.pressed, it.on ? 1 : 0, dt * 7)
    if (!it.on || it.keep) return
    if (!w.on(it.land, it.sets)) {
      // Somebody else has put it out.
      it.on = false
      it.left = 0
      return
    }
    const before = it.left
    it.left -= dt
    // It hurries towards the end.
    const beat = it.left < it.seconds * 0.3 ? 0.25 : 0.5
    if (Math.ceil(before / beat) !== Math.ceil(it.left / beat))
      w.noise('tick', it.x, it.y - 30, { last: beat < 0.5 })
    if (it.left > 0) return
    it.on = false
    w.set(it.land, it.sets, false)
    w.noise('spring', it.x, it.y - 12)
  },
  // The knob from above, on her side of it.
  grip: (it, h) => [it.x + clamp(h.x - it.x, -4, 4), it.y - 13 + deepOf(it)],
  paint(it, b) {
    const { x, y, style } = it
    clockFace(style)(b.ctx, x - 14, y - 45)
    const part = it.keep ? (it.on ? 1 : 0) : Math.max(0, it.left / it.seconds)
    const [cx, cy] = [x, y - 31]
    for (let n = 0; n < 12; n++) {
      const a = (n * Math.PI) / 6
      const lit = n / 12 < part
      const [u, v] = [cx + 8 * Math.sin(a), cy - 8 * Math.cos(a)]
      b.d(lit ? mint : '#555073', u - 1, v - 1, lit ? 3 : 2, lit ? 3 : 2)
    }
    const a = part * 2 * Math.PI
    bar(b, cream, cx, cy, cx + 6 * Math.sin(a), cy - 6 * Math.cos(a))
    b.d('#ff8a66', cx - 1, cy - 1, 3, 3)
    // The knob goes in under her hand and creeps out again.
    const deep = deepOf(it)
    b.d(ink, x - 6, y - 15, 13, 11)
    b.d('#6e3345', x - 5, y - 14, 11, 9)
    b.d(it.on ? '#a45658' : '#c75b55', x - 5, y - 14 + deep, 11, 8 - deep)
    b.d(it.on ? '#c75b55' : '#ff8a66', x - 4, y - 14 + deep, 9, 3)
    b.d(peach, x - 4, y - 14 + deep, 7, 1)
    if (it.on) pilot(b, x + 11, y - 12, true)
  },
}

/**
 * A push button that keeps its signal on for some seconds. Its clock empties and
 * ticks faster towards the end; pushing again fills it up.
 *
 * - `sets` the signal
 * - `seconds` how long
 * - `keep` stays in for good instead
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} options
 */
export function button({ sets, seconds = 6, keep = false, style = 'brass', ...more }) {
  return { kind: buttonKind, sets, seconds, keep, style, w: 22, h: 45, ...more }
}
