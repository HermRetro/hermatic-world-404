import { ink } from '../../../art/brush.js'
import { cart } from '../../kit/parts/rides/index.js'
import { widen } from '../../kit/parts/rides/ride.js'
import { beam, brass, iron } from '../../kit/parts/rides/art.js'
import { along } from '../../kit/parts/rides/rails.js'
import { track } from '../../kit/parts/rides/path.js'
import { lined } from '../../kit/parts/rides/way.js'
import { isBell } from './voices.js'

// The Round: one cart, two ways, and points that turn at a bell. The ear stands where they fork. Her own bell
// follows the cart through the shaft and is always too late for it, so what she rings on this trip is where
// the next one goes. The points stay in the save; the arms at the stations show how they lie.
const R = Math.round
const loud = 480
const [turns, clacks] = [0.35, 0.8]

/** Which way they lie: 0 down to the Points, 1 up to the Night Watch. */
export const points = (land) => land.kept.points

// How far something that turns with them is over, 0 to 1, `late` seconds after them.
function over(it, w, late = 0) {
  const past = w.time - (it.land.state.turned ?? -9) - late
  const [to, from] = [points(it.land), 1 - points(it.land)]
  if (past >= turns) return to
  return past <= 0 || w.reduced ? (past <= 0 ? from : to) : from + (to - from) * (past / turns)
}

const squares = (it, list) =>
  list.map(([col, row, bend]) => ({
    x: it.ends[0].x + col * 16,
    y: it.ends[0].y + row * 16,
    bend: bend === undefined ? undefined : bend * 16,
  }))

// Runs on another of its two lines from now on. Up to the fork they are the same.
function lay(it, which) {
  if (it.on === which) return
  it.on = which
  it.line = it.ways[which].line
  it.ends = [it.ends[0], it.ways[which].end]
}

// Called to a station on the other line it goes back past the points first.
function route(it) {
  const { ways, bound } = it
  if (bound === 0) it.next = null
  const to = bound === null ? -1 : ways.findIndex((one) => one.end.s === bound)
  if (to >= 0 && to !== it.on) {
    if (it.s <= it.fork) lay(it, to)
    else {
      it.next = to
      it.bound = it.fork - 4
    }
  } else if (bound === null && it.next !== null && !it.trip) {
    lay(it, it.next)
    it.next = null
    it.bound = it.line.length
  }
}

const parts = (it, w) => {
  const plain = it.art
  it.art = {
    ...plain,
    // It is rung here, for her bell carries farther than others.
    toot: null,
    // It takes the climb to the last shift with a run-up.
    pace: (one) => (one.ty * one.way < -0.2 ? 2 : 1),
    aboard(one, world, h, input, dt) {
      plain.aboard(one, world, h, input, dt)
      if (input.use) world.call('bell', one.x, one.y - 26, one, loud)
    },
  }
  const [first] = it.parts
  w.remove(first)
  const middle = { x: first.x, y: first.y, ride: it, free: true, w: first.w, h: first.h + 200 }
  const painted = { ...plain, track: laid(plain) }
  // The way up is painted first and lies behind the other.
  const lines = [1, 0].map((which) => {
    const one = Object.create(it, { line: { value: it.ways[which].line }, halts: { value: [] } })
    return w.add(it.land, { kind: lined(painted, one, w).back, ...middle })
  })
  const stop = it.parts.at(-1)
  const { x, y, s } = it.ways[1].end
  const third = w.add(it.land, { kind: stop.kind, x, y, s, w: stop.w, h: stop.h, ride: it, which: 1 })
  it.parts = [...lines, ...it.parts.slice(1), third]
}

// Under the sleepers a wire runs over small wheels, from the ear to every arm.
const laid = (art) => (b, it, from, to, w) => {
  art.track(b, it, from, to, w)
  along(it.line, from, to, ({ x, y }) => b.d('#a9a2c0', R(x), R(y) + 11, 2, 1))
  along(
    it.line,
    from,
    to,
    ({ x, y }) => {
      b.d(ink, R(x) - 2, R(y) + 7, 5, 7)
      b.d(iron.light, R(x) - 1, R(y) + 9, 3, 3)
      b.d(iron.dark, R(x), R(y) + 10, 1, 1)
    },
    58,
  )
}

