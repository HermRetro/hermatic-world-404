import { hand, release, entrust, holderOf } from '../../kit/parts/loads/holders.js'
import { asleep, dozes, firm, halt, hang, listens, sway } from './doze.js'
import { broad, dashes, drawNo, drawPointer, high } from '../look/pointer.js'

// The Arrow. It goes where the mouse in the Margin goes, eight times as large and eight times as fast, and
// takes hold of what is there. It wants nothing itself: see `mouse.js`.
const square = 16
const at = (col, row) => ({ x: -2640 + col * square, y: 2564 + row * square })
const speed = 128
const shaking = 0.8
const turning = 1.3
// So far its tip keeps from anybody who stands, and so far all of it where it comes down.
const [shy, clear] = [64, 40]
// What hangs from it hangs so far below its tip.
const [aside, below] = [-10, 32]
// So far over a place where something large stands already it stops.
const above = 150
// It would hide her, so she hangs on its outer side.
const beside = -30

// Where its tip comes to rest. A large thing is held by the middle of its upper edge, eighty pixels above
// its foot and a hand above the floor; small ones stand two squares below the tip.
export const places = {
  1: { x: -760, y: 3402 },
  2: { x: -368, y: 2948 },
  3: { x: -1896, y: 3050 },
  4: { x: at(78.5, 0).x, y: 2948 },
  5: { x: at(83.5, 0).x, y: 3348 },
  6: { x: at(156, 0).x, y: 2954 },
}
const small = [2, 4, 5]

// Its ways: across at the height of row 22, and to the cliff below the hanging step.
const over = at(0, 22).y
const under = places[3].y
const turnoff = at(86, 0).x

/** All its ways as lines, for the pegs the mouse climbs by. */
export const ways = [
  [
    { x: places[4].x, y: over },
    { x: places[6].x, y: over },
  ],
  [
    { x: turnoff, y: over },
    { x: turnoff, y: under },
  ],
  [{ x: turnoff, y: under }, places[3]],
  ...[1, 2, 4, 5, 6].map((n) => [{ x: places[n].x, y: over }, places[n]]),
]

export function routeTo(from, n) {
  const to = places[n]
  if (from.x === to.x && (n === '3' || from.x !== turnoff)) return [to]
  const low = from.y === under && from.x < turnoff
  if (low && n === '3') return [to]
  const route = low
    ? [
        { x: turnoff, y: under },
        { x: turnoff, y: over },
      ]
    : [{ x: from.x, y: over }]
  if (n === '3') {
    if (from.x === turnoff) route.pop()
    else route.push({ x: turnoff, y: over })
    return [...route, { x: turnoff, y: under }, to]
  }
  return [...route, { x: to.x, y: over }, to]
}

const middle = (h) => ({ x: h.x, y: h.y - 20 })
const farFrom = (h, x, y) => Math.hypot(middle(h).x - x, middle(h).y - y)
/** How far she is from any part of it. It lies to the right of its tip and below it. */
const besides = (h, x, y) => {
  const { x: u, y: v } = middle(h)
  return farFrom(h, Math.max(x, Math.min(x + broad, u)), Math.max(y, Math.min(y + high, v)))
}

// Whoever stands is not to be run down, nor hidden where it comes to rest. Who sits is not in its way, nor who
// stands on what it carries.
function shies(it, w, x, y) {
  const h = w.hero
  if (!h.ground || h.sit > 0.2 || h.ground.rests) return false
  if (x === it.x && y > it.y && besides(h, x, y) < clear) return true
  const far = farFrom(h, x, y)
  return far < shy && far < farFrom(h, it.x, it.y)
}

const isHer = (it, w) => it.held === w.hero
// She has a weight as well, but hers changes.
const isLoad = (one) => typeof one.weight === 'number'
// A square that has joined her goes with her. She can still put it down
// deliberately to send it up on its own.
const loose = (one, w) => isLoad(one) && one !== w.carried && !holderOf(one) && one.mode !== 'follow'

function lead(it, w, x, y) {
  const { held, grip } = it
  if (held && !isHer(it, w) && !isLoad(held) && !w.glide(held, x + grip.x, y + grip.y)) return false
  it.x = x
  it.y = y
  if (isHer(it, w)) Object.assign(held, { x: x + grip.x, y: y + grip.y })
  return true
}

// ---- taking hold

