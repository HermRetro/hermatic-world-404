import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { chain, sprite } from '../../kit/parts/rides/art.js'
import { size, topOf } from '../../kit/tiles.js'

// The cage in the mast. It stops at every floor, goes on as long as she holds the way, and comes where somebody
// rings. The gratings in the shaft let it through.
const speed = 72
const [wide, tall] = [56, 58]
const R = Math.round
const iron = ['#3a3656', '#7d7497', '#c9c3da']

const body = sprite(wide + 4, tall + 12, ({ d, line }) => {
  const [l, r] = [4, wide]
  d(ink, l - 2, 10, r - l + 4, 6)
  d(iron[1], l - 1, 11, r - l + 2, 4)
  d(iron[2], l - 1, 11, r - l + 2, 1)
  for (const x of [l, r - 3]) {
    d(ink, x - 1, 14, 5, tall - 4)
    d(iron[1], x, 14, 3, tall - 4)
    d(iron[2], x, 14, 1, tall - 4)
  }
  for (let y = 24; y < tall - 6; y += 12) d(iron[0], l + 3, y, r - l - 6, 1)
  line(iron[0], l + 3, tall + 4, r - 5, 16, 1)
  d(ink, l - 2, tall + 4, r - l + 4, 8)
  d(iron[1], l - 1, tall + 5, r - l + 2, 4)
  d(iron[2], l - 1, tall + 5, r - l + 2, 1)
  // The eye it hangs by.
  d(ink, wide / 2 - 3, 2, 10, 9)
  d(iron[2], wide / 2 - 1, 4, 6, 2)
})

const runs = (it, w) => w.meets(it)
const nearest = (it, y) => it.stops.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a))
const beyond = (it, way) =>
  way < 0 ? it.stops.findLast((y) => y < it.y - 1) : it.stops.find((y) => y > it.y + 1)

function move(it, w, dt) {
  const gap = it.goal - it.y
  const way = Math.sign(gap)
  if (!way) return false
  it.v = Math.min(speed, (it.v ?? 0) + 160 * dt, 14 + Math.abs(gap) * 3)
  it.y = Math.abs(gap) <= it.v * dt ? it.goal : it.y + way * it.v * dt
  if (it.y !== it.goal) {
    w.hold('motor', {
      id: it.id,
      pitch: -6 + it.v / 40,
      gain: 0.22,
      x: it.x,
      y: it.y - tall,
      range: 290,
    })
    return true
  }
  it.v = 0
  w.call('bell', it.x, it.y - tall, it, 260)
  return false
}

const kind = {
  always: true,
  layer: -2,
  reach: 20,
  start(it, w) {
    it.stops = it.floors.map((row) => topOf(it.land.row0 + row))
    it.y = it.goal = runs(it, w) ? nearest(it, w.hero?.y ?? it.stops.at(-1)) : it.stops.at(-1)
    it.v = 0
    it.ride = null
  },
  step(it, w, dt) {
    if (it.ride && w.hero.ride !== it.ride) it.ride = null
    if (!it.ride) move(it, w, dt)
  },
  prompt: (it, w) => (runs(it, w) && it.y === it.goal ? 'Ride' : null),
  use(it, w, h) {
    it.ride = h.ride = { land: it.land.id, stance: 'stand', step: aboard(it, w) }
    return 'ride'
  },
  light: (it, w) => (runs(it, w) ? { x: it.x, y: it.y - 40, radius: 70 } : null),
  paint(it, b, w) {
    chain(b, R(it.x), topOf(it.land.row0 + 2), R(it.y) - tall - 6, R(-it.y))
    body(b.ctx, R(it.x), R(it.y) + 8)
    if (runs(it, w)) emit(b.ctx, it.x, it.y - 44, 80, '#ffcc87', 0.6)
  },
}

// Halfway between two floors there may be a hole in the wall just beside the cage, with a floor of its own.
const [stride, within] = [38, 12]
function niche(it, w, way) {
  const x = it.x + way * stride
  const filled = (from, to) => w.plane.filled(x, from, to)
  for (let y = R(it.y) - within; y <= it.y + within; y++)
    if (filled(y, y + 1) && !filled(y - 32, y - 1)) return { x, y }
  return null
}

// While she stands in it: Up and Down from floor to floor, Left, Right or Jump to get out where it stops. Left or
// Right also while it passes something that one can step into.
function aboard(it, w) {
  let fresh = true
  let into = null
  return (h, input, dt) => {
    if (into) {
      h.x += Math.sign(into.x - h.x) * Math.min(Math.abs(into.x - h.x), 210 * dt)
      h.y = h.lastFloor = into.y
      if (h.x === into.x) h.ride = it.ride = null
      return
    }
    const pull = Number(!!input.down) - Number(!!input.up)
    if (pull && (it.y === it.goal || Math.sign(it.goal - it.y) !== pull))
      it.goal = beyond(it, pull) ?? it.goal
    move(it, w, dt)
    const gap = it.x - h.x
    h.x += Math.sign(gap) * Math.min(Math.abs(gap), 140 * dt)
    h.y = h.lastFloor = Math.round(it.y)
    h.vx = h.vy = 0
    const out = input.left || input.right || input.jump || (!fresh && input.use)
    fresh = false
    if (!out) return
    if (it.y !== it.goal) {
      const way = Number(!!input.right) - Number(!!input.left)
      into = way ? niche(it, w, way) : null
      if (into) h.dir = way
      return
    }
    h.ride = it.ride = null
  }
}

/** `floors` are the rows of the land whose upper line its deck stops at, from the top down. */
export const cage = ({ floors, ...more }) => ({ kind, floors, w: 4 * size, h: 56, free: true, ...more })

/** At every floor a bell that calls it. */
export const bellpull = (options) => ({
  kind: {
    reach: 12,
    touchedBy: { bobbin: true, key: true },
    layer: -2,
    prompt: (it, w) => {
      const lift = liftOf(it)
      return lift && runs(lift, w) && !lift.ride && Math.abs(lift.y - it.y) > 8 ? 'Call' : null
    },
    use(it, w) {
      const lift = liftOf(it)
      lift.goal = nearest(lift, it.y)
      w.call('bell', it.x, it.y - 30, it, 260)
      return 'operate'
    },
    paint(it, { d }) {
      const [x, y] = [R(it.x), R(it.y)]
      d(ink, x - 5, y - 40, 11, 16)
      d(iron[1], x - 4, y - 39, 9, 14)
      d(iron[2], x - 4, y - 39, 9, 1)
      d('#ffcc87', x - 2, y - 36, 5, 4)
      d(ink, x - 1, y - 30, 3, 4)
      d('#c57351', x, y - 24, 1, 8)
    },
  },
  w: 12,
  h: 40,
  ...options,
})
const liftOf = (it) => it.land.things.find((one) => one.kind === kind)
