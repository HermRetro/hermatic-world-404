import { half } from '../../kit/body.js'
import { shove } from '../../kit/boxes.js'
import { speck } from '../../kit/paint/raster.js'
import { size } from '../../kit/tiles.js'
import { body, machine } from '../../kit/parts/movers/shared.js'
import { toward } from '../../kit/numbers.js'
import { drawSlab } from '../look/slabs.js'

// Ground that leaves. It shakes under a weight, lets go, sinks and drifts to where it is loaded, and a bell
// brings it home along the very same line, with everything that stands on it.
const near = 4
// It lets go of a shaking twice as fast as it takes it up.
const calm = 2
// So long after a hop of hers it still goes on as if she stood there.
const trust = 0.8
// Seconds from the bell to the start, and what it does meanwhile: three blinks.
const heed = 1.2
const [slow, fast, gain] = [80, 240, 80]
const patience = 4
const lostFor = 2
// A stone left on it at home sends it down again after so long, or nobody could ever get at either.
const bears = 8
// How far a landed slab slides to lie on the grid.
const snap = 8
// So little of the rock it has just left does not hold it by one of its ends: it slides off and goes on. Where it
// arrives any corner will do.
const nub = 20

// Under an open umbrella it comes down more slowly and gets as much further.
const sail = 0.58

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const onIt = (it, w) => w.rests(w.hero?.ground, it)

/** Where the weight on it lies, -1 at its left end and 1 at the right, or null if nothing is on it. */
function leaning(it, w) {
  const h = w.hero
  let [sum, all] = [0, 0]
  const add = (x, weight) => {
    sum += clamp((x - it.x) / (it.w / 2 - size / 2), -1, 1) * weight
    all += weight
  }
  if (onIt(it, w)) {
    it.trusted = w.time
    it.last = [h.x - it.x, h.weight()]
  }
  if (it.last && w.time - it.trusted < trust) add(it.x + it.last[0], it.last[1])
  if (it.minds) {
    const { print } = w.gear.tools.pocket
    if (print && w.rests(print.floor, it)) add(print.x, 1)
    for (const one of it.freight) if (w.rests(one.under, it)) add(one.x, one.weight ?? 1)
  }
  // Whoever has legs or wings says so itself and lets go in its own time: the goat, the swallows.
  for (const one of it.riders) add(one.x, one.weight)
  return all ? sum / all : null
}

function leave(it, w) {
  it.mode = 'flies'
  it.trail = [[it.x, it.y]]
  it.at = 0
  w.call('leaves', it.x, it.y, it, 200, { sound: 'wood', pitch: 0.72 })
  w.noise('chalk', it.x, it.y, { volume: 0.28, pitch: 0.65 })
  w.puff({ x: it.x, y: it.y, wide: it.w / 2, count: 10, vy: 30, gravity: 160, colors: chalk })
}
const chalk = ['#fff3e2', '#ead9d3', '#cfbcc2']

/** While it shakes something comes off below, now here and now there. */
function crumb(it, w) {
  const x = it.x + (speck(w.ticks, it.homeX, 3) - 0.5) * (it.w - 6)
  w.puff({ x, y: it.y, count: 2, spread: 8, vy: 20, gravity: 260, life: 0.7, size: 2, colors: chalk })
}

function note(it) {
  const [x, y] = it.trail.at(-1)
  if (Math.hypot(it.x - x, it.y - y) >= near) it.trail.push([it.x, it.y])
}

/**
 * Whoever stands half beside it is taken in a pixel at a time, or the rim of a shaft as wide as the slab would
 * hold them all. True as long as there was somebody to take in.
 */
function gather(it, w) {
  let any = 0
  const inward = (x, wide) => {
    const way = Math.abs(x - it.x) + wide > it.w / 2 ? Math.sign(it.x - x) : 0
    any += Math.abs(way)
    return way
  }
  if (onIt(it, w)) w.hero.x += inward(w.hero.x, half)
  for (const one of it.freight) if (w.rests(one.under, it)) shove(w, one, inward(one.x, one.w / 2), 0)
  return any > 0
}

