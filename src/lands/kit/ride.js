import { floorAt } from '../../atlas.js'
import { fits, footingAt, stature } from './body.js'
import { size, topOf } from './tiles.js'
import { entrust, release } from './parts/loads.js'
import { track, trailAt, footAt } from './parts/ride-path.js'
import { lined } from './parts/ride-way.js'

// A ride is a thing in the world that carries her along a line, through the
// space in between. It always waits where it was left and comes when called.
//
// Every line is written as the places her feet could stand: from the floor at
// one end to the floor at the other. What hangs, floats or flies draws its rope
// above that line by itself.
const hop = 0.3

function endOf(w, { x, y, trail }) {
  x = Math.round(x)
  if (trail !== undefined) return { x, y: Math.round(floorAt(x, trail)), trail }
  return { x, y: footAt(w, x, Math.round(y)) ?? Math.round(y) }
}

function plan(it, w) {
  const home = { x: it.homeX, y: it.homeY }
  const from = endOf(w, it.from ?? home)
  // Squares are counted from the square the ride was put in, not from its painted floor.
  const base = it.from || it.row === undefined ? from : { x: it.homeX, y: topOf(it.row + 1) }
  const place = (p) =>
    Array.isArray(p)
      ? { x: base.x + p[0] * size, y: base.y + p[1] * size, bend: p[2] && p[2] * size }
      : p.trail !== undefined
        ? { x: p.x, y: floorAt(p.x, p.trail), trail: p.trail }
        : p
  const listed = Array.isArray(it.to) && typeof it.to[0] !== 'number' ? it.to : [it.to]
  const points = listed.map(place)
  const to = endOf(w, points.pop())
  return { ends: [from, to], points: [from, ...points, to], place }
}

/** Long rides grow fast: a short one takes about two seconds, two thousand pixels about five. */
const topSpeed = (length) => Math.max(120, Math.min(620, (1.22 * length) / (1.3 + length / 520)))

/**
 * Makes a ride out of a drawing and a few habits. Use it for a vehicle of your own:
 *
 *   const sled = ride({ w: 40, h: 20, word: 'Sled', stance: 'sit', paint(it, b, w, t) { ... } })
 *   things: { a: sled({ to: [[12, 4], [30, 9]] }) }
 *
 * The drawing stands with the middle of its foot at `it.x, it.y`. While it runs, `it.v` is its
 * speed, `it.way` 1 or -1, `it.travel` every pixel it has gone, `it.tx, it.ty` the direction of
 * the line, `it.trip` her journey or null, `it.jolt` counts down after a knock.
 *
 * @param {{
 *   w: number, h: number, word?: string | Function, call?: string, stance?: string,
 *   seat?: { x?: number, y: number }, deck?: { half: number, up: number },
 *   brisk?: number, pull?: number, sag?: number | Function, bore?: { w: number, h: number, x?: number, open?: boolean } | null,
 *   oneway?: boolean, twin?: boolean, bare?: boolean, up?: string, clings?: boolean, rooted?: boolean, hidden?: boolean, layer?: number,
 *   cable?: number, run?: string | Function, stuck?: Function, stride?: number, toot?: string, ring?: string,
 *   start?: Function, step?: Function, aboard?: Function, pace?: Function, depart?: Function,
 *   arrive?: Function, lay?: Function, paint?: Function, near?: Function, light?: Function,
 *   track?: Function, live?: Function, front?: Function, post?: Function,
 * }} art
 * - `word` and `call` what the use button says when it is here and when it is away
 * - `seat` where her feet are in it, `stance` how she holds herself
 * - `deck` a floor that crates and others may ride on: half its width, height over the line
 * - `brisk` how fast compared to others, `pull` how much a slope matters
 * - `bore` how wide and high the way is that it cuts through rock; null when it never does;
 *   with `open` there is no trapdoor in the floor above it; `bare` without timber
 * - `sag` how far the line hangs through in pixels, below 0 it is an arch; may be `(points) => pixels`
 * - `oneway` runs only from the first end to the second; `clings` jumping does not let go
 *   (`up` is the word for climbing it again), `twin` a counterweight runs the other way
 * - `cable` how high above the line its rope runs, for the bells that hang from it
 * - `rooted` nothing moves but her, so it is always at both ends (a pole)
 * - `hidden` she cannot be seen while it runs
 * - `run` a sound made every `stride` pixels (or `(it) => sound`), `toot` what E calls out on the way,
 *   `ring` the call
 * - `stuck(it, w)` true while it cannot run: a boat without water
 * - `aboard(it, w, h, input, dt)` every step she rides, `pace(it, w, h, input)` a factor on the speed
 * - `lay(it, w, points)` changes the line, `track(b, it, from, to, w)` draws what lies along it once
 * - `live(it, b, w, t)` draws what moves along it, `front(b, it, from, to, w)` what covers the vehicle
 * - `post(b, end, it, w, t)` draws what stands at an end
 *
 * Every ride made this way takes these options:
 * - `to` where it goes: `[squares right, squares down]`, or a list of such points (a third number
 *   rounds the corner by so many squares), `{ x, y }` in world pixels or `{ trail, x }` on an old trail
 * - `from` where it starts, when that is not where the thing stands: `{ x, y }` or `{ trail, x }`
 * - `far` true when it waits at the other end at first
 * - `when` signals it waits for; until then it is stuck
 * - `halfway` a ledge on the way, `[squares right, squares down]`: it slows there the first time, a lamp
 *   lights, and a jump carries her over. From there she can call it again
 * - `sets` a signal that stays on once she has ridden from one end to the other
 * - `bore` false draws no tunnel, `(x, y) => bool` says where there is rock
 * - `speed` a factor on its speed
 */
