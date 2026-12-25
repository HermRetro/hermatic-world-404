import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { speck } from '../../kit/paint/raster.js'
import { colAt, px, py } from '../look/places.js'
import { long, newt as drawing, slice, thick } from '../pieces/newt.js'
import { cross, surface } from '../waters.js'
import { bathingCap } from './crabs.js'
import { bent } from './newtback.js'

// The big one. It is one mark of water in whatever vessel it lies in. It goes along under whoever walks on the
// glass, comes when a bell rings for it, and passes through the Throat only while the water stands equally high
// on both sides. Nothing of it is solid.
const R = Math.round
const { abs, sign, hypot, min, max, atan2, cos, sin, PI } = Math

// Where its head may go, in columns of the land.
const range = { t: [20, 53], n: [98, 147] }
const throat = { from: 60, to: 82, middle: 57.9 }
// Where it waits when the way is shut, and where it comes to whoever rang.
const mouth = { t: 59, n: 85 }
const bells = { t: 56, n: 146 }
const other = { t: 'n', n: 't' }

const trailed = 4
const kept = Math.ceil(long / trailed) + 2

// The highest and the lowest its middle may be there.
function room(it, x, r) {
  const col = colAt(x)
  if (col >= throat.from && col < throat.to) return [py(56) + r + 1, py(60) - r]
  const vessel = col < throat.from ? 't' : 'n'
  const top = py(surface(it.land.kept, vessel)) + 3
  const roof = vessel === 'n' ? py(39) : py(37)
  return [max(top + 6, roof) + r, py(60) - r - 2]
}
const held = (it, x, y, r) => {
  const [low, high] = room(it, x, r)
  return max(min(low, high), min(high, y))
}

// It is made of some hundred slices, too many to paint beside the picture. The margin holds legs and feathers.
function inPicture(ctx, spine) {
  const { e, f } = ctx.getTransform()
  const { width, height } = ctx.canvas
  const near = 64
  return spine.some(
    ([x, y]) => x + e > -near && x + e < width + near && y + f > -near && y + f < height + near,
  )
}

// It is so long that it only fits with its tail towards the farther wall.
const roomy = (where, x) => (x > px(where === 't' ? 38 : 122) ? 1 : -1)

function lie(it, x, y, way) {
  it.x0 = x
  it.y0 = held(it, x, y, 20)
  it.a = way > 0 ? 0 : PI
  it.v = 0
  it.look = way
  it.trail = Array.from({ length: kept }, (_, n) => [x - way * n * trailed, it.y0 + n * 0.12])
  spread(it)
}

// Its slices along the way its head has gone, and the box around all of them.
function spread(it) {
  const at = (s) => {
    const n = min(kept - 2, s / trailed)
    const i = Math.floor(n)
    const [p, q] = [it.trail[i], it.trail[i + 1]]
    return [p[0] + (q[0] - p[0]) * (n - i), p[1] + (q[1] - p[1]) * (n - i)]
  }
  for (let n = 0; n < it.spine.length; n++) {
    const s = n * slice
    const [x, y] = n ? at(s) : [it.x0, it.y0]
    // Its tail never quite lies still.
    const sway = 7 * (s / long) ** 1.5 * sin(it.swum * 0.05 + it.clock * 0.9 - s * 0.022)
    it.spine[n][0] = x
    const low = held(it, x, y + sway, thick(s))
    // Somebody is lifted: its back stands out of the water, right under her feet.
    const over = bent(it.back, s)
    it.spine[n][1] = over ? low + (it.back.y - it.back.h + thick(s) + 1 - low) * over : low
  }
  const xs = it.spine.map((p) => p[0])
  const ys = it.spine.map((p) => p[1])
  const [left, right] = [min(...xs) - 60, max(...xs) + 60]
  it.w = right - left
  it.x = (left + right) / 2
  it.y = max(...ys) + 60
  it.h = it.y - min(...ys) + 60
}