const sails = (it, w) => it.minds && onIt(it, w) && w.gear.tools.umbrella.open > 0.5

/** Off a nub of rock that has only just caught one of its ends, a pixel at a time. */
function slips(it, w) {
  if (Math.abs(it.x - it.homeX) > it.w) return false
  const [x, y] = [Math.round(it.x - it.w / 2), Math.round(it.y)]
  const caught = Array.from({ length: it.w }, (_, n) => n).filter((n) => w.plane.filled(x + n, y, y + 2))
  if (!caught.length) return false
  const way = caught.at(-1) < nub ? 1 : caught[0] >= it.w - nub ? -1 : 0
  return way !== 0 && w.glide(it, it.x + way, it.y)
}

function fly(it, w, dt) {
  const to = leaning(it, w) ?? 0
  it.lean = toward(it.lean, to, dt / it.turn)
  const x = it.x + it.drift * it.lean * dt
  const y = it.y + it.sink * (sails(it, w) ? sail : 1) * dt
  if (w.glide(it, x, y)) return note(it)
  // Rock at its side only stops the sideways part.
  if (w.glide(it, it.x, y)) {
    if (w.ticks % 9 === 0 && !w.reduced)
      w.puff({ x: it.x + (Math.sign(it.lean) * it.w) / 2, y: it.y - 8, count: 2, colors: chalk })
    return note(it)
  }
  // Whoever is under it has to go first.
  if (w.stuck?.by === w.hero && !onIt(it, w)) return
  // With one foot still on the rock she would hold it at its place.
  if (it.y - it.homeY < 2 * size && gather(it, w)) return
  if (slips(it, w)) return note(it)
  land(it, w)
}

function land(it, w) {
  it.mode = 'lies'
  const { left } = it.land
  const goal = left + Math.round((it.x - it.w / 2 - left) / size) * size + it.w / 2
  if (Math.abs(goal - it.x) <= snap) w.glide(it, goal, it.y)
  note(it)
  w.call('thud', it.x, it.y, it, 200)
  w.puff({ x: it.x, y: it.y, wide: it.w / 2, count: 14, spread: 50, colors: chalk })
}

/** Between two dots there may be the corner of a rock: past that it goes first to the side and then up, or so. */
function corner(it, w, x, y) {
  const [dx, dy] = [x - it.x, y - it.y].map((far) => clamp(far, -1, 1))
  return (dx !== 0 && w.glide(it, it.x + dx, it.y)) || (dy !== 0 && w.glide(it, it.x, it.y + dy))
}

/** Along its own dots, towards home with `way` -1 or out again with 1. True once there is nothing left. */
function retrace(it, w, dt, way) {
  it.speed = Math.min(fast, it.speed + gain * dt)
  let left = it.speed * dt
  const end = way < 0 ? 0 : it.trail.length - 1
  while (left > 0) {
    const [x, y] = it.trail[it.at]
    const far = Math.hypot(x - it.x, y - it.y)
    const part = far > left ? left / far : 1
    if (!w.glide(it, it.x + (x - it.x) * part, it.y + (y - it.y) * part)) {
      if (corner(it, w, x, y)) return false
      it.speed = slow
      it.held += dt
      gather(it, w)
      return false
    }
    it.held = 0
    left -= far
    if (part < 1) return false
    if (it.at === end) return true
    it.at += way
  }
  return false
}

/** Calls a slab home as a bell does. */
export const called = (it) => {
  it.mode = 'heeds'
  it.wait = heed
  it.held = 0
  it.speed = slow
  if (it.trail.length) {
    it.trail.push([it.x, it.y])
    it.at = it.trail.length - 1
  }
}

