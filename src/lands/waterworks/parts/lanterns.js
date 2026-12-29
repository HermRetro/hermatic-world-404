import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { jack } from '../../kit/parts/sockets/flow.js'
import { socketAt } from '../../kit/parts/sockets/looks.js'
import { socket } from '../../kit/parts/sockets/socket.js'
import { leftOf, size, topOf } from '../../kit/tiles.js'
import { levelOf, named } from './house.js'
import { liftOf } from './elevator.js'

// The end of the works. A rod of bare copper goes down through the ledge and ends in the air, a square above
// where the water stands on most days. When the Nave is full the current goes on from there by itself: fifteen
// lamps under water, one after the other, and then the great wheel, for the first time in years.
const R = Math.round
/**
 * The lamps on their three pillars, in the order in which the current finds them.
 * @type {[number, number][]}
 */
const lamps = [
  [101.2, 41], [104.8, 44.6], [101.2, 48.4], [104.8, 52.2], [101.2, 56],
  [118.2, 56], [121.8, 52.2], [118.2, 48.4], [121.8, 44.6], [118.2, 41],
  [133.2, 41], [136.8, 44.6], [133.2, 48.4], [136.8, 52.2], [133.2, 56],
] // prettier-ignore
/** @type {[number, number]} */
const wheelAt = [142, 52]
// When what happens, in seconds after the plug is in.
const [down, each, hush, groan] = [1, 0.62, 1.7, 2.6]
const lit = down + lamps.length * each
const turns = lit + hush + groan
/** How long all of it lasts, until the water that comes in has reached every pipe. */
const whole = turns + 5

const spot = (it, [col, row]) => [leftOf(it.land.col0) + col * size, topOf(it.land.row0) + row * size]
/** Whether the water of the Nave touches the tip of the rod. */
const touches = (it) => levelOf(it.land, 'n') < it.y + 3 * size - 4

const look = { word: null, tap: () => 'locked' }

const kind = {
  ...jack,
  always: true,
  layer: 2,
  start(it, w) {
    jack.start(it)
    it.done = w.on(it.land, 'main')
    it.since = null
  },
  prompt: (it, w) => w.gear.tools.cable.offer(it, w.hero),
  use: (it, w, h) => w.gear.tools.cable.plug(it, h),
  step(it, w, dt) {
    jack.step(it, w, dt)
    if (it.done && it.since === null) return
    const h = w.hero
    if (it.since === null) {
      if (!it.fed) return
      if (!touches(it) || it.land.state.moving) {
        // The current sits at the tip and has nowhere to go.
        if (w.ticks % 90 === 0) {
          w.noise('spark', it.x, it.y + 3 * size)
          w.puff({ x: it.x, y: it.y + 3 * size, count: 5, spread: 40, vy: 20, life: 0.4, colors: ['#fff3bb', '#ffcc87'] }) // prettier-ignore
        }
        return
      }
      it.since = w.time
      it.still = 0
      w.call('hum', it.x, it.y, it, 60)
      return
    }
    const before = it.age ?? 0
    const age = (it.age = w.time - it.since)
    const passed = (at) => before < at && age >= at
    show(it, w, age)
    // Whoever walks has her picture back, and whoever stands still again sees how it goes on.
    it.still = Math.abs(h.vx) > 30 || h.ride ? 0 : it.still + dt
    if (it.still > 0.3) {
      const [x, y] = gaze(it, age)
      w.glance(x, y, 0.4)
    }
    for (const [n, at] of lamps.entries())
      if (passed(down + n * each)) {
        const [x, y] = spot(it, at)
        w.noise('chime', x, y, { note: n })
        w.puff({
          x,
          y,
          count: 7,
          spread: 26,
          vy: -46,
          gravity: -60,
          life: 1.1,
          colors: ['#d8f4ff', '#a5f3ee'],
        })
      }
    const [x, y] = spot(it, wheelAt)
    if (passed(lit + hush)) w.noise('groan', x, y)
    if (passed(lit + hush + 1.2)) w.noise('great-breath', x, y)
    if (passed(turns)) {
      it.done = true
      w.set(it.land, 'main', true, true)
      done(w, it, { x, y })
      w.noise('great-bell', x, y)
      w.shake = Math.max(w.shake, w.reduced ? 0 : 0.35)
      // New water, through every pipe of the house at once.
      it.land.state.fresh = w.time + 1.4
    }
    if (age < whole) return
    it.since = null
    it.age = 0
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const live = it.done || it.charge === 'power'
    rod(b, x, y, live, it, w)
    socketAt(b, it, w)
  },
}