export function ride(art) {
  const kind = {
    always: true,
    layer: art.layer ?? 0,
    start: (it, w) => start(art, it, w),
    step: (it, w, dt) => step(art, it, w, dt),
    box(it) {
      if (!art.deck || it.shed > 0) return null
      const x = Math.round(it.x)
      const top = Math.round(it.y) - art.deck.up
      return { left: x - art.deck.half, right: x + art.deck.half, top, bottom: top + 4, ledge: true }
    },
    light: art.light,
    paint: art.paint && ((it, b, w, t) => drawn(it, w, () => art.paint(it, b, w, t))),
    near: art.near && ((it, b, w, t) => drawn(it, w, () => art.near(it, b, w, t))),
  }
  return (options) => ({ kind, w: art.w, h: art.h, ...options })
}

function start(art, it, w) {
  for (const part of it.parts ?? []) w.remove(part)
  untie(it, w)
  const { ends, points, place } = plan(it, w)
  it.art = art
  it.ends = ends
  const way = art.lay?.(it, w, points) ?? points
  it.line = track(way, it.sag ?? (typeof art.sag === 'function' ? art.sag(way) : art.sag))
  const { line } = it
  ends[0].s = 0
  ends[1].s = line.length
  const listed = it.halfway === undefined ? [] : [it.halfway]
  it.halts = listed.map(place).map((p) => {
    const end = endOf(w, p)
    return { ...end, s: line.near(p.x, p.y), id: it.id + ':halfway' }
  })
  it.fast = topSpeed(line.length) * (art.brisk ?? 1) * (it.speed ?? 1)
  it.s = it.far ? line.length : 0
  it.way = it.far ? -1 : 1
  it.v = it.travel = it.jolt = it.shed = it.dx = it.dy = it.away = it.beat = 0
  it.trip = null
  it.bound = null
  settle(it)
  widen(it.land, line)
  const middle = { x: (line.left + line.right) / 2, y: line.bottom, ride: it, free: true }
  const area = { w: line.right - line.left + 200, h: line.bottom - line.top + 200 }
  const { back, front } = lined(art, it, w)
  it.parts = [w.add(it.land, { kind: back, ...middle, ...area })]
  if (front) it.parts.push(w.add(it.land, { kind: front, ...middle, ...area }))
  for (const [which, end] of [...ends, ...it.halts].entries()) {
    const { x, y, s } = end
    it.parts.push(
      w.add(it.land, { kind: stop, x, y, s, w: Math.max(28, art.w), h: 40, ride: it, which }),
    )
  }
  art.start?.(it, w)
}

