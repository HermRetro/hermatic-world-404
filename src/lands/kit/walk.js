import { clamp } from '@hermretro/hermatic-engine/core/math'
import { defaultMovement, terminalSpeed } from '@hermretro/hermatic-engine/physics/collision'
import { wayOf } from './keys.js'
import {
  borne,
  crouch,
  fits,
  laden,
  loose,
  loosen,
  mind,
  remember,
  shiftY,
  slopeUnder,
  stature,
  strike,
} from './body.js'
import { sense } from './sense.js'
import { stroll } from './stairs.js'
import { grab, hang } from './climb.js'
import { about, standing, steepest } from './floors.js'
import { lightens } from './world/bearing.js'
import { size } from './tiles.js'

const coyote = 0.085
const jumpBuffer = 0.115
/** Down is a tap until it has been held for this long, in seconds. Then she sits or crawls. */
export const patience = 0.2
// Dropping through boards she gives herself a push, and they let her pass for a moment.
const push = 90
const passing = 0.08
// What is too steep to stand on carries her down at this speed, unless the floor names its own.
const sliding = 200
const gentle = 0.2
// With her feet deeper than this she swims, and the water brakes whatever is faster than she is in it.
const afloat = 5
// Up to this speed she bobs at a shore and has not fallen in.
const bobbing = 140
const drag = 800
// So far above its surface a jump out of the water carries her: onto two squares and never onto three.
const ashore = 2 * size + 3
// So far apart are two steps of hers, and so loud: crawling makes no sound.
const stride = 44
const loudness = { step: 96, land: 128 }
const heavily = 110

// Her load takes from her jump and never from her speed. One that falls the other way bears her up instead.
const buoyed = { jump: 404, fall: 160 }
const burden = (w, h) => (lightens(w, h) ? 0 : (w.carried?.weight ?? 0))
const spring = (w, h) =>
  lightens(w, h) ? buoyed.jump : defaultMovement.jumpSpeed * clamp(1.1 - 0.1 * burden(w, h), 0.7, 1)

/**
 * Follows the Down key. `h.downFor` is how long it has been held, `h.tapped` is true in the step in which
 * it was let go before `patience` was over. What began in the air, on a rope or in the water is no tap,
 * and neither is Down followed by a direction: that means crawling.
 */
function heed(h, input, dt) {
  // Something has let her sit down by herself. Whatever she does with her feet gets her up again.
  h.settled &&= !(wayOf(input) || input.down || input.drop || input.jump) && !!h.ground
  if (h.settled) return void spent(h)
  const down = input.down || input.drop
  const way = wayOf(input)
  h.tapped = !down && h.downFor > 0 && h.downFor < patience
  if (!down) h.downFor = 0
  else if (!h.downFor) {
    h.downFor = h.ground ? dt : patience
    h.running = way
  } else h.downFor += dt
  // With E she lays something down. With the tool button she is aiming.
  if (down && (input.use || input.tool || input.holdTool)) h.downFor = Math.max(h.downFor, patience)
  if (way !== h.running && down) {
    if (way) h.downFor = Math.max(h.downFor, patience)
    h.running = way
  }
}
const spent = (h) => (h.downFor = Math.max(h.downFor, patience))

// Thrown (h.aloft) or hanging from a canopy (h.gliding) the air carries her:
// she keeps her speed, leans it her way, and whatever blows takes her along.
function soar(h, direction, dt) {
  const goal = direction * (h.gliding ? 160 : defaultMovement.speed)
  const ahead = direction && h.vx * direction > goal * direction
  const pull = (ahead ? 60 : h.gliding ? (direction ? 620 : 210) : direction ? 900 : 200) * dt
  h.vx += clamp(goal - h.vx, -pull, pull)
}

// Which way and how fast the ground carries her off, or null where she can stand.
function slideOf(w, h, input) {
  const { ground } = h
  if (!ground) return null
  const floor = ground.kind?.floor ? about(ground, w) : null
  const glassy = w.slide(h)
  if (!floor && !glassy) return null
  const fall = slopeUnder(w, h)
  const steep = Math.abs(fall)
  const own = floor?.slip && (input.down || input.drop) ? floor.slip : 0
  const speed = steep > steepest && floor ? floor.slip || sliding : Math.max(own, glassy)
  return speed && steep > gentle ? (Math.sign(fall) * speed) / Math.hypot(1, steep) : null
}

