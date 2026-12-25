import { clamp } from '@hermretro/hermatic-engine/core/math'

// How anything but her gets about. A body is a thing with `x` in its middle, `y`
// at its foot, `w` and `h`. Everything here moves whole pixels and only looks at
// the ground when it does, so a room full of animals costs next to nothing.
const pull = 900
const fastest = 420
const ground = { kind: 'ground' }
const R = Math.round

/** What would carry a body with its foot at this height: a thing, the ground, or null. */
export function footing(w, it, x = it.x, y = it.y) {
  x = R(x)
  y = R(y)
  for (const b of w.boxes) {
    if (b.top === y && b.thing !== it && b.left < x + 2 && b.right > x - 2) return b.thing
  }
  return w.plane.filled(x, y, y + 1) || w.plane.boards(x, y) ? ground : null
}

/** Whether a body has room at a place. Its lower corners are cut away, so slopes never stop it. */
export function room(w, it, x = it.x, y = it.y) {
  x = R(x)
  y = R(y)
  const wide = Math.floor(it.w / 2)
  const head = y - it.h
  for (const d of [0, -wide, wide - 1, -(wide >> 1), wide >> 1]) {
    const foot = y - Math.abs(d) - (d ? 2 : 0)
    if (foot > head && w.plane.filled(x + d, head, foot)) return false
  }
  for (const b of w.boxes) {
    if (b.ledge || b.thing === it || b.left >= x + wide || b.right <= x - wide) continue
    if (b.top < y - 3 && b.bottom > head) return false
  }
  return true
}

/** Whether there is water at a place, from the map or in a pool. */
export const wet = (w, x, y) => w.levelAt(R(x), R(y)) !== null

/**
 * Walks `dx` pixels along the ground, up and down slopes. Answers null, or what
 * stopped it: 'wall', 'edge' or 'water'. `drop` is how far it dares to step down.
 */
export function stride(w, it, dx, drop = 4) {
  const target = it.x + dx
  const goal = R(target)
  const way = Math.sign(goal - R(it.x))
  while (R(it.x) !== goal) {
    const x = R(it.x) + way
    const y = R(it.y)
    let foot = null
    for (let n = 0; n <= 3 && foot === null; n++)
      if (footing(w, it, x, y - n) && room(w, it, x, y - n)) foot = y - n
    if (foot === null) {
      if (!room(w, it, x, y)) return 'wall'
      let fall = 1
      while (fall <= drop && !footing(w, it, x, y + fall)) fall++
      if (fall > drop) return 'edge'
      // Small steps are walked, deeper ones are fallen down.
      foot = fall <= 4 ? y + fall : y
    }
    if (!it.wades && wet(w, x, foot - 4) && !wet(w, it.x, y - 4)) return 'water'
    it.x = x
    it.y = foot
  }
  it.x = target
  return null
}

/**
 * Lets a body stand, or fly and fall with `it.vx` and `it.vy`. True while
 * something carries it; `it.under` says what, so weight and lifts just work.
 */
export function stand(w, it, dt) {
  it.vx ??= 0
  it.vy ??= 0
  if (it.vy >= 0 && (it.under = footing(w, it))) {
    it.vx = it.vy = 0
    return true
  }
  it.under = null
  it.vy = Math.min(wet(w, it.x, it.y - 4) ? 70 : fastest, it.vy + pull * dt)
  const x = it.x + it.vx * dt
  if (R(x) === R(it.x) || room(w, it, x)) it.x = x
  else it.vx = 0
  const y = it.y + it.vy * dt
  for (let v = R(it.y), way = Math.sign(R(y) - v); v !== R(y); v += way) {
    if (way > 0 ? footing(w, it, it.x, v) : w.plane.filled(R(it.x), v - it.h - 1, v - it.h)) {
      it.y = v
      it.vy = Math.max(0, it.vy)
      return false
    }
  }
  it.y = y
  return false
}