// On the glass over it, or in the same water.
const above = (h) => h.y < py(37) && h.y > py(34) && h.x > px(16) && h.x < px(60)
const near = (it, w) => {
  const h = w.hero
  return it.where === 't'
    ? above(h) || (h.x > px(10) && h.x < px(60) && h.y > py(37) && h.y < py(61))
    : h.x > px(82) && h.x < px(158) && h.y > py(24) && h.y < py(61)
}

const busy = (h) => h.ride || h.hold || abs(h.vx) > 20

// Its errands, one after the other: [column, row or null, what then, speed].
const passage = {
  t: [[mouth.t, throat.middle], [71, throat.middle], [84, throat.middle], [96, 56], [bells.n, 52]], // prettier-ignore
  n: [[mouth.n, throat.middle], [70, throat.middle], [58, throat.middle], [44, 54], [30, 50]], // prettier-ignore
}

function start(it, w) {
  it.where = it.land.kept.newt
  it.spine ??= Array.from({ length: Math.floor(long / slice) + 1 }, () => [0, 0])
  it.clock = it.swum = it.n = 0
  it.rest = 3
  it.lid = it.blink = 0
  it.errand = null
  it.gaze = it.wary = 0
  it.fade = 1
  it.lit = w.on(it.land, 'main')
  it.back = it.land.things.find((one) => one.name === 'newt-back')
  it.goal = it.where === 't' ? [px(30), py(48)] : [px(124), py(50)]
  lie(it, ...it.goal, roomy(it.where, it.goal[0]))
}

/** Somebody calls it from the vessel `side`. */
export function call(it, w, side) {
  if (it.errand?.crosses) return
  if (side === it.where) {
    it.errand = { to: [px(bells[side]), 0], gaze: 5, pace: 120 }
    return
  }
  it.errand = { asks: side, to: [px(mouth[it.where]), py(throat.middle)], pace: 150 }
}

// It has come to the Throat. Through, if both waters are one line; otherwise it only looks.
function knock(it, w) {
  const { land } = it
  const { state } = land
  if (state.moving) return
  if (!cross(land.kept)) {
    it.errand = null
    it.gaze = 4
    w.call('newt', it.x0, it.y0, it, 500)
    if (near(it, w)) return
    // Whoever rang is a long way off, and is shown who came, unless she has gone on already.
    if (w.time - it.shown > 20 && !busy(w.hero)) {
      w.glance(px(71), py(57), 2.4)
      it.peek = w.gaze
    }
    it.shown = w.time
    return
  }
  state.crossing = true
  it.errand = { crosses: passage[it.where].map(([c, r]) => [px(c), py(r)]), n: 0, pace: 165 }
  w.call('newt', it.x0, it.y0, it, 900)
}

function through(it, w) {
  const { land, errand } = it
  const to = other[it.where]
  // Its mark goes with it once more of it is there than here.
  const middle = it.spine[R(150 / slice)][0]
  if (it.where === land.kept.newt && (to === 'n' ? middle > px(71) : middle < px(71))) {
    const next = cross(land.kept)
    if (next) Object.assign(land.kept, next)
  }
  errand.to = errand.crosses[errand.n]
  if (hypot(errand.to[0] - it.x0, errand.to[1] - it.y0) < 26 && errand.n < errand.crosses.length - 1)
    errand.n++
  const tail = it.spine.at(-1)[0]
  if (to === 'n' ? tail < px(throat.to) : tail > px(throat.from)) return
  it.where = to
  land.state.crossing = false
  it.errand = { to: errand.crosses.at(-1), gaze: 5, pace: 120 }
}

// Along under her, and then it only waits until its back has carried her.
function lift(it, to, pace) {
  if ((to[0] - it.x0) * it.errand.way < 6) it.errand.ready = true
  return [to, it.errand.ready ? 0 : pace]
}

