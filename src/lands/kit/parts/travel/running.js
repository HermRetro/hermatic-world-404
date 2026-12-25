import { advance, callOut, settle } from '../rides/motion.js'
import { track } from '../rides/path.js'
import { wayOut } from './deck.js'
import { learn, stopNamed } from './stops.js'

// How a car runs along the line it has just now, stands at a stop, and lets her out there. What she does
// meanwhile, and what comes next, is in journey.js and legs.js.

export const go = (trip, stage) => Object.assign(trip, { stage, spent: 0 })

/** Gives a car another line, `points` in world pixels, and puts it `s` pixels along it. */
export function lay(car, points, s = 0) {
  car.line = track(points)
  car.s = Math.min(s, car.line.length)
  car.v = 0
  car.way = 1
  settle(car)
}

/** A car belongs to a stop from here on, wherever it came from. */
export function moor(car, w, place, s = 0) {
  if (car.at.car === car) car.at.car = null
  if (car.land !== place.land) {
    car.land.things = car.land.things.filter((one) => one !== car)
    car.land = place.land
    place.land.things.push(car)
  }
  car.at = place
  place.car = car
  if (car.trip) car.trip.land = place.land.id
  lay(car, car.art.way(place, w), s)
}

/** Takes a car out of the world. */
export function dismiss(car, w) {
  if (car.at.car === car) car.at.car = null
  w.remove(car)
}

/** Runs along its line to whichever end it is heading for. True once it is there. */
export function drive(car, w, dt, top = car.art.fast, goal = car.way > 0 ? car.line.length : 0) {
  const there = advance(car, dt, top, car.art.push, goal)
  settle(car)
  turnTo(car)
  const { from, to } = car.art.fade
  const u = Math.max(0, Math.min(1, (car.s - from) / (to - from)))
  car.veil = car.trip && !car.trip.legs ? u * u * (3 - 2 * u) : 0
  car.open = 1 - car.veil
  beats(car, w, car.travel, car.v / car.art.fast)
  return there
}

// The sound of its going, once every so many pixels.
function beats(car, w, gone, speed) {
  const beat = Math.floor(gone / car.art.stride)
  if (beat !== car.beat) w.noise(car.art.run, car.x, car.y, { speed: Math.min(1, Math.abs(speed)) })
  car.beat = beat
}

function turnTo(car) {
  const way = car.tx * car.way
  if (Math.abs(way) > 0.2) car.face = Math.sign(way)
  car.heading = car.art.upright ? -Math.sign(car.ty * car.way) || 1 : car.face
}

// How fast it seems to go where only its own picture passes: it slows down and turns there as well.
export function stir(car, w, dt) {
  const goal = car.heading * (car.v + (car.art.pace - car.v) * car.veil)
  car.rush += Math.max(-900 * dt, Math.min(900 * dt, goal - car.rush))
  car.roll += car.rush * dt
  if (car.veil === 1 && !car.v) beats(car, w, car.roll, car.rush / car.art.pace)
  car.jolt = Math.max(0, car.jolt - dt)
  car.art.stir?.(car, w, dt)
}

/** It stands at a stop, and she gets out. */
export function arrive(car, w, h, place) {
  const { trip } = car
  const { net } = car.kind
  car.veil = 0
  car.open = 1
  if (place === car.at) car.v = 0
  else moor(car, w, place)
  if (place !== trip.from) {
    car.before = stopNamed(w, net, trip.from.stop)
    learn(w, stopNamed(w, net, place.stop))
    if (place.sets) w.set(place.land, place.sets, true, true)
  }
  callOut(car, w)
  w.noise('settle', car.x, car.y)
  getOut(car, w, h)
}

export function getOut(car, w, h) {
  const { trip } = car
  h.vx = h.vy = 0
  car.jolt = 0.25
  const spot = wayOut(car, w, h, car.at)
  Object.assign(go(trip, 'out'), { phase: 'out', x: h.x, y: h.y, spot, stance: 'stand' })
}
