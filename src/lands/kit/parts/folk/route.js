import { placeOf, pointOn, trace } from './path.js'
import { timetable } from './timetable.js'
import { unsaid } from '../../../words.js'

// Somebody on their way through the day. The clock says where they belong; as long as she can see them they
// walk there, a little faster when they are late, and where nobody looks they simply are.
const high = 18
const tall = 30
const early = 300
const patience = { ask: 0.8, pass: 2.4, sitting: 1.2 }

const clocks = {
  hour: { every: 24, second: 75, read: (w, land, it) => it.hour },
  // How often she has been here. Nobody can see that change, so nobody walks by it.
  visit: { second: 0, read: (w, land) => w.visits(land.id) },
}

/** Makes a route out of what `person` was given: a list of stops by the hour, or `{ clock, stops, … }`. */
export function routeOf(id, given) {
  const { clock = 'hour', stops, ...more } = Array.isArray(given) ? { stops: given } : given
  const known = typeof clock === 'function' ? { second: 1, read: clock } : clocks[clock]
  if (!known) throw Error(id + ' has no clock called ' + clock)
  if (!stops?.length) throw Error(id + ' has a route without a stop')
  for (const [n, stop] of stops.entries())
    if (stop.at < (stops[n - 1]?.at ?? -Infinity))
      throw Error(id + ' is told to be somewhere before that')
  return { pace: 34, excuse: unsaid.excuse, ...known, ...more, stops }
}

// The stops that count now, and the ways between them. Looked up once for every choice of stops.
function planOf(it, w) {
  const { route } = it
  const stops = route.stops.filter((one) => one.when === undefined || w.meets(it, one.when))
  if (!stops.length) return null
  const key = stops.map((one) => route.stops.indexOf(one)).join()
  if (!it.plans.has(key)) {
    const places = stops.map((one) => placeOf(it, w, one.to ?? [0, 0]))
    const ways = stops.map((one, n) => {
      const from = n ? places[n - 1] : route.every ? places.at(-1) : places[n]
      const still = !route.second || (from[0] === places[n][0] && from[1] === places[n][1] && !one.by)
      return still
        ? [{ x: places[n][0], y: places[n][1], along: 0, how: 'walk' }]
        : trace(it, w, from, places[n], one.by)
    })
    const table = timetable(
      stops.map(({ at }, n) => ({ at, long: ways[n].at(-1).along })),
      route,
    )
    it.plans.set(key, { stops, ways, table })
  }
  return it.plans.get(key)
}

const spotOn = ({ table, ways }, along) => {
  const { leg, part } = table.legAt(along)
  return { leg, ...pointOn(ways[leg], part) }
}

// Exactly where the clock wants them.
function put(it, plan, now) {
  const { trip, route } = it
  let spot = spotOn(plan, now.along)
  // Between two floors there is only the lift, and that is somewhere else.
  if (spot.how === 'lift' && !route.strict) {
    const { leg, part } = plan.table.legAt(now.along)
    const end = part - spot.from < spot.to - part ? spot.from : spot.to
    now = { ...now, along: plan.table.from[leg] + end }
    spot = spotOn(plan, now.along)
  }
  // Of places without a way between them only the stop itself says where it is.
  if (now.there) spot = { leg: now.stop, ...pointOn(plan.ways[now.stop], Infinity) }
  trip.along = now.along
  trip.on = trip.passing = false
  trip.held = 0
  it.x = Math.round(spot.x)
  it.y = Math.round(spot.y)
  it.under = null
  it.walking = !now.there
  it.climbing = it.walking && spot.how === 'climb'
  it.dir = spot.way || (route.strict ? it.face : it.dir)
}

function stay(it, stop) {
  it.walking = it.climbing = false
  it.trip.held = 0
  if (stop.face) it.dir = stop.face
}

