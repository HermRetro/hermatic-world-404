import { advance, callOut, leap, mount, settle, stand, standBy } from '../rides/motion.js'
import { track } from '../rides/path.js'
import { alongLegs, atHalt, startLegs } from './legs.js'
import { decide, offer } from './choose.js'
import { learn, placeOf, stopNamed } from './stops.js'

// Her journey from one stop to another. She gets in, chooses, and is on the way until she stands on her
// own feet again: on a line all the way, or into a cloud or a tunnel, where the place around her changes
// while nothing of it can be seen.
//
// Every stop has a way of its own that leads from its seat out of sight, and `car.s` is how far along
// it the car is. So it leaves with `car.way` 1 and comes with -1. `car.trip` is the journey, the same as
// `h.ride`, and `trip.stage` how far she is: in, choose, run, between, legs, halt, out.

// Out here nothing of any place reaches into the picture: high over everything, deep under everything.
const nowhere = 9000
// So long nothing moves the camera before the place changes and after it.
const calm = 0.8
// How long the light of a tunnel takes to open and to close.
const dawn = 0.9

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
  lay(car, car.art.way(place, w), s)
}

/** Takes a car out of the world. */
export function dismiss(car, w) {
  if (car.at.car === car) car.at.car = null
  w.remove(car)
}

const seat = (car) => [car.x + (car.art.seat.x ?? 0) * car.face, car.y - car.art.seat.y]
export const go = (trip, stage) => Object.assign(trip, { stage, spent: 0 })

/** She gets into a car that waits at its stop. */
export function getIn(car, w, h) {
  const trip = {
    land: car.land.id,
    stance: 'stand',
    phase: 'in',
    stage: 'in',
    spent: 0,
    // How much of the place around her cannot be seen, from 0 to 1.
    cover: 0,
    x: h.x,
    y: h.y,
    from: car.at,
    to: null,
    rewound: h.rewound,
    step: (hero, input, dt) => travel(car, w, hero, input, dt),
    prompt: () => words[trip.stage]?.(trip) ?? null,
  }
  // Nothing may keep hold of her from behind: a plug comes out, the old page closes.
  w.gear.tools.cable.drop(h)
  w.gear.tools.handheld.drop(h)
  mount(h, trip)
  car.trip = trip
  return 'ride'
}

const words = {
  choose: (trip) => (trip.row.list.length ? 'Go' : null),
  legs: () => 'Ring',
  halt: () => 'Get out',
}

function travel(car, w, h, input, dt) {
  const { trip } = car
  if (h.rewound !== trip.rewound) return woundBack(car, w, h)
  // Far from its land nothing else would wake it.
  if (!w.awake.includes(car)) w.awake.push(car)
  h.trail.length = 1
  h.lastFloor = h.y - 1
  trip.spent += dt
  stages[trip.stage](car, w, h, input, dt)
  if (car.trip !== trip) return
  stir(car, w, dt)
  trip.cover = car.veil
  if (trip.stage === 'in' || trip.stage === 'out') return
  ;[h.x, h.y] = seat(car)
  if (trip.stage !== 'choose') h.dir = car.face
}

const stages = {
  in(car, w, h) {
    const { trip, art } = car
    const [x, y] = seat(car)
    if (!leap(h, trip, x, y)) return
    car.jolt = 0.2
    trip.phase = 'go'
    trip.stance = art.stance
    trip.row = offer(w, stopNamed(w, car.kind.net, car.at.stop), car.before)
    go(trip, 'choose')
  },

  choose(car, w, h, input) {
    const answer = decide(car.trip.row, w, input)
    if (answer === 'stay') getOut(car, w, h)
    else if (answer) setOff(car, w, answer)
  },

  run(car, w, h, input, dt) {
    const { trip } = car
    if (input.jump) knock(car, w)
    // While she still sees the place she may change her mind.
    if (input.drop && trip.outward && car.veil < 0.5) car.way = -1
    const there = drive(car, w, dt)
    h.vx = car.tx * car.way * car.v
    h.vy = car.ty * car.way * car.v
    if (!there) return
    if (car.way > 0) go(trip, 'between')
    else arrive(car, w, h, car.at)
  },

  between(car, w, h, input) {
    const { trip, art } = car
    h.vx = h.vy = 0
    const { spent } = trip
    if (!trip.away) {
      car.open = Math.min(1, spent / dawn)
      if (spent < calm) return
      trip.away = true
      return shift(car, w, h, () => {
        car.y = art.nowhere * nowhere
      })
    }
    if (!trip.there) {
      car.open = Math.min(1, spent / dawn)
      // She waits in here until the other land has arrived, or goes home when she has had enough of it.
      if (input.drop) trip.to = stopNamed(w, car.kind.net, trip.from.stop)
      if (spent < art.least - calm - dawn || !w.lands.has(trip.to.land)) return
      trip.there = placeOf(w, trip.to) ?? trip.from
      trip.ready = spent
      car.heading = art.heading(trip.there)
      if (trip.there.land.id !== 'road') trip.land = trip.there.land.id
      return
    }
    car.open = Math.max(0, 1 - (spent - trip.ready) / dawn)
    if (spent - trip.ready < Math.max(dawn, calm)) return
    shift(car, w, h, () => {
      moor(car, w, trip.there, Infinity)
      car.way = -1
    })
    trip.outward = false
    go(trip, 'run')
  },

  legs: alongLegs,
  halt: atHalt,

  out(car, w, h) {
    const { trip } = car
    if (!leap(h, trip, trip.spot.x, trip.spot.y)) return
    car.trip = null
    car.away = 0
    stand(w, h, trip.spot)
  },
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

// From one place to another in a single step. The camera goes along and does not notice.
function shift(car, w, h, move) {
  move()
  ;[h.x, h.y] = seat(car)
  h.lastFloor = h.y - 1
  w.game.warp++
}

function setOff(car, w, stop) {
  const { trip, art } = car
  trip.to = stop
  if (!w.lands.has(stop.land)) w.travel.wanted.add(stop.land)
  trip.outward = true
  car.way = 1
  callOut(car, w)
  art.depart?.(car, w)
  // Whoever wants a still picture is spared the long way, but never the start and the end of it.
  if (art.legs && !w.reduced) startLegs(car, w)
  else go(trip, 'run')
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
  const { trip, art } = car
  h.vx = h.vy = 0
  car.jolt = 0.25
  const y = car.line.ys[0]
  const spot = standBy(w, h, car.x, y, art.beside(car.at)) ?? { x: Math.round(car.x), y }
  Object.assign(go(trip, 'out'), { phase: 'out', x: h.x, y: h.y, spot, stance: 'stand' })
}

function knock(car, w) {
  car.jolt = 0.25
  w.noise('knock', car.x, car.y)
}

// She was wound back to where she got in, and the car went with her.
function woundBack(car, w, h) {
  const { from } = car.trip
  car.trip = null
  car.veil = car.away = 0
  car.open = 1
  moor(car, w, from)
  const spot = standBy(w, h, car.x, car.y, car.art.beside(from))
  stand(w, h, spot ?? { x: Math.round(car.x), y: car.line.ys[0] })
}