// A land wakes for its rides too, however far they reach.
function widen(land, line) {
  const a = (land.around ??= { left: land.left, top: land.top, right: land.right, bottom: land.bottom })
  a.left = Math.min(a.left, line.left)
  a.right = Math.max(a.right, line.right)
  a.top = Math.min(a.top, line.top)
  a.bottom = Math.max(a.bottom, line.bottom)
}

// Puts the vehicle where the line says. Its load comes along.
function settle(it, w) {
  const at = it.line.at(it.s)
  it.tx = at.tx
  it.ty = at.ty
  const x = at.x + it.dx
  const y = at.y + it.dy
  if (w) return w.glide(it, x, y)
  it.x = x
  it.y = y
}

const farEnd = (it) => (it.s > it.line.length / 2 ? 1 : 0)
const waits = (it, s) => it.art.rooted || (!it.trip && it.bound === null && Math.abs(it.s - s) < 1)
const stuck = (it, w) => !w.meets(it) || !!it.art.stuck?.(it, w)

// Empty, it runs to a place on its line by itself.
function send(it, s) {
  if (!it.trip && !it.art.rooted) it.bound = s
}

/** Sends an empty ride to one of its ends, 0 or 1. It comes in under two seconds. */
export const summon = (it, which) => send(it, which * it.line.length)

function step(art, it, w, dt) {
  it.jolt = Math.max(0, it.jolt - dt)
  it.shed = Math.max(0, it.shed - dt)
  it.away += dt
  // Whatever took her out of it, it rolls on to the nearest end by itself.
  if (it.trip && w.hero.ride !== it.trip) {
    it.trip = null
    summon(it, farEnd(it))
  }
  if (it.bound !== null) {
    it.way = Math.sign(it.bound - it.s) || it.way
    const hurry = it.hurry ? it.fast : Math.max(it.fast, it.line.length / 1.5)
    if (advance(it, dt, hurry, hurry * 3, it.bound)) {
      it.bound = null
      it.hurry = false
      it.v = 0
      it.jolt = 0.25
      // Ready to go where there is still some way left.
      if (it.s < 1 || it.s > it.line.length - 1) it.way = it.s < 1 ? 1 : -1
      art.arrive?.(it, w, null)
      w.noise('settle', it.x, it.y)
    }
    clatter(art, it, w)
    // She landed on it again, or stood on it when it left, and it is getting tight.
    const held = w.hero.ground === it
    if (!settle(it, w) && held) board(it, w, w.hero, null)
  } else if (!it.trip) {
    if (art.oneway && it.s > 0 && it.away > 1.5 && !art.rooted) summon(it, 0)
    else settle(it, w)
  }
  if (art.deck) {
    const moving = it.bound !== null || it.trip?.phase === 'go'
    if (moving && !it.straps) tie(it, w)
    else if (!moving && it.straps) untie(it, w)
  }
  art.step?.(it, w, dt)
}

// The way goes through rock, where a load would be pushed out of its seat.
// So everything on the floor is tied down for as long as the ride moves.
const strap = { seat: ({ ride, dx, dy }) => [Math.round(ride.x) + dx, Math.round(ride.y) + dy] }

function tie(it, w) {
  it.straps = w.awake
    .filter((one) => one.weight !== undefined && one !== it && w.rests(one, it))
    .map((one) => {
      const dx = one.x - Math.round(it.x)
      const dy = one.y - Math.round(it.y)
      const holder = { kind: strap, land: it.land, ride: it, dx, dy, has: null }
      entrust(w, one, holder)
      return holder
    })
}

function untie(it, w) {
  for (const holder of it.straps ?? []) {
    const one = holder.has
    if (!one) continue
    ;[one.x, one.y] = strap.seat(holder)
    release(w, one)
  }
  it.straps = null
}

// One step along the line: gather speed, and slow into the stop. True once it is there.
function advance(it, dt, top, push, goal = it.way > 0 ? it.line.length : 0) {
  const left = Math.abs(goal - it.s)
  const brake = Math.max(300, top * 2.6)
  const limit = Math.min(top, Math.sqrt(2 * brake * left) + 14)
  it.v = it.v < limit ? Math.min(limit, it.v + push * dt) : Math.max(limit, it.v - brake * 1.3 * dt)
  const gone = Math.min(left, it.v * dt)
  it.s += it.way * gone
  it.travel += it.way * gone
  return left - gone < 0.4
}

