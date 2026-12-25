import { emit } from '../../../../lighting/lights.js'
import { mood, beat, luck, hasty, pleases, startling } from './being.js'
import { animal } from './manners.js'
import { sided, blob } from './art.js'
import { goalOf, homeOf, follow, perchAt, wayTo } from './perches.js'
import { choose, hover } from './seats.js'
import { wings } from './wings.js'

// Many small ones as one thing. Each of them is only a few numbers: where it is, how fast it flies and what
// it is up to. Where all of them want to be is asked once for the flock.
const gone = 0
const coming = 1
const sitting = 2
const leaving = 3

const kind = animal('flock', {
  leave: (it, w) => it.sets && w.set(it.land, it.sets, false),
  layer: 4,
  // They never stop in the air. What sits looks up by itself.
  holds: () => false,
  start(it, w) {
    it.wings = wings[it.art]
    it.rest ??= it.wings.rest ?? 'row'
    it.state = new Uint8Array(it.n)
    for (const name of ['atX', 'atY', 'goX', 'goY', 'wait', 'seatX', 'seatY'])
      it[name] = new Float32Array(it.n)
    it.leg = new Uint8Array(it.n)
    it.flips = new Int8Array(it.n).fill(1)
    it.scared = it.bell = it.called = 0
    it.sits = it.haste = 0
    it.way = []
    uncover(it)
    it.place = homeOf(it)
    it.settled = !!it.place
    if (it.place) for (let n = 0; n < it.n; n++) sit(it, w, n)
    middle(it)
    if (it.sets) w.set(it.land, it.sets, false)
    mood(it, it.place ? 'sitting' : 'gone')
  },
  hear(it, w, { name, x, y }) {
    if (name === 'bell') it.bell = 4
    if (pleases(it, name)) {
      it.scared = 0
      it.called = 6
      it.calledTo = { x, y, on: null, it: null }
    } else if (startling.has(name) && !it.bold) scatter(it, w)
  },
  hum: (it) => (it.sits > it.n / 2 ? (it.wings.hum ?? null) : null),
  step(it, w, dt) {
    it.scared = Math.max(0, it.scared - dt)
    it.bell = Math.max(0, it.bell - dt)
    it.called = Math.max(0, it.called - dt)
    if (beat(it, w, 6)) decide(it, w)
    if (it.place && !follow(it, w)) decide(it, w)
    it.sits = 0
    for (let n = 0; n < it.n; n++) {
      if (it.state[n] === sitting) perch(it, w, n)
      else if (it.state[n]) travel(it, w, n, dt)
      else if (it.place && !it.scared && (it.wait[n] -= dt) <= 0) arrive(it, w, n)
      if (it.state[n] === sitting) it.sits++
    }
    middle(it)
    bear(it, dt)
    cover(it, dt)
    tell(it, w)
    chatter(it, w)
  },
  light: (it) =>
    it.shine > 0 && it.sits > 0 && !it.dimmed && { x: it.x, y: it.y, radius: it.shine, by: 'flock' },
  paint(it, b, w) {
    if (!before(it, w)) show(it, b, w)
    if (it.shine > 0 && it.sits && !it.dimmed) emit(b.ctx, it.x, it.y, it.shine, it.color, 0.7)
  },
  near(it, b, w) {
    if (before(it, w)) show(it, b, w)
    else if (it.crowned) one(it, b, w, it.n - 1)
  },
  // The lamp they sit on shines no further than their coat lets it.
  shade(it, lights, { ox, oy }) {
    if (!it.covers || !it.place) return
    for (const lamp of lights) {
      if (Math.hypot(lamp.x + ox - it.place.x, lamp.y + oy - it.place.y) > 14) continue
      lamp.radius *= 1 - 0.8 * it.cover
      lamp.power *= 1 - 0.8 * it.cover
    }
  },
})

// What she has on her head is painted before her, and so is whoever sits on it.
const before = (it, w) => !!w.carried && it.place?.it === w.carried

function middle(it) {
  let x = 0
  let y = 0
  let all = 0
  for (let n = 0; n < it.n; n++) {
    if (it.state[n] !== sitting && it.state[n] !== coming) continue
    x += it.atX[n]
    y += it.atY[n]
    all++
  }
  it.x = all ? x / all : it.homeX
  it.y = all ? y / all : it.homeY
}