/** The cart. `to` is its way down, `up` the other one, and both begin with the same points up to the `fork`th. */
export function round({ up, fork, ...options }) {
  const one = cart({ calls: false, ...options })
  const { start, step } = one.kind
  const kind = {
    ...one.kind,
    start(it, w) {
      start(it, w)
      const line = track([it.ends[0], ...squares(it, up)])
      const last = { x: R(line.xs.at(-1)), y: R(line.ys.at(-1)), s: line.length }
      it.ways = [
        { line: it.line, end: it.ends[1] },
        { line, end: last },
      ]
      it.on = 0
      it.next = null
      const [at] = squares(it, [options.to[fork]])
      it.fork = it.line.near(at.x, at.y)
      widen(it.land, line)
      parts(it, w)
    },
    step(it, w, dt) {
      // As long as she is before them the points decide, afterwards the rails.
      if (it.trip && it.s < it.fork - 8) lay(it, points(it.land))
      route(it)
      step(it, w, dt)
    },
  }
  return { ...one, kind }
}

const post = { light: '#a5564f', face: '#6d3945', dark: '#472a3c', deep: '#2c1d30' }

const ear = {
  layer: -1,
  start: (it) => (it.last = null),
  hear(it, w, call) {
    // The echo of a bell is the same bell.
    const [first] = call.through
    if (!isBell(call) || (first === it.last && call.by !== first)) return
    it.last = first
    const { land } = it
    land.kept.points = 1 - points(land)
    land.state.turned = w.time
    w.noise('switch', it.x, it.y - 20)
    w.puff({ x: it.x, y: it.y - 4, count: 6, spread: 40, vy: -30, colors: ['#a9a2c0', '#ffcc87'] })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    beam(b, x, y - 40, y, 5, post)
    // An ear of brass, open towards the shaft.
    const shakes = w.time - (it.land.state.turned ?? -9) < 0.4 && !w.reduced ? 1 : 0
    for (let n = 0; n < 12; n++) {
      const half = 2 + R((n * n) / 16)
      b.d(ink, x - 3 - n, y - 44 - half - 1 + shakes, 1, 2 * half + 3)
      b.d(n > 9 ? brass.light : brass.face, x - 3 - n, y - 44 - half + shakes, 1, 2 * half + 1)
      if (half > 2) b.d(brass.dark, x - 3 - n, y - 43 + shakes, 1, half)
    }
    b.d(ink, x - 4, y - 48, 8, 9)
    b.d(brass.dark, x - 3, y - 47, 6, 7)
    b.d(brass.face, x - 3, y - 47, 6, 2)
    // The lever of the points, which falls over with a weight on its end.
    const u = over(it, w)
    const [a, z] = [x + 6 + R(9 - 18 * u), y - 27 + R(-5 * Math.sin(Math.PI * u))]
    b.line(ink, x + 5, y - 10, a, z, 4)
    b.line(iron.light, x + 5, y - 10, a, z, 2)
    b.d(ink, a - 4, z - 4, 9, 9)
    b.d('#d8584a', a - 3, z - 3, 7, 7)
    b.d('#ffcc87', a - 3, z - 3, 7, 1)
  },
}

/** The ear at the fork, that turns the points at every bell. */
export const pointsEar = (options) => ({ kind: ear, w: 24, h: 52, ...options })

const arm = {
  // The signal wire can carry a pull but it has no return spring.
  // The sound still has to make the journey from this station.
  touchedBy: {
    bobbin(it,w) {
      w.call('bell', it.x, it.y - it.h + 7, it, loud)
    }
  },
  toolPoint: (it) => ({x:it.x, y:it.y - it.h + 7}),
  layer: -2,
  step(it, w) {
    const past = w.time - (it.land.state.turned ?? -9) - clacks
    const now = past >= 0 && past < 0.5
    if (now && !it.clacked) w.noise('lever', it.x, it.y - it.h)
    it.clacked = now
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const top = y - it.h
    beam(b, x, top, y, 5, post)
    b.d(ink, x - 5, y - 4, 11, 4)
    b.d(iron.face, x - 4, y - 3, 9, 2)
    // Up is up to the Night Watch, and down is down.
    const u = over(it, w, clacks)
    const lean = (0.5 - u) * 1.5
    const [ex, ey] = [x + R(24 * Math.cos(lean)), top + 7 + R(24 * Math.sin(lean))]
    b.line(ink, x, top + 7, ex, ey, 8)
    b.line('#d8584a', x, top + 7, ex, ey, 6)
    const [mx, my] = [x + R(17 * Math.cos(lean)), top + 7 + R(17 * Math.sin(lean))]
    b.d('#fff3bb', mx - 1, my - 3, 3, 7)
    b.d(ink, x - 3, top + 4, 7, 7)
    b.d(brass.face, x - 2, top + 5, 5, 5)
    b.d(brass.light, x - 2, top + 5, 5, 1)
    // The wire goes down the post to those under the rails.
    b.d('#a9a2c0', x - 4, top + 10, 1, it.h - 14)
  },
}
/** A signal arm that shows how the points lie, a moment after them. */
export const signalArm = (options) => ({ kind: arm, w: 12, h: 64, ...options })
