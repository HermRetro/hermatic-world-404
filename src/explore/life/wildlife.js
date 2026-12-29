import { neighbourhoods } from './neighbours.js'

const { min, max, abs, round, sign, sin, PI } = Math
// Home radius, travelling speed, time to investigate a spot, preferred stride
// and the distance at which a passing runner makes this animal take cover.
const habits = {
  cat: [24, 23, 6.8, 32, 0],
  dog: [40, 44, 4.5, 49, 0],
  frog: [18, 47, 3.2, 18, 39],
  hare: [43, 64, 3.6, 48, 68],
  squirrel: [48, 87, 4.4, 55, 56],
  sheep: [29, 12, 5.5, 21, 0],
  otter: [43, 40, 4.1, 41, 31],
  mouse: [34, 83, 2.9, 27, 51],
  crab: [23, 39, 1.9, 23, 42],
  owl: [0, 0, 6, 0, 46],
  goat: [23, 19, 6, 28, 0],
  deer: [34, 24, 5.6, 35, 78],
  bat: [48, 55, 0.35, 79, 55],
  newt: [29, 15, 2.2, 26, 28],
  sandpiper: [39, 72, 2.6, 35, 64],
  snail: [12, 2, 3, 17, 23],
}
const clamp = (n, a, b) => max(a, min(n, b))
const unit = (n) => Math.abs(Math.sin(n * 13.56 + 6.72) * 15923) % 1

// The map owns limits and markings. Only the current visit owns motion.
export function population(s) {
  const places = neighbourhoods[s.id][1].map(([at, kind, radius]) => ({
    at,
    kind,
    radius,
    ground: s.floor,
  }))
  return [...places, ...(s.habitats ?? [])].map(({ at: x, kind, radius, ground }, i) => {
    const [roam, speed, pause, stride, alarm] = habits[kind]
    const range = radius ?? roam
    const home = s.left + x
    let left = max(home - range, ground.left + 12),
      right = min(home + range, ground.right - 12)
    for (const obstacle of ground === s.floor ? s.obstacles : []) {
      if (obstacle.right <= home) left = max(left, obstacle.right + 13)
      else if (obstacle.left >= home) right = min(right, obstacle.left - 13)
    }
    const seed = unit(x * 3 + i + home)
    return {
      home,
      ground,
      kind,
      left: min(home, left),
      right: max(home, right),
      seed,
      speed: speed * (0.86 + seed * 0.28),
      pause: pause * (1.25 - 0.48 * seed),
      stride,
      alarm,
      variant: i,
    }
  })
}
const friendly = new Set(['cat', 'dog', 'sheep'])
const sleepy = new Set(['cat', 'dog', 'goat', 'hare'])
const listens = new Set(['frog', 'newt', 'goat', 'deer', 'otter', 'crab', 'hare'])
const airborne = new Set(['bat', 'owl'])

function start(a, t) {
  return {
    x: a.home,
    t,
    dir: a.seed > 0.5 ? 1 : -1,
    goal: a.home,
    step: 0,
    rested: t - a.pause * a.seed,
    gait: 0,
    flight: 0,
    trip: null,
    fleeUntil: 0,
    ready: true,
    still: 0,
    alertUntil: 0,
  }
}

// A change of mind can turn a walker around immediately. A jumping
// animal commits to a landing before it chooses the following stride.
function advance(a, r, t, dt, speed) {
  const delta = r.goal - r.x
  const before = r.x
  if (a.kind === 'frog' || a.kind === 'hare') {
    if (!r.trip && abs(delta) > 2 && t - r.rested > 0.14) {
      const run = sign(delta) * min(a.kind === 'frog' ? 18 : 24, abs(delta))
      r.trip = { from: r.x, run, began: t, duration: clamp(abs(run) / speed, 0.24, 0.46) }
    }
    if (!r.trip) return 0
    const { began, duration, from, run } = r.trip
    const f = clamp((t - began) / duration, 0, 1)
    r.x = from + run * f
    r.gait += abs(before - r.x)
    r.dir = sign(run)
    if (f < 1) return sin(PI * f)
    r.trip = null
    r.rested = t
    return 0
  }
  if (!delta) return 0
  r.x += clamp(delta, -speed * dt, speed * dt)
  if (abs(delta) <= speed * dt) {
    r.x = r.goal
    r.rested = t
  }
  r.gait += abs(before - r.x)
  r.dir = sign(delta)
  return 0
}

