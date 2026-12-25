import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/ring.js'
import { breathOf } from './breath.js'

const R = Math.round
// From so far away the lift goes softly past him, and so near her hand reaches his lamp.
const [soft, near] = [120, 54]
// So long it waits while she puts it out.
const waits = 1.9
const snores = 5.6

const box = still(34, 12, (b) => {
  b.d(ink, 0, 2, 34, 10)
  b.d('#3f6a72', 1, 3, 32, 8)
  b.d('#5b8ba5', 1, 3, 32, 2)
  b.d('#f3e0bb', 1, 6, 32, 2)
  // The rough side, where one would strike a match.
  b.d('#54303f', 3, 9, 28, 2)
  for (let u = 4; u < 30; u += 3) b.d('#7a3f49', u, 9, 1, 1)
})

function sleeper(b, x, y, up, deep) {
  // A pillow of cotton wool, a nose, and a stamp for a blanket.
  b.d('#eef6e6', x - 14, y - 14, 10, 5)
  b.disk(ink, x - 8, y - 14, 4, 3)
  b.disk('#6b5f8c', x - 8, y - 14, 3, 2)
  b.d('#a04a68', x - 13, y - 17, 5, 3)
  b.d('#fff3bb', x - 15, y - 16, 2, 2)
  b.d('#f39b9b', x - 5, y - 17 - up, 2, 2)
  b.d(ink, x - 9, y - 15, 2, 1)
  const tall = 3 + deep
  b.d(ink, x - 4, y - 11 - tall, 18, tall + 2)
  b.d('#c57351', x - 3, y - 10 - tall, 16, tall)
  for (let u = -3; u < 13; u += 2) b.d('#fff3bb', x + u, y - 10 - tall, 1, 1)
}

/** The lift of the burrows she is in, if it goes by here. A way of the old road runs close by and is none of his. */
const passing = (it, w) => {
  const trip = w.hero.ride
  return trip?.ride?.halts && trip.ride.land === it.land && Math.abs(w.hero.x - it.x) < 60 ? trip : null
}

const kind = {
  always: true,
  layer: 3,
  start(it, w) {
    it.out = w.kept(it)
    it.trip = null
    it.until = 0
    it.snored = 0
  },
  prompt: () => null,
  step(it, w) {
    const trip = passing(it, w)
    if (trip && trip !== it.trip) {
      it.trip = trip
      ease(it, w, trip)
    }
    if (!it.out || w.time < it.snored) return
    it.snored = w.time + snores
    if (Math.hypot(w.hero.x - it.x, w.hero.y - it.y) > 420) return
    w.noise('snore', it.x, it.y - 12, { soft: true, pitch: 1.7 })
    ring(w, it.land, it.x - 5, it.y - 20, { from: 2, to: 9, lasts: 1.4 })
  },
  light: (it) => (it.out ? null : { x: it.x + 14, y: it.y - 24, radius: 60 }),
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const deep = w.reduced ? 1 : R(1.6 * (breathOf(w)?.level ?? 0))
    sleeper(b, x - 2, y, deep > 0 ? 1 : 0, deep)
    box(b.ctx, x, y)
    // His lamp hangs from a burnt match.
    b.line(ink, x + 14, y - 11, x + 14, y - 31, 3)
    b.d('#e3b98f', x + 14, y - 30, 1, 19)
    b.d('#59647a', x + 13, y - 32, 3, 3)
    b.d(ink, x + 9, y - 30, 6, 1)
    b.d(ink, x + 6, y - 29, 6, 7)
    b.d(it.out ? '#59647a' : '#ffdf85', x + 7, y - 28, 4, 5)
    if (!it.out) emit(b.ctx, x + 9, y - 25, 60, '#ffb45e', 0.9)
  },
}

/** Slows the lift beside his bed and gives her a word for E. The journey goes on by itself. */
function ease(it, w, trip) {
  const go = trip.step
  const reach = () => Math.abs(w.hero.y - it.y) < near
  trip.prompt = () => (!it.out && reach() ? 'Put out' : null)
  trip.step = (h, input, dt) => {
    const { ride } = trip
    if (trip.phase !== 'go' || trip !== it.trip) return go(h, input, dt)
    if (!it.out && input.use && reach()) {
      it.out = true
      it.until = w.time + waits
      w.noise('fizzle', it.x + 9, it.y - 25, { soft: true })
      w.puff({ x: it.x + 9, y: it.y - 30, count: 5, vy: -14, spread: 6, life: 1.2, colors: ['#8993ae', '#c9b3a8'] }) // prettier-ignore
      done(w, it, { x: it.x, y: it.y - 14 })
    }
    if (w.time < it.until) {
      ride.v = 0
      return
    }
    if (!it.out && Math.abs(h.y - it.y) < soft) ride.v = Math.min(ride.v, 64)
    go(h, { ...input, use: input.use && !reach() }, dt)
  }
}

/**
 * A very small mole asleep in a matchbox on a ledge of the lift's shaft, with the lamp on. The lift goes softly
 * past him, and E puts his lamp out. From then on he sleeps better.
 */
export const matchbox = (more = {}) => ({ kind, w: 34, h: 34, free: true, ...more })
