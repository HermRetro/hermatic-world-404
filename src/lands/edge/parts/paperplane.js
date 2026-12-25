import { done } from '../../kit/parts/finds/done.js'
import { collect, paperOf, register, wantBooks } from '../../kit/text/pages.js'
import { chalk, ink } from '../look/tones.js'
import { papers } from '../texts.js'

// Ori's letter, unopened, with one fold in each wing. It flies far too well, rises over nothing and stops there,
// for it lies on somebody's back. Once that somebody has left it lies on the ground of the house.
const R = Math.round
const S = Math.sin
const sent = 'sent:ori'
// Where it comes to rest, in squares: on the back, and later on the floor beside the wash house.
const [onBack, onHouse] = [
  [147, 63],
  [145, 60],
]
const lasts = 6.5
const outside = register({ id: 'on-the-wing', look: 'torn', title: '', leaves: [papers.wing] })

const rest = (it, w) => {
  const [col, row] = w.on(it.land, 'held') ? onHouse : onBack
  return [it.land.left + col * 16 + 8, it.land.top + row * 16 - 2]
}

/** Thrown by somebody, from his hand. */
export function thrown(w, land, x, y) {
  const it = land.things.find((one) => one.name === 'paper')
  Object.assign(it, { from: [x, y], u: 0 })
  w.noise('paper', x, y)
}

const kind = {
  always: true,
  layer: 2,
  reach: 26,
  start(it, w) {
    Object.assign(it, { u: 1, from: null, dir: 1 })
    if (w.found.has(sent)) wantBooks(w)
  },
  step(it, w, dt) {
    if (it.from === null || it.u === 1) {
      ;[it.x, it.y] = rest(it, w)
      return
    }
    it.u = Math.min(1, it.u + dt / lasts)
    const [X, Y] = rest(it, w)
    const [x, y] = it.from
    const { u } = it
    const along = 1 - (1 - u) ** 1.5
    // First down, as paper does, and then up over nothing at all.
    const wave = 70 * S(Math.min(1, u * 1.7) * Math.PI) - 60 * S(Math.max(0, u - 0.45) * 1.82 * Math.PI)
    it.x = x + (X - x) * along
    it.y = y + (Y - y) * along + wave
    if (u < 1) return
    w.noise('paper', it.x, it.y)
    if (it.lands) it.lands(w)
  },
  prompt: (it, w) => (w.found.has(sent) && it.u === 1 ? 'Unfold' : null),
  use(it, w) {
    const inside = paperOf('letter:ori')
    collect(w, outside)
    w.read({ ...outside, leaves: [papers.wing, ...(inside?.leaves ?? [])] })
    done(w, it)
    return 'read'
  },
  paint(it, b, w, t) {
    if (!w.found.has(sent)) return
    const { d, line } = b
    const flies = it.u < 1
    const x = R(it.x)
    const y = R(it.y) - 5 + (flies && !w.reduced ? R(S(t * 5)) : 0)
    // White on white: only its shadow side shows, and one orange fold where his thumb was.
    line(chalk[4], x - 11, y - 3, x + 12, y + 2)
    line(chalk[4], x - 11, y - 3, x - 5, y + 5)
    line(chalk[4], x - 5, y + 5, x + 12, y + 2)
    for (let n = 0; n < 16; n++) {
      const top = y - 2 + R(n * 0.26)
      const deep = Math.max(1, 5 - R(n * 0.32))
      d(n < 7 ? chalk[1] : chalk[0], x - 7 + n, top, 1, deep)
    }
    line('#fff6ea', x - 12, y - 6, x + 11, y + 1)
    line(chalk[2], x - 12, y - 6, x - 9, y - 2)
    d('#e2915f', x - 6, y - 1, 2)
    if (!flies) d(ink + '33', x - 6, y + 6, 14, 1)
  },
}
export const paperPlane = () => ({ kind, id: 'paper', era: 'now', free: true, w: 28, h: 14 })
