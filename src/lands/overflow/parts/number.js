import { emit } from '../../../lighting/lights.js'
import { span } from '../../kit/parts/movers/machinery.js'
import { ring } from '../../kit/ring.js'
import { drawn, side } from '../look/slabs.js'
import { dot, drawDot } from './dot.js'

// Big numbers she can walk on. Slabs that touch are one number, every landing on it takes one away, and a
// nought is an empty frame that holds nobody.
const ink = '#0e1530'
const R = Math.round
// So long a flap takes to fold down, and so much later than its right neighbour each one begins.
const folding = 0.16
const carrying = 0.05
// So long nobody has to be near it before a number that does not keep counts back, and then for every one.
const patience = 14
const pace = 0.45
// How near she has to stand to a notch, and how long a dot rolls down in it.
const near = 15
const rolling = 0.4

/** What is left after one landing on the slab `n` of a number, with a dot after the slab `split` or without. */
export function less(digits, split, n) {
  const cut = split === null ? digits.length : split + 1
  const [from, to] = n < cut ? [0, cut] : [cut, digits.length]
  const value = Number(digits.slice(from, to))
  if (!value) return digits
  return digits.slice(0, from) + String(value - 1).padStart(to - from, '0') + digits.slice(to)
}
const more = (digits) => String(Number(digits) + 1).padStart(digits.length, '0')
const nought = (digits) => /^0+$/.test(digits)

const leftOf = (it, n) => R(it.x) - it.w / 2 + n * side
const slabAt = (it, x) =>
  Math.max(0, Math.min(it.digits.length - 1, Math.floor((x - it.x + it.w / 2) / side)))
const seam = (it, n) => leftOf(it, n + 1)

// Which slab was hit: the one under the middle, or its neighbour if there is nothing in that one.
function struck(it, x) {
  const n = slabAt(it, x)
  if (it.shown[n] !== '0') return n
  const beside = x - leftOf(it, n) < side / 2 ? n - 1 : n + 1
  return it.shown[beside] && it.shown[beside] !== '0' ? beside : n
}

function hit(it, w, x) {
  const n = struck(it, x)
  const rest = less(it.digits, it.dot, n)
  it.dips[n] = w.time
  it.idle = 0
  if (rest === it.digits) return
  if (it.keeps && it.dot !== null) it.land.kept.divided = true
  write(it, w, rest)
  it.rule?.(it, w)
  if (it.sets && nought(it.digits)) w.set(it.land, it.sets, true, true)
}

/** Lets a number show something else. Its flaps fold one after the other, the last figure first. */
export function write(it, w, digits) {
  if (digits.length !== it.digits.length) throw Error(it.id + ' has no room for ' + digits)
  it.digits = digits
  turnOver(it, w)
  remember(it, w)
}

function turnOver(it, w) {
  let late = 0
  for (let n = it.digits.length - 1; n >= 0; n--)
    if (it.digits[n] !== it.shown[n] && it.turns[n] === null) it.turns[n] = w.time + carrying * late++
}

function remember(it, w) {
  if (!it.keeps) return
  const { digits, dot: split } = it
  it.land.kept[it.keeps] =
    split === null ? digits : digits.slice(0, split + 1) + '.' + digits.slice(split + 1)
  w.save()
}

// Whether somebody is where a slab wants to be.
function inside(it, w, n) {
  const [left, top] = [leftOf(it, n), R(it.y) - side]
  const h = w.hero
  const within = (one, half, tall) =>
    one.x + half > left && one.x - half < left + side && one.y > top && one.y - tall < top + side
  if (h && within(h, 8, 34)) return true
  return w.awake.some(
    (one) =>
      one.weight !== undefined && one !== it && one !== w.carried && within(one, one.w / 2, one.h),
  )
}

function fold(it, w, n) {
  if (it.turns[n] === null || w.time < it.turns[n] + folding) return
  const [from, to] = [it.shown[n], it.digits[n]]
  if (from === '0' && to !== '0' && inside(it, w, n)) return
  it.shown[n] = to
  it.turns[n] = null
  it.lit[n] = w.time
  const [x, y] = [leftOf(it, n) + side / 2, R(it.y) - side / 2]
  w.call('clack', x, y, it, it.range ?? 420, { note: 4 - (Number(to) % 5) })
  if (to !== '0' || from === '0') return
  w.puff({
    x,
    y: y + 20,
    wide: 20,
    vy: 30,
    spread: 26,
    count: 10,
    gravity: 200,
    colors: ['#a9a2c0', '#605878'],
  })
}