function clatter(art, it, w) {
  if (!art.run) return
  const beat = Math.floor(it.travel / (art.stride ?? 40))
  if (beat === it.beat) return
  it.beat = beat
  const sound = typeof art.run === 'function' ? art.run(it) : art.run
  w.noise(sound, it.x, it.y, { speed: Math.min(1, it.v / it.fast) })
}

/** Puts her into a ride at one of its stops: 0 and 1 are its ends. Null means where it is right now. */
export function board(it, w, h, which) {
  const { art } = it
  if (which === 0 || which === 1) it.way = which ? -1 : 1
  if (art.rooted) it.s = stopsOf(it)[which].s
  it.bound = null
  it.v = which === null ? it.v : 0
  const load = loadOf(it, w)
  const trip = {
    land: it.land.id,
    stance: art.stance ?? 'stand',
    hidden: false,
    ride: it,
    from: which,
    phase: 'in',
    spent: 0,
    x: h.x,
    y: h.y,
    // A crate has the better seat: she stands at the other side of the floor.
    aside: load ? (load.x < it.x ? 1 : -1) * (art.deck.half - 8) : 0,
    rewound: h.rewound,
    keys: null,
    will: 0,
    step: (hero, input, dt) => travel(it, w, hero, input, dt),
  }
  Object.assign(h, { ride: trip, ground: null, hold: null, low: false, swimming: false })
  h.vx = h.vy = h.buffer = h.sit = h.coyote = 0
  // Being wound back leads here and no farther.
  h.trail = [{ x: h.x, y: h.y, dir: h.dir, steady: true, turned: h.turned }]
  it.trip = trip
  return 'ride'
}

const loadOf = (it, w) => it.straps?.[0]?.has ?? (it.art.deck && w.awake.find((one) => one.under === it))
const stopsOf = (it) => [...it.ends, ...it.halts]

function seatOf(it, trip) {
  const { seat } = it.art
  return [
    it.x + (seat?.x ?? 0) * it.way + trip.aside,
    it.y - (seat?.y ?? 0) + trip.aside * it.ty * it.tx,
  ]
}

function travel(it, w, h, input, dt) {
  const { art } = it
  const trip = h.ride
  if (h.rewound !== trip.rewound) return wound(it, w, h, trip)
  if (h.trail.length > 200) h.trail = h.trail.filter((_, i) => i < 4 || i % 2)
  trip.spent += dt
  h.lastFloor = h.y - 1
  if (trip.phase === 'in') {
    settle(it, w)
    const [x, y] = seatOf(it, trip)
    if (!leap(h, trip, x, y)) return
    trip.phase = 'go'
    trip.spent = 0
    trip.stance = art.stance ?? 'stand'
    trip.hidden = !!art.hidden
    it.jolt = 0.2
    h.dir = Math.sign(it.tx * it.way) || h.dir
    art.depart?.(it, w, h)
    return
  }
  if (trip.phase === 'out') {
    if (!leap(h, trip, trip.spot.x, trip.spot.y)) return
    return finish(w, h, trip)
  }
  const there = go(it, w, h, trip, input, dt)
  ;[h.x, h.y] = seatOf(it, trip)
  h.vx = it.tx * it.way * it.v
  h.vy = it.ty * it.way * it.v
  if (Math.abs(it.tx) > 0.2 && it.v > 20) h.dir = Math.sign(it.tx * it.way)
  art.aboard?.(it, w, h, input, dt)
  if (input.use) toot(it, w)
  if (there) return getOut(it, w, h, trip)
  if (input.jump) letGo(it, w, h)
}

// From one footing to the next in a small arc.
function leap(h, trip, x, y) {
  const u = Math.min(1, trip.spent / hop)
  const rise = Math.max(8, Math.min(30, 10 + (trip.y - y) * 0.2))
  h.x = trip.x + (x - trip.x) * u
  h.y = trip.y + (y - trip.y) * u - rise * 4 * u * (1 - u)
  if (Math.abs(x - trip.x) > 4) h.dir = Math.sign(x - trip.x)
  h.vx = h.vy = 0
  return u === 1
}