/** Where the picture looks: down the rod, along the lamps, and then at the wheel until it turns. */
function gaze(it, age) {
  if (age < down) return [it.x, it.y + 40 * (age / down)]
  if (age >= lit) return spot(it, [wheelAt[0], wheelAt[1] - 2])
  const n = (age - down) / each
  const [a, z] = [Math.floor(n), Math.min(lamps.length - 1, Math.floor(n) + 1)]
  const [[x, y], [u, v]] = [spot(it, lamps[a]), spot(it, lamps[z])]
  const part = n - a
  return [x + (u - x) * part, y + (v - y) * part]
}

function show(it, w, age) {
  if (age < lit) w.hold('drone', { id: it.id, pitch: Math.min(12, age), gain: 0.3 + 0.03 * age, x: it.x, y: it.y, range: 1600 }) // prettier-ignore
  else if (age > lit + hush && age < turns)
    w.hold('rolling', { id: it.id, pitch: -8 + (age - lit - hush), gain: 0.6, x: it.x, y: it.y, range: 1600 })
  else if (age >= turns) w.hold('organ', { id: it.id, pitch: 0, gain: 0.5 * Math.min(1, whole - age), x: it.x, y: it.y, range: 1600 }) // prettier-ignore
}

function rod(b, x, y, live, it, w) {
  const foot = y + 3 * size
  b.d(ink, x - 9, y - 30, 18, 14)
  b.d('#7a4348', x - 8, y - 29, 16, 12)
  b.d('#ed965b', x - 8, y - 29, 16, 1)
  b.d(ink, x - 3, y - 17, 7, foot - y + 17)
  b.d('#a85c50', x - 2, y - 17, 5, foot - y + 16)
  b.d(live ? '#ffcc87' : '#ed965b', x - 2, y - 17, 2, foot - y + 16)
  // Where it goes through the stone it has a collar of china.
  for (const v of [0, 2 * size]) {
    b.d(ink, x - 7, y + v - 3, 15, 6)
    b.d('#c3d6d2', x - 6, y + v - 2, 13, 4)
    b.d('#7d97a0', x - 6, y + v + 1, 13, 1)
  }
  b.d(ink, x - 2, foot, 5, 4)
  b.d('#ed965b', x - 1, foot, 3, 3)
  // A tide line cuts across the foot of the rod. When the circuit is live
  // but there is still air below it, the reflection stays on the water.
  b.d('#77bfb8',x-14,foot-7,10,1)
  b.d('#77bfb8',x+5,foot-7,10,1)
  if (!live) return
  if (!touches(it)) {
    for (const dir of [-1,1]) {
      b.d('#ffcc87',x+dir*8-2,foot-7,5,2)
      b.d('#ffcc87',x+dir*10-1,foot-10,2,4)
    }
    const level=R(levelOf(it.land,'n'))
    if (it.land.kept.n>0) b.d('#ffcc87',x-5,level,11,1)
  }
  const run = w.reduced ? 0.5 : (w.time * 1.6) % 1
  b.d('#fff3bb', x - 1, y - 14 + R(run * (foot - y + 10)), 3, 5)
  emit(b.ctx, x, foot, 34, undefined, 0.7)
}

/** The rod; its square is on the ledge. */
export const rodOfCopper = (more = {}) => ({
  ...socket({ takes: 'power', ...more }),
  kind,
  look,
  id: 'rod',
  sets: undefined,
  keep: 'main',
  mouth: [0, -23],
  w: 18,
  h: 32,
})

