import { clearTo } from '../../kit/gear/aim.js'
import { equipped } from '../../../game/inventory.js'
import { ink } from '../../../art/brush.js'
import { chain } from '../../kit/parts/rides/art.js'
import { done } from '../../kit/parts/finds/done.js'
import { fits, stature } from '../../kit/body.js'
import { footAt } from '../../kit/parts/rides/path.js'
import { channelOf, tune } from '../channels.js'
import { xOf, yOf } from '../places.js'
import { programmes } from '../rooms/programmed.js'
import { prompts } from '../../words.js'
import { marker } from '../../../interiors/trail.js'

// The piece of the moon hangs from two wheels on the rail of its store, and the way out to the open roof leads
// through four walls, each of which belongs to one programme. As soon as she sits on it, it rolls until a wall is in
// its way and leans against that. What helps is a pull at the cord: a different programme, a different wall.
const R = Math.round
const [half, tall] = [40, 80]
const [cruise, push] = [62, 90]
const [floorRow, railUp] = [16, 136]
const foot = yOf(floorRow)
const rail = foot - railUp
export const cradle = xOf(113)
const iron = ['#3a3656', '#7d7497', '#d9d3e6']
/** The cords, between the walls and past the last one. */
export const cords = [106, 100, 94, 88, 82]
const inReach = 30

export const moonOf = (land) => land.things.find((one) => one.name === 'big')

/** Where the piece lies until it has found its way out: in the cradle, or wherever it was left on its rail. */
export function lies(land, w) {
  const moon = moonOf(land)
  if (moon.trip || moon.done) return
  moon.x = w.on(land, 'rail') ? moon.homeX : (land.state.moonAt ?? cradle)
}

/** Whether a wall of a channel would come down right through the piece. */
export function jams(land, w, channel) {
  const moon = moonOf(land)
  if (moon.trip || moon.done || w.on(land, 'rail')) return false
  const name = programmes[channel - 1]
  const [from, to] = [R(moon.x) - half + 2, R(moon.x) + half - 2]
  for (let x = from; x <= to; x += 6)
    if (name && w.plane.filled(x, foot - 60, foot - 40, false, name)) return true
  return false
}

const next = (land, w) => {
  const { knob, slip } = land.state
  return channelOf({ knob: (knob % (w.on(land, 'fifth') ? 5 : 4)) + 1, slip })
}

const blocked = (land, w, x) =>
  w.plane.filled(R(x) - half - 1, foot - 60, foot - 40) ||
  w.plane.filled(R(x) - half - 1, foot - 90, foot - 80)

function pull(it, w) {
  const { land } = it
  it.tug = 1
  if (jams(land, w, next(land, w))) {
    // The wall would come where the piece is. The cord only trembles.
    moonOf(land).jolt = 0.2
    w.noise('chain', it.x, it.y)
    return 'locked'
  }
  if (!tune(land, w)) return 'operate'
  w.call('bell', it.x, rail, it, 160)
  return 'operate'
}

const cordKind = {
  reach: 14,
  layer: -4,
  start(it) {
    it.tug = 0
  },
  // Beside the way home it does not push itself forward.
  prompt: (it, w) =>
    w.on(it.land, 'rail') && Math.abs(moonOf(it.land).x - it.x) < 2 * half ? null : 'Pull',
  use: pull,
  touchedBy: { bobbin: true, key: true },
  step(it, w, dt) {
    it.tug = Math.max(0, it.tug - dt * 3)
  },
  paint(it, { d }) {
    const [x, y] = [R(it.x), R(it.y) - 40 + R(it.tug * 9)]
    d(ink, x - 4, rail - 5, 9, 15)
    d(iron[1], x - 3, rail - 4, 7, 13)
    d(iron[2], x - 3, rail - 4, 7, 1)
    for (let v = rail + 10; v < y; v += 6) {
      d('#fff3bb', x, v, 1, Math.min(4, y - v))
      d('#c98462', x + 1, v, 1, Math.min(4, y - v))
    }
    d(ink, x - 4, y - 1, 9, 12)
    d('#ffdc92', x - 3, y, 7, 4)
    d('#fff8e0', x - 3, y, 7, 1)
    d('#c57351', x - 2, y + 4, 5, 6)
    d('#fff3bb', x - 2, y + 4, 1, 6)
  },
}
/** A cord from the rail down to her hand. She reaches it from the floor and from the back of the piece. */
export const railCord = (options) => ({ kind: cordKind, w: 10, h: 44, ...options })