// Which way she wants to go stays decided for as long as she holds the same keys,
// so a tunnel may turn without turning her back.
function will(it, trip, input) {
  const x = Number(!!input.right) - Number(!!input.left)
  const y = Number(!!input.down) - Number(!!input.up)
  const keys = x * 3 + y
  if (keys === trip.keys) return trip.will
  const first = trip.keys === null
  trip.keys = keys
  const { line, tx, ty } = it
  const dx = line.xs.at(-1) - line.xs[0]
  const dy = line.ys.at(-1) - line.ys[0]
  const steep = Math.abs(dy) > Math.abs(dx)
  let want = (Math.abs(tx) > 0.3 ? x * tx : 0) + (Math.abs(ty) > 0.6 || steep ? y * ty : 0)
  if (Math.abs(want) < 0.25) want = steep ? y * dy : x * dx
  trip.will = Math.sign(want)
  // Keys still held from the walk here do not send it straight back.
  if (first && trip.from < 2 && trip.will !== it.way) trip.will = 0
  return trip.will
}

function go(it, w, h, trip, input, dt) {
  const { art } = it
  const want = will(it, trip, input) * it.way
  if (want < 0 && !art.oneway) {
    it.v -= it.fast * 2.4 * dt
    if (it.v <= 0) {
      it.v = 0
      it.way = -it.way
    }
  }
  const slope = Math.max(-0.6, Math.min(1, it.ty * it.way))
  let top = it.fast * (want > 0 ? 1 : 0.6) * (1 + (art.pull ?? 0.35) * slope)
  top *= art.pace?.(it, w, h, input) ?? 1
  for (const halt of it.halts) {
    const far = (it.s - halt.s) * it.way
    if (w.found.has(halt.id)) continue
    if (far > 6) w.found.add(halt.id)
    else if (far > -50) top *= 0.4
  }
  const there = advance(it, dt, Math.max(30, top), it.fast * (want > 0 ? 2.1 : 1.3))
  settle(it, w)
  clatter(art, it, w)
  return there
}

function toot(it, w) {
  it.tooted = w.time
  if (it.art.toot) w.call(it.art.toot, it.x, it.y - it.h, it)
}

// The place beside the stop where she stands again: ahead of it if there is ground.
function groundBy(it, w, h, which) {
  const end = it.ends[which]
  const ahead =
    (it.art.w / 2 + 9) * (it.way * it.tx < -0.2 || (Math.abs(it.tx) <= 0.2 && h.dir < 0) ? -1 : 1)
  for (const dx of it.art.rooted ? [0, ahead, -ahead] : [ahead, -ahead, ahead * 1.6, -ahead * 1.6, 0]) {
    const x = Math.round(end.x + dx)
    if (end.trail !== undefined) {
      const y = Math.round(floorAt(x, end.trail))
      if (Math.abs(y - end.y) < 24) return { x, y, trail: end.trail }
      continue
    }
    const y = footAt(w, x, end.y, 20)
    if (y !== null && fits(w, h, x, y, stature)) return { x, y }
  }
  // Her side has not been read yet: she waits in her seat.
  return end.trail === undefined && !w.plane.landAt(end.x, end.y - 8) ? null : end
}

function getOut(it, w, h, trip) {
  const which = farEnd(it)
  const spot = groundBy(it, w, h, which)
  if (!spot) return
  it.v = 0
  it.jolt = 0.25
  it.brought = loadOf(it, w)
  it.art.arrive?.(it, w, h)
  w.noise('settle', it.x, it.y)
  if (it.sets && trip.from === 1 - which) w.set(it.land, it.sets, true, true)
  Object.assign(trip, { phase: 'out', spent: 0, x: h.x, y: h.y, spot, stance: 'stand', hidden: false })
}

