import { toward } from '../../kit/behind/marks.js'
import { sound } from '../../kit/behind/stage.js'
import { at, hand, tone } from '../look/distance.js'
import { atPeace } from './peace.js'

// Whoever has the pencil sees her. If she sits still for a while, something small that sits is drawn on the
// sheet, and rubbed out as soon as she gets up.
const { cos, sin, PI } = Math
const arc = (x, y, r, from, to, n, high = r) =>
  Array.from({ length: n }, (_, i) => {
    const a = from + ((to - from) * i) / (n - 1)
    return [x + r * cos(a), y + high * sin(a)]
  })
const stroke = (x0, y0, x1, y1) => {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 1.5)
  return Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n])
}
// Hair first, as everybody does who has seen her once.
/** @type {[number, number][]} */
const figure = /** @type {any} */ ([
  ...arc(0, -30, 11, PI * 0.95, PI * 2.05, 26),
  ...arc(-1, -29, 13, PI, PI * 1.9, 18),
  ...stroke(-11, -29, -14, -15),
  ...stroke(-14, -15, -5, -18),
  ...stroke(11, -28, 10, -20),
  ...arc(3, -26, 7, -0.4, PI * 0.9, 14),
  ...stroke(3, -27, 3, -25),
  ...stroke(8, -27, 8, -25),
  ...stroke(-3, -18, -5, -3),
  ...stroke(5, -18, 8, -11),
  ...stroke(-5, -3, 9, -3),
  ...stroke(0, -10, 15, -13),
  ...stroke(15, -13, 18, 0),
  ...stroke(9, -3, 21, 0),
  ...stroke(-24, 0, 30, 2),
])
// On the slope of the hill that is drawn there again and again.
const place = { u: 250, v: 282 }
const [starts, pace, rubs] = [3, 17, 60]
// Further west there is no sheet.
const sits = (it, w) => w.hero.sit > starts && w.hero.x > it.land.left + 1700 && !atPeace(w, it.land)

export const drawn = (rest) => ({
  act: {
    name: 'drawn',
    start(it) {
      it.points = 0
    },
    hold(it, w) {
      it.points = sits(it, w) ? figure.length : 0
    },
    step(it, w, dt) {
      const more = sits(it, w)
      const before = it.points
      it.points = toward(before, more ? figure.length : 0, dt * (more ? pace : rubs))
      it.rubs = !more
      if (it.points !== before && w.ticks % 150 === 0)
        sound(it, w, more ? 'pencil' : 'scrape', { volume: 0.5 })
    },
    paint(it, b, { foot, w }) {
      /** @returns {[number, number]} */
      const spot = ([u, v]) => {
        const [x, y] = at(place.u + u, place.v + v)
        return [Math.round(it.homeX + x), Math.round(foot + y)]
      }
      const last = Math.floor(it.points)
      for (let n = 0; n < last; n++) b.d(tone, ...spot(figure[n]), 2, 2)
      // Whoever has drawn something looks at it for a while.
      it.layer.taken = !w.reduced && last > 0
      if (it.layer.taken) hand(b, ...spot(figure[Math.min(last, figure.length - 1)]), it.rubs)
    },
  },
  ...rest,
})
