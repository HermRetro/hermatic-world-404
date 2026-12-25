import { clamp } from '@hermretro/hermatic-engine/core/math'
import { defaultMovement, terminalSpeed } from '@hermretro/hermatic-engine/physics/collision'
import { size, leftOf, colOf } from './tiles.js'

// The same run and jump she has on the old trails, on ground that can be
// anything. Position is the middle of her feet. Below the knees she narrows to
// a point, so slopes carry her at her centre and no corner ever catches a toe.
export const half = 8
export const stature = 34
export const crouch = 20
const toes = 5
const columns = [-8, 7, -6, 5, -4, 3, -2, 1, 0]
const footing = [0, -1, 2, -3, 4, -5]
const climbing = 155
const coyote = 0.085
const jumpBuffer = 0.115

// Which way is down for her. Some places have turned over.
export const sense = (h) => (h.turned ? -1 : 1)

// What she carries on her head needs room too, and its weight slows her down.
const laden = (w, own) => own + Math.max(0, (w.carried?.h ?? 0) - 2)
const heightOf = (w, h) => laden(w, h.low ? crouch : stature)
const pace = (w) => Math.max(0.5, 1 - 0.12 * (w.carried?.weight ?? 0))
const spring = (w) => Math.max(0.7, Math.min(1, 1.1 - 0.1 * (w.carried?.weight ?? 0)))
const reachAt = (d) => (d < 0 ? -d - 1 : d)

// What stands on one page only is not there for whoever is on the other.
const away = (b, old) => b.era && (b.era === 'then') !== !!old

function clearOfBoxes(boxes, x, y, tall, s, old) {
  for (const b of boxes) {
    if (b.ledge || away(b, old) || b.right <= x - half || b.left >= x + half) continue
    const near = b.left > x ? b.left - x : b.right < x ? x - b.right : 0
    const feet = y - s * near
    const head = y - s * tall
    if (Math.max(b.top, Math.min(feet, head)) < Math.min(b.bottom, Math.max(feet, head))) return false
  }
  return true
}

export function fits(w, h, x, y, tall = heightOf(w, h)) {
  const s = sense(h)
  for (const d of columns) {
    const k = reachAt(d)
    const [from, to] = s > 0 ? [y - tall, y - k] : [y + k, y + tall]
    if (w.plane.filled(x + d, from, to, h.old)) return false
  }
  return clearOfBoxes(w.boxes, x, y, tall, s, h.old)
}

const ground = { kind: 'ground' }
const boards = { kind: 'boards' }
// Down lets go of boards, never of solid ground.
const loose = (support) => support === boards || !!support?.drop
/** Whether she stands on the ground itself: not on boards, nor on a thing that may move away. */
export const firm = (support) => !!support && !support.land && !loose(support)

// What would carry her with her feet at this height?
export function footingAt(w, h, x, y) {
  const s = sense(h)
  for (const b of w.boxes) {
    if (away(b, h.old) || b.right <= x - toes || b.left >= x + toes) continue
    if ((s > 0 ? b.top : b.bottom) !== y) continue
    if (b.ledge && (h.dropping > 0 || s < 0)) continue
    return b.thing ?? ground
  }
  for (const d of footing) {
    if (w.plane.filled(x + d, s > 0 ? y : y - 1, s > 0 ? y + 1 : y, h.old))
      return w.plane.ledge(x, y) ?? ground
    if (s > 0 && !(h.dropping > 0) && w.plane.boards(x + d, y, h.old))
      return w.plane.ledge(x, y) ?? boards
  }
  return null
}

// Whether the middle of her feet touches something at this height.
function centred(w, h, x, y) {
  const s = sense(h)
  for (const d of [0, -1]) {
    if (w.plane.filled(x + d, s > 0 ? y : y - 1, s > 0 ? y + 1 : y, h.old)) return true
    if (s > 0 && !(h.dropping > 0) && w.plane.boards(x + d, y, h.old)) return true
  }
  return w.boxes.some(
    (b) => !away(b, h.old) && b.left <= x && b.right >= x && (s > 0 ? b.top : b.bottom) === y,
  )
}

const stepping = [0, -1, -2, 1, 2]
const landing = [0, 1, 2, 3, 4, 5, 6]

// On a slope the ground carries her under the middle of her feet, a little above
// or below the height she comes from. On an edge half a foot keeps her level.
function settle(w, h, x, y, heights = stepping) {
  const s = sense(h)
  for (const holds of [centred, footingAt]) {
    for (const u of heights) {
      const feet = y + s * u
      if (holds(w, h, x, feet) && (!u || fits(w, h, x, feet))) return feet
    }
  }
  return y
}

