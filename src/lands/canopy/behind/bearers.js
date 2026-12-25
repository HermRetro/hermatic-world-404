import { once } from '../../kit/behind/marks.js'
import { alongOf, seen, sound } from '../../kit/behind/stage.js'

// Close to whoever is watching two people in night caps go by with a ladder between them. It takes a very long time
// before the second one comes. Only their upper halves reach into the picture, and they never look round.
const R = Math.round
const S = Math.sin
const [dark, edge, rim] = ['#0a0e20', '#242c50', '#46527e']
const long = 560
const high = 60
const pace = 78

const person = ({ d, disk }, x) => {
  disk(dark, x, 22, 9, 10)
  // The cap, with its tip hanging back.
  for (let v = 0; v < 13; v++) d(dark, x - 9 + v * 0.3, 12 - v * 0.6, 18 - v, 3)
  for (let v = 0; v < 12; v++) d(dark, x - 5 - v * 0.7, 6 + v, 5, 2)
  disk(dark, x - 14, 19, 3, 3)
  d(rim, x - 8, 13, 15, 1)
  d(edge, x + 7, 18, 1, 6)
  for (let v = 0; v < 32; v++) d(dark, x - 11 - v * 0.12, 30 + v, 22 + v * 0.24)
  d(rim, x - 9, 30, 9, 1)
}
const train = once(long + 70, high, (b) => {
  person(b, 26)
  person(b, long + 38)
  for (const v of [30, 40]) {
    b.d(dark, 6, v - 1, long + 58, 4)
    b.d(edge, 6, v - 1, long + 58, 1)
  }
  for (let u = 16; u < long + 58; u += 17) b.d(dark, u, 31, 3, 10)
  // Red rags, where it is bound together out of shorter ones.
  for (const u of [140, 262, 318, 470]) {
    b.d('#5b2334', u, 28, 7, 15)
    b.d('#7a2f3c', u, 28, 2, 15)
  }
})

export const bearers = (options) => ({
  act: {
    name: 'bearers',
    large: true,
    passes: true,
    fade: 0.5,
    lasts: 7,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate - (w.reduced ? 250 : 340 + long + 60)
      it.walked = 0
    },
    hold() {},
    step(it, w, dt) {
      const before = Math.floor(it.walked / 40)
      it.x += pace * dt
      it.walked += pace * dt
      if (Math.floor(it.walked / 40) !== before) sound(it, w, 'steps', { volume: 0.25, dx: long / 2 })
      if (seen(it, w).x > 360) it.over = true
    },
    paint(it, { ctx }, s) {
      const y = s.bottom - 41 + R(1.5 * S(it.walked * 0.08)) + R(40 * (1 - it.shown))
      ctx.drawImage(train(), R(it.x), y)
    },
  },
  comes: { after: 9, chance: 0.5, rest: 300, perVisit: true },
  ...options,
})