/**
 * Lets a body with a solid back move by `act`, together with whoever stands on it. What `act` answers,
 * or 'wall' if she would have been squeezed; then the body has stayed where it was.
 */
export function bring(w, it, act) {
  const { x, y } = it
  const answer = act()
  const to = [it.x, it.y]
  if (to[0] === x && to[1] === y) return answer
  it.x = x
  it.y = y
  return w.glide(it, ...to) ? answer : 'wall'
}

/** Raises or lowers the back of a body by whole pixels, with whoever is on it. False if there is no room. */
export function heave(w, it, up) {
  const { y } = it
  if (!w.glide(it, it.x, y - up)) return false
  it.y = y
  return true
}

/** Jumps so that it comes down at a place, `over` pixels above the higher end. */
export function leap(it, x, y, over = 14) {
  const top = Math.min(it.y, y) - over
  const rise = Math.sqrt(2 * pull * (it.y - top))
  const time = rise / pull + Math.sqrt((2 * (y - top)) / pull)
  it.vy = -rise
  it.vx = (x - it.x) / time
  it.under = null
}

/**
 * Jumps up a ledge that stops it, if that is no higher than `high` pixels and has room on top.
 * False when it stays down.
 */
export function clamber(w, it, dir, high = 20) {
  const x = R(it.x) + dir * (Math.floor(it.w / 2) + 3)
  const y = R(it.y)
  for (let n = 4; n <= high; n++) {
    if (!footing(w, it, x, y - n) || !room(w, it, x, y - n) || !room(w, it, it.x, y - n)) continue
    leap(it, x, y - n, 5)
    return true
  }
  return false
}

/** The height of the ground nearest to a place, or null if there is none within `reach` pixels. */
export function groundAt(w, x, y, reach = 24) {
  x = R(x)
  y = R(y)
  const floor = (v) => (solid(w, x, v) && !solid(w, x, v - 1)) || w.plane.boards(x, v)
  for (let n = 0; n <= reach; n++) for (const v of [y + n, y - n]) if (floor(v)) return v
  return null
}

/**
 * Flies towards a place and slows down to land there. True once it has arrived.
 * Rock turns it aside; if it is kept from its goal for long, it slips behind the scenery.
 */
export function fly(w, it, x, y, speed, dt) {
  return drive(w, it, x, y, speed, dt, 5, (u, v) => !w.plane.filled(R(u), R(v) - it.h, R(v)))
}

/** Swims towards a place and never leaves the water. True once it has arrived. */
export function swim(w, it, x, y, speed, dt) {
  const there = (u, v) => wet(w, u, v - it.h) && wet(w, u, v) && !w.plane.filled(R(u), R(v) - it.h, R(v))
  return drive(w, it, x, y, speed, dt, 3, there)
}

function drive(w, it, x, y, speed, dt, nimble, free) {
  const dx = x - it.x
  const dy = y - it.y
  const far = Math.hypot(dx, dy)
  if (far < 1.5) {
    it.x = x
    it.y = y
    it.vx = it.vy = it.lost = 0
    return true
  }
  const pace = Math.min(speed, 24 + far * 3.4)
  const turn = Math.min(1, dt * (nimble + 160 / far))
  it.vx = (it.vx ?? 0) + ((dx / far) * pace - (it.vx ?? 0)) * turn
  it.vy = (it.vy ?? 0) + ((dy / far) * pace - (it.vy ?? 0)) * turn
  const u = it.x + it.vx * dt
  const v = it.y + it.vy * dt
  const still = R(u) === R(it.x) && R(v) === R(it.y)
  if (still || (it.lost ?? 0) > 1.4 || free(u, v)) {
    it.x = u
    it.y = v
    if (!still) it.lost = (it.lost ?? 0) > 1.4 && !free(u, v) ? it.lost : 0
    return false
  }
  it.lost = (it.lost ?? 0) + dt
  if (free(it.x, v)) {
    it.y = v
    it.vx *= 0.5
  } else if (free(u, it.y)) {
    it.x = u
    it.vy *= 0.5
  } else {
    // Feel along whatever is in the way, upwards first.
    it.vx = it.vy = 0
    const side = Math.sign(dx) || 1
    for (const [i, j] of [
      [0, -1],
      [0, 1],
      [-side, 0],
    ]) {
      if (!free(it.x + i * 2, it.y + j * 2)) continue
      it.x += i * speed * dt
      it.y += j * speed * dt
      break
    }
  }
  return false
}