function sideways(h, input, dt, top, slip, slide) {
  const direction = wayOf(input)
  if (slide !== null) {
    h.dir = Math.sign(slide)
    h.vx += clamp(slide - h.vx, -1400 * dt, 1400 * dt)
    return direction
  }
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

/** How fast she has to leave the water from this depth to get as far above it as she always does. */
const leap = (depth) =>
  Math.sqrt(2 * defaultMovement.gravity * (ashore + afloat) + 2 * drag * Math.max(0, depth - afloat))

function swim(h, input, dt, surface) {
  sideways(h, input, dt, 124, 1, null)
  const s = sense(h)
  const depth = (h.y - surface) * s
  // With her toes on a bank under water she is afloat in one step and not in the next: a jump asked for in
  // between still counts. Somebody who only falls in stays in.
  const asked = input.jump || (h.buffer > 0 && Math.abs(h.vy) < bobbing)
  h.buffer = 0
  const dive = (input.down || input.drop) && !h.through
  const target = dive
    ? 112
    : input.held || input.up || input.jump
      ? -142
      : clamp((19 - depth) * 6, -80, 80)
  h.vy += clamp(target * s - h.vy, -drag * dt, drag * dt)
  if (asked && depth <= 23) h.vy = -leap(depth) * s
}

function posture(w, h, dt, direction) {
  const down = h.downFor > 0 && h.ground && !h.looking
  // Running over boards, a tap is over before she would duck.
  if (down && (h.downFor >= patience || !direction || !loose(w, h))) h.low = true
  else if (h.low && !down && fits(w, h, Math.round(h.x), Math.round(h.y), laden(w, stature)))
    h.low = false
  // Holding still with Down pressed, she sits and lets the headphones slip.
  h.sit = down && h.low && !direction && Math.abs(h.vx) < 1 ? (h.sit ?? 0) + dt : 0
}

// Through boards, boughs and ledges, never through solid ground.
function dropThrough(w, h, input) {
  const asked = h.tapped || (input.jump && h.downFor > 0)
  if (!asked || h.looking || !loose(w, h)) return false
  h.dropping = passing
  h.ground = null
  h.vy = sense(h) * push
  h.buffer = 0
  spent(h)
  return true
}

function jump(w, h, input, dt) {
  h.buffer = input.jump ? jumpBuffer : Math.max(0, h.buffer - dt)
  if (!(h.buffer > 0) || h.looking || !(h.ground || h.coyote > 0)) return
  if (h.low && !fits(w, h, Math.round(h.x), Math.round(h.y), laden(w, stature))) return
  h.low = false
  h.sit = h.coyote = h.buffer = 0
  h.leapt = h.ground
  h.ground = null
  h.vy = -sense(h) * spring(w, h)
}

function fall(w, h, input, dt) {
  const s = sense(h)
  const fastest = lightens(w, h) ? buoyed.fall : terminalSpeed
  const rising = h.vy * s < 0
  const gravity =
    rising && !input.held && !h.flung ? defaultMovement.gravity * (2100 / 960) : defaultMovement.gravity
  if (!rising) h.flung = false
  h.vy += s * gravity * dt
  if (h.vy * s > fastest) h.vy = s * fastest
}

// Some lands listen to her feet.
function tread(w, h, moved, landed) {
  const heard = w.landOf(h.x, h.y - 8 * sense(h))?.def.steps
  if (!heard) return
  if (landed) {
    h.paced = 0
    if (h.impact >= heavily) w.call('land', h.x, h.y, h, loudness.land)
    return
  }
  if (!h.ground || h.low) return
  h.paced = moved ? (h.paced ?? 0) + moved : stride / 2
  if (h.paced < stride) return
  h.paced -= stride
  w.call('step', h.x, h.y, h, loudness.step)
}

// Whether something solid has closed around her and she cannot get out. There may be a gap close by, and if
// there is none she is wound back to the last place that is still open. Looking for either takes long.
const search = 30
// Where she has only just been set down something may stand, and the way round it is longer. By now the land has
// had its first step and shows her the ground it wants her to find.
const nearby = 40
const wider = 160
function shutIn(w, h) {
  const { arrived } = h
  h.arrived = false
  const [x, y] = [Math.round(h.x), Math.round(h.y)]
  if (fits(w, h, x, y)) return false
  if (!h.hold && !h.swimming && fits(w, h, x, y, laden(w, crouch))) return void (h.low = true)
  if (!arrived && w.ticks < h.searched) return true
  if (loosen(w, h, arrived ? wider : nearby)) {
    h.lastFloor = h.y
    return false
  }
  h.searched = w.ticks + search
  w.hurt(h, 'rock')
  return true
}

function go(w, h, input, dt) {
  const s = sense(h)
  if (shutIn(w, h)) return h.ground
  heed(h, input, dt)
  h.choice = Number(!!input.up) - Number(!!(input.down || input.drop))
  borne(w, h)
  const wasGrounded = !!h.ground
  h.grip = Math.max(0, (h.grip ?? 0) - dt)
  h.dropping = Math.max(0, (h.dropping ?? 0) - dt)
  h.landing = Math.max(0, h.landing - dt)
  // Held on through the middle of two-sided water, Down has become the way up. See parts/water/.
  h.through &&= !!(input.down || input.drop)

  if (h.hold) {
    // Anything she can hang from may move her in its own way.
    if (h.hold.step) h.hold.step(h, input, dt)
    else hang(w, h, input, dt)
    if (h.hold || h.ground) {
      h.lastFloor = h.y
      remember(h)
      return h.ground
    }
  } else if (!(input.tool || input.holdTool) && grab(w, h, input)) {
    spent(h)
    h.stair = null
    return null
  }

  const surface = w.surface(h)
  const deep = surface !== null && (h.y - surface) * s > afloat
  h.swimming = deep && !(h.ground && (h.y - surface) * s < 16)
  h.sliding = false
  if (h.swimming) {
    h.low = h.aloft = false
    h.sit = 0
    // A submerged ledge can carry her while she floats. A deliberate
    // dive slips through its slats, including a seat that is moving down.
    if (input.down && !input.tool && !input.holdTool && !h.through && loose(w,h))
      h.dropping=passing
    swim(h, input, dt, surface)
  } else {
    const slow = h.low ? 70 : h.looking ? 98 : defaultMovement.speed * (deep ? 0.7 : 1)
    const slide = slideOf(w, h, input)
    h.sliding = slide !== null
    const direction = sideways(h, input, dt, slow, h.ground ? w.grip(h) : 1, slide)
    if (!direction) h.against = 0
    posture(w, h, dt, direction)
    if (!dropThrough(w, h, input)) jump(w, h, input, dt)
    fall(w, h, input, dt)
  }
  w.forces?.(h, input, dt)

  const before = h.x
  if (!stroll(w, h, h.vx * dt, wayOf(input))) {
    // Remember what stopped her, so pushing and leaning can be drawn.
    h.against = Math.sign(h.vx)
    h.vx = 0
  } else if (h.x !== before) h.against = 0
  const support = h.stair ? h.ground : shiftY(w, h, h.vy * dt)
  const landed = support && h.vy * s >= 0
  if (landed) {
    h.ground = support
    h.y = Math.round(h.y)
    if (!wasGrounded) {
      h.landing = 0.08
      h.impact = h.vy * s
      strike(w, h, h.impact)
    }
    h.vy = 0
    h.coyote = 0
    h.flung = h.aloft = false
  } else {
    if (wasGrounded && h.vy * s >= 0) h.coyote = coyote
    else h.coyote = Math.max(0, (h.coyote ?? 0) - dt)
    h.ground = null
  }
  tread(w, h, Math.abs(h.x - before), landed && !wasGrounded)
  if (h.ground || h.swimming) h.lastFloor = h.y
  else if ((h.y - h.lastFloor) * s > 12) h.lastFloor = h.y - s * 12
  remember(h)
  return h.ground
}

/**
 * One step of an ordinary walk, swim or climb.
 * `w` holds the plane and the solid boxes near her, and what moves the air.
 */
export function walk(w, h, input, dt) {
  return standing(w, () => {
    const ground = go(w, h, input, dt)
    mind(w, h)
    return ground
  })
}
