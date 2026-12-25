import { limb, once, rippled } from '../../../kit/behind/marks.js'
import { toward } from '../../../kit/numbers.js'

// It lives in the other direction. When time runs back it goes ahead, behind the towers, slowly and with all its
// lamps lit, and as soon as she gets up it is not there.
const R = Math.round
const [width, height] = [420, 120]
const [body, belly, rim, lamp] = ['#6d5c70', '#7f6474', '#e6c28a', '#fff3bb']
/** @type {[number, number, number][]} */
const spine = [
  [70, 58, 5],
  [130, 56, 15],
  [200, 52, 30],
  [280, 52, 40],
  [340, 56, 33],
  [385, 62, 17],
  [402, 65, 9],
]

const image = once(width, height, (b) => {
  const { d } = b
  limb(b, rim, spine, 1)
  limb(b, body, spine)
  // Fins, and a tail that is as large as a roof.
  for (let n = 0; n < 34; n++) {
    d(body, 240 - n, 82 + R(n * 0.8), 22 - R(n * 0.45), 2)
    d(rim, 240 - n, 83 + R(n * 0.8), 2, 1)
  }
  for (let n = 0; n < 44; n++) {
    const v = R(0.024 * n * n)
    d(body, 74 - n, 54 - v, 12, 5)
    d(body, 74 - n, 58 + v, 12, 5)
    d(rim, 74 - n, 62 + v, 12, 1)
  }
  for (let u = 180; u < 390; u++)
    if ((u >> 1) % 3) d(belly, u, 74 + R(8 * Math.sin((u - 180) * 0.015)), 1, 3)
  // Three decks of windows. In one of them the blind is down.
  for (const [n, [from, to]] of [
    [210, 330],
    [170, 356],
    [226, 320],
  ].entries())
    for (let u = from; u < to; u += 12) if ((u + n) % 9) d(lamp, u, 32 + n * 13, 3, n === 1 ? 5 : 4)
  d('#2a2440', 380, 55, 5, 5)
  d(lamp, 382, 56, 2, 2)
})

export const swimmer = {
  name: 'swimmer',
  start: (it) => (it.much = 0),
  step(it, w, dt) {
    const { state, kept } = it.land
    const back = state.goes < 0 && kept.t > 0.5
    it.much = toward(it.much, back ? 1 : 0, dt * (back ? 0.9 : 2.2))
  },
  hold(it, w, dt) {
    this.step(it, w, dt)
  },
  paint(it, { ctx }, s) {
    if (it.much <= 0.02) return
    const t = s.w.reduced ? 20 : it.land.kept.t
    const x = R(it.x - 760 + (40 - t) * 30)
    if (x > s.right || x + width < s.left) return
    ctx.save()
    ctx.globalAlpha *= it.much
    rippled(ctx, image(), x, it.y, (u) => 5 * Math.sin(t * 1.3 + u * 0.016) * (1 - u / width))
    ctx.restore()
  },
}