// Should the ground ever close around her, she comes out at the nearest gap.
export function loosen(w, h, reach = 40) {
  const x = Math.round(h.x)
  const y = Math.round(h.y)
  if (fits(w, h, x, y)) return true
  for (let n = 1; n <= reach; n++) {
    for (let i = -n; i <= n; i++) {
      for (const [dx, dy] of [
        [i, -n],
        [n, i],
        [-n, i],
        [i, n],
      ]) {
        if (!fits(w, h, x + dx, y + dy)) continue
        h.x = x + dx
        h.y = y + dy
        return true
      }
    }
  }
  return false
}

/** Moves sideways a pixel at a time, following slopes up and down. */
export function shiftX(w, h, dx) {
  const s = sense(h)
  const target = h.x + dx
  const goal = Math.round(target)
  const step = Math.sign(goal - Math.round(h.x))
  let x = Math.round(h.x)
  let y = Math.round(h.y)
  let moved = false
  while (x !== goal) {
    const next = x + step
    let feet = y
    if (!fits(w, h, next, y)) {
      const rise = h.ground || h.swimming ? 2 : 1
      feet = undefined
      for (let u = 1; u <= rise; u++) {
        if (!fits(w, h, next, y - s * u)) continue
        feet = y - s * u
        break
      }
      if (feet === undefined) {
        h.x = x
        if (moved) h.y = y
        return false
      }
    } else if (h.ground) feet = settle(w, h, next, y)
    moved ||= feet !== y
    x = next
    y = feet
  }
  h.x = target
  if (moved) h.y = y
  return true
}

/** Moves up or down a pixel at a time. Returns what she landed on. */
export function shiftY(w, h, dy) {
  const s = sense(h)
  const target = h.y + dy
  const goal = Math.round(target)
  const step = Math.sign(goal - Math.round(h.y))
  const falling = step === s
  let x = Math.round(h.x)
  let y = Math.round(h.y)
  const aside = (n) => {
    x += n
    h.x = x
  }
  // Out of the air she comes to rest under the middle of her feet.
  const land = () => {
    const support = footingAt(w, h, x, y)
    if (!support || h.ground || !fits(w, h, x, y)) return support
    h.y = settle(w, h, x, y, landing)
    return footingAt(w, h, x, h.y)
  }
  outer: while (y !== goal) {
    if (falling && footingAt(w, h, x, y) && fits(w, h, x, y)) {
      h.y = y
      return land()
    }
    const next = y + step
    if (!fits(w, h, x, next)) {
      // Slip off a corner on the way down, and round one on the way up.
      for (let n = 1; n <= (falling ? 8 : 5); n++) {
        for (const side of [h.vx < 0 ? -n : n, h.vx < 0 ? n : -n]) {
          if (!fits(w, h, x + side, next)) continue
          aside(falling ? Math.sign(side) : side)
          if (falling && Math.abs(side) > 1) {
            if (!fits(w, h, x, y)) continue
            continue outer
          }
          y = next
          continue outer
        }
      }
      h.y = y
      if (falling) return footingAt(w, h, x, y) ?? ground
      h.vy = 0
      return null
    }
    y = next
  }
  h.y = target
  return falling || step === 0 ? land() : null
}

// Thrown (h.aloft) or hanging from a canopy (h.gliding) the air carries her:
// she keeps her speed, leans it her way, and whatever blows takes her along.
function soar(h, direction, dt) {
  const goal = direction * (h.gliding ? 160 : defaultMovement.speed)
  const ahead = direction && h.vx * direction > goal * direction
  const pull = (ahead ? 60 : h.gliding ? (direction ? 620 : 210) : direction ? 900 : 200) * dt
  h.vx += clamp(goal - h.vx, -pull, pull)
}

function sideways(h, input, dt, top, slip) {
  const direction = Number(!!input.right) - Number(!!input.left)
  if (direction) h.dir = direction
  if (!h.ground && !h.swimming && (h.gliding || h.aloft)) {
    soar(h, direction, dt)
    return direction
  }
  if (direction) {
    if (h.vx * direction <= 0 && slip === 1) h.vx = direction * Math.min(104, top)
  }
  const push = (direction ? 2000 : 4800) * slip * dt
  h.vx += clamp(direction * top - h.vx, -push, push)
  return direction
}