function reaching(it, w, n) {
  const { x, y } = places[n]
  const under = (one, wide) =>
    Math.abs(one.x - x - aside) < wide && one.y > y + 8 && one.y < y + below + 12
  for (const one of it.land.things) {
    if (one.gone) continue
    const grasp = (one.grasp ?? one.kind.grasp)?.call(one.kind, one, w)
    if (grasp && Math.abs(grasp[0] - x) < 24 && Math.abs(grasp[1] - y) < 24) return one
  }
  for (const one of it.land.things)
    if (!one.gone && loose(one, w) && !one.broken && under(one, 24))
      return one
  const h = w.hero
  return h.sit > 0.3 && h.ground && !h.hold && !h.ride && under(h, 26) ? h : null
}

// She holds on by staying seated, and gets off by getting up.
function seat(it, w, h) {
  const own = {
    kind: 'arrow',
    stance: 'sit',
    up: 0,
    step(her, input, dt) {
      own.up = input.down ? 0 : own.up + dt
      her.vx = her.vy = 0
      her.lastFloor = her.y
      if (input.jump || own.up > 0.2) letDown(it, w)
    },
  }
  h.hold = own
  h.ground = null
  h.vx = h.vy = h.buffer = 0
  h.sit = 0
}
function letDown(it, w) {
  const h = w.hero
  if (h.hold?.kind === 'arrow') h.hold = null
  h.low = false
  h.lastFloor = h.y
  it.held = null
  w.noise('snap', it.x, it.y)
}

// ---- having room

const foot = (n) => places[n].y + 90
/** Whether what it holds may be put down at a saucer. */
function roomAt(it, w, n) {
  const { held } = it
  if (isHer(it, w) || isLoad(held))
    return (
      small.includes(+n) &&
      !it.land.things.some(
        (one) =>
          one !== held &&
          !one.gone &&
          loose(one, w) &&
          Math.abs(one.x - places[n].x - aside) < 14 &&
          Math.abs(one.y - places[n].y - below) < 12,
      )
    )
  return (
    held.rests.includes(+n) &&
    !it.land.things.some(
      (one) =>
        one !== held &&
        !one.gone &&
        one.rests &&
        Math.abs(one.x - places[n].x) < (one.w + held.w) / 2 - 8 &&
        Math.abs(one.y - foot(n)) < 60,
    )
  )
}

