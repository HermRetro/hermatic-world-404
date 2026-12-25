import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { gravel } from '../look/tones.js'
import { swept } from './cover.js'
import { wet } from './line.js'
import { across, floorOf, isWet, onSide, surface, underRoof } from './sides.js'
import { small } from './tank.js'

// What WHALES turns into in the sea next door: a whale fourteen squares long. First it dives to the Bottom and
// sweeps the gravel off the great square with its tail, then it lives here. It keeps to the hall as long as the
// hall is sea, and else to the water under the Lamp; it changes over while nobody looks.
const R = Math.round
const S = Math.sin
const long = 224
const tall = 74
const frames = 8

const tones = { back: '#1c3a5a', side: '#27506e', rim: '#5fb3ae', belly: '#a9b5a6', fold: '#6f7c88' }

/** How thick it is above and below its middle line, `u` going from the tail (0) to the nose (1). */
function shape(u) {
  const body = Math.min(1, u / 0.62) ** 0.9
  const nose = u > 0.86 ? Math.sqrt(Math.max(0, 1 - ((u - 0.86) / 0.14) ** 2)) : 1
  const above = 3 + 25 * body * (u > 0.7 ? 1 - (u - 0.7) * 0.35 : 1) * nose
  const below = 3 + 25 * body ** 1.5 * (nose * 0.75 + 0.25 * (u < 0.98 ? 1 : 0))
  return [above, below]
}

const images = new Map()
/** One of the eight pictures of a stroke of its tail, looking right (1) or left. */
function image(frame, dir) {
  const key = frame * dir + (dir < 0 ? 100 : 0)
  if (images.has(key)) return images.get(key)
  const made = canvas(long + 8, tall + 30)
  const b = brush(made.getContext('2d'), 5)
  const d = (tone, u, v, w = 1, h = 1) => b.d(tone, dir > 0 ? 4 + u : long + 4 - u - w, v + 15, w, h)
  const phase = (frame / frames) * 2 * Math.PI
  // Only its hind part swings, the more the nearer to the end.
  const bend = (u) => R(11 * Math.max(0, 1 - u / 0.55) ** 1.6 * S(phase + u * 4) + (tall >> 1) - 4)
  // The flukes, seen a little from above.
  const end = bend(0)
  const lift = R(4 * S(phase + 0.9))
  for (let n = 0; n < 24; n++) {
    const v = R(n * 0.55)
    for (const [side, tone] of /** @type {[number, string][]} */ ([
      [-1, tones.back],
      [1, tones.side],
    ])) {
      const y = end + side * v - (side < 0 ? lift : -lift) * (n / 24)
      d(ink, 14 - n * 0.6 - 1, y - 1, 9 - n * 0.2 + 2, 3)
      d(tone, 14 - n * 0.6, y, 9 - n * 0.2, 1)
    }
  }
  for (let x = 12; x < long; x++) {
    const u = (x - 12) / (long - 12)
    const [above, below] = shape(u)
    const y = bend(u)
    const [top, low] = [R(y - above), R(y + below)]
    d(ink, x, top - 1, 1, low - top + 3)
    d(tones.back, x, top, 1, low - top + 1)
    d(tones.side, x, R(y - above * 0.35), 1, low - R(y - above * 0.35) + 1)
    d(tones.rim, x, top, 1, u > 0.2 && u < 0.93 ? 2 : 1)
    if (u < 0.42) continue
    // A pale throat with folds in it.
    const from = R(y + below * (0.3 + 0.9 * Math.max(0, 0.6 - u)))
    if (from >= low) continue
    d(tones.belly, x, from, 1, low - from)
    for (let v = from + 4; v < low; v += 5) d(tones.fold, x, v)
  }
  // A small fin on its back, the mouth, an old scar, barnacles.
  const at = (u) => 12 + u * (long - 12)
  for (let n = 0; n < 9; n++)
    d(tones.back, at(0.36) + n * 0.4, bend(0.36) - shape(0.36)[0] - 8 + n, n * 1.6 + 2)
  for (let n = 0; n < 9; n++) d(tones.rim, at(0.36) + n * 0.4, bend(0.36) - shape(0.36)[0] - 8 + n)
  const mouth = bend(0.9)
  for (let n = 0; n < 42; n++) d(ink, long - 3 - n, mouth + 7 + R(5 * S(n * 0.05)), 1, 1)
  for (const [u, v] of [
    [0.55, -17],
    [0.57, -14],
    [0.53, -13],
    [0.74, -20],
  ]) {
    d(tones.belly, at(u), bend(u) + v, 3, 2)
    d(ink, at(u) + 1, bend(u) + v)
  }
  for (let n = 0; n < 15; n++) d(tones.rim, at(0.64) + n, bend(0.64) - 4 + (n >> 2))
  // Its flipper hangs down and rows along a little.
  const row = R(4 * S(phase))
  for (let n = 0; n < 26; n++) {
    const x = at(0.66) - n * 0.8
    d(ink, x - 1, bend(0.66) + 14 + n, 13 - n * 0.3 + 2, 2)
    d(n < 3 ? tones.rim : tones.back, x + (row * n) / 26, bend(0.66) + 14 + n, 13 - n * 0.3, 1)
  }
  // An eye that has seen the other side of the glass.
  d(ink, long - 50, mouth + 1, 8, 6)
  d('#eefaf0', long - 49, mouth + 2, 6, 4)
  d(ink, long - 46, mouth + 2, 3, 4)
  d(tones.rim, long - 51, mouth - 1, 10, 1)
  images.set(key, made)
  return made
}

