import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { size, topOf } from '../../kit/tiles.js'
import { chain } from '../../kit/parts/rides/art.js'
import { brass, iron } from '../pieces/metal.js'
import { cabin, chalk, floor, high, post, thick, wide } from '../pieces/car.js'
import { levelOf, named } from './house.js'

// Toma's lift. Until its jar is full it hangs between two floors. Then it is anybody's: a plate with an arrow
// on each side of the car sends it to the next stop, another press while it runs one stop further, and beside
// every shaft door there is a plate to call it with. Its `y` is the floor of the car.
const R = Math.round
/** Rows of its stops, from the top. */
export const stops = [16, 22, 36, 52, 60, 74]
const [half, hung] = [22, 20.3]
const foot = 74
const flaps = 60
const speeds = { air: 100, water: 58, plug: 40, flood: 130 }
const chains = { light: brass.rim, face: brass.light, dark: brass.body, deep: brass.dark }
const irons = { light: iron.rim, face: iron.light, dark: iron.body, deep: iron.dark }

const floorOf = (it, row) => topOf(it.land.row0 + row)
const inside = (it, h) => Math.abs(h.x - it.x) < wide / 2 && h.y <= it.y + 4 && h.y > it.y - high
export const liftOf = (land) => named(land, 'lift')
/** Whether the flaps in the floor of the Nave let it down to the Crypt. */
const deep = (it) => !named(it.land, 'lift-flaps').solid
const opened = (it, w, row) => (row === half ? w.found.has('sent:toma') : row !== foot || deep(it))

/** The next stop from where it is going to, or null. The Half Floor is passed unless somebody asks for it. */
function next(it, w, way) {
  const from = it.goal
  const list = way > 0 ? stops : [...stops].reverse()
  return list.find((row) => (row - from) * way > 0.5 && row !== half && opened(it, w, row)) ?? null
}

function send(it, w, row) {
  if (row === it.goal) return
  it.goal = row
  it.left = false
  w.noise('clank', it.x, it.y - 40, { soft: true })
}

/** Somebody in the car presses an arrow: 1 down, -1 up. */
function ask(it, w, way) {
  if (!it.runs) return false
  if (it.hooked && inside(it, w.hero)) {
    it.strain ||= w.time
    return way < 0
  }
  const rows = (it.y - floorOf(it, 0)) / size
  const moving = Math.abs(it.pace) > 1
  const between = (half - rows) * way > 0.2 && (it.goal - half) * way > 0
  // Pressed twice between the Landing and the Nave, it stops where Toma eats.
  if (moving && between && opened(it, w, half)) {
    send(it, w, half)
    return true
  }
  if (moving && (it.goal - rows) * way < 0) {
    const back = (way > 0 ? stops : [...stops].reverse()).find(
      (row) => (row - rows) * way > 0 && row !== half,
    )
    if (back === undefined || !opened(it, w, back)) return false
    send(it, w, back)
    return true
  }
  const row = next(it, w, way)
  if (row === null) return false
  send(it, w, row)
  return true
}

/** Somebody rings for it from a floor. */
export function ring(w, land, row) {
  const it = liftOf(land)
  if (!it.runs) {
    // It would like to.
    it.sway = 1
    w.noise('groan', it.x, it.y - 20)
    return false
  }
  if (!opened(it, w, row)) return false
  send(it, w, row)
  return true
}