// The lamps themselves: cages of the same copper, as dead as the wheel for all these years.
const burning = {
  always: true,
  layer: -1,
  // It is as large as the Nave, so that whoever stands anywhere in it sees them.
  start(it) {
    const [left, top] = spot(it, [100, 38])
    const [right, bottom] = spot(it, [150, 60])
    Object.assign(it, { x: (left + right) / 2, y: bottom, w: right - left, h: bottom - top })
  },
  paint: (it, b, w) => each15(it, w, (x, y, on) => cagedLamp(b, x, y, on)),
  over(it, b, w) {
    each15(it, w, (x, y, on, n) => glow(b, x, y, on, w, n))
    const { since, age } = named(it.land, 'rod')
    if (since === null || age < lit + hush) return
    // The current has arrived. The wheel stands in its own light before it moves.
    const [x, y] = spot(it, wheelAt).map(R)
    const part = Math.min(1, (age - lit - hush) / 2) * Math.min(1, whole - age)
    emit(b.ctx, x, y, 150 * part, undefined, 0.8 * part)
  },
}
const each15 = (it, w, paint) => {
  const { since, age, done: ran } = named(it.land, 'rod')
  const spent = since === null ? (ran ? 99 : 0) : age
  for (const [n, at] of lamps.entries()) {
    const [x, y] = spot(it, at).map(R)
    const on = Math.max(0, Math.min(1, (spent - down - n * each) * 4))
    // The one next to the pot glimmers whenever the lift draws current.
    const faint = n === 0 && Math.abs(liftOf(it.land).pace) > 2 ? 0.3 : 0
    paint(x, y, Math.max(on, faint), n)
  }
}

function cagedLamp(b, x, y, on) {
  b.d(ink, x - 1, y - 14, 5, 7)
  b.d('#a85c50', x, y - 13, 3, 6)
  b.disk(ink, x + 1, y, 9)
  b.disk(on > 0.5 ? '#ffcc87' : '#2c3f56', x + 1, y, 8)
  for (const u of [-4, 1, 6]) b.d('#a85c50', x + u, y - 8, 1, 16)
  b.d('#ed965b', x - 6, y - 9, 15, 2)
  b.d('#a85c50', x - 6, y + 7, 15, 2)
}
function glow(b, x, y, on, w, n) {
  if (on < 0.02) return
  b.disk(on > 0.5 ? '#ffcc87' : '#a85c50', x + 1, y, 6)
  b.disk(on > 0.5 ? '#fff3bb' : '#ed965b', x + 1, y, 4)
  for (const u of [-4, 1, 6]) b.d('#a85c50', x + u, y - 7, 1, 14)
  const breath = w.reduced ? 1 : 0.92 + 0.08 * Math.sin(w.time * 1.1 + n)
  emit(b.ctx, x + 1, y, 105 * on * breath, undefined, 0.9 * on)
}
export const lampsBelow = () => ({
  kind: burning,
  id: 'lamps-below',
  x: 0,
  y: 0,
  w: 1,
  h: 1,
  free: true,
})