// Down to the great square and up again to the Lamp, as columns and rows. Nobody can be there meanwhile: whoever
// has just given a book away stands at the desk and sees it in the tank.
const dive = [
  [112, 30],
  [126, 33],
  [158, 33],
  [166, 38],
  [168, 46],
  [180, 48],
  [176, 47],
  [166, 42],
  [166, 26],
  [172, 13],
]
const sweeps = 6

/** Where it may be: the hall, if there is room for it, or the water under the Lamp. */
function home(it) {
  const { land } = it
  const { line } = land.state
  const hall = [Math.max(line + long * 0.6, across(56)), across(110)]
  if (hall[1] - hall[0] > 160) return { name: 'hall', from: hall[0], to: hall[1], low: 14, deep: 5 }
  return {
    name: 'lamp',
    from: Math.max(line + long * 0.6, across(170)),
    to: across(178),
    low: 13,
    deep: 2,
  }
}
const seen = (it, w, x) => Math.abs(w.hero.x - x) < 340 + long / 2 && w.hero.y < it.land.top + 40 * 16

function dives(it, w, dt) {
  const [col, row] = dive[it.leg]
  const [x, y] = [across(col), floorOf(row)]
  const far = Math.hypot(x - it.x, y - it.y)
  const step = 330 * dt
  if (Math.abs(x - it.x) > 4) it.dir = Math.sign(x - it.x)
  if (far > step) {
    it.x += ((x - it.x) / far) * step
    it.y += ((y - it.y) / far) * step
    return
  }
  it.leg++
  if (it.leg === sweeps) sweep(it, w)
  if (it.leg === dive.length) it.leg = null
}

function sweep(it, w) {
  const { land } = it
  if (!land.kept.swept) {
    swept(land, w)
    land.kept.swept = true
    w.save()
  }
  it.dust = w.time
}

function cruise(it, w, dt) {
  const place = home(it)
  if (it.place !== place.name) {
    const x = (place.from + place.to) / 2
    if (it.place && (seen(it, w, it.x) || seen(it, w, x))) return drift(it, w, dt, it.bounds)
    it.place = place.name
    it.x = x
    it.y = floorOf(place.low)
  }
  it.bounds = place
  drift(it, w, dt, place)
}

function drift(it, w, dt, { from, to, low, deep }) {
  // Before a line that comes nearer it makes off faster than it seems able to.
  const late = it.x < from
  if (late) it.dir = 1
  else if (it.x > to) it.dir = -1
  it.speed += ((late ? 150 : 38) - it.speed) * Math.min(1, dt * 1.5)
  it.x += it.dir * it.speed * dt
  it.wave += dt
  const y = floorOf(low) + (w.reduced ? 0 : deep * 16 * S(it.wave * 0.13))
  it.y += Math.max(-30 * dt, Math.min(30 * dt, y - it.y))
  if (it.wave > it.sings && isWet(w, it.x, it.y)) {
    it.sings = it.wave + 26
    w.noise('whale', it.x, it.y, { range: 1300 })
  }
}