function swim(h, input, dt, surface) {
  sideways(h, input, dt, 124, 1)
  h.buffer = 0
  const s = sense(h)
  const depth = (h.y - surface) * s
  const dive = input.down || input.drop
  const target = dive
    ? 112
    : input.held || input.up || input.jump
      ? -142
      : clamp((19 - depth) * 6, -80, 80)
  h.vy += clamp(target * s - h.vy, -800 * dt, 800 * dt)
  if (input.jump && depth <= 23) h.vy = -258 * s
}

// A rope or a ladder: both hands busy until she jumps or steps off its end.
function hang(w, h, input, dt) {
  const s = sense(h)
  const middle = leftOf(colOf(h.x)) + size / 2
  h.vx = 0
  h.x += clamp(middle - h.x, -3, 3)
  if (input.jump) {
    const direction = Number(!!input.right) - Number(!!input.left)
    h.hold = null
    h.vy = -s * (input.down ? 0 : defaultMovement.jumpSpeed * 0.9)
    h.vx = direction * 150
    if (direction) h.dir = direction
    h.grip = 0.22
    return
  }
  const way = Number(!!(input.down || input.drop)) - Number(!!(input.up || input.upTap))
  h.vy = 0
  if (!way) return
  const x = Math.round(h.x)
  const hands = h.y - s * 26
  if (way < 0 && !w.plane.rope(x, hands - s * 2, h.old) && !w.plane.rope(x, h.y - s, h.old))
    return stepOff(w, h, x, 3)
  if (way > 0 && !w.plane.rope(x, hands + s * 2, h.old) && !w.plane.rope(x, h.y + s * 2, h.old)) return
  h.vy = way * s * climbing
  h.dropping = way > 0 ? 0.05 : 0
  shiftY(w, h, h.vy * dt)
  h.hold.travel += way * climbing * dt
  if (way > 0 || !w.plane.rope(x, h.y - s * 12, h.old)) stepOff(w, h, x, 0)
}

// Off the bottom onto the ground, or over the top onto whatever is there.
function stepOff(w, h, x, reach) {
  const s = sense(h)
  for (let n = 0; n <= reach; n++) {
    const y = Math.round(h.y) - s * n
    const support = footingAt(w, h, x, y)
    if (!support || !fits(w, h, x, y)) continue
    h.y = y
    h.hold = null
    h.ground = support
    h.vy = 0
    return
  }
}

function grab(w, h, input) {
  if (h.grip > 0 || h.carry || h.low) return
  const s = sense(h)
  const up = input.up || input.upTap
  const down = input.down || input.drop
  if (!up && !(down && !h.ground)) {
    // Standing at the top of a ladder: Down begins the climb.
    if (!(input.drop && h.ground && w.plane.rope(Math.round(h.x), h.y + s * 4, h.old))) return
  }
  const x = Math.round(h.x)
  const below = input.drop && h.ground && !up
  if (!below && !w.plane.rope(x, h.y - s * 18, h.old)) return
  h.hold = { kind: 'rope', travel: 0 }
  h.ground = null
  h.vx = h.vy = h.buffer = 0
  if (below) {
    h.dropping = 0.2
    h.y += s * 2
  }
  return true
}

function posture(w, h, input, dt, direction) {
  const down = (input.down || input.drop) && h.ground && !h.swimming && !h.looking
  if (down && !loose(h.ground)) h.low = true
  else if (h.low && fits(w, h, Math.round(h.x), Math.round(h.y), laden(w, stature))) h.low = false
  // Holding still with Down pressed, she sits and lets the headphones slip.
  h.sit = down && h.low && !direction && Math.abs(h.vx) < 1 ? (h.sit ?? 0) + dt : 0
}

/**
 * One step of an ordinary walk, swim or climb.
 * `w` holds the plane and the solid boxes near her, and what moves the air.
 */