export function behaviour(g, s, a) {
  const { hero: h, time: t, reduced } = g
  const { kind, left, right, seed, alarm } = a
  const old = g.herd?.get(a)
  if (!reduced && old?.t === t && old.pose) return old.pose
  const r = !old || t < old.t || t - old.t > 0.4 || reduced ? start(a, t) : old
  const dt = t - r.t
  r.t = t
  const gap = Math.hypot(h.x - r.x, h.y - a.ground.surface(r.x))
  const side = sign(h.x - r.x) || r.dir
  const bell = g.echo
  const hearing =
    bell?.id === s.id &&
    t - bell.at < 1.85 &&
    Math.hypot(bell.x - r.x, bell.y - a.ground.surface(r.x)) < 150
  const beside = h.ground === a.ground
  const feeding = g.activity?.kind === 'feed' && gap < 176 && beside
  const near = gap < 125
  const familiar = friendly.has(kind)
  // A straight jump doesn't leave an animal's patch of path. It can track
  // the visitor's head without restarting its approach or grazing cycle.
  const byPath =
    !h.ground && gap < 190 && Math.hypot(h.x - r.x, s.floor.surface(h.x) - a.ground.surface(r.x)) < 125
  r.still = (near || byPath) && abs(h.vx) < 8 ? r.still + dt : 0
  if (gap > alarm + 27) r.ready = true
  const startled = alarm > 0 && r.ready && gap < alarm * (abs(h.vx) > 84 ? 1 : 0.64)
  if (startled || hearing) r.alertUntil = t + 1.45
  if (startled || (hearing && !listens.has(kind) && !familiar && r.heard !== bell.at)) {
    r.ready = false
    r.fleeUntil = t + (airborne.has(kind) ? 2.1 : kind === 'snail' ? 2.4 : 0.83)
    if (hearing) r.heard = bell.at
    r.escape = -(hearing ? sign(bell.x - r.x) || side : side)
  }
  const flee = t < r.fleeUntil && !feeding
  const alert = t < r.alertUntil || hearing
  const nap = g.night && !r.trip && sleepy.has(kind) && gap > 92 && !alert && !feeding
  const approach = feeding || (familiar && beside && (r.still > 0.48 + seed * 0.68 || hearing))
  const before = r.x
  let goal = r.goal
  if (nap || reduced) goal = r.x
  else if (approach) {
    const distance = kind === 'dog' ? 32 : kind === 'sheep' ? 39 : 24
    // Stop beside a visitor even at the very end of a patrol. If the
    // near side is blocked, settle on the side with space to stand.
    const desired = h.x - side * distance
    const room = abs(clamp(desired, left, right) - h.x)
    const other = h.x + side * distance
    goal = room < distance * 0.53 && abs(clamp(other, left, right) - h.x) > room + 4 ? other : desired
  } else if (flee) goal = kind === 'snail' ? r.x : r.escape > 0 ? right : left
  else if (alert || (r.still > 0.5 && gap < 62 && kind !== 'bat')) goal = r.x
  else if (!r.trip && abs(r.x - goal) <= 2 && t - r.rested >= a.pause) {
    // Search in short patches. An occasional longer crossing leads to the other bank.
    const u = unit(seed * 321 + ++r.step)
    const dir = r.x < left + 7 ? 1 : r.x > right - 7 ? -1 : u < 0.47 ? -1 : 1
    goal = r.x + dir * a.stride * (0.58 + unit(r.step * 7 + seed) * 0.58)
    r.rested = t
  }
  r.goal = clamp(goal, left, right)
  const speed = a.speed * (flee ? 1.64 : approach ? 1.16 : 1)
  const jump = reduced ? 0 : advance(a, r, t, dt, speed)
  const moving = !reduced && (!!r.trip || abs(before - r.x) > 0.0001)
  if (!moving && (approach || near || alert) && kind !== 'snail' && !nap && gap > 5) r.dir = side
  const rise = airborne.has(kind) && flee && !reduced ? 1 : 0
  r.flight += clamp(rise - r.flight, -dt * 1.45, dt * 2.2)
  g.herd ??= new Map()
  r.pose = {
    x: round(r.x),
    dir: r.dir,
    gait: r.gait,
    flight: r.flight,
    gap,
    jump,
    moving,
    pace: moving ? speed : 0,
    alert,
    flee,
    hearing,
    feeding,
    nap,
    still: r.still,
    idle: reduced ? 0 : max(0, t - r.rested),
    step: r.step,
  }
  g.herd.set(a, r)
  return r.pose
}