// Where it would like to be, and how fast.
function wish(it, w, dt) {
  const { errand } = it
  if (errand) {
    if (errand.crosses) through(it, w)
    const { to, pace, asks, gaze } = it.errand
    const [x] = to
    if (it.errand.crosses) return [to, pace]
    if (it.errand.lifts) return lift(it, to, pace)
    if (abs(x - it.x0) < 30) {
      if (asks) knock(it, w)
      else {
        it.errand = null
        it.gaze = gaze ?? 0
      }
    }
    return [[x, asks ? to[1] : room(it, x, 24)[0] + 4], pace]
  }
  const h = w.hero
  if (it.where === 't' && above(h)) {
    // Half a length behind her while she walks, and with its eye under her once she sits.
    const back = h.sit > 0.4 ? it.look * 19 : abs(h.vx) > 20 ? h.dir * 60 : it.look * 40
    return [[max(px(19), min(px(56), h.x - back)), room(it, h.x, 24)[0] + 2], h.sit > 0.4 ? 90 : 150]
  }
  if (it.gaze > 0) {
    it.gaze -= dt
    return [[it.x0 + it.look, it.y0], 0]
  }
  // When she keeps quite still in its water, so does it.
  if (near(it, w) && w.quiet > 0.8) return [[it.x0, it.y0], 0]
  if (abs(it.goal[0] - it.x0) < 40) {
    it.rest -= dt
    if (it.rest > 0) return [it.goal, 0]
    it.n++
    it.rest = 2 + 5 * speck(it.n, 3, 5)
    const [a, b] = range[it.where]
    const part = speck(it.n, 1, 5)
    // Mostly from one end to the other.
    const x = it.x0 > px((a + b) / 2) ? a + part * 0.4 * (b - a) : b - part * 0.4 * (b - a)
    const [top, low] = room(it, px(x), 24)
    it.goal = [px(x), top + (low - top) * speck(it.n, 2, 5)]
  }
  return [it.goal, near(it, w) ? 58 : 46]
}

// Heads for a place, never steeper than a ramp, and turns in a loop, up or down, wherever there is more room.
function swim(it, [x, y], pace, dt) {
  const [dx, dy] = [x - it.x0, y - it.y0]
  const near = abs(dx) < 40
  const there = near && abs(dy) < 14
  const most = there ? 0 : pace * (near && abs(dy) < 40 ? 0.35 : min(1, 0.3 + hypot(dx, dy) / 120))
  it.v += max(-160 * dt, min(100 * dt, most - it.v))
  if (it.v > 2) {
    // Right under the place it swims on a little, rises, and comes back.
    const way = abs(dy) > 26 && abs(dx) < max(40, abs(dy) * 1.2) ? it.look : sign(dx) || it.look
    const along = max(abs(dx), 90)
    let turn = atan2(max(-0.6 * along, min(0.6 * along, dy)), way * along) - it.a
    turn = atan2(sin(turn), cos(turn))
    if (abs(turn) > 2) {
      const [top, low] = room(it, it.x0, 20)
      const [over, under] = [it.y0 - top, low - it.y0]
      const up = min(over, under) > 60 ? dy < 0 : over > under
      turn = abs(turn) * (up ? -1 : 1) * (cos(it.a) > 0 ? 1 : -1)
    }
    const quick = (0.5 + it.v / 34) * dt
    it.a += max(-quick, min(quick, turn))
  }
  const go = it.v * dt
  it.x0 += cos(it.a) * go
  it.y0 = held(it, it.x0, it.y0 + sin(it.a) * go, 20)
  it.swum += go
  const [lx, ly] = it.trail[0]
  if (hypot(it.x0 - lx, it.y0 - ly) >= trailed) {
    it.trail.unshift([it.x0, it.y0])
    it.trail.length = kept
  }
  if (abs(cos(it.a)) > 0.3) it.look = sign(cos(it.a))
}