export function walk(w, h, input, dt) {
  const s = sense(h)
  loosen(w, h)
  const wasGrounded = !!h.ground
  h.grip = Math.max(0, (h.grip ?? 0) - dt)
  h.dropping = Math.max(0, (h.dropping ?? 0) - dt)
  h.landing = Math.max(0, h.landing - dt)

  if (h.hold) {
    // Anything she can hang from may move her in its own way.
    if (h.hold.step) h.hold.step(h, input, dt)
    else hang(w, h, input, dt)
    if (h.hold || h.ground) {
      h.lastFloor = h.y
      return h.ground
    }
  } else if (grab(w, h, input)) return null

  const surface = w.surface(h)
  const deep = surface !== null && (h.y - surface) * s > 5
  h.swimming = deep && !(h.ground && (h.y - surface) * s < 16)
  if (h.swimming) {
    h.low = h.aloft = false
    h.sit = 0
    swim(h, input, dt, surface)
  } else {
    const slow = h.low ? 70 : h.looking ? 98 : defaultMovement.speed * (deep ? 0.7 : 1) * pace(w)
    const direction = sideways(h, input, dt, slow, h.ground ? w.grip(h) : 1)
    if (!direction) h.against = 0
    posture(w, h, input, dt, direction)
    if (input.drop && loose(h.ground) && !h.looking) {
      h.dropping = 0.12
      h.ground = null
    }
    h.buffer = input.jump ? jumpBuffer : Math.max(0, h.buffer - dt)
    if (h.buffer > 0 && !h.looking && (h.ground || h.coyote > 0)) {
      if (!h.low || fits(w, h, Math.round(h.x), Math.round(h.y), laden(w, stature))) {
        h.low = false
        h.sit = h.coyote = h.buffer = 0
        h.leapt = h.ground
        h.ground = null
        h.vy = -s * defaultMovement.jumpSpeed * spring(w)
      }
    }
    const rising = h.vy * s < 0
    const gravity =
      rising && !input.held && !h.flung
        ? defaultMovement.gravity * (2100 / 960)
        : defaultMovement.gravity
    if (!rising) h.flung = false
    h.vy += s * gravity * dt
    if (h.vy * s > terminalSpeed) h.vy = s * terminalSpeed
  }
  w.forces?.(h, input, dt)

  const before = h.x
  if (!shiftX(w, h, h.vx * dt)) {
    // Remember what stopped her, so pushing and leaning can be drawn.
    h.against = Math.sign(h.vx)
    h.vx = 0
  } else if (h.x !== before) h.against = 0
  const support = shiftY(w, h, h.vy * dt)
  const landed = support && h.vy * s >= 0
  if (landed) {
    h.ground = support
    h.y = Math.round(h.y)
    if (!wasGrounded) {
      h.landing = 0.08
      h.impact = h.vy * s
    }
    h.vy = 0
    h.coyote = 0
    h.flung = h.aloft = false
  } else {
    if (wasGrounded && h.vy * s >= 0) h.coyote = coyote
    else h.coyote = Math.max(0, (h.coyote ?? 0) - dt)
    h.ground = null
  }
  if (h.ground || h.swimming) h.lastFloor = h.y
  else if ((h.y - h.lastFloor) * s > 12) h.lastFloor = h.y - s * 12
  return h.ground
}

// Crates, lifts, stones and loose squares are plain boxes.
export function boxFits(w, self, left, top, right, bottom) {
  const old = self?.era === 'then'
  for (let x = left; ; x = Math.min(x + 6, right - 1)) {
    if (w.plane.filled(x, top, bottom, old)) return false
    if (x === right - 1) break
  }
  for (const b of w.boxes) {
    if (b.thing === self || b.ledge || away(b, old)) continue
    if (b.left < right && b.right > left && b.top < bottom && b.bottom > top) return false
  }
  return true
}

/**
 * Moves a box a whole number of pixels, stopping at ground and other boxes.
 * Fractions are kept on the box until they add up.
 */
export function shove(w, it, dx, dy) {
  it.restX = (it.restX ?? 0) + dx
  it.restY = (it.restY ?? 0) + dy
  let hitX = false
  let hitY = false
  const wide = it.w / 2
  const old = it.era === 'then'
  for (let n = Math.round(it.restX); n; n -= Math.sign(n)) {
    const x = it.x + Math.sign(n)
    if (!boxFits(w, it, x - wide, it.y - it.h, x + wide, it.y)) {
      it.restX = 0
      hitX = true
      break
    }
    it.x = x
    it.restX -= Math.sign(n)
  }
  for (let n = Math.round(it.restY); n; n -= Math.sign(n)) {
    const y = it.y + Math.sign(n)
    const onBoards =
      n > 0 &&
      (w.plane.boards(it.x - wide + 1, it.y, old) ||
        w.plane.boards(it.x, it.y, old) ||
        w.plane.boards(it.x + wide - 1, it.y, old))
    const onLedge =
      n > 0 &&
      w.boxes.some((b) => b.ledge && b.top === it.y && b.left < it.x + wide && b.right > it.x - wide)
    if (onBoards || onLedge || !boxFits(w, it, it.x - wide, y - it.h, it.x + wide, y)) {
      it.restY = 0
      hitY = true
      break
    }
    it.y = y
    it.restY -= Math.sign(n)
  }
  return { hitX, hitY }
}