const kind = {
  always: true,
  layer: -5,
  reach: 14,
  first: () => 30,
  start(it) {
    it.trip = null
    it.thread = null
    it.v = it.bump = it.spent = 0
  },
  prompt: (it, w) => (it.trip || w.on(it.land, 'rail') || moonOf(it.land).trip ? null : prompts.sitOnIt),
  wants: () => null,
  use(it, w, h) {
    it.trip = { land: it.land.id, stance: 'stand', phase: 'in', spent: 0, x: h.x, y: h.y }
    Object.assign(it.trip, { step: (her, input, dt) => ride(it, w, her, input, dt) })
    it.trip.prompt = () => (near(it, h) && it.trip.phase === 'go' ? 'Pull' : null)
    Object.assign(h, { ride: it.trip, ground: null, hold: null, low: false, vx: 0, vy: 0, sit: 0 })
    w.noise('chain', it.x, it.y - tall)
    return 'ride'
  },
  step(it, w, dt) {
    const { land } = it
    const h = w.hero
    if (it.trip && h.ride !== it.trip) it.trip = null
    const { moonAt = cradle } = land.state
    // Whatever was left on the way finds its cradle again once she is elsewhere.
    if (!it.trip && moonAt !== cradle && (Math.abs(h.x - moonAt) > 760 || Math.abs(h.y - foot) > 500))
      land.state.moonAt = cradle
    // A wall that has come while it stood there does not hold it: it rolls on until it is clear.
    else if (!it.trip && it.v > 0) roll(it, w, dt, !insideWall(land, w))
    lies(land, w)
    const moon = moonOf(land)
    it.x = moon.x
    it.y = foot - 26
  },
  paint(it, b, w) {
    const moon = moonOf(it.land)
    if (moon.trip || moon.done || w.on(it.land, 'rail')) return
    const x = R(it.x)
    for (const side of [-1, 1]) {
      const u = x + side * 30
      chain(b, u, rail + 8, it.y - tall + 1, 0)
      b.disk(ink, u, rail - 1, 6)
      b.disk(iron[1], u, rail - 1, 5)
      // One spoke, so that one sees it turn.
      const quarter = Math.floor((((x % 32) + 32) % 32) / 8)
      const [du, dv] = [
        [3, 0],
        [2, 2],
        [0, 3],
        [-2, 2],
      ][quarter]
      b.line(iron[2], u - du, rail - 1 - dv, u + du, rail - 1 + dv)
      b.d(ink, u - 2, rail + 4, 5, 6)
      b.d(iron[2], u - 1, rail + 5, 3, 3)
    }
    b.d(ink, x - 31, rail + 5, 62, 4)
    b.d(iron[1], x - 30, rail + 6, 60, 2)
  },
  // While she rides, the world draws no sign over what E would do.
  near(it, b, w, t) {
    if (it.trip && it.thread && w.time < it.thread.until)
      b.line('#fff3bb', R(w.hero.x) - 5, R(w.hero.y) - 16, it.thread.x, rail + 8)
    if (!it.trip?.prompt()) return
    const cord = near(it, w.hero)
    marker(b, cord.x + 18, w.hero.y - 50, t, true)
  },
}

const near = (it, h) =>
  it.land.things.find((one) => one.kind === cordKind && Math.abs(one.x - h.x) < inReach)
const insideWall = (land, w) => jams(land, w, channelOf(land.state))

