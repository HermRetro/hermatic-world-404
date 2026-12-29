import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { panel, pipe } from '../look/till.js'
import { write } from './number.js'

// What the great counter does beside counting down: it adds whoever arrives, it cannot be shaken as long as a
// corner of it is missing, and once nothing is left it opens the door in the cellar.
const R = Math.round
const side = 48
const thinks = 1.1
const nought = (digits) => /^0+$/.test(digits)
const more = (digits) => String(Math.min(999, Number(digits) + 1)).padStart(digits.length, '0')

const named = (it, name) => it.land.things.find((one) => one.name === name)
const whole = (it, w) => w.found.has('home:' + it.hole)

/** After every landing, see number.js. */
function ruled(it, w) {
  const { number } = it
  if (!whole(it, w)) it.thinking = number.digits === number.first ? 0 : thinks
  else if (nought(number.digits) && !w.kept(it)) it.opening = 0.9
}

/** From now on it says this, and nothing divides it any more. */
export function begin(it, w, digits) {
  it.number.dot = null
  write(it.number, w, digits)
}

// She has come down the hole on her own feet. The way back up does not count.
function arrived(it, w) {
  const h = w.hero
  const falls = h.ride?.land === it.land.id && h.ride.safe && h.vy > 0 && Math.abs(h.x - it.shaft) < 60
  const landed = it.coming && !h.ride
  it.coming = falls
  return landed
}

const kind = {
  always: true,
  layer: -3,
  start(it, w) {
    it.number = named(it, it.of)
    it.number.rule = (_, world) => ruled(it, world)
    it.thinking = it.opening = it.settling = 0
    it.coming = false
    // One that was left while it was thinking, or between the last landing and the door.
    ruled(it, w)
  },
  step(it, w, dt) {
    const { number } = it
    const { kept } = it.land
    if (it.thinking > 0 && (it.thinking -= dt) <= 0) {
      write(number, w, number.first)
      w.call('wrong', it.x, it.y - side, it, 300)
    }
    if (whole(it, w) && !kept.counts) {
      kept.counts = true
      it.settling = 1.3
    }
    if (it.settling > 0 && (it.settling -= dt) <= 0) {
      write(number, w, more(number.digits))
      w.call('gong', it.x + 120, it.y, it, 900)
      w.call('heave', it.x, it.y, it, 900)
      const { x, y } = w.hero
      w.puff({ x, y: y - 120, wide: 160, count: 18, vy: 20, spread: 16, gravity: 60, life: 1.6 })
    }
    if (it.opening > 0 && (it.opening -= dt) <= 0) {
      kept.gold = number.dot === null && !kept.divided
      done(w, it, { x: it.door, y: it.y + 50 })
      w.glance(it.door, it.y + 60, 1.8)
    }
    if (arrived(it, w) && kept.counts && !nought(number.digits)) write(number, w, more(number.digits))
  },
  paint(it, b, w) {
    const { number } = it
    const lit = number.shown.map((digit) => digit === '0' || w.kept(it))
    pipe(b, R(it.x), R(it.y), lit, it.land.kept.gold)
    for (const [n, on] of lit.entries())
      if (on) emit(b.ctx, it.x - 120 + n * side, it.y + 13, 26, '#ffcc87', 0.4)
  },
}

/**
 * The will of the great counter: the number called `of`, whose missing corner is the square `hole`. It sets
 * `sets` for good when nothing is left of it. `shaft` is the x of the hole people arrive by, `door` that of
 * the door. Its place is the middle of the number's foot.
 */
export const tally = (options) => ({ kind, w: 6 * side, h: 16, free: true, ...options })

const lamps = {
  layer: -3,
  start: (it) => (it.tally = named(it, it.of)),
  paint(it, b, w) {
    const { number } = it.tally
    const lit = number.shown.map((digit) => digit === '0' || w.kept(it.tally))
    panel(b, R(it.x), R(it.y), lit, it.land.kept.gold)
    const count = lit.filter(Boolean).length
    emit(b.ctx, it.x, it.y - 14, 20 + 4 * count, '#ffcc87', 0.12 * count)
  },
}
/** The same six lamps once more, beside the door they open. */
export const doorLamps = ({ of, ...more }) => ({ kind: lamps, of, w: 44, h: 30, ...more })

/** The corner that has been cut out of the last slab. Whatever is laid in it folds away with the slab. */
export function corner({ of, ...options }) {
  const cut = hole(options)
  const kind = Object.assign(Object.create(cut.kind), {
    layer: 0,
    start(it, w) {
      cut.kind.start(it, w)
      it.number = named(it, of)
    },
    paint(it, b, w, t) {
      if (it.number.shown.at(-1) !== '0') cut.kind.paint(it, b, w, t)
    },
  })
  return { ...cut, kind }
}
