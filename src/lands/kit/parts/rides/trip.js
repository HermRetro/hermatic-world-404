import { wayOf } from '../../keys.js'
import { fits, loosen, stature } from '../../body.js'
import {
  advance,
  callOut,
  clatter,
  farEnd,
  leap,
  loadOf,
  mount,
  settle,
  stand,
  standBy,
  stopsOf,
  summon,
} from './motion.js'
import { footAt } from './path.js'

// Her journey in a ride: how she gets in, what her keys do on the way and where she stands afterwards.

/** Puts her into a ride at one of its stops: 0 and 1 are its ends. Null means where it is right now. */
export function board(it, w, h, which) {
  const { art } = it
  if (which === 0 || which === 1) it.way = which ? -1 : 1
  // Fetched back down to a halfway, it still goes on to where it was going.
  else if (which !== null && art.oneway) it.way = 1
  if (art.rooted) it.s = stopsOf(it)[which].s
  it.bound = null
  it.v = which === null ? it.v : 0
  const load = loadOf(it, w)
  const trip = {
    land: it.land.id,
    stance: art.stance ?? 'stand',
    hidden: false,
    ride: it,
    from: which,
    phase: 'in',
    spent: 0,
    x: h.x,
    y: h.y,
    // A crate has the better seat: she stands at the other side of the floor.
    aside: load ? (load.x < it.x ? 1 : -1) * (art.deck.half - 8) : 0,
    rewound: h.rewound,
    keys: null,
    will: 0,
    step: (hero, input, dt) => travel(it, w, hero, input, dt),
  }
  mount(h, trip)
  it.trip = trip
  return 'ride'
}

function seatOf(it, trip) {
  const { seat } = it.art
  return [
    it.x + (seat?.x ?? 0) * it.way + trip.aside,
    it.y - (seat?.y ?? 0) + trip.aside * it.ty * it.tx,
  ]
}

function travel(it, w, h, input, dt) {
  const { art } = it
  const trip = h.ride
  if (h.rewound !== trip.rewound) return wound(it, w, h, trip)
  if (h.trail.length > 200) h.trail = h.trail.filter((_, i) => i < 4 || i % 2)
  trip.spent += dt
  h.lastFloor = h.y - 1
  if (trip.phase === 'in') {
    settle(it, w)
    const [x, y] = seatOf(it, trip)
    if (!leap(h, trip, x, y)) return
    trip.phase = 'go'
    trip.spent = 0
    trip.stance = art.stance ?? 'stand'
    trip.hidden = !!art.hidden
    it.jolt = 0.2
    // From here on it may be used from both ends.
    if (it.held && trip.from === 0) w.set(it.land, it.held, true, true)
    h.dir = Math.sign(it.tx * it.way) || h.dir
    art.depart?.(it, w, h)
    callOut(it, w)
    return
  }
  if (trip.phase === 'out') {
    if (!leap(h, trip, trip.spot.x, trip.spot.y)) return
    return finish(w, h, trip)
  }
  const there = go(it, w, h, trip, input, dt)
  ;[h.x, h.y] = seatOf(it, trip)
  h.vx = it.tx * it.way * it.v
  h.vy = it.ty * it.way * it.v
  if (Math.abs(it.tx) > 0.2 && it.v > 20) h.dir = Math.sign(it.tx * it.way)
  art.aboard?.(it, w, h, input, dt)
  if (input.use) toot(it, w)
  if (there) return there === true ? getOut(it, w, h, trip) : stepOff(trip, h, there)
  if (input.jump) letGo(it, w, h)
}

// Which way she wants to go stays decided for as long as she holds the same keys,
// so a tunnel may turn without turning her back.
function will(it, trip, input) {
  const x = wayOf(input)
  const y = Number(!!input.down) - Number(!!input.up)
  const keys = x * 3 + y
  if (keys === trip.keys) return trip.will
  const first = trip.keys === null
  trip.keys = keys
  const { line, tx, ty } = it
  const dx = line.xs.at(-1) - line.xs[0]
  const dy = line.ys.at(-1) - line.ys[0]
  const steep = Math.abs(dy) > Math.abs(dx)
  let want = (Math.abs(tx) > 0.3 ? x * tx : 0) + (Math.abs(ty) > 0.6 || steep ? y * ty : 0)
  if (Math.abs(want) < 0.25) want = steep ? y * dy : x * dx
  trip.will = Math.sign(want)
  // Keys still held from the walk here do not send it straight back.
  if (first && trip.from < 2 && trip.will !== it.way) trip.will = 0
  return trip.will
}

