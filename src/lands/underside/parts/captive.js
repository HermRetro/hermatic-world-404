import { cream } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'

// The great square hangs from the ceiling of the wood, upside down as everything there. The first time the moon
// comes all the way up it swallows it. In the moon the square turns over, lets go of the ceiling, sinks to the
// middle, and from then on goes where the moon goes, like something in a glass ball.
const R = Math.round
const [trembles, turns, sinks] = [0.7, 1.9, 1.3]
/** From its lower edge to its middle, and how long `big` itself takes to turn over. */
const [half, over] = [40, 0.7]
/** The moon is painted over the wood, and what is in it over the moon. */
const above = 4
const smooth = (u) => u * u * (3 - 2 * u)

const middleOf = (it) => {
  const { x, y } = it.moon.pools[0].ball
  return [R(x), R(y) + half]
}

const kind = {
  always: true,
  start(it, w) {
    const { things } = it.land
    it.moon = things.find((one) => one.name === 'moon')
    it.square = things.find((one) => one.name === 'big')
    it.spent = 0
    it.inside = w.kept(it)
    it.square.turned = !it.inside
    if (it.inside) it.square.layer = above
    if (it.inside && !it.square.done) [it.square.x, it.square.y] = middleOf(it)
    it.waits = false
  },
  step(it, w, dt) {
    const { square } = it
    if (square.done || square.trip) return
    if (it.inside) return follow(it, w)
    if ((it.land.state.hoist ?? 0) < 1 && !it.spent) return
    if (!it.spent) begin(it, w)
    it.spent += dt
    turn(it, w)
  },
  paint() {},
}

function begin(it, w) {
  const { square } = it
  square.layer = above
  // She stands far below, and it is far above that something happens.
  w.glance(square.x, square.y - half, trembles + turns + sinks)
  w.call('splash', square.x, square.y, it, 400)
  w.puff({ x: square.x, y: square.y, wide: 44, vy: 30, spread: 60, count: 18, gravity: 120, size: 2 })
}

function turn(it, w) {
  const { square, spent } = it
  square.jolt = spent < trembles ? 0.1 : 0
  const u = Math.max(0, Math.min(1, (spent - trembles) / turns))
  square.over = over * smooth(u)
  if (u > 0.4 && it.bubbled !== Math.floor(u * 10)) {
    it.bubbled = Math.floor(u * 10)
    w.noise('bubble', square.x, square.y - half)
    w.puff({
      x: square.x,
      y: square.y - half,
      wide: 40,
      vy: -30,
      spread: 40,
      count: 5,
      colors: ['#ffcc87', cream],
    })
  }
  const v = Math.max(0, Math.min(1, (spent - trembles - turns) / sinks))
  const [x, y] = middleOf(it)
  square.x = square.homeX + (x - square.homeX) * smooth(v)
  square.y = square.homeY - 10 + (y - square.homeY + 10) * smooth(v)
  if (v < 1) return
  it.inside = true
  Object.assign(square, { turned: false, over: 0, x, y })
  done(w, it, { x, y: y - half })
}

function follow(it, w) {
  const { square } = it
  const [x, y] = middleOf(it)
  if (square.x === x && square.y === y) return
  // Whoever swims beside it is pushed along; where there is no room it goes past her.
  if (!w.glide(square, x, y)) Object.assign(square, { x, y })
}

/** Keeps the signal `sets` for good once the moon has it. */
export const captive = ({ sets, x, y }) => ({ id: 'captive', kind, sets, x, y })