const occupied = (it, w) => w.load(it) > 0 || it.shown.some((_, n) => inside(it, w, n))

// Left alone, one that does not keep what was done to it goes back to where it began.
function recover(it, w, dt) {
  if (it.keeps || it.digits === it.first || it.turns.some((at) => at !== null)) return
  if (occupied(it, w)) {
    it.idle = 0
    return
  }
  it.idle += dt
  if (it.idle < (it.back ?? patience)) return
  it.idle -= pace
  write(it, w, more(it.digits))
}

// The notch beside her that has a dot in it, or could have one.
function notch(it, w, taken) {
  const h = w.hero
  if (!h || h.y > it.y || h.y < it.y - side - 40) return null
  if (taken) return it.dot !== null && Math.abs(h.x - seam(it, it.dot)) < near ? it.dot : null
  if (it.dot !== null) return null
  for (let n = 0; n < it.digits.length - 1; n++) if (Math.abs(h.x - seam(it, n)) < near) return n
  return null
}

// Thread can only catch a raised flap. Aim at the nearest solid hinge, never
// through a blank to a more distant digit on the other side of a wall.
function hinge(it, w, tool = 'bobbin') {
  let at = null
  let nearest = Infinity
  for (const [n, digit] of it.shown.entries()) {
    if (digit === '0') continue
    const x = leftOf(it, n) + side / 2
    const gap = Math.abs(x - w.hero.x)
    if (gap >= nearest) continue
    // A thread can catch the pin at either end of the axle.
    const edge = tool === 'key' ? 0 : side / 2 - 4
    const offset = Math.min(edge, Math.max(-edge, w.hero.x - x))
    at = { x: x + offset, y: it.y - side / 2 }
    nearest = gap
  }
  return at
}

function tap(it, w) {
  const at = hinge(it, w)
  if (!at || it.turns[slabAt(it, at.x)] !== null) return 'locked'
  hit(it, w, at.x)
  w.noise('ratchet', at.x, at.y)
  return 'operate'
}

const kind = {
  toolPoint: hinge,
  touchedBy: { bobbin: tap, key: tap },
  // The spring needs a fixed mounting. Only the single flap has one.
  acceptsTool: (it, w, tool) => tool !== 'key' || it.first.length === 1,
  returns: true,
  layer: -1,
  reach: 20,
  steps: 'stone',
  start(it) {
    const [, before, after] = /^(\d+)\.?(\d*)$/.exec(it.land.kept[it.keeps] ?? it.first) ?? []
    const known = before && (before + after).length === it.first.length
    it.digits = known ? before + after : it.first
    it.dot = known && after ? before.length - 1 : null
    it.shown = [...it.digits]
    it.turns = it.shown.map(() => null)
    it.dips = it.shown.map(() => -9)
    it.lit = it.shown.map(() => -9)
    it.idle = 0
    it.laid = -9
    it.clicked = true
    it.sign = { x: 0, y: 0 }
  },
  box: (it) =>
    it.shown.flatMap((digit, n) => {
      if (digit === '0') return []
      const left = leftOf(it, n)
      return { left, right: left + side, top: R(it.y) - side, bottom: R(it.y) }
    }),
  landed: (it, w, body) => hit(it, w, body.x),
  bumped: (it, w, body) => hit(it, w, body.x),
  step(it, w, dt) {
    for (let n = 0; n < it.shown.length; n++) fold(it, w, n)
    // Whoever writes quickly is not left behind.
    turnOver(it, w)
    if (!it.clicked && w.time > it.laid + rolling) {
      it.clicked = true
      w.call('settle', seam(it, it.dot), it.y - 8, it, 200)
      ring(w, it.land, seam(it, it.dot), it.y - 8, { to: 24 })
    }
    recover(it, w, dt)
  },
  prompt: (it, w) => (notch(it, w, true) === null ? null : 'Take'),
  wants: (it, w, one) => (one.what === 'dot' && notch(it, w, false) !== null ? 'Set in' : null),
  use(it, w) {
    const one = w.carried
    if (one) {
      it.dot = notch(it, w, false)
      w.remove(one)
      it.laid = w.time
      it.clicked = false
      w.noise('coin', seam(it, it.dot), it.y - side)
    } else {
      const x = seam(it, it.dot)
      it.dot = null
      w.gear.tools.carry.lift(w.add(it.land, dot({ x, y: it.y - side })))
    }
    remember(it, w)
    it.rule?.(it, w)
    return 'operate'
  },
  paint(it, b, w) {
    const top = R(it.y) - side
    for (const [n, digit] of it.shown.entries()) {
      const set = drawn[it.dot !== null && it.clicked && n <= it.dot ? 'pale' : 'dark']
      const dip = w.time - it.dips[n] < 0.12 && !w.reduced ? 1 : 0
      flap(it, b, w, n, set, digit, leftOf(it, n), top + dip)
      const glow = 1 - (w.time - it.lit[n]) / 0.7
      if (glow > 0) emit(b.ctx, leftOf(it, n) + side / 2, top + side / 2, 56, '#ffcc87', 0.7 * glow)
    }
    for (let n = 0; n < it.shown.length - 1; n++) groove(it, b, w, n)
  },
}

