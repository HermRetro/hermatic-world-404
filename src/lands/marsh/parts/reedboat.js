import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { leap, mount, stand } from '../../kit/parts/rides/motion.js'
import { leftOf, topOf } from '../../kit/tiles.js'
import { dusky } from './sight.js'
import { drawn } from './smalllight.js'

// Osa's boat of reeds, with a lamp at its bow. It goes along before the pier and back. Whoever puts the lamp
// out in the middle of the lake and lets go of everything is taken in tow by three small lights, down through
// the drowned roots and up inside the cave where they sleep.
const R = Math.round
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const toward = (from, to, step) => from + clamp(to - from, -step, step)

const [wide, tall] = [58, 34]
/** The slip in the east and the end of the pier. */
const pier = { slip: 234, end: 211 }
/** Between these columns the lights dare to come. */
const middle = [215, 235]
const down = 226
const relights = 8
const quick = 118
/** The way down, from the lake to the hole in the floor of the cave. */
const route = [
  [226, 30],
  [225.4, 40],
  [223.4, 46],
  [223.4, 50],
  [226.5, 53.2],
  [237, 54.2],
  [244, 53],
  [250, 51.6],
  [252.6, 50],
]
const bank = [257.5, 48]

const hull = still(wide, tall, (b, w, h) => {
  const { d } = b
  const foot = h - 4
  // Bundles of reeds, one on the other, drawn up at both ends.
  for (let x = 0; x < w; x++) {
    const u = Math.abs(x - w / 2) / (w / 2)
    const lift = R(17 * u ** 3.4)
    const low = foot - lift
    const thick = R(11 - 6 * u ** 2)
    d(ink, x, low - thick - 1, 1, thick + 3)
    for (let v = 0; v < thick; v++) {
      const tones = ['#44634f', '#6f8a5e', '#a9b27a', '#c9b48c', '#e2d79a']
      const at = Math.min(4, Math.floor((v / thick) * 5))
      const bundle = v % 4 === 3
      d(
        bundle ? '#44634f' : tones[(x * 7 + v * 3) % 11 === 0 ? Math.max(0, at - 1) : at],
        x,
        low - v,
        1,
        1,
      )
    }
  }
  // Tied with red cord, every hand's breadth.
  for (const x of [10, 20, 29, 38, 47]) {
    const u = Math.abs(x - w / 2) / (w / 2)
    const low = foot - R(17 * u ** 3.4)
    d(ink, x - 1, low - R(11 - 6 * u ** 2), 4, R(12 - 6 * u ** 2))
    d('#9f514b', x, low - R(11 - 6 * u ** 2), 2, R(12 - 6 * u ** 2))
    d('#c57351', x, low - R(11 - 6 * u ** 2), 2, 1)
  }
})

// The rod at the bow, and on it the lamp.
const bow = (it) => ({ x: R(it.x) - 27, y: R(it.y) - 33 })
function lantern(it, b) {
  const { d } = b
  const { x, y } = bow(it)
  d(ink, x + 3, y - 6, 3, 14)
  d('#6d6262', x + 4, y - 5, 1, 12)
  d(ink, x - 1, y - 6, 6, 3)
  d('#6d6262', x, y - 5, 4, 1)
  d(ink, x - 4, y - 3, 8, 10)
  d(it.lit ? '#ffcc87' : '#1b2436', x - 3, y - 1, 6, 6)
  if (it.lit) d('#fff3bb', x - 1, y, 2, 4)
  else d('#3a6a70', x - 2, y, 1, 3)
  d('#978677', x - 3, y - 2, 6, 1)
}

// ---- where it is

const X = (it, col) => leftOf(it.land.col0) + col * 16
const Y = (it, row) => topOf(it.land.row0) + row * 16
const colOf = (it) => (it.x - X(it, 0)) / 16

/** How high the water stands for it, or the mud when that lies higher. */
function floats(it, w) {
  it.lake ??= it.land.things.find((one) => one.name === 'long-water')
  const level = it.lake?.level ?? Y(it, 30)
  const from = Y(it, 30)
  if (level <= from + 6) return from + 5
  const x = R(it.x)
  for (let y = from; y < level + 5; y += 2) if (w.plane.filled(x, y, y + 2)) return y
  return level + 5
}
const dry = (it) => it.lake && it.lake.level > Y(it, 30) + 24

