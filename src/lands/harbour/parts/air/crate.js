import { shove } from '../../../kit/boxes.js'
import { crate } from '../../../kit/parts/loads/crate.js'
import { size } from '../../../kit/tiles.js'
import { toward } from '../../../kit/parts/machinery.js'
import { burst, isBalloon, place, tie, tiedTo, untieAll } from './balloon.js'

// A crate to which balloons can be tied. One of them bears it, two carry it up, three carry her up on it.
const made = crate()
const pace = 60
const most = 3
const thin = 5

// Goes up or down with whoever stands on it, and stops at whatever is in its way.
function travel(it, w, dy) {
  const { x, y } = it
  const { hitY } = shove(w, it, 0, dy)
  const goal = it.y
  if (goal !== y) {
    it.x = x
    it.y = y
    if (!w.glide(it, x, goal)) return true
  }
  return hitY
}

function hang(it, w, dt, bearing) {
  const lift = bearing - it.weight - w.load(it)
  it.vx = it.vy = 0
  it.under = null
  it.loose = 0
  it.speed = toward(it.speed, -Math.sign(Math.abs(lift) < 0.05 ? 0 : lift) * pace, dt * 180)
  if (it.speed && travel(it, w, it.speed * dt)) it.speed = 0
  // Up there the silk does not hold.
  it.thin = it.y < it.land.top + thin * size ? it.thin + dt : 0
  if (it.thin > 0.5) {
    burst(tiedTo(it)[0], w)
    it.thin = 0
  }
}

const kind = {
  ...made.kind,
  start(it, w) {
    untieAll(it, w)
    it.speed = it.thin = 0
    made.kind.start(it, w)
  },
  step(it, w, dt) {
    const { length } = tiedTo(it)
    if (length && w.carried !== it && !it.stuck) hang(it, w, dt, length)
    else made.kind.step(it, w, dt)
  },
  seat: (it, one) => [
    Math.round(it.x) + place(Math.max(0, it.tied.indexOf(one))),
    Math.round(it.y) - it.h + 1,
  ],
  prompt: (it, w) => (tiedTo(it).length ? null : made.kind.prompt(it)),
  wants: (it, w, one) => (isBalloon(one) && tiedTo(it).length < most ? 'Tie' : null),
  use: (it, w, h) => (isBalloon(w.carried) ? tie(it, w) : made.kind.use(it, w, h)),
}

export const lightCrate = (more) => ({ ...made, kind, ...more })