// The halves of a figure: what is above the axle falls over what is below it.
function flap(it, b, w, n, set, digit, x, y) {
  const { ctx } = b
  const at = it.turns[n]
  const u = at === null ? 0 : (w.time - at) / folding
  if (u <= 0) return set[digit](ctx, x + side / 2, y + side)
  const next = set[it.digits[n]]
  const half = side / 2
  const show = (draw, from, height) => {
    if (height < 1) return
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, from, side, height)
    ctx.clip()
    draw(ctx, x + half, y + side)
    ctx.restore()
  }
  // Held open by somebody who is in its place.
  const folded = Math.min(u > 1.2 ? 0.7 : 1, u)
  if (w.reduced) return folded < 1 ? set[digit](ctx, x + half, y + side) : next(ctx, x + half, y + side)
  show(next, y, half)
  show(set[digit], y + half, half)
  // The flap itself, seen from its edge in the middle of the way.
  const long = R(half * Math.abs(1 - 2 * folded))
  const down = folded > 0.5
  if (down) show(next, y + half, long)
  else show(set[digit], y + half - long, long)
  const edge = y + half + (down ? long : -long)
  b.d(ink, x, edge - 2, side, 4)
  b.d('#a9a2c0', x + 1, edge - 1, side - 2, 1)
}

// Between two slabs that touch there is a groove, and at its foot a round seat.
function groove(it, b, w, n) {
  const x = seam(it, n)
  const [top, foot] = [R(it.y) - side, R(it.y)]
  b.d(ink, x - 2, top, 4, side - 12)
  b.disk(ink, x, foot - 9, 9)
  b.disk('#a9a2c0', x, foot - 9, 8)
  b.disk('#605878', x, foot - 8, 7)
  b.disk('#0e1530', x, foot - 9, 6)
  if (it.dot !== n) {
    if (it.dot === null && w.carried?.what === 'dot' && notch(it, w, false) === n) {
      b.disk('#7ea6e6', x, foot - 9, 5)
      b.d('#dff7f4', x - 2, foot - 12, 2, 2)
      b.d('#9cc0f2', x - 1, top, 2, side - 16)
    }
    return
  }
  const u = Math.min(1, (w.time - it.laid) / rolling)
  drawDot(b, x, foot - 1 - R((1 - (w.reduced ? 1 : u * u)) * (side - 14)))
}

/**
 * A number of slabs, three squares by three each. Its square is the lower middle one, or the one left of it.
 *
 *   at(76, 53, number({ id: 'hundred', digits: '100' }))
 *
 * - `digits` what it shows. Every landing on it takes one away, hers, a load's or a knock from below
 * - `keeps` the field of `land.kept` it is saved in, together with its dot. Without it the number counts back
 *   by itself once nobody has been on it for a while, `back` seconds
 * - `sets` a signal for good as soon as nothing but noughts is left
 * - `rule(it, w)` after every landing that counted and whenever a dot was laid in or taken out
 *
 * `it.digits` is what it stands at, `it.dot` the slab its dot lies behind, or null.
 *
 * @param {{ digits: string, id?: string, keeps?: string, sets?: string, back?: number, range?: number,
 *   rule?: (it: any, w: any) => void, dx?: number, dy?: number }} options
 */
export const number = ({ digits, ...options }) => ({
  // The great counter can turn while she is still at the other end of the shaft.
  kind: options.keeps ? { ...kind, always: true } : kind,
  first: digits,
  h: side,
  free: true,
  ...options,
  ...span(digits.length * 3, options),
})
