import { living } from '../../kit/screen/effects.js'
import { speck } from '../../kit/paint/raster.js'
import { done } from '../../kit/parts/finds/done.js'
import { xOf, yOf } from '../places.js'

// The walkers of Nature: legs as long as a house, and a back like a table with grass on it. They go only as long
// as nobody moves, and are only to be seen then. In front of the picture they go over to the right and bear
// whoever stands on them, behind it they come back. Nobody has ever filmed the upper half.
const R = Math.round
const size = 16
const [wide, thick] = [96, 10]
const back = 58
const ground = 76
const [first, last] = [xOf(57) - 8, xOf(105) - 8]
const settles = 0.6
const pace = 64
// Without snow they are brown as a wet road, and blue while they are far away.
const hide = ['#694459', '#bf7161']
const distant = ['#3b3f6b', '#55639a']
const homeward = 118
const [atLeft, atRight, turning] = [3, 2, 1.1]
const apart = wide + 40
// Where the floor of the hall has a hole they set no foot.
const [holeFrom, holeTo] = [xOf(79) + 8, xOf(86) + 8]

const limb = 149
const stride = 92
const stands = 0.7
/** @type {[number, number, boolean][]} Where a leg begins, when it steps, and whether it is on the far side. */
const legs = [
  [-34, 0.25, true],
  [30, 0.75, true],
  [-40, 0, false],
  [36, 0.5, false],
]

const still = (it, w) => w.time - it.land.state.moved > settles
const rider = (it, w) => w.rests(w.hero?.ground, it)
const solid = (it) => it.mode === 'over' || it.mode === 'waits' || it.mode === 'arrived'
const over = (it, { x, y }) => Math.abs(x - it.x) < wide / 2 + 10 && y < it.y + 8 && y > it.y - 90

const go = (it, mode) => {
  it.mode = mode
  it.since = 0
}

// What each of them does, one after the other. All of it takes only the time in which she keeps still.
const does = {
  waits(it, w, dt, h) {
    // Whoever has been carried once is waited for.
    const known = w.kept(it.land.things.find((one) => one.leads))
    const close = known && !rider(it, w) && Math.abs(h.x - it.x) < 300 && Math.abs(h.y - it.y) < 100
    if (close) it.since = Math.min(it.since, atLeft - 0.5)
    if (it.since > atLeft || (rider(it, w) && it.since > 0.4)) go(it, 'over')
  },
  over(it, w, dt) {
    const before = it.land.things.some(
      (one) => one !== it && one.kind === kind && solid(one) && one.x > it.x && one.x - it.x < apart,
    )
    it.speed = Math.min(before ? 0 : pace, it.speed + 90 * dt)
    if (!w.glide(it, Math.min(last, it.x + it.speed * dt), it.y)) it.speed = 0
    if (it.x >= last) go(it, 'arrived')
  },
  arrived(it, w, dt, h) {
    if (rider(it, w)) it.since = Math.min(it.since, atRight - 0.4)
    else if (it.since > atRight && !over(it, h)) go(it, 'away')
  },
  away(it) {
    if (it.since > turning) go(it, 'behind')
  },
  behind(it, w, dt) {
    it.x = Math.max(first, it.x - homeward * dt)
    if (it.x === first) go(it, 'comes')
  },
  comes(it, w) {
    const taken = it.land.things.some(
      (one) => one !== it && one.kind === kind && solid(one) && one.x - first < apart,
    )
    if (taken) it.since = 0
    if (it.since > turning) {
      it.speed = 0
      go(it, 'waits')
    }
  },
}

/**
 * A foot stands where it stands while the body goes on over it, and then swings past it.
 * @param {any} it
 * @param {number} way
 * @param {[number, number, boolean]} leg
 */
function footOf(it, way, [at, phase]) {
  const s = (way * (it.x - first)) / stride + phase
  const n = Math.floor(s)
  const u = s - n
  const spot = (k) => {
    const x = first + way * (k + stands / 2 - phase) * stride + way * at
    if (x <= holeFrom || x >= holeTo) return x
    return x - holeFrom < holeTo - x ? holeFrom : holeTo
  }
  if (u < stands) return [spot(n), 0]
  const v = (u - stands) / (1 - stands)
  const ease = v * v * (3 - 2 * v)
  return [spot(n) + (spot(n + 1) - spot(n)) * ease, Math.sin(v * Math.PI) * 30]
}

function sounds(it, w) {
  for (const [n, leg] of legs.entries()) {
    const [, up] = footOf(it, 1, leg)
    if (it.feet[n] > 0 && up === 0) w.noise('heron-step', it.x, yOf(ground), { quiet: true, pitch: 0.5 })
    it.feet[n] = up
  }
}