// A fountain on a pier of the eastern wall: a lion of stone over a bowl, which stands on the ledge. Since the
// wheel turns there is water in its mouth again. The bowl runs over, and the ledge too.
const ledge = 44
const brink = 72
function pier(b, x, y) {
  const { d } = b
  const [top, foot] = [y - 36, y + ledge]
  d(ink, x - 23, top, 46, foot - top)
  for (let v = top, n = 0; v < foot; v += 16, n++) {
    d('#33485e', x - 22, v, 44, 15)
    d('#42596f', x - 22, v, 44, 1)
    d('#26384d', x + 14, v, 8, 15)
    d(ink, x + (n % 2 ? -9 : 7), v, 1, 15)
  }
  for (const [u, v, h] of [[27, top, 7], [25, top + 7, 4]]) (d(ink, x - u - 1, v, 2 * u + 2, h + 1), d('#42596f', x - u, v, 2 * u, h)) // prettier-ignore
}
function bowl(b, x, foot) {
  const { d } = b
  d(ink, x - 9, foot - 8, 18, 8)
  d('#42596f', x - 8, foot - 8, 16, 7)
  for (let v = 0; v < 8; v++) {
    const side = 22 - R((v / 8) ** 2 * 12)
    d(ink, x - side - 1, foot - 15 + v, 2 * side + 2, 1)
    d(v < 2 ? '#6d8799' : '#587689', x - side, foot - 15 + v, 2 * side, 1)
  }
  d(ink, x - 25, foot - 18, 50, 4)
  d('#6d8799', x - 24, foot - 17, 48, 2)
}
const lion = {
  always: true,
  layer: -1,
  step(it, w) {
    it.runs = w.on(it.land, 'main')
    if (!it.runs) return
    const level = levelOf(it.land, 'n')
    w.hold('water', { id: it.id, gain: 0.5, x: it.x, y: Math.max(it.y, level), range: 420 })
    if (w.ticks % 7 === 0) w.puff({ x: it.x - (level < it.y ? 22 + (w.ticks % 5) * 8 : brink), y: level < it.y ? it.y - 6 : level, count: 2, spread: 30, vx: level < it.y ? -60 : 0, vy: -50, life: 0.7, gravity: level < it.y ? -40 : 300, colors: ['#d8f4ff', '#a5f3ee'] }) // prettier-ignore
  },
  paint(it, b, w) {
    const { d, disk } = b
    const [x, y] = [R(it.x), R(it.y)]
    pier(b, x, y)
    disk(ink, x, y - 10, 19, 20)
    for (let n = 0; n < 12; n++) {
      const a = (n / 12) * 2 * Math.PI
      disk('#42596f', x + R(Math.cos(a) * 13), y - 10 + R(Math.sin(a) * 14), 5)
    }
    disk('#587689', x, y - 11, 11, 12)
    disk('#6d8799', x - 1, y - 14, 9, 7)
    for (const u of [-6, 4])
      (d(ink, x + u, y - 15, 4, 3), d(it.runs ? '#a5f3ee' : '#1d2b41', x + u + 1, y - 14, 2, 2))
    d(ink, x - 3, y - 11, 6, 4)
    disk(ink, x - 2, y - 2, 6, 5)
    const foot = y + ledge
    bowl(b, x, foot)
    if (!it.runs) return
    const level = levelOf(it.land, 'n')
    const run = w.reduced ? 0 : w.time * 160
    if (level < y - 4) {
      // Under water it is a push of bubbles out into the room.
      for (let n = 0; n < 12; n++) {
        const u = (run + n * 11) % 90
        d(
          n % 3 ? '#5fb7c6' : '#d8f4ff',
          x - 8 - u,
          y - 3 + R(Math.sin(n * 5 + u * 0.05) * (2 + u * 0.1)),
          5,
          2,
        )
      }
      return
    }
    const [light, body] = ['#d8f4ff', '#5fb7c6']
    d('#2f7f97', x - 6, y - 1, 8, ledge - 16)
    d(body, x - 5, y - 1, 5, ledge - 16)
    for (let v = run % 14; v < ledge - 22; v += 14) d(light, x - 4, y + R(v), 2, 6)
    d(light, x - 11, foot - 18, 18, 2)
    // Over the brim, along the ledge and down from it.
    d(body, x - 26, foot - 17, 3, 16)
    d(light, x - 26, foot - 17, 1, 16)
    d(body, x - brink, foot - 1, brink - 23, 2)
    for (let u = run % 17; u < brink - 28; u += 17) d(light, x - 26 - R(u), foot - 1, 5, 1)
    d('#2f7f97', x - brink - 5, foot, 6, level - foot)
    d(body, x - brink - 4, foot, 4, level - foot)
    for (let v = foot + (run % 20); v < level - 8; v += 20) d(light, x - brink - 3, R(v), 1, 8)
    d('#f3f7e2', x - brink - 10, level - 2, 16, 3)
  },
}
export const lionOfStone = (more = {}) => ({ kind: lion, id: 'lion', w: 48, h: 34, free: true, ...more })