function roll(it, w, dt, stops) {
  const { state } = it.land
  const moon = moonOf(it.land)
  const x = state.moonAt ?? cradle
  if (stops) {
    it.v = Math.max(0, it.v - 3 * push * dt)
  } else it.v = Math.min(cruise, it.v + push * dt)
  if (x > moon.homeX && blocked(it.land, w, x - 1) && !insideWall(it.land, w)) {
    if (it.v > 20) {
      w.noise('settle', x - half, foot - 60)
      w.call('knock', x - half, foot - 60, it, 120)
      w.puff({
        x: x - half,
        y: foot - 50,
        tall: 30,
        vx: 20,
        spread: 20,
        count: 8,
        colors: ['#8d9cc4', '#fff8e0'],
      })
      moon.jolt = 0.2
    }
    // The cord beside it swings: that is what turns walls.
    const cord = it.v > 0 && near(it, moon)
    if (cord) cord.tug = 1
    it.v = 0
    return
  }
  state.moonAt = Math.max(moon.homeX, x - it.v * dt)
}

function ride(it, w, h, input, dt) {
  const { trip, land } = it
  const { state } = land
  trip.spent += dt
  h.trail = []
  // It moves or leans against something as long as she sits on it: so she sees what holds it.
  state.moved = w.time
  if (trip.phase !== 'go') return hop(it, w, h)
  const cord = near(it, h)
  if (input.use && cord) pull(cord, w)
  else if (input.tool && equipped(w) === 'bobbin') {
    // The moon itself is a pulley. Reach one cord ahead from the seat,
    // but never draw a loop through the next solid wall.
    const end =
      cord ?? land.things.find((one) => one.kind === cordKind && one.x < h.x && h.x - one.x < 112)
    const hand = { x: h.x - 5, y: h.y - 16 }
    if (end && !clearTo(w, hand, { x: end.x, y: rail + 8 })) {
      it.thread = { x: end.x, until: w.time + 0.4 }
      pull(end, w)
    }
  }
  roll(it, w, dt, false)
  const moon = moonOf(land)
  h.x = moon.x = it.x = state.moonAt ?? cradle
  h.y = h.lastFloor = it.y - tall
  h.dir = -1
  if (h.x <= moon.homeX) {
    it.spent += dt
    if (it.spent < 0.8) return
    // Under the open roof nothing holds it any longer.
    h.ride = it.trip = null
    done(w, it)
    w.operate(moon)
    return
  }
  const side = Number(!!input.right) - Number(!!input.left)
  if (trip.spent < 0.3 || !(side || input.jump)) return
  const to = [side || 1, -side || -1].map((way) => spot(w, h, h.x + way * (half + 14))).find(Boolean)
  if (to) Object.assign(trip, { phase: 'out', spent: 0, x: h.x, y: h.y, to, stance: 'stand' })
}

function spot(w, h, x) {
  const y = footAt(w, x, foot, 4)
  return y !== null && fits(w, h, R(x), y, stature) ? [R(x), y] : null
}

// Up onto its back, and down again, in a small arc.
function hop(it, w, h) {
  const { trip } = it
  const goal = trip.phase === 'in' ? [it.x, it.y - tall] : trip.to
  const u = Math.min(1, trip.spent / 0.42)
  h.x = trip.x + (goal[0] - trip.x) * u
  h.y = trip.y + (goal[1] - trip.y) * u - 90 * u * (1 - u)
  if (Math.abs(goal[0] - trip.x) > 4) h.dir = Math.sign(goal[0] - trip.x)
  if (u < 1) return
  if (trip.phase === 'in') return void Object.assign(trip, { phase: 'go', spent: 0, stance: 'sit' })
  h.ride = it.trip = null
  h.y = h.lastFloor = goal[1]
  h.landing = 0.08
}

/** What the piece hangs from and rolls on. Sets `rail` once it is through, and the piece sets off by itself. */
export const runner = (options) => ({ kind, w: 2 * half, h: tall, free: true, ...options })
