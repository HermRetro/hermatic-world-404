import { done } from '../../kit/parts/finds/done.js'
import { toward } from '../../kit/numbers.js'
import { glider as drawn } from '../look/terrace.js'

// The glider: half a wing, half a bed sheet, two seats. It stands on its trestles until somebody finds out that
// tomorrow is today. Then it takes her once round everything, and any bell brings it back.
const R = Math.round
const S = Math.sin
const [slow, fast] = [70, 168]
// Where the second seat is, seen from its foot.
const seat = [14, -17]
const goingHome = 260

const dockOf = (it) => {
  const { x, y, w } = it.host
  return [x - w / 2 + 18.5 * 16, y - 15]
}
const placeOf = (it, name) =>
  name === 'house'
    ? dockOf(it)
    : [it.land.left + it.stops[name][0] * 16 + 8, it.land.top + it.stops[name][1] * 16]

/** A soft line through all points, as a list of places a few pixels apart, each with its angle. */
function lineThrough(points) {
  const at = (n) => points[Math.max(0, Math.min(points.length - 1, n))]
  const list = []
  for (let n = 0; n < points.length - 1; n++) {
    const [a, b, c, d] = [at(n - 1), at(n), at(n + 1), at(n + 2)]
    const parts = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 6)
    for (let k = 0; k < parts; k++) {
      const u = k / parts
      list.push(
        [0, 1].map(
          (i) =>
            0.5 *
            (2 * b[i] +
              (c[i] - a[i]) * u +
              (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u +
              (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u ** 3),
        ),
      )
    }
  }
  return [...list, points.at(-1)]
}

/** Over the smoke of the hut, round the Horn, past the bridge and out. In squares of the land. */
const round = [
  [118, 38],
  [100, 24],
  [82, 9],
  [64, 5],
  [46, 9],
  [41, 18],
  [48, 25],
  [54, 14],
  [68, 6],
  [92, 12],
  [118, 28],
  [140, 37],
  [164, 35],
  [186, 27],
]
const outTo = {
  step: [
    [206, 19],
    [218, 25],
    [228, 40],
  ],
  landing: [[198, 23]],
}

function takeOff(it, w, to, points) {
  it.at = null
  it.to = to
  const { left, top } = it.land
  it.line = lineThrough([
    [it.x, it.y],
    ...points.map(([c, r]) => [left + c * 16, top + r * 16]),
    placeOf(it, to),
  ])
  it.s = 0
  it.v = 20
  w.noise('creak', it.x, it.y)
}

function flies(it, w, dt) {
  const last = it.line.length - 1
  const left = (last - it.s) * 6
  it.v = toward(it.v, Math.min(it.crew ? fast : goingHome, slow + left * 0.7), 90 * dt)
  it.s = Math.min(last, it.s + (it.v * dt) / 6)
  const n = Math.floor(it.s)
  const [a, b] = [it.line[n], it.line[Math.min(last, n + 1)]]
  const u = it.s - n
  const x = a[0] + (b[0] - a[0]) * u
  const y = a[1] + (b[1] - a[1]) * u
  if (Math.abs(x - it.x) > 0.05) it.dir = Math.sign(x - it.x)
  it.x = x
  it.y = y
  if (it.s < last) return false
  it.at = it.to
  it.line = null
  return true
}

function boards(it, w, h) {
  it.crew = true
  w.set(it.land, 'aloft', true)
  const own = { land: it.land.id, safe: true, stance: 'sit', t: 0 }
  own.step = (her, input, dt) => {
    own.t += dt
    if (own.t > 0.5 && it.line) flies(it, w, dt)
    const bump = it.at ? Math.abs(S(it.bumps * 14)) * 5 * Math.max(0, 1 - it.bumps * 2) : 0
    if (it.at) it.bumps += dt
    her.x = it.x + seat[0] * -it.dir
    her.y = it.y + seat[1] - bump
    her.vx = her.vy = 0
    her.dir = it.dir
    her.lastFloor = her.y
    const lands = it.at && it.bumps > 0.9
    if (!lands && !(input.jump && own.t > 1.2)) return
    if (!lands) {
      // She may let go of it wherever she likes. It goes on by itself.
      her.ride = null
      her.vy = -180
      it.crew = false
      it.to = 'house'
      w.set(it.land, 'aloft', false)
      return
    }
    her.ride = null
    her.x = it.x + 30 * -it.dir
    her.y = it.y
    it.crew = false
    w.set(it.land, 'aloft', false)
    arrives(it, w)
  }
  h.ride = own
}

function arrives(it, w) {
  if (it.at === 'landing' && done(w, it)) w.say(it.says.landing, it)
  else if (it.at === 'step') w.say(it.says.lastStep, it)
}

const kind = {
  always: true,
  layer: 0,
  reach: 22,
  sign: { x: 0, y: -10 },
  start(it) {
    const host = it.land.things.find((one) => one.name === 'house')
    Object.defineProperty(it, 'host', { value: host, configurable: true })
    Object.assign(it, {
      at: 'house',
      to: 'house',
      line: null,
      s: 0,
      v: 0,
      dir: 1,
      crew: false,
      bumps: 0,
      looked: -9,
    })
  },
  step(it, w, dt) {
    if (it.at) [it.x, it.y] = placeOf(it, it.at)
    else if (!it.crew && it.line) {
      if (it.to === 'house' && !it.returning) comesBack(it, w)
      if (flies(it, w, dt)) it.returning = false
    }
  },
  hear(it, w, call) {
    if (!it.at || !w.meets(it)) return
    if (call.name === 'bell' && it.at !== 'house' && Math.hypot(it.x-call.x,it.y-it.h/2-call.y) <= call.range)
      comesBack(it, w)
    if (call.name !== 'whistle' || it.at !== 'house') return
    // Call him from the lit strip, or fly out with him from home.
    const [x, y] = placeOf(it, 'landing')
    if (Math.hypot(call.x - x, call.y - y) < 80 && w.on(it.land, 'strip'))
      takeOff(it, w, 'landing', [...round, ...outTo.landing])
  },
  prompt(it, w) {
    if (!it.at) return null
    return w.meets(it) ? 'Fly' : 'Look'
  },
  use(it, w, h) {
    if (!w.meets(it)) {
      w.say(it.says.plan, it, { murmur: true })
      it.looked = w.time
      w.noise('creak', it.x, it.y)
      return 'locked'
    }
    it.bumps = 0
    if (it.at !== 'house')
      takeOff(it, w, 'house', [
        [190, 14],
        [150, 24],
        [128, 34],
      ])
    else {
      const to = w.on(it.land, 'strip') ? 'landing' : 'step'
      takeOff(it, w, to, [...round, ...outTo[to]])
    }
    boards(it, w, h)
    return 'ride'
  },
  paint(it, b, w, t) {
    const sways = it.at || w.reduced ? 0 : R(2 * S(t * 1.7))
    const bump = it.crew && it.at ? -Math.abs(S(it.bumps * 14)) * 5 * Math.max(0, 1 - it.bumps * 2) : 0
    const ctx = b.ctx
    const [x, y] = [R(it.x), R(it.y + bump) + sways + (it.at === 'house' ? 0 : 14)]
    // On its trestles its tail is to the right, and it flies nose first.
    if (it.dir > 0 && it.at !== 'house') {
      ctx.save()
      ctx.translate(x, 0)
      ctx.scale(-1, 1)
      drawn(ctx, 0, y)
      ctx.restore()
    } else drawn(ctx, x, y)
    if (it.crew) pilot(b, x + 18 * it.dir, y - 18, it.dir, w, t)
  },
}

/** Ori as one sees him from outside: a cap, goggles and a great deal of scarf. */
function pilot({ d }, x, y, dir, w, t) {
  const f = (tone, u, v, wide, high) => d(tone, dir > 0 ? x + u : x - u - wide, y + v, wide, high)
  for (let n = 0; n < 22; n++) {
    const v = -7 + R((w.reduced ? 1 : 3) * S(n * 0.4 - t * 9) * (n / 22))
    f(n % 5 === 4 ? '#c57351' : '#e2915f', -6 - n, v, 1, 4)
    f('#ffcc87', -6 - n, v, 1, 1)
  }
  f('#2b2b48', -7, -21, 14, 16)
  f('#ba6745', -6, -20, 12, 6)
  f('#e2915f', -5, -20, 9, 1)
  f('#efa06b', -3, -14, 9, 8)
  f('#2b2b48', 0, -15, 7, 5)
  f('#99e3ca', 1, -14, 5, 3)
  f('#e2915f', -6, -7, 12, 4)
}

function comesBack(it, w) {
  it.returning = true
  takeOff(it, w, 'house', [[(it.x - it.land.left) / 16 - 12, (it.y - it.land.top) / 16 - 12]])
}

/**
 * It stands on the thing `house`, flies while `when` holds, and lands at one of its `stops`, `[column, floor]`:
 * `step`, or `landing` once `strip` is on. `says` `{ plan, landing, lastStep }`.
 */
export const glider = (options) => ({
  kind,
  id: 'glider',
  keen: 2400,
  era: 'now',
  free: true,
  w: 90,
  h: 40,
  ...options,
})
