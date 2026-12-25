import { ink } from '../../../art/brush.js'
import { smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { alongOf, sound } from '../../kit/behind/stage.js'

// Another pair of compasses, as tall as a church, goes by far off. It walks by turning: one point stands, the other goes
// round it, and the circles stay for a while where it has been. Nobody sits on it.
const R = Math.round
const { cos, sin, sqrt, floor, min, max, PI } = Math
const [long, stride, beat] = [150, 62, 3.1]
const edge = 420
const [body, light, rim] = ['#16294f', '#2f5c98', '#8db8e0']

export const dividers = ({ rooms, way = 1, ...rest }) => ({
  ...rest,
  act: {
    name: 'dividers',
    large: true,
    passes: true,
    fade: 1.2,
    lasts: 12,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate - way * edge
      it.gone = 0
      it.pace = 1
    },
    // With reduced motion it stands in three places, one after the other.
    hold(it) {
      it.gone = [4.4, 6.5, 8.5][min(2, floor(it.age / 4))]
    },
    step(it, w, dt) {
      const before = floor(it.gone)
      it.pace = toward(it.pace, w.quiet >= 1 ? 0 : 1, dt)
      it.gone += (dt * it.pace) / beat
      if (floor(it.gone) !== before) sound(it, w, 'tick', { dx: way * it.gone * stride, volume: 0.9 })
      const place = it.x + way * it.gone * stride - alongOf(it, w) * it.layer.rate
      if (place * way > edge) it.over = true
    },
    paint(it, b, s) {
      const at = (n) => it.x + way * n * stride
      const step = floor(it.gone)
      const y = s.foot + 8
      // Circles it has left, the older the fewer of their dots.
      for (let n = max(0, step - 3); n <= step; n++) {
        const age = it.gone - n
        const to = min(1, age)
        for (let i = 0; i <= 60 * to; i++) {
          if (age > 1 && i % (1 + floor(age)) === 0) continue
          const a = (i / 60) * PI
          b.d(rim, at(n) - way * stride * cos(a), y - (n % 2 ? 1 : -1) * 17 * sin(a), 2, 1)
        }
      }
      const u = smooth(it.gone - step)
      const a = u * PI
      const still = [at(step), y]
      const goes = [at(step) - way * stride * cos(a), y - (step % 2 ? 1 : -1) * 17 * sin(a)]
      const top = [(still[0] + goes[0]) / 2, y - sqrt(long * long - (stride / 2) ** 2) + 5 * sin(a)]
      leg(b, top, goes, step % 2 === 0)
      leg(b, top, still, step % 2 === 1)
      const [x, v] = top.map(R)
      b.d(ink, x - 5, v - 24, 11, 20)
      b.d(light, x - 4, v - 23, 4, 18)
      b.disk(ink, x, v, 10)
      b.disk(body, x, v, 8)
      b.disk(rim, x - 2, v - 2, 2)
    },
  },
  comes: { rooms, after: 7, chance: 0.7, rest: 150 },
})

function leg(b, /** @type {number[]} */ [x, y], /** @type {number[]} */ [u, v], pencil) {
  const at = (n) => [x + (u - x) * n, y + (v - y) * n]
  b.line(ink, x, y, ...at(0.86), 9)
  b.line(body, x, y, ...at(0.85), 7)
  b.line(light, x - 2, y, at(0.85)[0] - 2, at(0.85)[1], 2)
  b.line(pencil ? '#8a4748' : rim, ...at(0.86), u, v, pencil ? 4 : 2)
}