// She stands where somebody wants to go. They wait, say so, and walk round behind her.
function she(it, w, way, dt) {
  const h = w.hero
  const { trip, route } = it
  const ahead = (h.x - it.x) * way
  const near = Math.abs(h.y - it.y) < tall && !h.ride
  if (trip.passing) {
    if (!near || Math.abs(h.x - it.x) > 22) trip.passing = false
    return false
  }
  if (!near || !way || ahead < 0 || ahead > 17) {
    trip.held = 0
    return false
  }
  trip.held += dt
  if (trip.held > patience.ask && route.excuse && w.time > trip.asked && !w.line) {
    trip.asked = w.time + 20
    const words = [route.excuse].flat()
    w.say(words[trip.asks++ % words.length], it)
  }
  if (!route.waits && trip.held > (h.sit > 0.6 ? patience.sitting : patience.pass)) trip.passing = true
  return !trip.passing
}

// The box one stands on at a place: a crate to climb over, a bridge, a deck. Not the chair they walk up to.
function deckAt(it, w, x, y) {
  let best = null
  for (const b of w.boxes)
    if (
      b.thing !== it &&
      b.thing.name !== it.trip.chair &&
      b.left <= x &&
      b.right > x &&
      b.top >= y - high &&
      b.top <= y + 3
    )
      if (!best || b.top < best.top) best = b
  return best
}

function shutOff(it, w, { x, y, how }, way) {
  // The first foot on it is the one that counts, and the last one is off it again.
  if (how === 'bridge' && !deckAt(it, w, x, y) && !deckAt(it, w, x + 3 * way, y))
    return !w.plane.filled(Math.round(x + 3 * way), Math.round(y), Math.round(y) + 1)
  if (how === 'climb') return false
  for (const b of w.boxes) {
    if (
      b.thing === it ||
      b.ledge ||
      b.thing.name === it.trip.chair ||
      b.top >= y - high ||
      b.bottom <= y - tall
    )
      continue
    // Only what lies before them: whoever is already in a doorway goes on through it.
    const ahead = way > 0 ? b.left - it.x : it.x - b.right
    if (ahead < 0 || ahead > 8) continue
    b.thing.kind.admit?.(b.thing, w, it)
    return true
  }
  return false
}

function call(w, name, y) {
  const lift = w.awake.find((one) => one.name === name && one.kind.summon)
  lift?.kind.summon(lift, w, y)
}

// Calls a lift, waits for it, gets on and gets off again.
function ride(it, w, dt, plan, spot, way) {
  const { trip } = it
  const points = plan.ways[spot.leg]
  const [start, end] = way > 0 ? [spot.from, spot.to] : [spot.to, spot.from]
  const [from, to] = [pointOn(points, start), pointOn(points, end)]
  const box = w.boxes.find((b) => b.thing.name === spot.lift)
  it.walking = it.climbing = false
  if (!box) return
  const lift = box.thing
  const level = (y) => Math.abs(lift.pace ?? 0) < 1 && Math.abs(box.top - y) <= 3
  if (!trip.on) {
    if (!level(from.y)) return call(w, spot.lift, from.y)
    trip.on = true
    trip.way = way
  }
  it.under = lift
  it.y = Math.round(box.top)
  // It sets off with the first foot on it, and the way to its middle is walked on board.
  const aside = lift.x - it.x
  if (Math.abs(aside) >= 1) {
    it.walking = true
    it.x += Math.sign(aside) * Math.min(Math.abs(aside), it.route.pace * dt)
    return
  }
  if (!level(to.y)) return
  trip.on = false
  trip.along = plan.table.wrapped(plan.table.from[spot.leg] + end)
}

// The lift they are about to take: its name, and where on the round one gets on.
function liftAhead(plan, along, way) {
  const { leg, part } = plan.table.legAt(along)
  const points = plan.ways[leg]
  for (let n = 1; n < points.length; n++) {
    if (!points[n].lift) continue
    const start = points[way > 0 ? n - 1 : n]
    const ahead = (start.along - part) * way
    if (ahead >= 0 && ahead < 64)
      return { lift: points[n].lift, along: plan.table.from[leg] + start.along, y: start.y }
  }
  return null
}

