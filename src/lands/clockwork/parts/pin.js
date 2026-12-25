import { entrust, holderOf } from '../../kit/parts/loads/load.js'
import { forget, lend, loanOf } from '../../kit/parts/loads/lent.js'
import { radius } from './cog.js'
import { drawPin } from '../look/wheel.js'

// A pin on the wall. It takes any wheel. The save knows which wheel hangs on which pin, as long as it is not the
// one that belongs there; whatever is left lying about goes home to its own.
const R = Math.round

/** The wheel that belongs on this pin, if nobody has touched it. */
const native = (it, w) =>
  it.land.things.find(
    (one) =>
      one.hangs === it.name &&
      one.atHome &&
      !one.gone &&
      one !== w.carried &&
      !holderOf(one) &&
      !(one.after && w.on(it.land, one.after)),
  )

function hang(it, w, one) {
  one.gone = false
  entrust(w, one, it)
  one.slipX = one.slipY = 0
}

const kind = {
  layer: -1,
  reach: 40,
  sign: { x: 0, y: -10 },
  start(it) {
    it.has = null
    it.held = null
  },
  step(it, w) {
    if (it.has) {
      it.has.pin = it
      if (it.held !== it.has && it.has.hangs !== it.name && !it.has.fresh) lend(w, it, it.has)
      it.held = it.has
      // Its own wheel came home and found the place taken: it stays on the floor.
      const own = w.ticks % 6 ? null : native(it, w)
      if (own) own.atHome = false
      return
    }
    const loan = loanOf(w, it)
    if (it.held) {
      it.held.pin = null
      it.held = null
      if (loan) forget(w, it)
      return
    }
    if (loan) {
      const one = it.land.things.find((other) => other.name === loan[1] && !holderOf(other))
      if (one && one !== w.carried) hang(it, w, one)
      return
    }
    const one = w.ticks % 6 ? null : native(it, w)
    if (one) hang(it, w, one)
  },
  seat: (it) => [R(it.x), R(it.y) - 10 + radius],
  // What hangs right over her is meant, not what her shoulder happens to touch.
  first: (it, w) => 30 - 2 * Math.abs(it.x - w.hero.x),
  prompt: (it) => (it.has && !it.has.kind.stays ? 'Take' : null),
  wants: (it, w, one) => (!it.has && one.what === 'cog' && !one.turned ? 'Hang' : null),
  use(it, w) {
    if (!w.carried) return w.gear.tools.carry.lift(it.has)
    const one = w.carried
    w.carried = null
    w.hero.carry = false
    entrust(w, one, it)
    w.noise('clack', it.x, it.y)
    w.puff({ x: it.x, y: it.y - 10, spread: 30, count: 5, life: 0.4, colors: ['#ffcc87', '#d98a52'] })
    return 'operate'
  },
  paint(it, b) {
    drawPin(b, R(it.x), R(it.y) - 10)
  },
}

/** Its square is a floor; `up` is how many pixels above it the pin sits, `dx` how far right. */
export const pin = ({ up, ...more }) => ({ kind, w: 20, h: 20, free: true, dy: 10 - up, ...more })