const long = route.slice(1).map(([c, r], n) => Math.hypot(c - route[n][0], r - route[n][1]) * 16)
const whole = long.reduce((sum, one) => sum + one, 0)
function onRoute(it, s) {
  let n = 0
  while (n < long.length - 1 && s > long[n]) s -= long[n++]
  const u = clamp(s / long[n], 0, 1)
  const [a, z] = [route[n], route[n + 1]]
  return [X(it, a[0] + (z[0] - a[0]) * u), Y(it, a[1] + (z[1] - a[1]) * u) + 5]
}

const landings = (it) => [X(it, pier.end), X(it, pier.slip)]
const nearest = (it, x) => landings(it).reduce((a, z) => (Math.abs(z - x) < Math.abs(a - x) ? z : a))

// ---- alone

function waits(it, w, dt) {
  const h = w.hero
  it.alone += dt
  it.lit = true
  it.helped = 0
  const swift = w.on(it.land, 'boat')
  // It knows its own way home. Once it is hers it comes to whichever landing she is at.
  const home = swift && Math.abs(h.y - it.y) < 260 ? nearest(it, h.x) : X(it, pier.slip)
  if (it.alone < (swift ? 1.2 : 9) || dry(it)) return drifts(it, dt, 0)
  const gap = home - it.x
  if (Math.abs(gap) < 2 && Math.abs(it.v) < 14) return void Object.assign(it, { x: home, v: 0 })
  drifts(it, dt, Math.sign(gap) * Math.min(swift ? 150 : 84, 14 + Math.abs(gap) * 1.6))
  it.x = Math.sign(home - it.x) === Math.sign(gap) ? it.x : home
}

function drifts(it, dt, goal, push = 90) {
  it.v = toward(it.v, goal, push * dt)
  it.x += it.v * dt
}

// In the cave it takes on water at last, and is found at the slip again.
function sinks(it, w, dt) {
  it.alone += dt
  if (it.alone < 4) return
  it.sunk = Math.min(1, it.sunk + dt * 0.7)
  if (it.sunk < 1) return
  Object.assign(it, { mode: 'lake', x: X(it, pier.slip), s: 0, v: 0, alone: 9 })
  it.y = floats(it, w)
}

// ---- with her

function board(it, w, h) {
  const trip = {
    land: it.land.id,
    stance: 'stand',
    phase: 'in',
    spent: 0,
    x: h.x,
    y: h.y,
    rewound: h.rewound,
    prompt: () => (it.mode === 'lake' && trip.phase === 'go' ? (it.lit ? 'Put out' : 'Light') : null),
    step: (hero, input, dt) => sails(it, w, hero, input, dt),
  }
  // From the end of the pier there is only one way to go.
  it.way = it.x < (X(it, pier.slip) + X(it, pier.end)) / 2 ? 1 : -1
  Object.assign(it, { trip, alone: 0, dark: 0, hands: 0, lit: true })
  mount(h, trip)
  w.noise('creak', it.x, it.y)
  return 'ride'
}

function leaves(it, w, h, jump) {
  it.trip = null
  it.alone = 0
  h.ride = null
  if (!jump) return
  h.vy = -300
  h.vx = 60 * h.dir
}

function sails(it, w, h, input, dt) {
  const { trip } = it
  if (!trip || h.rewound !== trip.rewound) return leaves(it, w, h, false)
  trip.spent += dt
  const seat = { x: it.x + 5, y: R(it.y) - 9 }
  if (trip.phase === 'out') return arrives(it, w, h)
  if (trip.phase === 'in') {
    if (leap(h, trip, seat.x, seat.y)) trip.phase = 'go'
    return
  }
  if (it.mode === 'under') dives(it, w, h, dt)
  else rows(it, w, h, input, dt)
  if (trip.phase !== 'go') return
  h.x = it.x + 5
  h.y = h.lastFloor = R(it.y) - 9
  h.vx = h.vy = 0
  trip.stance = it.mode === 'under' || it.helped > 0.3 ? 'sit' : 'stand'
  if (input.jump) leaves(it, w, h, true)
}

