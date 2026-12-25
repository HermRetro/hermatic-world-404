import { arrive, drive, getOut, go, lay, moor } from './journey.js'
import { placeOf, route, stopNamed } from './stops.js'

// The part of a journey that is a real line through the world, from one stop to the next.

// The most it does near rooms and in open sky, in pixels a second, and how much of a leg is near rooms.
const nearRooms = 620
const openSky = 1400
const homely = 600
// So far before a land that has not arrived yet it waits at a signal.
const signal = 760
const pause = 1.6

export function startLegs(car, w) {
  const { trip } = car
  trip.legs = route(w, car.kind.net, trip.from.stop, trip.to.id)
  trip.next = 0
  board(car, w)
}

// The ends of a leg are where the platforms really are, once their lands are here.
function board(car, w) {
  const { trip } = car
  const leg = trip.legs[trip.next]
  const end = (id) => {
    const stop = stopNamed(w, car.kind.net, id)
    const place = placeOf(w, stop)
    return place ? car.art.way(place, w)[0] : { x: stop.x, y: stop.y }
  }
  const points = leg.points.map(([x, y]) => ({ x, y, bend: 120 }))
  lay(car, [end(leg.from), ...points, end(leg.to)])
  trip.goal = stopNamed(w, car.kind.net, leg.to)
  if (!w.lands.has(trip.goal.land)) w.travel.wanted.add(trip.goal.land)
  go(trip, 'legs')
}

export function alongLegs(car, w, h, input, dt) {
  const { trip } = car
  const { length } = car.line
  if (input.use) {
    trip.rung = true
    w.call('bell', car.x, car.y - 30, car)
  }
  // At the signal she may have enough of waiting, and it takes her back.
  if (trip.waits && input.drop) turnBack(car, w)
  const here = w.lands.has(trip.goal.land)
  const end = car.way < 0 ? 0 : here ? length : Math.max(car.s, length / 2, length - signal)
  const near = Math.min(car.s, length - car.s) < homely
  const { speed = nearRooms } = trip.legs[trip.next]
  const top = Math.min(speed, near ? nearRooms : openSky)
  const there = drive(car, w, dt, top, end)
  trip.waits = !here && there
  // The camera looks ahead no farther than in any other ride.
  h.vx = car.tx * Math.min(car.v, nearRooms)
  h.vy = car.ty * Math.min(car.v, nearRooms)
  if (!there || !here) return
  const place = placeOf(w, trip.goal)
  const last = trip.next === trip.legs.length - 1
  if (place && !last && !trip.rung) {
    moor(car, w, place)
    w.noise('brake', car.x, car.y)
    return go(trip, 'halt')
  }
  if (place) return arrive(car, w, h, place)
  // Nobody has built a platform there: it lets her off beside the rails.
  getOut(car, w, h)
}

function turnBack(car, w) {
  const { trip } = car
  car.way = -1
  trip.rung = true
  trip.goal = stopNamed(w, car.kind.net, trip.legs[trip.next].from)
}

/** It stops for a moment on the way. She may get out here, or stay in her seat. */
export function atHalt(car, w, h, input) {
  const { trip } = car
  h.vx = h.vy = 0
  if (input.use || input.drop) return arrive(car, w, h, car.at)
  if (trip.spent < pause) return
  trip.next++
  board(car, w)
}
