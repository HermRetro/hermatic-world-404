import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { bar, dust } from '../../kit/parts/movers/machinery.js'
import { done } from '../../kit/parts/finds/done.js'
import { wayOf } from './train.js'

// The wheel by which the great clock is set: one steps in and walks. To the right the hands go on, to the left they
// go back, an hour in 1.6 seconds, and the hour is that of the whole world. Let go, they settle on the nearest
// quarter. As long as its train is stuck it gives by a hair and no more.
const R = Math.round
const { PI, sin, cos } = Math
/** Its middle over the floor, and where its teeth reach to. */
export const treadwheel = { up: 48, r: 50 }
const { up } = treadwheel
const walks = 45
const pace = 1 / 1.6
const treads = 14
const poses = 8

// One picture for each part of the way from one tread to the next.
const wheels = Array.from({ length: poses }, (_, n) =>
  still(112, 112, ({ d, line, disk }) => {
    const c = 56
    const turn = (n / poses) * ((2 * PI) / treads)
    const ring = (r, tones) => {
      for (let k = 0; k < r * 8; k++) {
        const a = (k * PI) / (r * 4)
        for (const [i, tone] of tones.entries())
          d(tone, c + (r + i) * cos(a) - 0.5, c + (r + i) * sin(a) - 0.5)
      }
    }
    for (let k = 0; k < 7; k++) {
      const a = turn + (k * 2 * PI) / 7
      line(ink, c, c, c + 42 * cos(a), c + 42 * sin(a), 4)
      line('#6d3945', c, c, c + 42 * cos(a), c + 42 * sin(a), 2)
    }
    ring(41, [ink, '#ffcc87', '#a8624a', '#85494a', '#85494a', '#4a2836', ink])
    for (let k = 0; k < treads; k++) {
      const a = turn + (k * 2 * PI) / treads
      const [x, y] = [c + 41 * cos(a), c + 41 * sin(a)]
      disk(ink, x, y, 3)
      d('#d98a52', x - 1, y - 1, 3, 2)
      d('#ffe3a0', x - 1, y - 1, 2, 1)
    }
    // Teeth, one for every tread and one between.
    for (let k = 0; k < 2 * treads; k++) {
      const a = turn + (k * PI) / treads
      const [x, y] = [c + 48.5 * cos(a), c + 48.5 * sin(a)]
      d(ink, x - 2, y - 2, 5, 5)
      d(k ? '#a8624a' : '#fff3bb', x - 1, y - 1, 3, 3)
    }
    disk(ink, c, c, 9)
    disk('#d98a52', c, c, 7)
    disk('#a8624a', c + 1, c + 1, 5)
    disk(ink, c, c, 2)
  }),
)

// On its axle sits a small dial that does not turn, for whoever cannot see the great one from in there.
const face = still(28, 28, ({ d, disk }) => {
  disk(ink, 14, 14, 13)
  disk('#d98a52', 14, 14, 12)
  disk('#fff3bb', 14, 14, 10)
  for (let k = 0; k < 12; k++) {
    const a = (k * PI) / 6
    const long = k % 3 ? 1 : 2
    d(ink, 14 + 9 * sin(a) - long / 2, 14 - 9 * cos(a) - long / 2, long, long)
  }
})
function hub(b, x, y, hour) {
  face(b.ctx, x, y + 14)
  const hand = (part, long, wide) =>
    b.line(ink, x, y, x + long * sin(part * 2 * PI), y - long * cos(part * 2 * PI), wide)
  hand((hour / 12) % 1, 5, 2)
  hand(hour % 1, 8, 1)
}

const leave = (it, w) => {
  it.inside = false
  w.noise('settle', it.x, it.y)
}

/** Where the hands settle when nobody drives them: on a quarter, and with a second hand on the very minute. */
const settled = (w, hour) => {
  const parts = w.found.has('home:still-2') ? 60 : 4
  return Math.round(hour * parts) / parts
}