const kind = {
  always: true,
  layer: -1,
  start(it, w) {
    it.runs = w.on(it.land, 'lift')
    it.goal = it.runs ? 16 : hung
    it.y = floorOf(it, it.goal)
    it.pace = it.sway = it.strain = it.warm = 0
    it.pressed = [-9, -9]
    it.left = true
    it.wet = false
  },
  box: (it) => ({
    left: it.x - wide / 2,
    right: it.x + wide / 2,
    top: R(it.y),
    bottom: R(it.y) + thick,
  }),
  hear(it, w, call) {
    if (call.name !== 'tune:errand' || !it.runs) return
    const rows = (w.hero.y - floorOf(it, 0)) / size
    const near = stops.filter((row) => opened(it, w, row)).sort((a, b) => Math.abs(a - rows) - Math.abs(b - rows))[0] // prettier-ignore
    // Whistled at from beside the car, it goes up by itself.
    if (near === it.goal && !inside(it, w.hero)) ask(it, w, -1) || ask(it, w, 1)
    else send(it, w, near)
  },
  step(it, w, dt) {
    const h = w.hero
    if (!it.runs && w.on(it.land, 'lift')) {
      it.runs = true
      it.goal = 36
      it.left = false
      it.sway = 1
      w.call('creak', it.x, it.y, it, 60)
      w.glance(it.x, it.y, 1.6)
    }
    it.warm += (Number(it.runs) - it.warm) * Math.min(1, dt * 3)
    it.sway = Math.max(0, it.sway - dt * 0.7)
    // The water comes back into the Nave: out of the Crypt before the flaps close.
    const drowned = it.runs && it.land.kept.n > 0 && it.goal > flaps
    if (drowned) {
      it.goal = flaps
      it.strain = 0
      it.left = false
    }
    const home = floorOf(it, it.goal)
    if (it.strain) return struggle(it, w, dt, home)
    const rest = home - it.y
    if (!rest) {
      it.pace = 0
      return
    }
    const wet = it.y > levelOf(it.land, 'n') + 8 && it.y <= floorOf(it, flaps)
    if (wet !== it.wet) {
      it.wet = wet
      w.noise('splash', it.x, levelOf(it.land, 'n'), { soft: true })
      w.puff({ x: it.x, y: levelOf(it.land, 'n'), count: 12, spread: 70, vy: -60, life: 0.5, colors: ['#a5f3ee', '#5fb7c6'] }) // prettier-ignore
    }
    const below = it.land.kept.n > 0 && it.y > floorOf(it, flaps)
    const speed = below ? speeds.flood : it.hooked ? speeds.plug : wet ? speeds.water : speeds.air
    const most = Math.min(speed, Math.sqrt(260 * Math.abs(rest)) + 6)
    const goal = Math.sign(rest) * most
    it.pace += Math.max(-190 * dt, Math.min(190 * dt, goal - it.pace))
    const y = Math.abs(rest) <= Math.abs(it.pace * dt) ? home : it.y + it.pace * dt
    if (!w.glide(it, it.x, y)) {
      // Somebody stands under it. It waits a little and goes on.
      if (Math.abs(it.pace) > 25) w.noise('knock', it.x, it.y)
      it.pace = -Math.sign(rest) * 24
      w.glide(it, it.x, it.y + it.pace * dt)
      return
    }
    w.hold('motor', { id: it.id, pitch: -4 + Math.abs(it.pace) / 40, gain: 0.35, x: it.x, y: it.y })
    if (it.y !== home) return
    it.pace = 0
    if (it.left) return
    it.left = true
    w.noise('clank', it.x, it.y)
    if (inside(it, h) || Math.hypot(h.x - it.x, h.y - it.y) < 260) w.noise('ding', it.x, it.y - 50)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const tilt = it.sway && !w.reduced ? R(it.sway * 2 * Math.sin(w.time * 9)) : 0
    cabin(b.ctx, x + tilt, y)
    chalk(b, x + tilt, y)
    floor(b.ctx, x + tilt, y + thick + 8)
    lantern(it, b, x + tilt, y - high + 16)
  },
  over(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    for (const [n, way] of [-1, 1].entries()) {
      const lit =
        it.runs && it.goal !== hung && (w.time < it.pressed[n] + 0.4 || next(it, w, way) !== null)
      post(b, x + way * (wide / 2 - 7), y, way < 0, lit, w.time < it.pressed[n] + 0.15 ? 1 : 0)
    }
  },
  light: (it) => (it.warm > 0.3 ? { x: it.x, y: it.y - 34, radius: 70 * it.warm } : null),
}

/** With the plug on its hook and her in the car it comes up by one square, and no further. */
function struggle(it, w, dt, home) {
  const age = w.time - it.strain
  const part = age < 1.1 ? age / 1.1 : age < 1.9 ? 1 : Math.max(0, 1 - (age - 1.9) / 1.2)
  if (age < 1.9) w.hold('motor', { id: it.id, pitch: -7 + age, gain: 0.6, x: it.x, y: it.y })
  if (age > 1.1 && age - dt <= 1.1) w.noise('groan', it.x, it.y)
  w.glide(it, it.x, home - R(size * part) - (part === 1 && !w.reduced ? R(age * 14) % 2 : 0))
  if (age < 3.1) return
  w.glide(it, it.x, home)
  w.noise('thud', it.x, it.y)
  it.strain = 0
}

function lantern(it, b, x, y) {
  b.d(ink, x - 4, y, 8, 7)
  b.d(it.warm > 0.5 ? '#ffcc87' : '#54303f', x - 3, y + 1, 6, 5)
  if (it.warm < 0.1) return
  b.d('#fff3bb', x - 2, y + 2, 4, 3)
  emit(b.ctx, x, y + 14, 58 * it.warm, undefined, 0.75 * it.warm)
}