// With less motion it is in one place, fades, and is in another.
function appear(it, [x, y], dt) {
  if (abs(x - it.x0) < 130 && !it.errand?.crosses) {
    it.fade = min(1, it.fade + dt * 1.6)
    return
  }
  it.fade = max(0, it.fade - dt * 1.6)
  if (it.fade > 0) return
  const { errand } = it
  if (errand?.crosses) {
    const next = cross(it.land.kept)
    if (next) Object.assign(it.land.kept, next)
    it.where = it.land.kept.newt
    it.land.state.crossing = false
    it.errand = null
    it.gaze = 5
    const col = it.where === 't' ? 40 : 124
    return lie(it, px(col), 0, 1)
  }
  if (errand?.lifts) return lie(it, x, y, errand.way)
  lie(it, x, y, roomy(it.where, x))
}

function wink(it, w, dt) {
  it.blink -= dt
  if (it.blink < -0.3) it.blink = 3 + 4 * speck(R(it.clock), 7, 5)
  const shut = it.blink < 0 ? (it.blink < -0.08 && it.blink > -0.22 ? 2 : 1) : 0
  it.lid = it.wary > 0 ? 1 : shut
  it.wary = max(0, it.wary - dt)
}

const kind = {
  always: true,
  animal: true,
  layer: -2,
  start,
  hear(it, w, { name, x, y }) {
    if (name === 'tune:tide') {
      const [col, row] = [(x - px(0)) / 16, (y - py(0)) / 16]
      if (row > 20 && row < 37 && col > 24 && col < 82) call(it, w, 't')
      else if (row > 20 && row < 61 && col >= 82 && col < 158) call(it, w, 'n')
      return
    }
    if (it.errand || abs(x - it.x) > it.w / 2 + 300) return
    // It turns towards whatever falls into its water.
    if (name === 'splash')
      it.goal = [max(px(range[it.where][0]), min(px(range[it.where][1]), x)), y + 40]
    else if (name === 'thud' || name === 'crack') it.wary = 1.2
  },
  step(it, w, dt) {
    it.clock += dt
    if (it.peek && busy(w.hero)) {
      if (w.gaze === it.peek) w.gaze = null
      it.peek = null
    }
    for (const side of ['t', 'n'])
      if (w.on(it.land, 'call-' + side)) {
        if (!it.called) call(it, w, side)
        it.called = 2
      }
    it.called = max(0, (it.called || 0) - dt)
    const main = w.on(it.land, 'main')
    if (main && !it.lit) {
      // The lamps go on: it lifts its head and has to get used to that.
      it.gaze = 9
      it.wary = 1.6
      it.goal = [it.x0, room(it, it.x0, 24)[0]]
    }
    it.lit = main
    const [goal, pace] = wish(it, w, dt)
    if (w.reduced) appear(it, goal, dt)
    else {
      it.fade = 1
      swim(it, goal, pace, dt)
    }
    wink(it, w, dt)
    // Far away nobody sees the rest of it.
    if (w.ticks % (abs(w.hero.x - it.x0) < 1100 ? 2 : 12) === 0) spread(it)
  },
  paint(it, b, w) {
    if (!inPicture(b.ctx, it.spine)) return
    b.ctx.globalAlpha = it.fade
    drawing(b, it.spine, {
      look: it.look,
      lid: it.lid,
      folded: colAt(it.x0) > 57 && colAt(it.x0) < 86,
      row: w.reduced ? 1 : it.swum * 0.045 + it.clock * 0.5,
      t: w.reduced ? 0 : it.clock,
    })
    // Somebody has left a cap that fits.
    if (w.on(it.land, 'cap')) bathingCap(b, it.x0 - it.look * 8, it.y0 - 10)
    b.ctx.globalAlpha = 1
    // What little light there is lies on its eye.
    emit(b.ctx, it.x0 + it.look * 19, it.y0 - 6, 46, cool, 0.5 * it.fade)
  },
}

/** There is one, and its name is `newt`. */
export const newt = (more = {}) => ({
  kind,
  id: 'newt',
  era: 'now',
  keen: 4000,
  shown: -99,
  w: long,
  h: 80,
  free: true,
  ...more,
})
