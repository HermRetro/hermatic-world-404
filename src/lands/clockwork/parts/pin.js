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

// Each handle is below its own axle. Test only its own strip of wall
// when looking for a grip. The winding holes remain where the teeth mesh.
const fits = (it, w) => {
  const one = w.carried
  return one ? !it.has && one.what === 'cog' && !one.turned : it.has && !it.has.kind.stays
}
function near(it,w) {
  const dx = Math.abs(it.x - w.hero.x)
  if (dx>14) return false
  return !w.among.use.some(other=>other!==it && other.kind===kind &&
    Math.abs(it.y-other.y)<52 && Math.abs(it.x-other.x)<29 && fits(other,w) &&
    (Math.abs(other.x-w.hero.x)<dx || (Math.abs(other.x-w.hero.x)===dx && other.x<it.x)))
}

const kind = {
  layer: -1,
  fast: true,
  spindle: (it) => ({ x:it.x, y:it.y-10 }),
  touchedBy: {bobbin:(it,w)=>kind.use(it,w)},
  acceptsTool: (it,w) => fits(it,w) && !w.hero.hold && !w.hero.ride,
  toolPoint: (it) => kind.spindle(it),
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
  prompt: (it,w) => (it.has && !it.has.kind.stays && near(it,w) ? 'Take' : null),
  wants: (it, w) => (fits(it,w) && near(it,w) ? 'Hang' : null),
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
    const [x,y] = [R(it.x),R(it.y)-10]
    // Even an empty pin has a plate riveted to the wall. Tall pins have
    // a short forked pull which remains visible below the teeth.
    const tall = it.up >= 46
    const reach = tall ? 24 : 9
    b.d('#17101c',x-3,y-4,7,reach+6)
    b.d('#814345',x-2,y-3,5,reach+4)
    b.d('#e9a85c',x-1,y+reach-1,3)
    if (tall) {
      b.d('#17101c',x-5,y+reach-3,11,5)
      b.d('#e9a85c',x-4,y+reach-2,9,2)
    }
    drawPin(b, x, y)
  },
}

/** Its square is a floor; `up` is how many pixels above it the pin sits, `dx` how far right. */
export const pin = ({ up, ...more }) => ({ kind, w: 20, h: 20, free: true, up, dy: 10 - up, ...more })
