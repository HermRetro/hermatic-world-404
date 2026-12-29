import { cream } from '../../../art/brush.js'
import { sense } from '../../kit/sense.js'
import { stature } from '../../kit/body.js'
import { ring } from '../../kit/ring.js'
import { holderOf, load } from '../../kit/parts/loads/load.js'
import { somersault } from '../../kit/parts/water/sides.js'

// A bucket is a pond one can carry. Set down gently it stays full. When it comes down hard its water jumps out,
// and whatever that water touches has been in the water: it is turned over. Only the bucket itself is not.
const R = Math.round
/** How far a splash reaches, in pixels, and how fast a bucket has to come down for it: one square and a bit. */
export const reach = 28
const hard = 160
const [dark, plum, copper, bright, light] = ['#24152f', '#5c344a', '#a85c50', '#ed965b', '#ffcc87']
const drops = ['#ffb07a', '#ffcc87', cream]

function pail(b, full) {
  const { d } = b
  // The handle stands up behind it, so that one sees which way it is carried.
  d(dark, 1, -5, 12, 1)
  d(dark, 0, -4, 1, 6)
  d(dark, 13, -4, 1, 6)
  d(bright, 2, -4, 10, 1)
  for (let y = 0; y < 14; y++) {
    const less = Math.floor(y / 5)
    d(dark, less, y, 14 - 2 * less, 1)
    if (y < 13) {
      d(copper, less + 1, y, 12 - 2 * less, 1)
      d(bright, less + 1, y, 3, 1)
      d(plum, 11 - less, y, 2, 1)
    }
  }
  d(light, 0, 1, 14, 1)
  d(dark, 1, 8, 12, 1)
  d(light, 2, 7, 10, 1)
  d(full ? '#ffb07a' : dark, 1, 0, 12, 1)
  if (full) d(cream, 2, -1, 10, 1)
}

const loose = (one) => one.weight !== undefined && 'vy' in one && !one.gone
// A square that is not lying where she put it has other things to do than to get wet.
const splashable = (one) => loose(one) && !holderOf(one) && (!one.kind.square || one.mode === 'put')

const near = (x, y, left, right, top, bottom) =>
  Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom)) <= reach

/** Water comes down at `x, y`: everything near it is turned over, but not `by`, which it came out of. */
export function splash(w, by, x, y) {
  for (const one of w.awake) {
    if (one === by || one === w.carried) continue
    if (!near(x, y, one.x - one.w / 2, one.x + one.w / 2, one.y - one.h, one.y)) continue
    if (splashable(one)) w.turn(one)
    one.kind.splashed?.(one, w)
  }
  const h = w.hero
  const head = h.y - sense(h) * stature
  if (!h.ride && near(x, y, h.x - 8, h.x + 8, Math.min(head, h.y), Math.max(head, h.y))) {
    h.hold = null
    somersault(w, h)
  }
  w.call('splash', x, y, by, 260)
  ring(w, by.land, x, y, { from: 6, to: reach + 6, lasts: 0.7, color: '#ffcc87' })
  for (const way of [-1, 1])
    w.puff({
      x,
      y,
      vy: way * 90,
      spread: 90,
      wide: 7,
      count: 16,
      size: 2,
      life: 0.6,
      gravity: -way * 260,
      colors: drops,
    })
}

const wettedBy = (it, w) => {
  const [x, y] = [R(it.x), R(it.y - it.h / 2)]
  if (w.levelAt(x, y) !== null) return true
  return w.awake.some(
    (one) =>
      one.kind.wets?.(one, y) &&
      Math.abs(one.x - x) < one.w / 2 &&
      y > one.y - one.h &&
      y < one.y &&
      w.here(one),
  )
}

/** Fills it, with the sound that goes with it. */
export function refill(w, it) {
  if (it.full) return
  it.full = true
  it.pose = 1
  w.noise('gurgle', it.x, it.y, { volume: 0.6 })
}

// A struck rim throws its water just as a hard landing does. In either
// case the pail itself stays on the same side of the room.
function spill(it, w) {
  if (!it.full) return 'locked'
  it.full = false
  it.pose = 0
  splash(w, it, it.x, sense(it) > 0 ? it.y - 6 : it.y - it.h + 6)
  return 'operate'
}

const kind = {
  touchedBy: { fork: spill },
  start(it) {
    it.full = true
    it.pose = 1
  },
  step(it, w) {
    if (!it.full && w.ticks % 6 === 0 && wettedBy(it, w)) refill(w, it)
  },
  onLand(it, w, speed) {
    if (speed >= hard) spill(it, w)
  },
}

/** Full at its place, and again after any water. `it.full` says whether it is. */
export const bucket = (more = {}) =>
  load({
    name: 'bucket',
    w: 14,
    h: 14,
    paint: [(b) => pail(b, false), (b) => pail(b, true)],
    ...kind,
    ...more,
  })