const enters = 1.6
function arrive(it, w, dt) {
  // It comes down like everything else that falls into the tank, hangs there and has a look round.
  it.since += dt
  const deep = floorOf(15)
  it.y += Math.max(0, deep - it.y) * Math.min(1, dt * 2.6)
  if (!it.wetted && it.y + 30 > surface) {
    it.wetted = true
    if (isWet(w, it.x, it.y)) {
      w.noise('splash', it.x, surface, { size: 3, range: 1500 })
      w.call('thud', it.x, surface, it, 700)
      if (!w.reduced) w.shake = Math.max(w.shake, 0.4)
      const colors = ['#d5f2dc', '#5fb3ae']
      w.puff({
        x: it.x,
        y: surface,
        wide: 100,
        vy: -170,
        spread: 130,
        count: 40,
        gravity: 320,
        size: 2,
        colors,
      })
    }
  }
  if (it.since < 0.4 + enters && isWet(w, it.x, it.y)) w.glance(it.x + 40, floorOf(14), 1.6)
  if (it.since > 0.4 + enters * 1.6) {
    it.wetted = true
    it.arriving = false
    it.leg = it.land.kept.swept ? null : 0
    w.noise('whale', it.x, it.y, { range: 1500 })
  }
}

/** A book that goes into the tank as a whale: puzzle 7 ends with it. `notch` is the column it falls in at. */
export function whaleComes(land, w, notch, at, second = false) {
  const it = land.state.whales[second ? 1 : 0]
  if (w.on(land, it.sets)) return
  Object.assign(it, {
    x: across(notch) + 20,
    y: floorOf(-2),
    dir: 1,
    since: 0,
    wetted: false,
    arriving: true,
  })
  done(w, it, { x: at.x, y: at.y })
}

const kind = {
  always: true,
  layer: 4,
  start(it, w) {
    const { state } = it.land
    if (it.first) state.whales = []
    state.whales.push(it)
    Object.assign(it, {
      place: null,
      dir: 1,
      speed: 30,
      wave: it.first ? 0 : 3,
      sings: 8,
      leg: null,
      since: 0,
    })
    it.arriving = false
    it.dust = -9
    ;(state.inTank ??= []).push((b, glass, seenBy) => inTank(it, b, glass, seenBy))
  },
  step(it, w, dt) {
    const { land } = it
    if (!w.on(land, it.sets)) return
    if (it.arriving) return arrive(it, w, dt)
    // Somebody has taken hold of its fin: see `spout.js`.
    if (it.ridden) return
    if (!land.kept.swept && it.leg === null) {
      // The game was loaded before it had come to that.
      return sweep(it, w)
    }
    if (it.leg !== null) return dives(it, w, dt)
    // Volume Two may have come alone.
    if (it.first || !w.on(land, land.state.whales[0].sets)) return cruise(it, w, dt)
    follow(it, w, dt)
  },
  paint(it, b, w) {
    if (!w.on(it.land, it.sets) || it.leg !== null) return
    const [from, to] = [it.x - long / 2 - 4, it.x + long / 2 + 4]
    onSide(b, it, wet, [from, to], () => {
      const frame = w.reduced ? 0 : Math.floor(it.wave * 2.2 * (it.speed / 38)) % frames
      const draw = () => b.ctx.drawImage(image(frame, it.dir), R(from), R(it.y - tall / 2 - 15))
      if (it.arriving) underRoof(b, w, [from, to], draw)
      else draw()
    })
  },
}

// The second one is never far from the first.
function follow(it, w, dt) {
  const [one] = it.land.state.whales
  it.wave += dt
  it.speed = one.speed
  const [x, y] = [one.x - one.dir * 70, one.y + 46]
  if (!it.place || (Math.abs(x - it.x) > 500 && !seen(it, w, it.x)))
    Object.assign(it, { x, y, place: 'near' })
  const far = x - it.x
  it.x += Math.max(-70 * dt, Math.min(70 * dt, far))
  it.y += Math.max(-20 * dt, Math.min(20 * dt, y - it.y))
  if (Math.abs(far) < 30) it.dir = one.dir
}

function inTank(it, { d }, glass, w) {
  if (!w.on(it.land, it.sets)) return
  const [x, y] = small(glass, it.x, it.y).map(R)
  d(ink, x - 4, y - 1, 8, 3)
  d('#8fd6c4', x - 3, y - 1, 6, 2)
  d('#8fd6c4', x - it.dir * 5, y - 2, 2, 3)
  // Pink dust at the far end, for whoever watches where it went.
  const age = w.time - it.dust
  if (age > 5) return
  const [u, v] = small(glass, across(178), floorOf(54)).map(R)
  for (let n = 0; n < 12; n++) {
    const out = Math.min(1, age * 0.7)
    d(gravel[3 + (n % 2)], u + (((n * 5) % 17) - 8) * out, v - ((n * 3) % 8) * out, 1 + (n % 2), 1)
  }
}

/** The first whale sweeps; the second, `first: false`, only keeps it company. */
export const whale = ({ id, sets, first = true }) => ({
  kind,
  id,
  sets,
  first,
  x: 0,
  y: 0,
  w: long,
  h: tall,
  free: true,
})
