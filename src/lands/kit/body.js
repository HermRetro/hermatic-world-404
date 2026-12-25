import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { away } from './boxes.js'
import { floorsUnder, slopeOf, steepest } from './floors.js'

// The same run and jump she has on the old trails, on ground that can be
// anything. Position is the middle of her feet. Below the knees she narrows to
// a point, so slopes carry her at her centre and no corner ever catches a toe.
export const half = 8
export const stature = 34
export const crouch = 20
const toes = 5
const columns = [-8, 7, -6, 5, -4, 3, -2, 1, 0]
const footing = [0, -1, 2, -3, 4, -5]

// Which way is down for her. Some places have turned over.
export const sense = (h) => (h.turned ? -1 : 1)

// What she carries on her head needs room too, and its weight slows her down.
export const laden = (w, own) => own + Math.max(0, (w.carried?.h ?? 0) - 2)
export const heightOf = (w, h) => laden(w, h.low ? crouch : stature)
const reachAt = (d) => (d < 0 ? -d - 1 : d)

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
/** Whether she stands on the ground itself: not on boards, nor on a thing that may move away. */
export const firm = (support) => !!support && !support.land && support !== boards && !support.drop

// Of several boxes at the same height the one below the middle of her feet counts.
function boxUnder(w, h, x, y, through) {
  const s = sense(h)
  let best = null
  let gap = toes
  for (const b of w.boxes) {
    if ((s > 0 ? b.top : b.bottom) !== y || away(b, h.old)) continue
    if (b.ledge && (through || s < 0)) continue
    const far = Math.max(b.left - x, x - b.right, 0)
    if (far >= gap) continue
    gap = far
    best = b
    if (!far) break
  }
  return best && (best.thing ?? ground)
}

function floorUnder(w, h, x, y) {
  let best = null
  for (const { thing, y: height } of floorsUnder(w, h, x)) {
    if (height !== y) continue
    // Where two floors cross, the one she stands on wins.
    if (thing === h.ground) return thing
    best ??= thing
  }
  return best
}

/** What would carry her with her feet at this height? `through` leaves out all that holds from one side only. */
export function footingAt(w, h, x, y, through = h.dropping > 0) {
  const s = sense(h)
  const floor = through ? null : floorUnder(w, h, x, y)
  if (floor && floor === h.ground) return floor
  const support = boxUnder(w, h, x, y, through) ?? floor
  if (support) return support
  for (const d of footing) {
    if (w.plane.filled(x + d, s > 0 ? y : y - 1, s > 0 ? y + 1 : y, h.old))
      return w.plane.ledge(x, y) ?? ground
    if (s > 0 && !through && w.plane.boards(x + d, y, h.old)) return w.plane.ledge(x, y) ?? boards
  }
  return null
}

/** Whether what she stands on holds from above only, so that she can drop through it. */
export const loose = (w, h) => !!h.ground && !footingAt(w, h, Math.round(h.x), Math.round(h.y), true)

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

// ---- the top of a jump. What is four squares high is a wall, though her jump rises nearly as far, so no
// corner may help her higher than she comes by herself.

const reached = (h, y) => h.peak === undefined || (y - h.peak) * sense(h) >= -1

// In the air a corner lifts her a pixel: falling only back to where she has been, rising at the cost of as
// much swing as the pixel is worth. What she holds on to, a boat for one, lifts her itself.
function lifted(h, y) {
  if (h.hold) return true
  const s = sense(h)
  if (h.vy * s >= 0) return reached(h, y)
  const left = h.vy ** 2 - 2 * defaultMovement.gravity
  if (left < 0) return false
  h.vy = -s * Math.sqrt(left)
  return true
}

// Whether the ground her toes have come upon at this height ends where she has been. In the water any does.
function holds(w, h, x, y) {
  if (h.swimming) return true
  const s = sense(h)
  const filled = (d, v) => w.plane.filled(x + d, s > 0 ? v : v - 1, s > 0 ? v + 1 : v, h.old)
  const under = footing.filter((d) => filled(d, y))
  const beside = !under.length || boxUnder(w, h, x, y, false) || w.plane.boards(x, y, h.old)
  return !!beside || under.some((d) => reached(h, topOf(d)))
  function topOf(d) {
    let v = y
    while (Math.abs(v - y) < half && filled(d, v - s)) v -= s
    return v
  }
}