// Goes on for one step. True once it is at the end, or the halfway it was to stop at.
function go(it, w, h, trip, input, dt) {
  const { art } = it
  const want = will(it, trip, input) * it.way
  if (want < 0 && !art.oneway) {
    it.v -= it.fast * 2.4 * dt
    if (it.v <= 0) {
      it.v = 0
      it.way = -it.way
    }
  }
  const pushed = want > 0 || it.even
  const slope = Math.max(-0.6, Math.min(1, it.ty * it.way))
  let top = it.fast * (pushed ? 1 : 0.6) * (1 + (art.pull ?? 0.35) * slope)
  top *= art.pace?.(it, w, h, input) ?? 1
  for (const halt of it.halts) {
    const far = (it.s - halt.s) * it.way
    if (w.found.has(halt.id) || !w.meets(it, halt.when)) continue
    if (far > 6) w.found.add(halt.id)
    else if (far > -50) top *= 0.4
  }
  const halt = (trip.stopAt?.s - it.s) * it.way > 0 ? trip.stopAt : null
  const goal = halt ? halt.s : it.way > 0 ? waitsAt(it, w) : 0
  const stopped = advance(it, dt, Math.max(30, top), it.fast * (pushed ? 2.1 : 1.3), goal)
  settle(it, w)
  clatter(art, it, w)
  if (keptWaiting(it, trip, stopped && !halt && it.way > 0 && goal < it.line.length, dt)) {
    it.way = -1
    it.v = 0
    it.jolt = 0.25
    trip.toward = null
    w.noise('knock', it.x, it.y)
    return false
  }
  return stopped && (halt ?? (it.way < 0 || goal === it.line.length))
}

// How far it may go: right up to a land that has not arrived yet, and no farther. If that does not come, for
// want of a connection perhaps, the ride brings her back to where she got in.
const margin = 420
const patience = 12
function keptWaiting(it, trip, waits, dt) {
  trip.waited = waits ? (trip.waited ?? 0) + dt : 0
  return trip.waited > patience
}
function waitsAt(it, w) {
  const { length } = it.line
  if (!it.into || w.lands.has(it.into)) return length
  w.wanted.add(it.into)
  it.trip.toward = it.into
  return Math.max(it.s, length / 2, length - margin)
}

function toot(it, w) {
  it.tooted = w.time
  if (it.art.toot) w.call(it.art.toot, it.x, it.y - it.h, it)
}

// The place beside the stop where she stands again: ahead of it if there is ground.
function groundBy(it, w, h, which) {
  const end = it.ends[which]
  const ahead =
    (it.art.w / 2 + 9) * (it.way * it.tx < -0.2 || (Math.abs(it.tx) <= 0.2 && h.dir < 0) ? -1 : 1)
  const sides = it.art.rooted ? [0, ahead, -ahead] : [ahead, -ahead, ahead * 1.6, -ahead * 1.6, 0]
  const spot = standBy(w, h, end.x, end.y, sides)
  if (spot) return spot
  const gap = { x: end.x, y: end.y, turned: h.turned }
  return loosen(w, gap) ? gap : null
}

// Where her side has not been read yet she waits in her seat. Where rock has closed meanwhile the ride takes
// her back.
function turnBack(it, w, trip) {
  const which = farEnd(it)
  const { x, y } = it.ends[which]
  if (!w.plane.landAt(x, y - 8) && footAt(w, x, y) === null) return
  Object.assign(trip, { from: which, keys: null })
  it.way = -it.way
  it.v = 0
  it.jolt = 0.25
  w.noise('knock', it.x, it.y)
}

function getOut(it, w, h, trip) {
  const which = farEnd(it)
  const spot = groundBy(it, w, h, which)
  if (!spot) return turnBack(it, w, trip)
  it.v = 0
  it.jolt = 0.25
  it.brought = loadOf(it, w)
  it.art.arrive?.(it, w, h)
  callOut(it, w)
  w.noise('settle', it.x, it.y)
  if (it.sets && trip.from === 1 - which) w.set(it.land, it.sets, true, true)
  Object.assign(trip, { phase: 'out', spent: 0, x: h.x, y: h.y, spot, stance: 'stand', hidden: false })
}

function finish(w, h, { ride: it, spot }) {
  it.trip = null
  it.away = 0
  // Left at a halfway, it runs on to where it was going.
  if (spot.halfway) roll(it)
  stand(w, h, spot)
}

function roll(it) {
  it.hurry = true
  summon(it, it.way > 0 ? 1 : 0)
}

// She was wound back along her way: the ride went with her, and she stands where she got in.
function wound(it, w, h, trip) {
  const which = it.line.near(h.x, h.y) > it.line.length / 2 ? 1 : 0
  if (!it.art.rooted) it.s = it.ends[which].s
  it.v = 0
  settle(it, w)
  const spot = groundBy(it, w, h, which) ?? it.ends[which]
  finish(w, h, { ride: it, spot })
}

// Over to a halfway beside her.
function stepOff(trip, h, halt) {
  const spot = { ...halt, halfway: true }
  Object.assign(trip, { phase: 'out', spent: 0, x: h.x, y: h.y, spot, stance: 'stand', hidden: false })
}

// Lets go where there is room to fall, or over to a halfway that is close.
// Everywhere else the vehicle only knocks.
function letGo(it, w, h) {
  const { trip } = it
  const x = Math.round(h.x)
  const y = Math.round(h.y)
  const halt = it.halts.find((one) => w.meets(it, one.when) && Math.hypot(one.x - x, one.y - y) < 110)
  if (halt) return stepOff(trip, h, halt)
  h.low = false
  if (it.art.clings || !fits(w, h, x, y, stature)) {
    it.jolt = 0.25
    w.noise('knock', it.x, it.y)
    return
  }
  h.ride = it.trip = null
  h.vx *= 0.7
  h.vy = -250
  h.flung = true
  h.grip = 0.3
  h.trail = []
  it.shed = 0.7
  roll(it)
}