// What carries it stands still: two rails on the back wall, chains, and a weight that goes the other way.
const track = {
  layer: -3,
  paint(it, b) {
    const car = liftOf(it.land)
    const [x, top] = [R(it.x), R(it.y - it.h)]
    const [first, last] = [floorOf(it, 17), floorOf(it, foot)]
    for (const side of [-1, 1]) {
      const u = x + side * (wide / 2 - 3)
      for (const [from, to] of [
        [first, floorOf(it, flaps)],
        [floorOf(it, flaps + 1), last],
      ]) {
        // prettier-ignore
        b.d(ink, u - 3, from, 6, to - from)
        b.d(iron.body, u - 2, from, 4, to - from)
        b.d(iron.light, u - 2, from, 1, to - from)
        for (let v = from + 20; v < to; v += 48) {
          b.d(ink, u - 5, v, 10, 6)
          b.d(brass.body, u - 4, v + 1, 8, 4)
          b.d(brass.rim, u - 4, v + 1, 8, 1)
        }
      }
      chain(b, u, top + 12, R(car.y) - high, R(car.y), chains)
    }
    const run = floorOf(it, foot) - floorOf(it, 16)
    const v = floorOf(it, 23) + R(((last - car.y) / run) * (floorOf(it, 56) - floorOf(it, 23)))
    chain(b, x, top + 12, v, -R(car.y), irons)
    b.d(ink, x - 9, v, 18, 34)
    b.d(iron.body, x - 8, v + 1, 16, 32)
    b.d(iron.light, x - 8, v + 1, 3, 32)
    b.d(iron.dark, x + 4, v + 1, 4, 32)
    for (const w of [8, 16, 24]) b.d(ink, x - 8, v + w, 16, 1)
    // The beam under the roof with its two wheels.
    b.d(ink, x - 44, top - 2, 88, 10)
    b.d(brass.body, x - 43, top - 1, 86, 8)
    b.d(brass.rim, x - 43, top - 1, 86, 1)
    b.d(brass.dark, x - 43, top + 5, 86, 2)
    for (const side of [-1, 0, 1]) {
      const u = x + side * (wide / 2 - 3)
      b.disk(ink, u, top + 9, 9)
      b.disk(brass.light, u, top + 9, 8)
      b.disk(brass.dark, u, top + 9, 5)
      const a = (car.y / 9) * (side || -1)
      b.line(brass.rim, u - R(Math.cos(a) * 5), top + 9 - R(Math.sin(a) * 5), u + R(Math.cos(a) * 5), top + 9 + R(Math.sin(a) * 5), 1) // prettier-ignore
      b.disk(brass.rim, u, top + 9, 1)
    }
  },
}

// The plates in the car. They are painted with it; here is only what E reaches.
const arrow = {
  always: true,
  reach: 12,
  step(it) {
    const car = liftOf(it.land)
    it.x = car.x + it.way * (wide / 2 - 7)
    it.y = car.y
  },
  touchedBy: {key:true},
  prompt: (it) => (it.way < 0 ? 'Up' : 'Down'),
  use(it, w) {
    const car = liftOf(it.land)
    car.pressed[it.way < 0 ? 0 : 1] = w.time
    const goes = ask(car, w, it.way)
    w.noise(goes ? 'switch' : 'knock', it.x, it.y - 22)
    return goes ? 'operate' : 'locked'
  },
}

// A plate on a short post beside the shaft.
const caller = {
  touchedBy: {bobbin:true,key:true},
  layer: -1,
  reach: 13,
  start: (it) => (it.at = -9),
  prompt: () => 'Ring',
  use(it, w) {
    it.at = w.time
    const goes = ring(w, it.land, it.stop)
    w.noise(goes ? 'switch' : 'knock', it.x, it.y - 22)
    return goes ? 'operate' : 'locked'
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const { runs, goal, y: at } = liftOf(it.land)
    b.d(ink, x - 6, y - 4, 12, 4)
    b.d(brass.body, x - 5, y - 3, 10, 3)
    b.d(ink, x - 3, y - 18, 6, 15)
    b.d(brass.body, x - 2, y - 18, 4, 15)
    b.d(brass.rim, x - 2, y - 18, 1, 15)
    b.d(ink, x - 7, y - 31, 14, 14)
    b.d(brass.light, x - 6, y - 30, 12, 12)
    b.d(brass.rim, x - 6, y - 30, 12, 1)
    const coming = runs && goal === it.stop && at !== floorOf(it, it.stop)
    const down = w.time < it.at + 0.2 ? 1 : 0
    b.disk(ink, x, y - 24 + down, 4)
    b.disk(coming ? '#ffcc87' : runs ? '#c57351' : '#54303f', x, y - 24 + down, 3)
    if (coming) emit(b.ctx, x, y - 24, 22, undefined, 0.7)
  },
}

/** The car with its two plates; its square is the left middle one of the shaft, on the floor of the Landing. */
export const elevator = () => [
  { kind: track, dx: size / 2, dy: 58 * size, w: 90, h: 70 * size, id: 'lift-rails', free: true },
  { kind, id: 'lift', dx: size / 2, w: wide, h: high, free: true, hooked: false },
  { kind: arrow, id: 'lift-up', way: -1, w: 12, h: 40, free: true },
  { kind: arrow, id: 'lift-down', way: 1, w: 12, h: 40, free: true },
]
/** A plate that calls it to one of its stops. */
export const plate = (stop, more = {}) => ({
  kind: caller,
  id: 'call-' + stop,
  stop,
  w: 14,
  h: 32,
  ...more,
})