const kind = {
  always: true,
  layer: 9,
  // Nobody takes anything out of its grip.
  fast: true,
  start(it) {
    const { x, y } = places[it.land.kept.crumb] ?? places[1]
    Object.assign(it, { x, y, held: null, has: null, route: null, goal: null, crawl: 0, thin: 0 })
    Object.assign(it, { doze: null, dozed: 0, sag: 0, solid: false, sways: -99 })
    it.no = it.turned = it.pressed = it.pause = -99
  },
  seat: (it) => [it.x + it.grip.x, it.y + it.sag + it.grip.y],
  // Hard only while it sleeps halfway.
  box: firm,
  hear: (it, w, { name }) => listens(it, w, name),
  step(it, w, dt) {
    // Wound back or carried off by something else, she is not here any more.
    if (isHer(it, w) && w.hero.hold?.kind !== 'arrow') it.held = null
    if (isHer(it, w)) it.grip.x = Math.max(beside, it.grip.x - dt * 30)
    // So with something that got away from it.
    if (it.held && isLoad(it.held) && it.held !== it.has) it.held = null
    if (!w.reduced) it.crawl += dt * 14
    const behind = !isHer(it, w) && besides(w.hero, it.x, it.y) < 12
    it.thin = Math.max(0, Math.min(1, it.thin + (behind ? 4 : -4) * dt))
  },

  /** Goes on towards a saucer for one step. True when it is there. */
  travel(it, w, dt, n) {
    n = String(n)
    if (it.goal !== n || !it.route) {
      it.goal = n
      it.route = routeTo(it, n)
    }
    if (w.time < it.pause) return false
    let left = speed * dt
    while (it.route.length && left > 0) {
      const [to] = it.route
      const far = Math.hypot(to.x - it.x, to.y - it.y)
      const u = far > left ? left / far : 1
      const [x, y] = u < 1 ? [it.x + (to.x - it.x) * u, it.y + (to.y - it.y) * u] : [to.x, to.y]
      const rest = to.x === it.x ? null : halt(it, w, it.x, x)
      if (rest !== null) {
        if (lead(it, w, rest, it.y)) hang(it, w)
        return false
      }
      if (shies(it, w, x, y) || !lead(it, w, x, y)) return false
      if (u === 1) {
        it.route.shift()
        // Both of them turn to look down the crooked stair before coming
        // along it. Let the girl see where the load is going to come to rest.
        if (it.held && n === '3' && to.x === turnoff && to.y === under) {
          it.pause = w.time + 0.45
          w.call('wood', it.x, it.y, it, 180)
          return false
        }
      }
      left -= far
    }
    if (it.route.length && w.time > (it.groans ?? 0)) {
      it.groans = w.time + 5
      w.noise('hull', it.x + broad / 2, it.y + high / 2, { note: -4, volume: 0.4 })
    }
    return !it.route.length
  },
  /** Whether a large thing it brings would come down on another. It says no before they touch. */
  crowded: (it, w, n) =>
    !!it.held?.rests &&
    Math.hypot(it.x - places[n].x, it.y - places[n].y) < above &&
    !roomAt(it, w, String(n)),
  /** What it could take at a saucer just now. */
  sees: (it, w, n) => reaching(it, w, String(n)),
  /** Takes hold of what is there. */
  take(it, w, n) {
    const found = reaching(it, w, String(n))
    if (!found) return null
    it.held = found
    it.grip = { x: found.x - it.x, y: found.y - it.y }
    if (found === w.hero) seat(it, w, found)
    else if (isLoad(found)) entrust(w, found, it)
    else found.taken?.(found, w)
    it.pressed = w.time
    w.call('clack', it.x, it.y, it, 420)
    return found
  },
  /** Lets go of it at a saucer, or shakes its head. */
  put(it, w, n) {
    const { held } = it
    if (!roomAt(it, w, String(n))) {
      it.no = w.time
      it.land.state.refused = { n: +n, at: w.time }
      w.noise('knock', it.x, it.y)
      return false
    }
    if (isHer(it, w)) letDown(it, w)
    else if (isLoad(held)) {
      const place = kind.seat(it)
      release(w, held)
      hand(w, held, ...place)
      held.slipX = held.slipY = 0
    } else held.let?.(held, w, +n)
    it.held = null
    it.pressed = w.time
    w.call('clack', it.x, it.y, it, 420)
    return true
  },
  /** Whether both of them sleep for a while. `still` is a mouse that only waits. */
  dozes,
  listens,
  /** Whether it is still saying no. */
  shakes: (it, w) => w.time - it.no < shaking,
  /** Round once on the spot, as a dog does before it lies down. */
  settle(it, w) {
    it.turned = w.time
    w.noise('hull', it.x, it.y, { note: 3, volume: 0.4 })
  },

  near(it, b, w, t) {
    const { held } = it
    if (held) round(it, b, held, isHer(it, w))
    if (asleep(it, b, w, t)) return
    const since = w.time - it.no
    if (since < shaking) {
      const shake = w.reduced ? 0 : Math.round(Math.sin((since / shaking) * 4 * Math.PI) * 7)
      return drawNo(b, Math.round(it.x) + 26 + shake, Math.round(it.y) + 40)
    }
    const press = w.time - it.pressed < 0.16 ? 3 : 0
    const u = (w.time - it.turned) / turning
    const bob = it.route?.length || it.doze || w.reduced ? 0 : Math.sin(w.time * 0.9) * 1.6
    // Where she has walked behind it one sees her through it.
    b.ctx.globalAlpha = 1 - 0.6 * it.thin
    drawPointer(b, it.x + press + sway(it, w), it.y + press + bob, {
      turn: u < 1 && !w.reduced ? u : 0,
    })
    b.ctx.globalAlpha = 1
  },
}

function round(it, b, held, her) {
  const [w, h] = her ? [26, 38] : [held.w + 6, held.h + 6]
  const [x, y] = [Math.round(held.x), Math.round(held.y) + 3]
  dashes(b, x - w / 2, y - h, x + w / 2, y, Math.floor(it.crawl))
}

/**
 * The Arrow itself, one for the land. `held` is what it has: a thing, or her. It takes
 *
 * - whatever has `grasp(it, w)`, on the thing or its kind: the point where the tip takes hold, or null as long as
 *   it cannot be had. It is moved with `w.glide`. `rests` lists the saucers where it has room, `taken(it, w)` and
 *   `let(it, w, n)` tell it what happens to it. It has to be `always` awake
 * - loads that lie about there, and otherwise her, if she sits there
 */
export const arrow = (more = {}) => ({ kind, w: broad, h: high, free: true, ...more })