// What keeps them where they are, by the name of the reason or a rule of the land's own.
const reasons = {
  quiet: (it, w) => w.quiet === 1 && !w.carried,
  calm: () => true,
}

function decide(it, w) {
  const h = w.hero
  const threat = !it.bold && it.gap < it.shy && hasty(h) && it.place?.it !== h
  if (threat || (!it.bold && thrown(it, w))) scatter(it, w)
  it.dimmed = fireNear(it, w)
  let place = null
  if (!it.scared) {
    if (it.called > 0) place = it.calledTo
    else if (holdsOn(it, w)) place = goalOf(it, w)
    it.settled = !place
    place ??= homeOf(it)
  }
  if (same(place, it.place)) return
  const flown = it.place
  uncover(it)
  it.place = place
  it.crowned = false
  if (!place) return leave(it, w, flown)
  it.way = wayTo(it, w, place)
  mood(it, 'coming')
  for (let n = 0; n < it.n; n++) {
    if (it.state[n] === gone) it.wait[n] = n * it.each
    else {
      if (it.state[n] === sitting && n % 4 === 0) rise(it, w, n)
      it.state[n] = coming
      it.leg[n] = 0
      choose(it, w, n)
    }
  }
}

const holdsOn = (it, w) => (typeof it.keep === 'function' ? it.keep(it, w) : reasons[it.keep](it, w))

const same = (a, b) =>
  a === b ||
  (!!a && !!b && a.it === b.it && (a.it ? true : Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 2))

const loud = (other) => Math.abs(other.vx ?? 0) + Math.abs(other.vy ?? 0) > 60

/** Whether something flies through the middle of them. */
const thrown = (it, w) =>
  it.sits > 0 &&
  w.awake.some(
    (other) =>
      other.what &&
      other !== w.carried &&
      !other.under &&
      loud(other) &&
      Math.hypot(other.x - it.x, other.y - it.y) < 44,
  )

// Small lights do not shine beside a fire of hers.
const fireNear = (it, w) =>
  it.art === 'light' &&
  w.lights.some((light) => light.hot && Math.hypot(light.x - it.x, light.y - it.y) < 80)

function scatter(it, w) {
  if (!it.scared && it.sits) w.noise(it.wings.takes ?? 'wings', it.x, it.y)
  it.scared = it.timid
  uncover(it)
  const flown = it.place
  it.place = null
  it.crowned = false
  leave(it, w, flown)
}

// Everybody at once.
function leave(it, w, from) {
  mood(it, 'leaving')
  for (let n = 0; n < it.n; n++) {
    if (it.state[n] === gone) continue
    if (it.state[n] === sitting && n % 3 === 0) rise(it, w, n)
    it.state[n] = leaving
    it.wait[n] = 1.5
    const way = from && it.atX[n] < from.x ? -1 : 1
    it.seatX[n] = it.atX[n] + way * (60 + ((n * 37) % 90))
    it.seatY[n] = it.atY[n] - 130 - ((n * 53) % 70)
  }
}

const rise = (it, w, n) =>
  it.wings.takes === 'wings' &&
  w.puff({ x: it.atX[n], y: it.atY[n] - 3, count: 1, colors: ['#c5b6b1'], spread: 12, vy: -10 })

// Out of sight, until it comes down in a bow from above.
function arrive(it, w, n) {
  it.state[n] = coming
  it.leg[n] = 0
  choose(it, w, n)
  const side = n % 2 ? 1 : -1
  it.atX[n] = it.seatX[n] + side * (70 + ((n * 41) % 60))
  it.atY[n] = it.seatY[n] - 120 - ((n * 29) % 50)
  it.goX[n] = -side * 60
  it.goY[n] = 60
}

function sit(it, w, n) {
  choose(it, w, n)
  it.atX[n] = it.seatX[n]
  it.atY[n] = it.seatY[n]
  it.state[n] = sitting
  it.flips[n] = (n * 7) % 3 ? 1 : -1
}

