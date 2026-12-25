import { airs } from '../../kit/behind/index.js'
import { pointer } from '../../kit/behind/actors/arrow.js'
import { smooth } from '../../kit/behind/marks.js'
import { alongOf, sound } from '../../kit/behind/stage.js'
import { quietly, seen } from './calm.js'

// The great pale arrow, high over the clouds. Above the rope between two rocks it slows down, takes hold of it and
// pulls. It is made fast. It tries three times, waits a moment and goes on.
const R = Math.round
const S = Math.sin
const show = pointer(3.2, airs.high.far)
const pale = '#fff3bb'
const come = 7
const pulls = [8.6, 10.4, 12.2]
const gives = 14.6
const over = 23
// Where that rope hangs, in the pixels of its layer: the first rock, the second and the third, each with its height.
const rocks = [
  [170, 118],
  [420, 164],
  [860, 96],
]
/** How high over the ground of the layer the rope is at `x`. */
function ropeAt(x) {
  const n = x < rocks[1][0] ? 0 : 1
  const [[from, high], [to, next]] = [rocks[n], rocks[n + 1]]
  const t = (x - from) / (to - from)
  return -high - 14 + (high - next) * t + 68 * t * (1 - t)
}
const pull = (t, from) => {
  const u = (t - from) / 1.3
  return u < 0 || u > 1 ? 0 : S(Math.min(1, u * 1.5) * Math.PI)
}

export const pullingArrow = (options) => ({
  act: {
    name: 'pullingArrow',
    large: true,
    passes: true,
    only: 'arrow',
    fade: 1.4,
    lasts: 12,
    begin(it, w) {
      const middle = alongOf(it, w) * it.layer.rate
      it.toX = Math.max(230, Math.min(800, middle + 30))
      it.toY = it.layer.y * it.layer.rate + ropeAt(it.toX)
      it.heard = 0
    },
    step(it, w) {
      seen(it.land, w)
      if (pulls[it.heard] < it.age) {
        it.heard++
        sound(it, w, 'ropes', { volume: 0.6 })
      }
      if (it.age > over) it.over = true
    },
    // Without motion it is at the rope, and then somewhere farther on.
    hold(it, w) {
      seen(it.land, w)
      it.clear = Math.min(1, Math.abs(it.age - 6) / 1.2)
    },
    paint(it, { ctx, d, line }, s) {
      const { age, toX, toY } = it
      ctx.save()
      ctx.globalAlpha *= 0.85 * (it.clear ?? 1)
      if (s.w.reduced) {
        const later = age > 6
        show(ctx, R(toX + (later ? 210 : 0)), R(toY - (later ? 40 : 0)))
        return void ctx.restore()
      }
      const u = smooth(age / come)
      const out = Math.max(0, age - gives)
      const tug = pulls.reduce((sum, at, n) => sum + pull(age, at) * (6 + 3 * n), 0)
      const x = toX - 520 * (1 - u) + tug * 0.5 + out * out * 8
      const y = toY - 50 * (1 - u) - 24 * S(u * Math.PI) + tug - out * out * 1.5
      if (tug > 0.5) {
        // As much of the rope as comes along, and no more.
        line('#d48a59', R(toX - 46), R(toY - 1), R(x), R(y), 2)
        line('#d48a59', R(x), R(y), R(toX + 46), R(toY + 1), 2)
      }
      show(ctx, R(x), R(y))
      // What it holds has a dotted frame, as long as it thinks that it has it.
      if (age > pulls[0] - 0.8 && age < gives - 0.6)
        for (let n = -14; n <= 14; n++) {
          if ((n + 14 + Math.floor(s.t * 2)) % 4 > 1) continue
          for (const [a, c] of [
            [n, -9],
            [-n, 9],
          ])
            d(pale, R(toX) + a, R(toY) + c)
          if (Math.abs(n) < 9) for (const a of [-14, 14]) d(pale, R(toX) + a, R(toY) + n)
        }
      ctx.restore()
    },
  },
  comes: { from: 3, once: true, after: 12, when: quietly() },
  ...options,
})
