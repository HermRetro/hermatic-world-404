import { callOut } from '../rides/motion.js'
import { getIn } from './journey.js'
import { dismiss, drive, lay, stir } from './running.js'
import { learn, placeOf, stopNamed } from './stops.js'

// What comes when it is called: a balloon, a cart, a coach. There is one of each in the whole world. It
// comes along the way its stop gives it, waits for her, and leaves again when she has gone off.
const patience = 7
const far = 120

/** How far a car on rails leans with them. Where nothing but its own picture is to be seen it never does. */
export const leanOf = (car) =>
  car.veil === 1 || Math.abs(car.tx) < 0.2 ? 0 : Math.max(-0.6, Math.min(0.6, car.ty / car.tx))

/**
 * Makes the kind of car a net runs. The drawing stands with the middle of its foot at `x, y`.
 *
 * - `net` whose stops it knows, `word` what the use button says beside it
 * - `way(place, w)` the points from the seat of a stop out of sight; `beside(place)` how many pixels
 *   beside the seat she may stand, the best first; `heading(place)` which way it comes out, 1 or -1
 * - `seat`, `stance` how she sits in it; `fast`, `push` how quick it is and how quickly it gets there
 * - `fade` between which pixels of its way the place around it disappears; `least` how many seconds
 *   nothing but its own picture is to be seen; `pace` how fast that seems to pass; `nowhere` 1 under
 *   everything, -1 over everything
 * - `row` how high above its foot the plate with the pictures ends while she chooses
 * - `legs` it runs on real lines between its stops; `stays` it waits for ever
 * - `sign` where the E stands beside the usual place
 * - `run` and `stride` its noise and how many pixels lie between two of them; `calls` what it calls out
 * - `stir(car, w, dt)`, `depart(car, w)`, `paint(car, b, w, t)`, `near(car, b, w, t)`, `light(car)`
 */
export function carKind(art) {
  const { net } = art
  return {
    net,
    art,
    always: true,
    // Over everything of the place: what it carries through covers all of it.
    layer: 5,
    reach: 16,
    sign: art.sign,
    start(car) {
      Object.assign(car, { art, face: 1, heading: 1, veil: 0, open: 1, roll: 0, rush: 0, travel: 0 })
      Object.assign(car, {
        beat: 0,
        jolt: 0,
        away: 0,
        called: 0,
        dx: 0,
        dy: 0,
        trip: null,
        before: null,
      })
    },
    step(car, w, dt) {
      if (car.trip) {
        // Whatever took her out of it, nobody is left to see where it goes.
        if (w.hero.ride !== car.trip) dismiss(car, w)
        return
      }
      modes[car.mode](car, w, dt)
      stir(car, w, dt)
    },
    prompt: (car) => (car.mode === 'waits' && !car.trip ? art.word : null),
    // With something on her head she gets in all the same, and takes it along.
    wants: (car) => (car.mode === 'waits' && !car.trip ? art.word : null),
    use: (car, w, h) => getIn(car, w, h),
    light: art.light,
    // What hides the place hides its water too, which is painted after everything that stands there.
    paint: (car, b, w, t) => car.veil || art.paint(car, b, w, t),
    over: (car, b, w, t) => car.veil && art.paint(car, b, w, t),
    near: art.near,
  }
}

const modes = {
  comes(car, w, dt) {
    if (!drive(car, w, dt)) return
    car.mode = 'waits'
    car.away = 0
    car.jolt = 0.25
    w.noise('settle', car.x, car.y)
    callOut(car, w)
  },
  waits(car, w, dt) {
    const gap = Math.hypot(car.x - w.hero.x, car.y - w.hero.y)
    car.away = gap > far ? car.away + dt : 0
    if (car.art.stays || car.away < patience) return
    car.mode = 'leaves'
    car.way = 1
    callOut(car, w)
  },
  leaves(car, w, dt) {
    if (drive(car, w, dt)) dismiss(car, w)
  },
}

/** Sends for the one car of a net. It comes to `place` from wherever it was, out of sight. */
export function send(kind, place, w) {
  for (const stop of w.travel.stops) {
    const other = stop.net === kind.net && placeOf(w, stop)?.car
    if (other) dismiss(other, w)
  }
  const { art } = kind
  const [{ x, y }] = art.way(place, w)
  const car = w.add(place.land, { kind, x, y, w: art.w, h: art.h, at: place, mode: 'comes' })
  place.car = car
  lay(car, art.way(place, w), Infinity)
  car.way = -1
  return car
}

/** What every stop does: it knows her once she has stood there, and forgets a car that has lost her. */
export function attend(place, w) {
  const { hero } = w
  const { car } = place
  if (car && (car.gone || (car.trip && hero.ride !== car.trip))) {
    if (!car.gone) dismiss(car, w)
    place.car = null
  }
  if (place.known) return
  const close = Math.abs(hero.x - place.x) < 40 && Math.abs(hero.y - place.y) < 24
  if (!close || !hero.ground) return
  place.known = true
  learn(w, stopNamed(w, place.kind.net, place.stop))
}

/** The entry of a place in the list of stops. Without one nobody could ever choose it. */
export function entry(place, w) {
  const stop = stopNamed(w, place.kind.net, place.stop)
  if (!stop) throw Error('No stop of the ' + place.kind.net + ' is called ' + place.stop)
  return stop
}
