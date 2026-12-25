import { clamp } from '@hermretro/hermatic-engine/core/math'
import { ink } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { toward } from '../../numbers.js'
import { body, machine, tell } from './shared.js'

const R = Math.round
// It remembers where it was every so many pixels, and shows some of them.
const near = 4
const dots = 24
// How fast it goes back, at first and at most.
const slow = 80
const fast = 240

const boarded = (it, w) => w.rests(w.hero?.ground, it)

// Takes a step and remembers it. Where it cannot go both ways it goes one of them, unless it has a path.
function wander(it, w, dx, dy) {
  const { field, homeX, homeY } = it
  let [x, y] = [it.x + dx, it.y + dy]
  if (field) {
    x = clamp(x, homeX - field[0] * size, homeX + field[2] * size)
    y = clamp(y, homeY - field[1] * size, homeY + field[3] * size)
  }
  const from = [it.x, it.y]
  const ways =
    it.by === 'still'
      ? [[x, y]]
      : [
          [x, y],
          [it.x, y],
          [x, it.y],
        ]
  const way = ways.find(([u, v]) => (u !== it.x || v !== it.y) && w.glide(it, u, v))
  if (!way) return false
  if (!it.out) {
    it.out = true
    it.trail = [from]
    tell(it, w, 'leaves')
  }
  const [u, v] = it.trail.at(-1)
  if (Math.hypot(it.x - u, it.y - v) >= near) it.trail.push([it.x, it.y])
  return true
}

/** Back the way it came, faster and faster, with whoever stands on it. */
function retrace(it, w, dt) {
  it.speed = Math.min(fast, it.speed + 80 * dt)
  let left = it.speed * dt
  while (left > 0 && it.trail.length) {
    const [x, y] = it.trail.at(-1)
    const far = Math.hypot(x - it.x, y - it.y)
    const part = far > left ? left / far : 1
    if (!it.go(it.x + (x - it.x) * part, it.y + (y - it.y) * part)) {
      it.speed = slow
      return
    }
    left -= far
    if (part === 1) it.trail.pop()
  }
  if (it.trail.length) return
  it.homing = it.out = false
  it.along = it.speed = it.lean = 0
  it.way = 1
  tell(it, w, 'comes')
}

// It goes while she stands still on it, along its path, and turns round at the end.
function still(it, w, dt, on) {
  const h = w.hero
  const calm = on && Math.abs(h.vx) < 20 && Math.abs(h.vy) < 20
  it.calm = calm ? it.calm + dt : 0
  const end = it.way > 0 ? it.length : 0
  if (it.along === end) {
    it.speed = 0
    if ((it.rested += dt) < it.wait) return
    it.rested = 0
    it.way = -it.way
    return
  }
  it.speed = toward(it.speed, it.calm >= it.after ? it.pace : 0, dt * it.pace * 4)
  if (!it.speed) return
  const along = clamp(it.along + it.way * it.speed * dt, 0, it.length)
  const [x, y] = pointOn(it, along)
  if (wander(it, w, it.homeX + x - it.x, it.homeY + y - it.y)) it.along = along
  else it.speed = it.calm = 0
  if (it.along === it.length || !it.along) tell(it, w, 'comes')
}

function pointOn({ legs }, along) {
  let [x, y] = [0, 0]
  for (const [col, row] of legs) {
    const [u, v] = [col * size, row * size]
    const long = Math.hypot(u - x, v - y)
    if (along <= long) return [x + ((u - x) * along) / long, y + ((v - y) * along) / long]
    along -= long
    ;[x, y] = [u, v]
  }
  return [x, y]
}

// It goes the way she leans it, by standing on one of its ends, and may sink under her.
function lean(it, w, dt, on) {
  it.calm = on ? it.calm + dt : 0
  const to = on && it.calm >= it.after ? clamp((w.hero.x - it.x) / (it.w / 2 - 8), -1, 1) : 0
  it.lean = toward(it.lean, to, dt / 0.6)
  if (!on || it.calm < it.after) return
  wander(it, w, it.pace * it.lean * dt, it.sink * dt)
}

const walkerKind = machine({
  start(it) {
    it.calm = it.along = it.speed = it.lean = it.rested = it.alone = 0
    it.way = 1
    it.out = it.homing = false
    it.trail = []
  },
  step(it, w, dt) {
    const on = boarded(it, w)
    if (it.homing) return retrace(it, w, dt)
    it.alone = on ? 0 : it.alone + dt
    if (typeof it.back === 'number' && it.out && it.alone > it.back) return home(it)
    if (it.by === 'still') still(it, w, dt, on)
    else lean(it, w, dt, on)
  },
  hear(it, w, { name }) {
    if (name === it.back && it.out) home(it)
  },
  under(it, b) {
    if (!it.dots) return
    for (let n = 0; n < it.trail.length; n += dots / near) {
      const [x, y] = [R(it.trail[n][0]), R(it.trail[n][1]) - it.h / 2]
      b.d(ink, x - 1, y - 1, 4, 4)
      b.d(it.dots, x, y, 2, 2)
    }
  },
})

function home(it) {
  it.homing = true
  it.speed = slow
}

/**
 * A floor that goes by itself, but only as she behaves. It remembers its way and goes back along it. It is a
 * piece and takes everything a piece does; what holds or carries it is for the land to paint, with `draw`.
 * Its letter is the middle of its lowest row. Returns a list of things.
 *
 * - `by` 'still': it goes along its `path` while she stands on it without moving, and turns round at the end;
 *   'lean': it goes to the side on which she stands, the farther out the faster
 * - `pace` pixels a second, `after` seconds until it believes her
 * - `path` for 'still': squares counted from home, right and down, `[[20, 0]]`; `wait` seconds at each end
 * - `sink` for 'lean': pixels a second it goes down under her meanwhile
 * - `field` for 'lean': squares it may go from home, `[left, up, right, down]`
 * - `back` what brings it home: the name of a sound ('bell'), seconds after she has left it, or nothing
 * - `dots` a colour in which its way is marked
 * - `wide` squares of a plain deck in `style`, or `map` for one of any shape
 * - `calls` the name of a sound it calls when it sets off and arrives, or `{ leaves, comes }`
 *
 * @param {any} [options]
 */
export function walker({
  by = 'still',
  path = [[12, 0]],
  pace = by === 'still' ? 64 : 120,
  after = by === 'still' ? 0.6 : 0.5,
  wait = 3,
  sink = 0,
  ...more
} = {}) {
  let [x, y, length] = [0, 0, 0]
  for (const [col, row] of path) {
    length += Math.hypot(col * size - x, row * size - y)
    ;[x, y] = [col * size, row * size]
  }
  // `path` belongs to pieces, which would run along it by themselves.
  const [it, ...crew] = body(walkerKind, { by, pace, after, wait, sink, length, ...more })
  return [{ ...it, legs: path }, ...crew]
}