const solid = (w, x, y) => w.plane.filled(x, y, y + 1)

/** Presses a creeping body against the nearest surface: the floor, a roof or a wall. */
export function cling(w, it, reach = 40) {
  const x = R(it.x)
  const y = R(it.y)
  for (let n = 0; n <= reach; n++) {
    for (const [nx, ny] of [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ]) {
      const u = x - nx * n
      const v = y - 1 - ny * n
      if (solid(w, u, v) || !solid(w, u - nx, v - ny)) continue
      Object.assign(it, { px: u, py: v, nx, ny, sx: nx, sy: ny, far: 0 })
      return true
    }
  }
  return false
}

/**
 * Creeps `dist` pixels along any surface, round every corner, in the direction
 * `it.dir` (1 is clockwise in a room seen from the floor). `it.px, it.py` is where it
 * holds on, `it.sx, it.sy` points smoothly away from the surface.
 */
export function creep(w, it, dist) {
  it.far += dist
  for (; it.far >= 1; it.far--) {
    const hx = -it.ny * it.dir
    const hy = it.nx * it.dir
    if (solid(w, it.px + hx, it.py + hy)) {
      it.nx = -hx
      it.ny = -hy
    } else {
      it.px += hx
      it.py += hy
      if (!solid(w, it.px - it.nx, it.py - it.ny)) {
        it.px -= it.nx
        it.py -= it.ny
        it.nx = hx
        it.ny = hy
      }
    }
    it.sx += (it.nx - it.sx) * 0.14
    it.sy += (it.ny - it.sy) * 0.14
  }
}

/** Whether nothing solid lies between two places. */
export function sees(w, x, y, X, Y) {
  const n = Math.ceil(Math.hypot(X - x, Y - y) / 8)
  for (let i = 1; i < n; i++)
    if (solid(w, R(x + ((X - x) * i) / n), R(y + ((Y - y) * i) / n))) return false
  return true
}

/** Turns to look at something. */
export function face(it, x) {
  if (Math.abs(x - it.x) > 3) it.dir = x < it.x ? -1 : 1
}

/** Which way to walk to come within `stop` pixels of a place: -1, 0 or 1. */
export const toward = (it, x, stop = 3) => (Math.abs(x - it.x) <= stop ? 0 : Math.sign(x - it.x))

/**
 * Walks to a place and looks where it goes. True once it is there; what stopped it
 * is left in `it.stopped`.
 */
export function walkTo(w, it, x, speed, dt, stop = 3, drop = 4) {
  const way = toward(it, x, stop)
  it.stopped = null
  if (!way) return true
  it.dir = way
  it.stopped = stride(w, it, clamp(x - it.x, -speed * dt, speed * dt), drop)
  return false
}

/** Runs away from a place, never further than `it.range` from home. True when it can get no further. */
export function flee(w, it, x, speed, dt, drop = 4) {
  const way = it.x < x ? -1 : 1
  const range = it.range ?? 200
  if ((it.x - it.homeX) * way > range) return true
  it.dir = way
  it.stopped = stride(w, it, way * speed * dt, drop)
  return !!it.stopped
}

/** Goes back to where it lives. True once it is there. */
export const goHome = (w, it, speed, dt) => walkTo(w, it, it.homeX, speed, dt)