function rows(it, w, h, input, dt) {
  if (input.use) lamp(it, w, !it.lit)
  const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0)
  if (steer) h.dir = it.way = steer
  it.hands = steer ? 0 : it.hands + dt
  tow(it, w, dt)
  if (it.mode === 'under') return
  const fast = w.on(it.land, 'boat') ? 108 : 72
  // With its lamp out it only drifts, unless she pushes it along.
  let goal = it.lit || steer ? it.way * fast : 0
  if (it.helped >= 1) goal = clamp((X(it, down) - it.x) * 1.4, -46, 46)
  if (dry(it)) goal = 0
  const before = it.x
  drifts(it, dt, goal, it.helped >= 1 ? 40 : 110)
  const [west, east] = landings(it)
  it.x = clamp(it.x, west, east)
  if (it.x !== before || !goal) return
  // At the end of its way she steps onto the boards by herself.
  it.v = 0
  const x = it.x === west ? it.x - 4 : it.x + 4
  Object.assign(it.trip, { phase: 'out', spent: 0, x: h.x, y: h.y, to: { x, y: Y(it, 28) } })
}

function lamp(it, w, lit) {
  it.lit = lit
  it.dark = 0
  const { x, y } = bow(it)
  w.noise(lit ? 'light' : 'hush', x, y)
  if (!lit)
    w.puff({ x, y: y - 4, count: 4, vy: -16, spread: 8, life: 0.8, colors: ['#978677', '#6d6262'] })
}

// The three of them. By lamplight they keep their distance; in the dark one after the other comes to the bow.
function tow(it, w, dt) {
  const col = colOf(it)
  const there = dusky(it.land, w) && col > middle[0] - 6 && col < middle[1] + 2 && !dry(it)
  const inside = col >= middle[0] && col <= middle[1]
  it.near = toward(it.near, there ? 1 : 0, dt * 0.8)
  const helps = !it.lit && there && inside && it.hands > 0.8
  it.helped = helps ? it.helped + dt * 0.8 : Math.max(0, it.helped - dt * 2)
  if (!it.lit && !helps) {
    it.dark += dt
    if (it.dark > relights) lamp(it, w, true)
  } else it.dark = 0
  if (it.helped < 2 || Math.abs(it.x - X(it, down)) > 5) return
  Object.assign(it, { mode: 'under', s: 0, v: 0 })
  w.call('splash', it.x, it.y, it, 200, { sound: 'pour' })
}

function dives(it, w, h, dt) {
  // Slowly under, and slower again as it comes up.
  const goal = clamp(26 + it.s * 0.7, 0, Math.min(quick, 30 + (whole - it.s) * 1.3))
  it.v = toward(it.v, goal, 120 * dt)
  it.s = Math.min(whole, it.s + it.v * dt)
  const [x, y] = onRoute(it, it.s)
  if (Math.abs(x - it.x) > 0.3) h.dir = Math.sign(x - it.x)
  it.x = x
  it.y = y
  if (w.ticks % 14 === 0 && it.s < whole - 30)
    w.puff({
      x: x + 14,
      y: y - 44,
      count: 2,
      vy: -36,
      spread: 14,
      life: 1,
      colors: ['#a9cfc4', '#66a6a2'],
    })
  if (it.s < whole) return
  w.call('splash', it.x, it.y, it, 160)
  Object.assign(it, { mode: 'cave', sunk: 0 })
  const to = { x: X(it, bank[0]), y: Y(it, bank[1]) }
  Object.assign(it.trip, { phase: 'out', spent: 0, x: h.x, y: h.y, to, found: true })
}

function arrives(it, w, h) {
  const { to, found } = it.trip
  if (!leap(h, it.trip, to.x, to.y)) return
  it.trip = null
  it.alone = 0
  stand(w, h, to)
  if (found) done(w, it, { sets: 'towed' })
}

// ---- the thing

