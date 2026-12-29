// The long level floor on the white side is one line of ink, and now and then there is a hump in it that travels
// along. Whatever makes it does not know yet what it wants to be. Tapped, it stands up as the first thing that
// comes to its mind, all in one line, and lies down again. Whoever stands still beside it for a while is given
// something better to look at: herself.
import { at } from '../../kit/place.js'
import { groundAt } from '../../kit/steer.js'
import { across, down } from '../look/places.js'

const [from, to] = [across(149) + 8, across(168)]
const pace = 22
/** Seconds: up, standing, down. */
const [rises, stands, falls] = [0.45, 4.5, 0.6]
const [after, near] = [6, 150]

// Each one stroke from the floor and back to it.
const forms = {
  cat: [[-16, 0], [-15, -13], [-19, -22], [-13, -15], [2, -15], [4, -24], [7, -20], [11, -20], [14, -25], [15, -12], [9, -9], [9, 0], [5, 0], [5, -8], [-9, -8], [-10, 0], [16, 0]], // prettier-ignore
  house: [[-16, 0], [-12, 0], [-12, -17], [-16, -17], [0, -31], [7, -25], [7, -31], [11, -31], [11, -21], [16, -17], [12, -17], [12, 0], [4, 0], [4, -10], [-3, -10], [-3, 0], [16, 0]], // prettier-ignore
  duck: [[-16, 0], [-10, -2], [-15, -12], [-5, -9], [3, -11], [2, -20], [7, -24], [12, -20], [17, -18], [12, -16], [11, -5], [5, -1], [16, 0]], // prettier-ignore
  boat: [[-18, 0], [-10, 0], [-16, -9], [-1, -9], [-1, -31], [13, -13], [-1, -13], [-1, -9], [17, -9], [11, 0], [18, 0]], // prettier-ignore
  flower: [[-16, 0], [0, 0], [0, -12], [-8, -17], [0, -12], [1, -22], [-6, -23], [-3, -29], [-5, -35], [1, -33], [7, -35], [6, -29], [9, -24], [1, -22], [0, -12], [8, -16], [0, -10], [0, 0], [16, 0]], // prettier-ignore
  she: [[-14, 0], [-4, 0], [-3, -9], [-5, -10], [-5, -19], [-9, -12], [-4, -20], [-8, -22], [-9, -30], [-4, -35], [4, -35], [9, -30], [8, -22], [4, -20], [9, -12], [5, -19], [5, -10], [3, -9], [4, 0], [14, 0]], // prettier-ignore
}
const order = ['duck', 'house', 'cat', 'boat', 'flower']

const kind = {
  always: true,
  reach: 5,
  touchedBy: { fork: true },
  layer: 1,
  start(it) {
    Object.assign(it, { form: null, age: 0, next: 0, dir: 1, calls: true })
  },
  prompt: (it) => (it.form ? null : 'Tap'),
  use(it, w) {
    stand(it, w, order[it.next++ % order.length])
    return 'operate'
  },
  step(it, w, dt) {
    const h = w.hero
    const { idle = 0 } = it.land.state
    it.age += dt
    const gap = Math.abs(h.x - it.x)
    if (it.form) {
      if (idle === 0) it.free = true
      if (it.form === 'she' && !it.free) it.age = Math.min(it.age, rises + 1)
      if (it.age > rises + stands + falls) it.form = null
      return
    }
    if (idle === 0) it.calls = true
    const beside = idle > after && it.calls && gap < near && Math.abs(h.y - it.y) < 60
    const goal = beside ? h.x + (it.x < h.x ? -34 : 34) : it.dir > 0 ? to : from
    const way = Math.sign(goal - it.x)
    if (Math.abs(goal - it.x) < 2) {
      if (!beside) it.dir = -it.dir
      else {
        it.calls = false
        stand(it, w, 'she')
      }
      return
    }
    const x = Math.max(
      from,
      Math.min(to, it.x + way * Math.min(pace * dt * (beside ? 2.4 : 1), Math.abs(goal - it.x))),
    )
    if (beside && x === it.x) it.calls = false
    it.x = x
    it.y = groundAt(w, it.x, it.y, 20) ?? it.y
  },
  paint(it, b, w, t) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    const floor = (u) => groundAt(w, x + u, y, 20) ?? y
    if (!it.form) {
      const high = 3 + (w.reduced ? 0 : Math.round(Math.sin(t * 5)))
      for (let u = -9; u <= 9; u++)
        b.d('#11172f', x + u, floor(u) - Math.round(high * Math.cos((u / 9) * 1.57)), 1, 3)
      return
    }
    const up = Math.min(1, it.age / rises, Math.max(0, (rises + stands + falls - it.age) / falls))
    const tall = w.reduced ? 1 : up * (1.15 - 0.15 * Math.min(1, it.age))
    const points = forms[it.form]
    // The ends join the rolling ground. Near the shoulders the
    // drawing keeps its own shape, even on the side of a hill.
    const at = ([u, v]) => [
      x + u,
      y + Math.round(v * tall + (floor(u) - y) * Math.max(0, 1 + (v * tall) / 11)),
    ]
    for (let n = 1; n < points.length; n++) b.line('#11172f', ...at(points[n - 1]), ...at(points[n]), 2)
    // Ears of a machine to listen with, and nothing else.
    if (it.form === 'she' && tall > 0.9)
      for (const u of [-11, 8]) b.d('#11172f', x + u, y - Math.round(31 * tall), 4, 8)
  },
}

function stand(it, w, form) {
  Object.assign(it, { form, age: 0, free: false })
  w.noise('spring', it.x, it.y - 10, { volume: 0.4, pitch: 1.3 })
  w.noise('pencil-paper', it.x, it.y - 20, { volume: 0.5 })
}

export const doodle = at(160, 55, { kind, id: 'doodle', free: true, w: 40, h: 14, y: down(56) })