function finish(w, h, { ride: it, spot }) {
  h.ride = it.trip = null
  it.away = 0
  h.x = spot.x
  h.y = h.lastFloor = spot.y
  h.vx = h.vy = 0
  h.low = false
  h.landing = 0.08
  h.trail = []
  // Left at a halfway, it runs on to where it was going.
  if (spot.halfway) roll(it)
  if (spot.trail !== undefined) w.arrived = { trail: spot.trail }
  else h.ground = footingAt(w, h, h.x, h.y)
}

function roll(it) {
  it.hurry = true
  summon(it, it.way > 0 ? 1 : 0)
}

// She was wound back along her way: the ride went with her, and she stands where she got in.
function wound(it, w, h, trip) {
  const which = it.line.near(h.x, h.y) > it.line.length / 2 ? 1 : 0
  if (!it.art.rooted) it.s = it.ends[which].s
  it.v = 0
  settle(it, w)
  const spot = groundBy(it, w, h, which) ?? it.ends[which]
  finish(w, h, { ride: it, spot })
}

// Lets go where there is room to fall, or over to a halfway that is close.
// Everywhere else the vehicle only knocks.
function letGo(it, w, h) {
  const { trip } = it
  const x = Math.round(h.x)
  const y = Math.round(h.y)
  const halt = it.halts.find((one) => Math.hypot(one.x - x, one.y - y) < 110)
  if (halt) {
    const spot = { ...halt, halfway: true }
    Object.assign(trip, { phase: 'out', spent: 0, x: h.x, y: h.y, spot, stance: 'stand', hidden: false })
    return
  }
  const inside = w.plane.landAt(x, y - 8)
  const below = inside ? null : trailAt(x, y - 4)
  h.low = false
  if (it.art.clings || !(inside ? fits(w, h, x, y, stature) : below)) {
    it.jolt = 0.25
    w.noise('knock', it.x, it.y)
    return
  }
  h.ride = it.trip = null
  h.vx *= 0.7
  h.vy = -250
  h.flung = true
  h.grip = 0.3
  h.trail = []
  it.shed = 0.7
  roll(it)
  if (below) w.arrived = { trail: below.trail }
}

// While she is wound back, her ride is wound back with her.
function drawn(it, w, paint) {
  if (!w.rewinding || !it.trip) return paint()
  const { x, y, tx, ty } = it
  const at = it.line.at(it.line.near(w.hero.x, w.hero.y))
  Object.assign(it, at)
  paint()
  Object.assign(it, { x, y, tx, ty })
}

// Some of those that only run down can be climbed again: always, or once a signal is on.
const climbable = (it, w) => it.back === true || (it.back !== undefined && w.meets(it, it.back))

// Both ends and every halfway answer: the ride itself when it is there, or the call for it.
const stop = {
  layer: -1,
  reach: 12,
  prompt(end, w) {
    const { ride: it, which, s } = end
    const { art } = it
    if (art.oneway && which === 1) return climbable(it, w) ? art.up : null
    if (stuck(it, w)) return 'Stuck'
    if (waits(it, s)) return typeof art.word === 'function' ? art.word(it, which) : (art.word ?? 'Ride')
    return it.trip || it.bound === s ? null : (art.call ?? 'Call')
  },
  // What she has just put in rides with her. What came along is there to be taken out.
  first(end, w) {
    const { ride: it, s } = end
    const load = waits(it, s) && loadOf(it, w)
    if (!load) return 0
    return load === it.brought ? -20 : 40
  },
  // With something on her head she gets in all the same.
  wants: (end, w) => stop.prompt(end, w),
  use(end, w, h) {
    const { ride: it, which, s } = end
    if (stuck(it, w)) {
      it.jolt = 0.3
      w.noise('knock', end.x, end.y)
      return 'locked'
    }
    if (waits(it, s)) return board(it, w, h, which)
    end.rung = w.time
    w.call(it.art.ring ?? 'bell', end.x, end.y - 30, end, 200)
    send(it, s)
    return 'operate'
  },
  // Anybody's whistle fetches it as well.
  hear(end, w, { name }) {
    const { ride: it, s } = end
    if (name === 'whistle' && !stuck(it, w) && !waits(it, s) && it.bound === null) send(it, s)
  },
  paint(end, b, w, t) {
    if (end.which < 2) end.ride.art.post?.(b, end, end.ride, w, t)
  },
}