/** Remembers how high she has come since she last stood, swam or held on to something. */
export function remember(h) {
  const s = sense(h)
  const highest = s > 0 ? Math.min : Math.max
  // What she holds on to sways or bobs, and may set her down a little higher than it held her last.
  if (h.hold) h.peak = h.y - 2 * s
  else h.peak = h.ground || h.swimming ? h.y : highest(h.peak ?? h.y, h.y)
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

// Up takes the higher of two floors that part, Down the lower, as long as they are this close.
const parting = 6
// How far a floor may rise or fall from one column to the next and still take her along.
const highest = 3
const deepest = 8

// Which floor has the middle of her feet in this column? The one she is on wins; another one has to rise
// through the ground she comes from, or to begin there.
function floorAhead(w, h, from, x, y) {
  if (h.dropping > 0) return null
  const s = sense(h)
  const near = floorsUnder(w, h, x)
  const rise = (floor) => (y - floor.y) * s
  let best = near.find((one) => one.thing === h.ground && one.whole) ?? null
  if (best && (rise(best) > highest || rise(best) < -deepest)) best = null
  if (h.choice)
    for (const one of near) {
      if (!one.whole || Math.abs(rise(one)) > parting) continue
      if (best ? (rise(one) - rise(best)) * h.choice > 0 : h.choice * rise(one) > 0) best = one
    }
  if (best) return best
  for (const one of near) {
    if (!one.whole || rise(one) <= 0 || (h.ground && rise(one) > highest)) continue
    const before = floorsUnder(w, h, from).find(({ thing, whole }) => whole && thing === one.thing)
    if (before ? rise(before) <= 0 : h.ground && rise(one) <= 2) return one
  }
  return null
}

// How steep a floor gets just ahead of her, up the way she goes.
const climbAhead = (w, h, it, x, step) => -step * slopeOf(w, h, it, x, x + step * 6)

// The height of her feet in the next column, or undefined where she cannot go.
function stepTo(w, h, x, y, step) {
  const s = sense(h)
  const next = x + step
  const floor = floorAhead(w, h, x, next, y)
  if (floor) {
    const up = (y - floor.y) * s
    if (h.ground && up > 0 && climbAhead(w, h, floor.thing, next, step) > steepest) return undefined
    if (fits(w, h, next, floor.y)) {
      if (h.ground || h.vy * s >= 0) h.ground = floor.thing
      return floor.y
    }
  }
  if (fits(w, h, next, y)) {
    if (!h.ground) return y
    const feet = settle(w, h, next, y)
    // A roof comes down to the floor she is on: no way through, and none below it either.
    return floor && floor.thing === h.ground && !footingAt(w, h, next, feet) ? undefined : feet
  }
  if (!h.ground && !h.swimming) return fits(w, h, next, y - s) && lifted(h, y - s) ? y - s : undefined
  // Two pixels up are one step: halfway there she would hang over it with nothing under her feet.
  const ups = [y - s, y - 2 * s].filter((feet) => fits(w, h, next, feet))
  return ups.find((feet) => footingAt(w, h, next, feet)) ?? ups[0]
}

/** Moves sideways a pixel at a time, following slopes up and down. */
export function shiftX(w, h, dx) {
  // A number that is none, out of some rule, would have her go on for ever.
  if (!Number.isFinite(dx)) return false
  const target = h.x + dx
  const goal = Math.round(target)
  const step = Math.sign(goal - Math.round(h.x))
  let x = Math.round(h.x)
  let y = Math.round(h.y)
  let moved = false
  while (x !== goal) {
    const feet = stepTo(w, h, x, y, step)
    if (feet === undefined) {
      h.x = x
      if (moved) h.y = y
      return false
    }
    moved ||= feet !== y
    x += step
    y = feet
  }
  h.x = target
  if (moved) h.y = y
  return true
}

// Slower than this, touching something is no knock.
const knock = 30

/** Tells a thing how hard she came down on it. */
export function strike(w, h, speed) {
  if (speed >= knock) h.ground?.kind?.landed?.(h.ground, w, h, speed)
}

// Tells whatever is over her head that she jumped against it.
function bump(w, h, x, y) {
  const speed = -h.vy * sense(h)
  if (speed < knock) return
  const head = y - sense(h) * heightOf(w, h)
  let best = null
  let gap = half
  for (const b of w.boxes) {
    if (b.ledge || away(b, h.old) || head < b.top || head > b.bottom) continue
    const far = Math.max(b.left - x, x - b.right, 0)
    if (far >= gap) continue
    gap = far
    best = b.thing
  }
  best?.kind.bumped?.(best, w, h, speed)
}

/** Moves up or down a pixel at a time. Returns what she landed on. */
export function shiftY(w, h, dy) {
  if (!Number.isFinite(dy)) return (h.vy = 0) || null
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
    if (!support || h.ground || support.kind?.floor || !fits(w, h, x, y)) return support
    if (!holds(w, h, x, y)) return null
    h.y = settle(w, h, x, y, landing)
    return footingAt(w, h, x, h.y)
  }
  outer: while (y !== goal) {
    if (falling && footingAt(w, h, x, y) && fits(w, h, x, y) && (h.ground || holds(w, h, x, y))) {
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
      bump(w, h, x, next)
      h.vy = 0
      return null
    }
    y = next
  }
  h.y = target
  return falling || step === 0 ? land() : null
}

