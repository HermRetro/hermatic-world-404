import { air, colOf, rowOf } from '../../tiles.js'
import { floorAt } from '../../../../trails/atlas.js'
import { fits, footingAt, stature } from '../../body.js'
import { footAt, surfaceFrom, track } from '../rides/path.js'
import { prompts } from '../../../words.js'

// How a great square takes her home: along its line, fast where the sky is open, slower past rooms.
const R = Math.round
const half = 40
const amongRooms = 620
const push = 2400
const brake = 1300
/** From here she sees the end of the way, and here it waits when the land below has not arrived. */
export const lastBit = 600
const patience = 12
const turning = 0.7

/** A room she would be rushed through, or open sky or bare rock. */
function amongThings(w, x, y) {
  return (
    !!w.plane.landAt(x, y) && !(w.plane.bitsAt(colOf(x), rowOf(y)) & air) && !w.plane.filled(x, y, y + 1)
  )
}

/** Its way from where it is now: lands may have carried it about before she got on. */
export function lineOf(it, w) {
  const start = { x: it.x, y: it.y - half }
  const goal = it.home && { x: it.home.x, y: it.home.y - half }
  const points = it.to.map((p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : p))
  const end = points.at(-1)
  if (goal && (end?.x !== goal.x || end?.y !== goal.y)) points.push(goal)
  // Something is still in the way at the far end: it goes a round and comes back.
  const round = it.round && !w.meets(it, it.round.until)
  const way = round ? [...it.round.to.map(([x, y]) => ({ x, y })), start] : points
  it.rounds = !!round
  return track([start, ...way.map((p) => ({ bend: 150, ...p }))])
}

/** How far it has turned over: 1 head down, -1 upright. */
const tilt = (it) => (it.turned ? Math.cos(Math.PI * Math.min(1, it.over / turning)) : -1)
/** Where she sits: above it, or below it for as long as it is upside down. */
const seatOf = (it) => [it.x, it.y - half + half * tilt(it)]
export const uprightness = (it) => -tilt(it)

/** She sits down on it, and it goes. */
export function depart(it, w, h) {
  it.line = lineOf(it, w)
  it.rest = { x: it.x, y: it.y }
  Object.assign(it, { s: 0, v: 0, cry: 0, held: 0, over: 0, at: -99 })
  const trip = {
    land: it.land.id,
    stance: 'sit',
    hidden: false,
    // Nothing on the way can hurt or catch her.
    safe: true,
    phase: 'in',
    spent: 0,
    word: null,
    x: h.x,
    y: h.y,
    spot: null,
    rewound: h.rewound,
    first: { x: h.x, y: h.y, dir: h.dir, steady: true, turned: h.turned },
    step: (hero, input, dt) => travel(it, w, hero, input, dt),
    prompt: () => trip.word,
  }
  Object.assign(h, { ride: trip, ground: null, hold: null, low: false, swimming: false })
  h.vx = h.vy = h.buffer = h.sit = h.coyote = 0
  it.trip = trip
  w.company.add(it)
  w.noise('great-lift', it.x, it.y)
  return 'ride'
}

function travel(it, w, h, input, dt) {
  const { ride: trip } = h
  // Wound back by the way she came, both are where they began.
  if (h.rewound !== trip.rewound) return giveUp(it, w, h)
  h.trail = [trip.first]
  h.lastFloor = h.y - 1
  trip.spent += dt
  if (trip.phase === 'in') {
    if (!leap(h, trip, ...seatOf(it))) return
    Object.assign(trip, { phase: 'go', spent: 0 })
    return
  }
  if (trip.phase === 'out') {
    if (leap(h, trip, trip.spot.x, trip.spot.y)) finish(it, w, h)
    return
  }
  const there = fly(it, w, h, input, dt)
  ;[h.x, h.y] = seatOf(it)
  if (there) alight(it, w, h)
}