const modes = {
  home(it, w, dt) {
    const loaded = w.load(it) > 0
    // After a flight everything has to be off it once.
    it.borne = onIt(it, w) || it.riders.size ? 0 : it.borne + dt
    if (!loaded || it.borne > bears) it.tired = false
    const eager = (loaded || (it.sure && it.shaking > 0)) && !it.tired && w.meets(it)
    it.shaking = clamp(it.shaking + (eager ? dt : -calm * dt), 0, it.after)
    if (it.shaking >= it.after) leave(it, w)
    else if (it.shaking > 0.05) {
      // The weight goes out of the wood as soon as it lets go.
      const load = it.shaking / it.after
      w.hold('strain', { id: it.id, x: it.x, y: it.y, pitch: 3 - 3 * load, gain: 0.55 * load })
      if (!w.reduced && w.ticks % 9 === 0) crumb(it, w)
    }
  },
  flies(it, w, dt) {
    fly(it, w, dt)
    if (it.y < it.land.bottom - 2 * size) return
    it.mode = 'gone'
    it.wait = lostFor
  },
  gone(it, w, dt) {
    if ((it.wait -= dt) <= 0) called(it)
  },
  lies() {},
  heeds(it, w, dt) {
    if ((it.wait -= dt) > 0) return
    it.mode = it.trail.length ? 'homing' : 'home'
  },
  homing(it, w, dt) {
    if (retrace(it, w, dt, -1)) {
      Object.assign(it, {
        mode: 'home',
        trail: [],
        shaking: 0,
        lean: 0,
        tired: true,
        borne: 0,
        last: null,
      })
      w.call('comes', it.x, it.y, it, 200, { sound: 'wood' })
    } else if (it.held > patience) it.mode = 'back'
  },
  // Something stands in its way: it lies down again where it lay.
  back(it, w, dt) {
    if (retrace(it, w, dt, 1)) it.mode = w.could(it, 0, 4) ? 'flies' : 'lies'
  },
}

const within = (x, y, call) => (x - call.x) ** 2 + (y - call.y) ** 2 <= (call.range + size) ** 2

const kind = machine({
  acceptsTool: (it) => it.mode === 'home' && !it.shaking,
  start: (it) =>
    Object.assign(it, {
      mode: 'home',
      trail: [],
      at: 0,
      lean: 0,
      shaking: 0,
      speed: slow,
      wait: 0,
      held: 0,
      trusted: -9,
      last: null,
      tired: false,
      borne: 0,
      riders: new Set(),
    }),
  step: (it, w, dt) => modes[it.mode](it, w, dt),
  // A bell calls whatever lies or flies near it, and whatever belongs near it.
  hear(it, w, call) {
    if (call.name !== 'bell' || ['home', 'heeds', 'homing'].includes(it.mode)) return
    if (within(it.x, it.y, call) || within(it.homeX, it.homeY, call)) called(it)
  },
  under(it, b, w) {
    const { trail } = it
    const last = it.mode === 'homing' || it.mode === 'back' ? it.at : trail.length
    for (let n = 0; n < last; n += 24 / near) {
      const [x, y] = trail[n]
      b.d('#a998ab', x - 1, y - 9, 3, 3)
      b.d('#fff6ea', x - 1, y - 9, 2, 2)
    }
  },
})

/**
 * A slab. Its square is the middle one of its row, or the one left of the middle: see `slabAt`.
 *
 * - `wide` squares, or `map` with things on it as for a piece; `draw(it, b, w, t)` paints more or, without a map, all
 * - `sink`, `drift` pixels a second down and, fully leant, to the side; `turn` seconds for a full lean
 * - `after` seconds until it leaves; with `when` it only leaves while that holds
 * - `sure` once touched it leaves, whether anybody stays on it or not
 * - `minds` false for one so large that a stone on it changes nothing, only where she is
 * - `marked` false for the one that has no dark line; `like` `meadow`, `cave` or `key`
 *
 * @param {any} options
 */
export const slab = ({
  sink = 48,
  drift = 120,
  turn = 0.6,
  after = 0.5,
  minds = true,
  marked = true,
  ...more
}) =>
  body(kind, {
    sink,
    drift,
    turn,
    after,
    minds,
    marked,
    like: 'meadow',
    era: 'now',
    // Bells reach it from any distance; how near they are to its home it asks itself.
    keen: 4000,
    ...(more.map ? {} : { draw: drawSlab }),
    ...more,
  })
