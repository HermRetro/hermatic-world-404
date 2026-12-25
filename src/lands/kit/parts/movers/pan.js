import { ink, peach } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { toward } from '../../numbers.js'
import { dust } from './machinery.js'
import { renamed } from '../../renamed.js'
import { body, machine, tell } from './shared.js'

const R = Math.round
const mint = '#86ffdc'

const liftOf = (it, w) => (typeof it.lift === 'function' ? it.lift(it, w) : it.lift)

/** Everything on it, and her as well when she hangs from a ring in it. */
function weigh(it, w) {
  const h = w.hero
  const hanging = h?.hold?.kind === 'cable' && w.gear.tools.cable.hanging?.aboard === it
  return w.load(it) + (hanging ? h.weight() : 0)
}

// Which way it wants to go: up, down, or nowhere.
function pull(it, w) {
  if (it.raise && w.meets(it, it.raise)) return 1
  if (it.lower && w.meets(it, it.lower)) return -1
  const force = liftOf(it, w) - it.load
  return Math.abs(force) < 0.01 ? 0 : Math.sign(force)
}

function arrive(it, w) {
  w.noise('clank', it.x, it.y)
  if (it.goal > 0) dust(w, it.x, it.y, it.w / 2, 5)
  tell(it, w, 'comes')
}

const panKind = machine({
  start(it) {
    it.speed = it.load = it.rested = 0
    it.goal = 0
    it.end = 0
  },
  step(it, w, dt) {
    it.load = weigh(it, w)
    const goal = -pull(it, w)
    if (goal !== it.goal) it.rested = 0
    it.goal = goal
    it.rested += dt
    const high = it.homeY - it.rise * size
    const low = it.homeY + it.sink * size
    const rest = goal > 0 ? low - it.y : it.y - high
    const hard = it.pace / it.drag
    // It brakes in time, so it arrives slowly.
    const most =
      goal && it.rested >= it.wait ? Math.min(it.pace, Math.sqrt(2 * hard * Math.max(0, rest)) + 4) : 0
    it.speed = toward(it.speed, goal * most, dt * hard)
    const y = Math.max(high, Math.min(low, it.y + it.speed * dt))
    if (y !== it.y || it.homeX !== it.x) {
      const from = it.y
      if (!it.go(it.homeX, y)) {
        if (Math.abs(it.speed) > 25) w.call('knock', it.x, it.y, it, 140)
        it.speed = 0
      } else if (R(from / 14) !== R(it.y / 14)) w.noise('ropes', it.x, it.y, { soft: true })
    }
    const end = it.y <= high ? -1 : it.y >= low ? 1 : 0
    if (end !== it.end) {
      if (end) arrive(it, w)
      else tell(it, w, 'leaves')
      if (it.top) w.set(it.land, it.top, end < 0)
      if (it.bottom) w.set(it.land, it.bottom, end > 0)
    }
    it.end = end
    it.part = low === high ? 0 : (low - it.y) / (low - high)
  },
  leave(it, w) {
    it.end = 0
    for (const name of [it.top, it.bottom]) if (name) w.set(it.land, name, false)
  },
  over(it, b, w) {
    const lift = liftOf(it, w)
    if (!it.beads || lift < 1 || lift > 12) return
    // As many beads as it can lift. Those that shine are taken; when none is dark, it stays or sinks.
    const [x, y] = [R(it.x), R(it.y) - it.h + 7]
    for (let n = 0; n < lift; n++) {
      const u = R(x + (n - (lift - 1) / 2) * 7)
      b.d(ink, u - 2, y, 5, 5)
      b.d(n < it.load ? mint : '#555073', u - 1, y + 1, 3, 3)
      b.d(n < it.load ? '#eafff6' : peach, u - 1, y + 1)
    }
  },
})

/**
 * A floor that hangs and weighs what is put on it: with less than it can lift it rises, with more it sinks,
 * and with exactly as much it stands where it is. It is a piece and takes everything a piece does. Its letter
 * is the middle of its lowest row, where it begins. Returns a list of things.
 *
 * - `lift` what it can lift: she is 1, a stone 2; also `(it, w) => number`, for a balloon that loses its rings
 * - `rise`, `sink` how far it goes from there, in squares
 * - `pace` pixels a second
 * - `wait` seconds before it makes up its mind
 * - `drag` seconds until it has its full speed
 * - `raise`, `lower` signals that pull it to an end whatever it carries, for a cord at a stop
 * - `top`, `bottom` signals that are on while it is there
 * - `beads` shows on its edge how much it lifts
 * - `wide` squares of a plain deck in `style`, or `map` for one of any shape
 * - `chains` columns it hangs from; the ends of a plain deck by themselves, `null` if the land paints what holds it
 * - `calls` the name of a sound it calls when it sets off and arrives, or `{ leaves, comes }`
 *
 * @param {any} [options]
 */
export function pan({
  lift = 2,
  rise = 6,
  sink = 0,
  pace = 60,
  wait = 0,
  drag = 0.4,
  beads = true,
  wide = 3,
  map,
  chains = map ? null : [0, wide - 1],
  ...more
} = {}) {
  renamed('pan', more, { up: 'rise', down: 'sink' })
  return body(panKind, { lift, rise, sink, pace, wait, drag, beads, wide, map, chains, ...more })
}
