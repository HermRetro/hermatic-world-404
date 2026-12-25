// Everybody gets off. As long as `land.state.outing` holds a party, whoever is on its list leaves his seat and
// goes his way: down to the corridor, along through the doors, over the buffers, up the stair of the Dining Car
// and out onto the platform. When it is over they take the same way back and are again who they were.
const size = 16
const [corridor, platform] = [34, 17]
/** The middle of the only stair that everybody can climb. */
export const stair = 215.5
const gaps = [
  [158, 162],
  [198, 202],
  [238, 240],
]

/** Where on the platform somebody waits, counted from its left edge, and how long he sits before he goes. */
const party = {
  bear: { at: 11.4, wait: 1.4, seat: 10, holds: 'loaf' },
  marten: { at: 9.7, wait: 0.6, seat: 10, holds: 'book' },
  delve: { at: 15.4, wait: 1.6, holds: 'case' },
  amble: { at: 13.6, wait: 0.9, holds: 'case' },
  odile: { at: 17.2, wait: 2.2, holds: 'parcel' },
  hodge: { at: 20.7, wait: 0.4, high: 9, holds: 'case' },
  burl: { at: 19.2, wait: 0, holds: 'case' },
  pipkin: { at: 3.4, wait: 1, holds: 'parcel' },
  sheep: { at: 8.6, wait: 1.8 },
}

const lengthOf = ([x, y], [u, v]) => Math.abs(u - x) + Math.abs(v - y)

/** A way through the train, from a place in pixels to a column of the platform. */
export function wayUp(land, from, col) {
  const at = (u, row) => [land.left + u * size, land.top + row * size]
  const [x, y] = from
  const floor = land.top + corridor * size
  const way = [from]
  // Somebody who sits upstairs goes down through the boards beside him.
  if (y < floor - 20) {
    const col = (x - land.left) / size
    const step = [22, 247.5, 261.5].sort((a, b) => Math.abs(a - col) - Math.abs(b - col))[0]
    way.push([at(step, 0)[0], y], at(step, corridor))
  }
  way.push(at(stair, corridor), at(stair, platform), at(col, platform))
  const legs = way.slice(1).map((to, n) => ({ from: way[n], to, long: lengthOf(way[n], to) }))
  return { legs, long: legs.reduce((sum, leg) => sum + leg.long, 0) }
}

/** Where on a way somebody is after so many pixels, and whether he climbs there. */
export function placeOn(land, { legs, long }, along) {
  let left = Math.max(0, Math.min(long, along))
  let leg = legs[0]
  for (leg of legs) {
    if (left <= leg.long) break
    left -= leg.long
  }
  const part = leg.long ? Math.min(1, left / leg.long) : 1
  const x = leg.from[0] + (leg.to[0] - leg.from[0]) * part
  let y = leg.from[1] + (leg.to[1] - leg.from[1]) * part
  const climbs = leg.from[0] === leg.to[0]
  const col = (x - land.left) / size
  // Over the buffers with a small jump.
  for (const [from, to] of gaps)
    if (!climbs && y > land.top + 30 * size && col > from && col < to)
      y -= Math.round(12 * Math.sin((Math.PI * (col - from)) / (to - from)))
  return { x, y, climbs, dir: Math.sign(leg.to[0] - leg.from[0]) }
}

const doors = ['frozen', 'latch']
function openFor(it, w) {
  for (const one of it.land.things)
    if (doors.includes(one.name) && one.shut && Math.abs(one.x - it.x) < 24) one.kind.admit(one, w, it)
}

const kept = [
  'route',
  'at',
  'act',
  'job',
  'seat',
  'works',
  'holds',
  'homeX',
  'homeY',
  'sleeps',
  'spot',
  'free',
  'layer',
]

function setOut(it, w, outing) {
  const plan = party[it.name]
  const was = Object.fromEntries(kept.map((key) => [key, it[key]]))
  const from = [it.x, it.y]
  const trip = { plan, was, along: 0, way: wayUp(it.land, from, outing.deck + plan.at) }
  Object.assign(it, {
    route: null,
    at: null,
    act: undefined,
    job: undefined,
    works: false,
    sleeps: null,
  })
  it.spot = null
  it.seat = undefined
  trip.pace = Math.max(60, trip.way.long / (outing.within - plan.wait - 1))
  outing.trips.set(it.name, trip)
  return trip
}

function comeHome(it, outing) {
  const { was, way } = outing.trips.get(it.name)
  Object.assign(it, was)
  ;[it.x, it.y] = way.legs[0].from
  it.walking = it.climbing = false
  outing.trips.delete(it.name)
}

function go(it, w, dt, outing) {
  const trip = outing.trips.get(it.name) ?? setOut(it, w, outing)
  const { plan, way } = trip
  const back = outing.back
  if (back) trip.along -= Math.max(trip.pace * 1.5, way.long / 14) * dt
  else if (outing.time > plan.wait) trip.along = Math.min(way.long, trip.along + trip.pace * dt)
  if (trip.along <= 0 && back) return comeHome(it, outing)
  const spot = placeOn(it.land, way, trip.along)
  const there = trip.along >= way.long
  openFor(it, w)
  const moves = !there && (back || outing.time > plan.wait)
  // Whatever he would do at his place, he does it here: the rest of him is like everybody.
  Object.assign(it, { x: Math.round(spot.x), y: Math.round(spot.y) - (there ? (plan.high ?? 0) : 0) })
  Object.assign(it, { homeX: it.x, homeY: it.y, vy: 0, under: null, sleeping: false })
  it.seat = there ? plan.seat : undefined
  it.free = true
  // In front of the bench on the platform, which belongs to the country.
  it.layer = 4
  it.base.step(it, w, dt)
  it.walking = moves
  it.climbing = moves && spot.climbs
  // On the platform everybody looks at the moon.
  if (moves) it.dir = (back ? -1 : 1) * spot.dir || it.dir
  else it.dir = it.name === 'pipkin' ? 1 : -1
  it.spot = moves && plan.holds ? { carries: plan.holds } : null
  trip.there = there
}

const kinds = new Map()
function kindOf(base) {
  if (!kinds.has(base))
    kinds.set(base, {
      ...base,
      always: true,
      start(it, w) {
        base.start?.(it, w)
        Object.defineProperty(it, 'base', { value: base })
      },
      step(it, w, dt) {
        const { outing } = it.land.state
        if (outing && !it.gone && (outing.trips.has(it.name) || (!outing.back && w.meets(it))))
          return go(it, w, dt, outing)
        base.step(it, w, dt)
      },
    })
  return kinds.get(base)
}

/** Everybody in a list who would like to get off at Little Wanting can do so. */
export const travellers = (list) =>
  list.flat(Infinity).map((one) => (party[one.id] ? { ...one, kind: kindOf(one.kind) } : one))