const kind = {
  layer: -3,
  reach: 4,
  sign: { x: 0, y: -40 },
  start(it, w) {
    it.inside = false
    it.goes = 0
    it.pace = 0
    it.angle = 0
    it.give = 0
    it.settles = false
    it.ran = 0
  },
  prompt: (it) => (it.inside ? 'Step out' : 'Step in'),
  wants: (it) => (it.inside ? 'Step out' : 'Step in'),
  // What hangs on the pins beside it is in reach only outside.
  first: (it) => (it.inside ? 90 : 0),
  use(it, w, h) {
    if (it.inside) leave(it, w)
    else {
      it.inside = true
      h.vx = 0
      w.noise('wood', it.x, it.y)
    }
    return 'operate'
  },
  push(it, w, h, input, dt) {
    if (!it.inside) return
    if (input.jump || h.hold || h.ride || Math.abs(h.y - it.y) > 6 || Math.abs(h.x - it.x) > 40)
      return leave(it, w)
    it.goes = Number(!!input.right) - Number(!!input.left)
    // The wheel comes to meet her: she only leans into it.
    const goal = it.x + it.goes * 12
    const far = goal - h.x
    if (Math.abs(far) > 0.5) h.x += Math.sign(far) * Math.min(Math.abs(far), 70 * dt)
    h.vx = it.goes * (Math.abs(it.pace) > 0.2 || it.stuck ? walks : 20)
    it.stood = h.x
  },
  touch(it, w, h) {
    if (!it.inside || it.stood === undefined) return
    h.x = it.stood
  },
  step(it, w, dt) {
    it.wheels ??= it.land.things.find((one) => one.name === it.by)
    if (!it.inside) it.goes = 0
    const { stuck } = it.wheels
    it.stuck = stuck
    const goal = stuck ? 0 : it.goes
    it.pace += Math.max(-dt * 2.4, Math.min(dt * 2.4, goal - it.pace))
    // It gives by a hair, and springs back.
    it.give = stuck && it.goes && !w.reduced ? it.goes * (w.time % 1 < 0.16 ? 2 : 1) : 0
    const before = it.angle
    it.angle += it.pace * dt * 1.7
    const tread = (2 * PI) / treads
    if (Math.floor(it.angle / tread) !== Math.floor(before / tread))
      w.noise('wood', it.x, it.y, { volume: 0.35, pitch: 1.3 })
    if (stuck && it.goes && w.ticks % 120 === 0) dust(w, it.x + 78, it.y - 50, 20, 4)
    turnHands(it, w, dt)
  },
  paint(it, b, w) {
    const tread = (2 * PI) / treads
    const part = (((it.angle + it.give * 0.012) / tread) % 1) + (it.angle < 0 ? 1 : 0)
    const [x, y] = [R(it.x), R(it.y) - up]
    // Two posts carry its axle.
    for (const side of [-1, 1]) {
      bar(b, ink, x, y, x + side * 34, y + up, 8)
      bar(b, '#4a2836', x, y, x + side * 34, y + up, 6)
      bar(b, '#85494a', x - 1, y, x + side * 34 - 1, y + up, 2)
    }
    wheels[Math.floor(part * poses) % poses](b.ctx, x, y + 56)
    hub(b, x, y, w.sky.clock())
  },
}

function turnHands(it, w, dt) {
  // How fast the last wheel of the train goes: to the right is on, to the left is back.
  const way = wayOf(it.wheels, 'dial') ? it.pace : 0
  const now = w.sky.clock()
  if (Math.abs(way) > 0.02) {
    const next = (now + way * pace * dt + 24) % 24
    w.sky.setHour(next)
    it.settles = true
    it.ran += Math.abs(way) * pace * dt
    if (Math.floor(next * 4) !== Math.floor(now * 4)) {
      w.noise(Math.floor(next) !== Math.floor(now) ? 'clack' : 'tick', it.x + 119, it.y - 88, {
        range: 400,
      })
    }
    // The first quarter of an hour that anybody has moved for a long time.
    if (it.ran > 0.5) done(w, it, { x: it.x, y: it.y - up, sets: 'hour' })
    return
  }
  if (!it.settles) return
  const goal = settled(w, now)
  const far = goal - now
  if (Math.abs(far) < 0.004) {
    it.settles = false
    w.noise('settle', it.x + 119, it.y - 88, { range: 400 })
    return
  }
  w.sky.setHour((now + Math.sign(far) * Math.min(Math.abs(far), pace * 0.4 * dt) + 24) % 24)
}

/** `by` is the train it drives, whose first wheel it is and whose last one is called `dial`. */
export const treadmill = (more) => ({ kind, w: 60, h: 90, free: true, ...more })
/** What that train goes by. */
export const driven = {
  runs: (w, it) => {
    it.drives ??= it.land.things.find((one) => one.by === it.name)
    const { pace: now, goes } = it.drives
    return Math.sign(Math.abs(now) > 0.02 ? now : it.stuck ? goes : 0)
  },
  speed: (w, it) => Math.abs(it.drives?.pace ?? 0) * 26,
}