const kind = {
  always: true,
  layer: 3,
  reach: 22,
  toolPoint: bow,
  // Wind the little shutter from the pier. It will go dark while
  // she is rowing, if she boards before the spring trips.
  acceptsTool:it=>it.lit && it.mode==='lake' && !it.sunk && !dry(it),
  touchedBy:{key(it,w) {
    if (it.trip?.phase === 'go') lamp(it,w,false)
    else w.noise('knock',bow(it).x,bow(it).y)
    return 'operate'
  }},
  start(it) {
    it.x = X(it, pier.slip)
    it.y = Y(it, 30) + 5
    Object.assign(it, { mode: 'lake', v: 0, s: 0, way: -1, alone: 9, lit: true, dark: 0, hands: 0 })
    Object.assign(it, { near: 0, helped: 0, sunk: 0, trip: null })
  },
  prompt: (it) =>
    it.trip || it.sunk > 0 || it.mode !== 'lake' || dry(it) ? null : 'Climb in',
  use(it, w, h) {
    if (it.trip || it.sunk > 0) return
    if (dry(it)) {
      w.noise('knock', it.x, it.y)
      return 'locked'
    }
    if (it.mode === 'cave') return 'locked'
    return board(it, w, h)
  },
  step(it, w, dt) {
    if (it.trip && w.hero.ride !== it.trip) {
      it.trip = null
      it.alone = 0
    }
    if (it.mode === 'cave') sinks(it, w, dt)
    else if (it.mode === 'under' && !it.trip) {
      // She has let go of it down there: it comes up again where it belongs.
      it.mode = 'cave'
      it.alone = 4
    } else if (it.mode === 'lake') {
      if (!it.trip) {
        waits(it, w, dt)
        it.near = toward(it.near, 0, dt)
      }
      it.sunk = Math.max(0, it.sunk - dt * 0.9)
      it.y = floats(it, w)
    }
  },
  light: (it) => {
    if (it.mode === 'under') return { x: it.x - 20, y: it.y - 26, radius: 86 }
    return it.lit && it.sunk < 0.5 ? { ...bow(it), radius: 74 } : null
  },
  paint(it, b, w, t) {
    if (it.sunk >= 1) return
    const { ctx } = b
    const rock = w.reduced || it.mode === 'under' ? 0 : R(Math.sin(t * 1.6) * 0.8)
    ctx.save()
    ctx.translate(0, rock + it.sunk * 40)
    ctx.globalAlpha *= 1 - it.sunk
    if (it.mode === 'under') shell(it, b, w, t)
    hull(ctx, R(it.x), R(it.y))
    lantern(it, b)
    ctx.restore()
    const { x, y } = bow(it)
    if (it.lit && it.mode !== 'under' && !it.sunk) emit(ctx, x, y + 2, 74, '#ffcc87', 1.2)
    helpers(it, b, w, t)
  },
}

// The air they bring along. It lies round the boat like glass.
function shell(it, b, w, t) {
  const [x, y] = [R(it.x), R(it.y) - 24]
  for (let v = -30; v <= 27; v++) {
    const half = R(39 * Math.sqrt(Math.max(0, 1 - (v / 30) ** 2)))
    const wave = w.reduced ? 0 : R(Math.sin(t * 3 + v * 0.35))
    b.d('#a9cfc422', x - half, y + v, 2 * half, 1)
    b.d(v < -8 ? '#dff2d2' : '#66a6a2', x - half + wave, y + v, v < -22 ? 5 : 1, 1)
    b.d('#66a6a2', x + half + wave - (v < -22 ? 4 : 0), y + v, v < -22 ? 5 : 1, 1)
  }
  b.d('#dff2d2', x - 22, y - 20, 9, 1)
  b.d('#dff2d2', x - 26, y - 17, 5, 1)
}

const posts = [
  [-46, -30, 0],
  [-54, -14, 1.9],
  [-40, -46, 3.7],
]
function helpers(it, b, w, t) {
  const under = it.mode === 'under'
  const shine = under ? 1 : it.near
  if (shine < 0.05 || it.mode === 'cave') return
  for (const [n, [u, v, phase]] of posts.entries()) {
    // One after the other, and by lamplight only as far as the edge of it.
    const come = under ? 1 : clamp(it.helped * 1.3 - n * 0.35, 0, 1)
    const far = 1 - come * come * (3 - 2 * come)
    const swing = w.reduced ? 0 : 1
    const x = it.x + u - far * (64 + n * 26) + swing * R(5 * Math.sin(t * 1.1 + phase))
    const y = it.y + v - far * (26 + n * 9) + swing * R(4 * Math.sin(t * 1.7 + phase))
    drawn(b, R(x), R(y), shine, swing * t + phase)
    emit(b.ctx, x, y, 40, '#dff2d2', shine)
    // They pull on threads of mist.
    if (come < 0.95) continue
    const end = bow(it)
    for (let u = 0.2; u < 0.95; u += 0.12) b.d('#8fc7b4', x + (end.x - x) * u, y + (end.y - y) * u, 2, 1)
  }
}

export const reedBoat = {
  id: 'reed-boat',
  kind,
  free: true,
  x: 0,
  y: 0,
  w: wide,
  h: 30,
  twin(it, b) {
    if (it.mode !== 'lake') return
    hull(b.ctx, R(it.x), R(it.y) - 2)
    lantern(it, b)
  },
}