function fly(it, w, h, input, dt) {
  const { line, trip } = it
  const last = line.length - lastBit
  trip.word = trip.spent > 1 && it.s < last ? prompts.straightThere : null
  if (trip.word && input.use) {
    it.s = last
    it.v = Math.min(it.v, amongRooms)
    trip.word = null
    w.game.warp++
  }
  const { tx, ty } = line.at(it.s)
  const middle = it.y - half
  const busy = [0, 60, 150].some((ahead) => amongThings(w, it.x + tx * ahead, middle + ty * ahead))
  // The land below has not been read yet: high above it there is nothing to be seen of that.
  const waits = w.missing?.length > 0 && it.held < patience && it.s >= last - 1 && it.s <= last + 240
  if (waits) it.held += dt
  const end = waits ? last + 240 : line.length
  const top = Math.min(it.speed, busy ? amongRooms : Infinity, Math.sqrt(2 * brake * (end - it.s)) + 12)
  it.v = it.v < top ? Math.min(top, it.v + push * dt) : Math.max(top, it.v - 3 * brake * dt)
  it.s = Math.min(end, it.s + it.v * dt)
  if (it.turned && it.s > line.near(...it.to.at(-2)) - 40) it.over += dt
  h.turned = tilt(it) > 0
  const at = line.at(it.s)
  it.x = at.x
  it.y = at.y + half
  h.vx = at.tx * it.v
  h.vy = at.ty * it.v
  if (Math.abs(at.tx) > 0.3) h.dir = Math.sign(at.tx)
  // Whoever is near looks up.
  if (it.s < it.cry) return line.length - it.s < 0.5
  it.cry = it.s + 600
  w.call('square', it.x, middle, it, 320)
  w.noise('great-slide', it.x, middle, { speed: it.v / it.speed })
  return false
}

// From one footing to the next in a small arc.
function leap(h, trip, x, y) {
  const long = 0.3 + Math.hypot(x - trip.x, y - trip.y) / 700
  const u = Math.min(1, trip.spent / long)
  h.x = trip.x + (x - trip.x) * u
  h.y = trip.y + (y - trip.y) * u - 40 * u * (1 - u)
  if (Math.abs(x - trip.x) > 4) h.dir = Math.sign(x - trip.x)
  h.vx = h.vy = 0
  return u === 1
}

// The ground she steps down to: the one it knows, or the first below, beside the hole if there is none.
function spotFor(it, w, h) {
  if (it.off) {
    const y = Math.round(it.off.y ?? floorAt(it.off.x, it.off.trail))
    return { x: it.off.x, y: footAt(w, it.off.x, y) ?? y }
  }
  for (const dx of [0, 52, -52, 80, -80, 120, -120]) {
    const x = R(it.x + dx)
    const y = surfaceFrom(w, x, R(it.y) - (dx ? half : -1), dx ? 900 : 600)
    if (y !== null && fits(w, h, x, y, stature)) return { x, y }
  }
  return null
}

function alight(it, w, h) {
  const spot = it.rounds
    ? { x: it.trip.first.x, y: it.trip.first.y }
    : (spotFor(it, w, h) ?? it.trip.first)
  it.v = 0
  if (!it.rounds) {
    it.over = turning
    h.turned = false
  }
  it.arrive(w)
  Object.assign(it.trip, { phase: 'out', spent: 0, x: h.x, y: h.y, spot, stance: 'stand', word: null })
}

function finish(it, w, h) {
  const { spot, first } = it.trip
  if (it.rounds) h.turned = first.turned
  h.ride = it.trip = null
  h.x = spot.x
  h.y = h.lastFloor = spot.y
  h.trail = []
  h.landing = 0.08
  h.ground = footingAt(w, h, h.x, h.y)
  if (it.home || it.rounds) w.company.delete(it)
}

/** It is where it lay before, and she where she got on. */
export function giveUp(it, w, h) {
  if (!it.trip) return
  const { first } = it.trip
  Object.assign(it, it.rest, { v: 0 })
  w.company.delete(it)
  if (h.ride === it.trip) {
    h.ride = null
    Object.assign(h, { x: first.x, y: first.y, lastFloor: first.y, turned: first.turned, trail: [] })
    h.ground = footingAt(w, h, h.x, h.y)
  }
  it.trip = null
}