// Sitting is moving along with whatever one sits on.
function perch(it, w, n) {
  const { place } = it
  if (it.rest === 'cloud') return void travel(it, w, n, 1 / 120)
  if (place.it) {
    const dx = place.x - (it.lastX ?? place.x)
    const dy = place.y - (it.lastY ?? place.y)
    if (dx || dy) {
      it.seatX[n] += dx
      it.seatY[n] += dy
    }
  }
  if (place.on && it.rest === 'row' && !(it.crowned && n === it.n - 1))
    it.seatY[n] = perchAt(w, Math.round(it.seatX[n]), it.seatY[n], place.on) ?? it.seatY[n]
  it.atX[n] = it.seatX[n]
  it.atY[n] = it.seatY[n]
}

function travel(it, w, n, dt) {
  let x = it.seatX[n]
  let y = it.seatY[n]
  const comes = it.state[n] === coming || it.state[n] === sitting
  const corner = comes && it.way[it.leg[n]]
  if (corner) {
    x = corner.x + ((n * 13) % 17) - 8
    y = corner.y + ((n * 7) % 17) - 8
    if (Math.hypot(x - it.atX[n], y - it.atY[n]) < 22) it.leg[n]++
  } else if (comes) {
    if (it.rest === 'cloud') hover(it, w, n)
    else if (it.place.it || it.place.on) choose(it, w, n)
    x = it.seatX[n]
    y = it.seatY[n]
  }
  const dx = x - it.atX[n]
  const dy = y - it.atY[n]
  const far = Math.hypot(dx, dy) || 1
  // Whoever runs off with what they are after is still caught up with.
  const speed = it.speed + it.haste
  const pace = corner || !comes ? speed : Math.min(speed, it.haste + 24 + far * 4)
  const turn = Math.min(1, dt * (4 + 120 / far))
  // Nobody flies as straight as a ruler.
  const sway = w.reduced || far < 20 ? 0 : Math.sin(it.clock * 5 + n * 1.9) * 0.45
  it.goX[n] += ((dx / far - (dy / far) * sway) * pace - it.goX[n]) * turn
  it.goY[n] += ((dy / far + (dx / far) * sway) * pace - it.goY[n]) * turn
  it.atX[n] += it.goX[n] * dt
  it.atY[n] += it.goY[n] * dt
  if (Math.abs(it.goX[n]) > 6) it.flips[n] = it.goX[n] < 0 ? -1 : 1
  if (comes) {
    if (!corner && far < (it.rest === 'cloud' ? 40 : 3)) it.state[n] = sitting
  } else if ((it.wait[n] -= dt) <= 0) {
    it.state[n] = gone
    it.wait[n] = n * it.each
  }
}

// Birds weigh something. It rests on what they sit on, where they sit on it.
function bear(it, dt) {
  const { place } = it
  const moved = place?.it
    ? Math.hypot(place.x - (it.lastX ?? place.x), place.y - (it.lastY ?? place.y))
    : 0
  it.haste += (Math.min(400, moved / dt) - it.haste) * Math.min(1, dt * 6)
  it.lastX = place?.x
  it.lastY = place?.y
  it.under = (it.sits > 0 && place?.on) || null
  it.weight = it.sits * it.weighs
}

function cover(it, dt) {
  const lamp = it.dims && it.goal === 'lamp' && it.place?.it
  if (!lamp) return
  const goal = Math.min(1, it.sits / (it.n * 0.7))
  it.cover += Math.max(-dt * 2, Math.min(dt * 2, goal - it.cover))
  it.covers = lamp
  lamp.cover = it.cover
}
function uncover(it) {
  if (it.covers) it.covers.cover = 0
  it.covers = null
  it.cover = 0
}

function tell(it, w) {
  if (it.sits === it.n && it.mood === 'coming') mood(it, 'sitting')
  if (!it.sits && it.mood === 'leaving' && !it.place && it.state.every((one) => one === gone))
    mood(it, 'gone')
  if (!it.sets) return
  const all = !it.settled && it.sits === it.n
  if (all !== !!w.on(it.land, it.sets)) w.set(it.land, it.sets, all)
}

// One of them says something now and then, or moves up a little.
function chatter(it, w) {
  if (it.hushed > 0 || !it.sits || w.ticks % 60 || luck(it) > 0.16) return
  const n = Math.floor(luck(it) * it.n)
  if (it.state[n] !== sitting) return
  if (it.wings.says) w.noise(it.wings.says, it.atX[n], it.atY[n], { quiet: true })
  if (it.rest === 'row') it.flips[n] *= -1
}