function move(it, w, dt, plan, gap) {
  const { trip, route } = it
  const { table } = plan
  if (trip.on) return ride(it, w, dt, plan, spotOn(plan, trip.along + trip.way * 0.5), trip.way)
  const back = Math.sign(gap)
  // Early, for once: they wait for the clock and do not turn round.
  if (trip.flow && back !== trip.flow && Math.abs(gap) < early) {
    it.walking = it.climbing = false
    return
  }
  const next = liftAhead(plan, trip.along, back)
  // Whoever has a foot on it is on it.
  if (next && it.under?.name === next.lift) {
    trip.along = next.along
    trip.on = true
    trip.way = back
    return
  }
  const most = Math.max(route.pace, table.speed(table.legAt(trip.along).leg)) * 1.35 * dt
  const along = table.wrapped(trip.along + back * Math.min(Math.abs(gap), most))
  const spot = spotOn(plan, along)
  if (spot.how === 'lift') return ride(it, w, dt, plan, spot, back)
  const way = spot.way * back
  if (way) it.dir = way
  if (she(it, w, way, dt) || shutOff(it, w, spot, way)) {
    if (next && spot.how === 'bridge') call(w, next.lift, next.y)
    it.walking = it.climbing = false
    return
  }
  trip.along = along
  it.x = Math.round(spot.x)
  it.walking = true
  it.climbing = spot.how === 'climb'
  tread(it, w, spot.y, dt)
}

// Over a crate as over a stair.
function tread(it, w, y, dt) {
  const deck = it.climbing ? null : deckAt(it, w, it.x, Math.round(y))
  it.under = deck?.thing ?? null
  const to = Math.round(deck ? deck.top : y)
  const step = Math.max(1, Math.round(220 * dt))
  it.y = Math.abs(to - it.y) <= step ? to : it.y + Math.sign(to - it.y) * step
}

/** One step of the day. Says whether they are to be seen at all. */
export function follow(it, w, dt, unseen) {
  const plan = planOf(it, w)
  if (!plan) return false
  const { trip, route } = it
  const { table } = plan
  const now = table.when(route.read(w, it.land, it))
  const stop = plan.stops[now.stop]
  trip.chair = stop.on
  if (trip.plan !== plan) {
    // Another day than before. From where they stand they go on with it, if it leads past there.
    trip.plan = plan
    trip.on = false
    trip.clock = null
    const near = it.awake && !unseen ? nearest(it, plan) : null
    if (near === null) put(it, plan, now)
    else trip.along = near
  }
  if (route.strict || !route.second || !it.awake || unseen) put(it, plan, now)
  const gap = table.gap(trip.along, now.along)
  trip.flow = now.there ? 0 : Math.sign(table.gap(trip.clock ?? now.along, now.along)) || trip.flow
  trip.clock = now.along
  const there = now.there && Math.abs(gap) < 0.5 && !trip.on
  it.spot = there ? stop : { carries: stop.carries }
  if (there) {
    stay(it, stop)
    // Whatever carries them may move and takes them along.
    const held = it.under && w.boxes.some((b) => b.thing === it.under && Math.round(b.top) === it.y)
    if (!held) tread(it, w, plan.ways[now.stop].at(-1).y, dt)
    return !stop.gone
  }
  if (route.strict) return true
  if (it.busy) it.walking = it.climbing = false
  else move(it, w, dt, plan, gap)
  return true
}

function nearest(it, plan) {
  let best = null
  let least = 24
  for (const [n, way] of plan.ways.entries())
    for (let part = 0; part <= way.at(-1).along; part += 4) {
      const { x, y } = pointOn(way, part)
      const away = Math.abs(x - it.x) + Math.abs(y - it.y)
      if (away < least) [best, least] = [plan.table.from[n] + part, away]
    }
  return best
}

export const setOut = () => ({
  plan: null,
  along: 0,
  on: false,
  passing: false,
  held: 0,
  asked: 0,
  asks: 0,
})