const kind = {
  layer: -4,
  start(it) {
    it.speed = it.seen = it.called = 0
    it.feet = legs.map(() => 0)
    it.y = yOf(back)
    it.x = first + it.begins * (last - first)
    go(it, it.begins ? 'over' : 'waits')
    // Around the picture, not in it: the others are on their way back when she first comes.
    if (it.away) go(it, 'behind')
  },
  toolPoint: (it) => ({ x: it.x, y: it.y + 12 }),
  acceptsTool: (it, w) => solid(it) && !rider(it, w) && it.mode !== 'arrived',
  touchedBy: {
    flag(it, w) {
      // It turns an ear and waits for her leap. Landing releases it.
      it.called = 6
      w.noise('great-breath', it.x, it.y + 20, { volume: 0.4 })
    },
  },
  step(it, w, dt) {
    const h = w.hero
    it.called = rider(it, w) ? 0 : Math.max(0, it.called - dt)
    const calm = still(it, w)
    it.seen = Math.max(0, Math.min(1, it.seen + (calm || w.reduced ? dt * 2.5 : -dt * 5)))
    if (it.leads && it.ridden && !rider(it, w) && h.ground) crossed(it, w, h)
    if (rider(it, w)) carried(it)
    if (!calm || it.called) {
      it.speed = 0
      return
    }
    it.since += dt
    does[it.mode](it, w, dt, h)
    if (it.mode === 'over') sounds(it, w)
  },
  box: (it) =>
    solid(it)
      ? {
          left: R(it.x) - wide / 2,
          right: R(it.x) + wide / 2,
          top: it.y,
          bottom: it.y + thick,
          ledge: true,
        }
      : null,
  paint(it, b, w) {
    const front = solid(it)
    const full =
      it.mode === 'away' ? 1 - it.since / turning : it.mode === 'comes' ? it.since / turning : 1
    const dim = front ? 1 : it.mode === 'behind' ? 0.5 : 0.5 + 0.5 * full
    const way = it.mode === 'behind' || it.mode === 'comes' ? -1 : 1
    const colour = w.on(it.land, 'colour')
    figure(b, it, way, colour ? 1 : it.seen * dim, colour ? (front ? hide : distant) : living)
    if (!front) return
    // Its back is a place to stand on. That much of it is always to be seen.
    const left = R(it.x) - wide / 2
    if (it.called) {
      const x = left + 10
      const h = w.reduced ? 6 : 6 + R(2 * Math.sin(it.called * 3))
      for (const dx of [-3, 3]) {
        b.d('#8d9cc4', x + dx, it.y - h, 2, h)
        b.d('#fff8e0', x + dx - 1, it.y - h - 2, 4, 3)
      }
    }
    const grass = colour ? '#9fc06a' : '#f7f8fb'
    b.d(grass, left + 2, it.y, wide - 4, 1)
    for (let u = 4; u < wide - 4; u += 7) b.d(grass, left + u, it.y - 1 - R(3 * speck(u, it.n)), 1, 3)
  },
}

const leader = (it) => it.land.things.find((one) => one.leads)
function carried(it) {
  const one = leader(it)
  // Far enough to have been a ride.
  if (it.x > last - 160) one.ridden = true
}
function crossed(it, w, h) {
  it.ridden = false
  if (h.x > xOf(107) && Math.abs(h.y - yOf(56)) < 20) done(w, it, { x: h.x, y: h.y - 16 })
}

// Drawn anew for every moment, because no two steps are alike. The grain counts along each limb, so that it moves
// with the animal and not with the snow.
function figure({ d }, it, way, seen, tones) {
  if (seen <= 0.02) return
  const grain = (x, y, w, h, i, j) => {
    if (speck(i + 7, j + it.n * 19) < seen)
      d(tones[speck(i, j + it.n * 31) < 0.45 ? 0 : 1], R(x), R(y), w, h)
  }
  const line = (x0, y0, x1, y1, thickness, seed) => {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4)
    for (let i = 0; i <= steps; i++)
      for (let k = 0; k < thickness; k += 3)
        grain(
          x0 + ((x1 - x0) * i) / steps + k - thickness / 2,
          y0 + ((y1 - y0) * i) / steps,
          3,
          4,
          i,
          seed + k,
        )
  }
  const [x, y] = [it.x, it.y]
  for (const [n, leg] of legs.entries()) {
    const [at, , far] = leg
    const [footX, up] = footOf(it, way, leg)
    const [hipX, hipY] = [x + way * at, y + thick]
    const footY = yOf(ground) - up
    const [dx, dy] = [footX - hipX, footY - hipY]
    const long = Math.hypot(dx, dy)
    // The knee folds backwards.
    const out = Math.sqrt(Math.max(0, limb ** 2 - (long / 2) ** 2))
    const kneeX = hipX + dx / 2 - (way * out * dy) / long
    const kneeY = hipY + dy / 2 + (way * out * dx) / long
    line(hipX, hipY, kneeX, kneeY, far ? 3 : 6, n * 40)
    line(kneeX, kneeY, footX, footY - 3, 3, n * 40 + 20)
    for (let u = -4; u <= 4; u += 3) grain(kneeX + u, kneeY - 3, 3, 6, u + 30, n)
    for (let u = -6; u <= 6; u += 3) grain(footX + u + way * 2, footY - 4, 3, 4, u + 50, n)
  }
  for (let u = -wide / 2; u < wide / 2; u += 3)
    for (let v = 1; v < thick + 4; v += 3)
      if (v < thick || Math.abs(u) < wide / 2 - 14) grain(x + u, y + v, 3, 3, u + 60, v)
  // A neck goes up from it, and gets lost where the picture ends for everybody.
  for (let i = 0; i < 44; i++) {
    const v = i / 44
    const bend = way * (wide / 2 - 8 + 26 * Math.sin(v * 1.9))
    for (let k = 0; k < 9 - 4 * v; k += 3)
      if (speck(i, k + it.n) > v * 1.05) grain(x + bend + k - 4, y + 4 - i * 4, 3, 4, i + 90, k)
  }
}

/** Three of them, on their round in the hall. The first is ready at the ledge when she comes up. */
export const herd = () =>
  [
    { begins: 0, leads: true, id: 'walker-1' },
    { begins: 0.45, id: 'walker-2' },
    { begins: 0.7, away: true, id: 'walker-3' },
  ].map((one, n) => ({ kind, w: wide, h: size, free: true, page: 'nature', n, ...one }))