function show(it, b, w) {
  if (it.rest === 'coat' && it.cover > 0.2) fur(it, b)
  for (let n = 0; n < it.n; n++) if (!(it.crowned && n === it.n - 1)) one(it, b, w, n)
}

// So many wings are a dark ball with a rim of gold.
function fur(it, b) {
  const { x, y } = it.place
  const r = Math.round((Math.sqrt(it.n) * (it.spread ?? 1.7) - 1) * Math.min(1, it.sits / (it.n * 0.7)))
  if (r < 2) return
  const d = sided(b, x, y, 1)
  blob(d, '#efa855', 0, 0, r + 1)
  blob(d, '#3a2438', 0, 0, r)
}

function one(it, b, w, n) {
  if (it.state[n] === gone) return
  it.wings.draw(it, b, w, n, it.atX[n], it.atY[n] - lifts(it, w, n), it.flips[n], frameOf(it, w, n))
}

// Something was done: they look up one after the other, and each gives a small hop.
function lifts(it, w, n) {
  if (it.state[n] !== sitting || it.rest !== 'row' || !it.awe || w.reduced) return 0
  const u = (1.5 - it.awe - n * 0.05) / 0.24
  return u > 0 && u < 1 ? Math.round(3 * Math.sin(u * Math.PI)) : 0
}

function frameOf(it, w, n) {
  if (it.state[n] !== sitting || it.rest === 'cloud') return 'fly'
  if (it.awe > 0) return 'up'
  if (it.rest !== 'row') return breathes(it, w, n) ? 'shut' : 'sit'
  if (it.dreams || it.hushed > 0 || w.reduced) return 'sit'
  const u = (it.clock * 0.9 + n * 1.37) % 5
  return u < 0.18 || (u > 0.34 && u < 0.5) ? 'peck' : u > 3 && u < 3.7 ? 'up' : 'sit'
}

// Whoever sits quietly with them sees one slow wave go through all the wings.
function breathes(it, w, n) {
  if (w.reduced || w.quiet < 1 || it.gap > 260) return false
  const u = (((it.clock * 0.35 - (it.seatX[n] - it.place.x) * 0.02) % 1) + 1) % 1
  return u < 0.3
}

const reasonFor = (goal) => (goal === 'her' ? 'quiet' : 'calm')

/**
 * A flock of `n`, all in one. `art` is 'finch', 'sparrow', 'starling', 'swallow', 'gull', 'paper', 'moth',
 * 'mite' (small), 'hawkmoth' (large), 'bee' or 'light'.
 *
 * - `goal` what draws them: 'her', 'lamp', the id of a thing, `[dx, dy]` from home, or `(it, w) => place`
 *   with `{ x, y, on, it }` (`on` carries them, `it` moves them along)
 * - `near` how far away it may be: from home for her, from the flock for everything else
 * - `keep` why they stay: 'quiet' while she sits still with empty hands, 'calm' while nothing startles
 *   them, or `(it, w) => bool`
 * - `rest` how they sit: 'row' side by side, 'coat' all over a lamp, 'mark' flat on a wall in the shape of a
 *   moth, 'cloud' in the air
 * - `home` true or `[dx, dy]`: they sit there between times. Without it they come from out of sight
 * - `each` seconds from one to the next, `timid` how long a fright lasts, `bold` for those who know none
 * - `dims` darkens the lamp they sit on, for the eye and for the rules
 * - `ways` corners `[dx, dy]` they may turn at, if they must not fly through walls
 * - `sets` a signal that is on while every one of them sits at the goal; `it.sits` says how many do
 * - `weighs` the weight of one, for whatever they sit on; `lure` how near a carried lantern must pass
 *
 * @param {Record<string, any>} [options]
 */
export const flock = ({ art = 'finch', n = 8, goal = null, near, ...options } = {}) => ({
  kind,
  free: true,
  w: 40,
  h: 20,
  art,
  n,
  goal,
  near: near ?? (goal === 'lamp' ? 230 : 160),
  lure: 230,
  keep: reasonFor(goal),
  each: goal === 'lamp' ? 0.02 : 0.4,
  timid: 3,
  bold: goal === 'lamp',
  shy: goal === 'her' ? 0 : 60,
  dims: goal === 'lamp',
  speed: wings[art].speed,
  weighs: wings[art].weighs,
  shine: wings[art].shine ?? 0,
  color: 0xdff2d2,
  home: goal !== 'her',
  ...options,
})
