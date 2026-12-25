import { xOf, yOf } from '../look/where.js'

// Somebody with a suitcase was painted onto the hill behind the stage. Nobody can say at which moment they walk. One
// only finds that they have: they are farther on whenever she looks at the flat again.
const R = Math.round
const [from, to] = [xOf(140) + 26, xOf(157)]
const step = 9

const hill = (x) => {
  const u = x - xOf(140)
  return yOf(33) - (40 + 18 * Math.sin(u * 0.021) + 5 * Math.sin(u * 0.07))
}

const kind = {
  layer: -4,
  start(it, w) {
    // Every visit begins somewhere else on the way.
    it.at = from + ((w.visits(it.land.id) * 67) % (to - from))
    it.unseen = 0
  },
  step(it, w, dt) {
    const { hero } = w
    const away = (it.at - hero.x) * hero.dir < 0 || Math.abs(hero.x - it.at) > 330
    if (away) {
      it.unseen += dt
      return
    }
    if (it.unseen > 0.4) it.at += step * Math.min(6, Math.ceil(it.unseen))
    it.unseen = 0
    if (it.at > to) it.at = from
  },
  paint(it, { d }) {
    const x = R(it.at)
    const y = R(hill(x))
    const c = '#141230'
    d(c, x - 2, y - 14, 5, 4)
    d(c, x - 3, y - 15, 7, 1)
    d(c, x - 1, y - 17, 3, 2)
    d(c, x - 2, y - 10, 5, 7)
    d(c, x - 3, y - 3, 2, 3)
    d(c, x + 2, y - 3, 2, 3)
    d(c, x - 7, y - 6, 5, 4)
    d('#c9a58c', x + 2, y - 14, 1, 10)
  },
}

export const painted = () => ({ kind, x: (from + to) / 2, y: yOf(33), w: to - from, h: 80, free: true })