// ---- floors that move ----

// A floor keeps her while it sinks no faster than this in one step, and lifts her from this far below.
const sinking = 3
const lifting = 8

/** Takes her along with the floor she stands on, and with one that comes up from below her. */
export function borne(w, h) {
  if (!w.floors.length || h.dropping > 0) return
  const s = sense(h)
  const near = floorsUnder(w, h, Math.round(h.x))
  const rise = ({ y }) => (Math.round(h.y) - y) * s
  let floor = near.find((one) => one.thing === h.ground)
  if (!floor)
    for (const one of near)
      if (h.beneath?.has(one.thing) && rise(one) > (floor ? rise(floor) : 0)) floor = one
  if (!floor || rise(floor) > lifting || rise(floor) < -sinking) return
  if (h.choice && floor.thing === h.ground)
    for (const one of near)
      if (Math.abs(rise(one)) <= parting && (rise(one) - rise(floor)) * h.choice > 0) floor = one
  const goal = floor.y
  const x = Math.round(h.x)
  let y = Math.round(h.y)
  while (y !== goal && fits(w, h, x, y + Math.sign(goal - y))) y += Math.sign(goal - y)
  // Under a roof the floor goes on without her.
  if (y !== goal && (y - goal) * s > 0) h.ground = null
  else if (h.ground && y === goal) h.ground = floor.thing
  if (y !== Math.round(h.y)) h.y = y
}

/** Remembers which floors lie below her: only those can lift her in the next step. */
export function mind(w, h) {
  h.beneath?.clear()
  if (!w.floors.length) return
  h.beneath ??= new Set()
  const s = sense(h)
  const least = h.dropping > 0 ? lifting : 0
  for (const { thing, y } of floorsUnder(w, h, Math.round(h.x)))
    if ((y - Math.round(h.y)) * s >= least) h.beneath.add(thing)
}

/** How far it falls away under her, down for every pixel to the right, on whatever she stands. */
export function slopeUnder(w, h) {
  const { ground } = h
  const x = Math.round(h.x)
  if (ground?.kind?.floor)
    return (
      slopeOf(w, h, ground, x - 4, x + 4) ||
      slopeOf(w, h, ground, x, x + 4) ||
      slopeOf(w, h, ground, x - 4, x)
    )
  const y = Math.round(h.y)
  // Where the surface lies four pixels to one side, from above. Higher than this it is a wall.
  const wall = -7
  const at = (d) => {
    for (let v = wall; v <= 6; v++)
      if (centred(w, h, x + d, y + sense(h) * v)) return v === wall ? null : v
    return null
  }
  const [a, b] = [at(-4), at(4)]
  if (a === null || b === null) return ((b ?? 0) - (a ?? 0)) / 4
  return (b - a) / 8
}
