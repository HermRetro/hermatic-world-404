import { emit } from '../../../lighting/lights.js'
import { ride } from '../ride.js'
import { footAt, openAt, surfaceFrom } from './ride-path.js'
import { facing } from './ride-rails.js'
import * as art from './ride-art.js'

const { ink, plum, violet, red, rose, peach, cream, wood } = art
const R = Math.round
const S = Math.sin

// ---- the heron ----

const down = { light: '#a9a2c0', face: '#7a7296', dark: '#4d4769' }

// A neck of three bends, thinner towards the head.
function bow(b, points, tones) {
  const [a, p, q, z] = points
  for (let i = 0; i <= 40; i++) {
    const u = i / 40
    const k = 1 - u
    const mix = (n) => k ** 3 * a[n] + 3 * k * k * u * p[n] + 3 * k * u * u * q[n] + u ** 3 * z[n]
    const half = 3 - 1.4 * u
    b.d(tones.face, mix(0) - half, mix(1), 2 * half, 3)
    b.d(tones.light, mix(0) - half + 1, mix(1), Math.max(1, half), 2)
  }
}

function head(b, x, y, { shut = false, tucked = false } = {}) {
  b.line(ink, x - 2, y - 3, x - 13, y, 2)
  b.line(ink, x - 2, y - 2, x - 10, y + 3)
  b.disk(down.light, x, y, 4, 3)
  b.d(cream, x - 2, y + 1, 5, 2)
  b.d(ink, x - 3, y - 3, 6, 2)
  b.d(shut ? down.dark : peach, x + 1, y - 1, 2, shut ? 1 : 2)
  if (!shut) b.d(ink, x + 2, y - 1)
  if (tucked) return
  b.d('#ed965b', x + 4, y - 1, 7, 2)
  b.d('#ed965b', x + 11, y, 4, 1)
  b.d(rose, x + 4, y + 1, 5, 1)
}

function trunk(b, x, y) {
  b.disk(down.face, x, y, 19, 9)
  b.disk(down.light, x + 3, y - 3, 14, 5)
  b.disk(down.dark, x - 3, y + 5, 13, 3)
  // Long feathers over the tail, and a pale breast.
  for (const [u, v, l] of [
    [-13, -1, 15],
    [-12, 2, 13],
    [-10, 5, 9],
  ]) {
    b.line(down.dark, x + u, y + v, x + u - l, y + v + 5, 2)
    b.line(down.face, x + u, y + v - 1, x + u - l + 3, y + v + 3)
  }
  for (let i = 0; i < 5; i++) b.line(cream, x + 12 + (i % 2), y - 2 + i * 2, x + 9 + i, y + 5 + i)
  // A saddle: somebody's old picnic blanket.
  b.d(red, x - 9, y - 10, 15, 6)
  b.d('#6d3945', x - 9, y - 5, 15, 2)
  for (const u of [-7, -3, 1]) b.d(cream, x + u, y - 10, 2, 7)
  b.d(peach, x - 9, y - 10, 15, 1)
}

function leg(b, points) {
  for (let i = 1; i < points.length; i++) b.line('#bf7161', ...points[i - 1], ...points[i], 2)
  const [x, y] = points.at(-1)
  b.d('#ed965b', x - 2, y, 8, 1)
  const [u, v] = points[1]
  b.d(peach, u, v - 1, 3, 3)
}

const paper = { w: 120, h: 92 }
const drawing = (paint) => art.sprite(paper.w, paper.h, art.inked(paint))
const poses = {
  wait: drawing((b) => {
    leg(b, [
      [58, 62],
      [57, 76],
      [59, 90],
    ])
    leg(b, [
      [64, 62],
      [71, 70],
      [63, 74],
    ])
    trunk(b, 60, 54)
    bow(
      b,
      [
        [74, 50],
        [92, 40],
        [66, 34],
        [79, 20],
      ],
      down,
    )
    head(b, 81, 18)
  }),
  // Asleep, with its beak in its feathers.
  doze: drawing((b) => {
    leg(b, [
      [59, 62],
      [58, 76],
      [60, 90],
    ])
    trunk(b, 60, 54)
    bow(
      b,
      [
        [74, 50],
        [86, 40],
        [76, 34],
        [69, 40],
      ],
      down,
    )
    head(b, 70, 41, { shut: true, tucked: true })
  }),
  stand: drawing((b) => {
    leg(b, [
      [56, 62],
      [54, 76],
      [56, 90],
    ])
    leg(b, [
      [64, 62],
      [65, 76],
      [64, 90],
    ])
    trunk(b, 60, 54)
    bow(
      b,
      [
        [74, 50],
        [94, 44],
        [76, 32],
        [88, 24],
      ],
      down,
    )
    head(b, 90, 22)
  }),
  fly: drawing((b) => {
    leg(b, [
      [46, 60],
      [30, 64],
      [12, 66],
    ])
    trunk(b, 60, 54)
    bow(
      b,
      [
        [74, 52],
        [92, 56],
        [84, 42],
        [95, 44],
      ],
      down,
    )
    head(b, 97, 44)
  }),
}

// One wing at four angles: feathers from the shoulder, each a little behind the last.
const beats = [-0.62, -0.25, 0.75, -0.1].map((lift) => [
  drawing((b) => wing(b, lift, { light: down.face, face: down.dark, dark: plum })),
  drawing((b) => wing(b, lift, down)),
])
function wing(b, lift, tones) {
  const [x, y] = [60, 50]
  for (let n = 0; n < 11; n++) {
    const u = n / 10
    const long = 44 - 20 * u
    const X = x - 12 - long * (0.55 + 0.45 * u) * (1 - Math.abs(lift) * 0.35) + 8 * (1 - u)
    const Y = y + long * lift * (1 - u * 0.45) + 9 * u
    b.line(n < 5 ? tones.dark : tones.face, x + 6 - n * 1.6, y + n * 0.5, X, Y, 4)
    if (n % 2) b.line(tones.dark, x - 2, y + n * 0.5 + 2, X + 3, Y + 2)
  }
  b.line(tones.light, x + 7, y - 1, x - 10, y + 24 * lift, 3)
  b.line(tones.light, x - 10, y + 24 * lift, x - 26, y + 40 * lift, 2)
}

const aloft = (it) => it.trip?.phase === 'go' || it.bound !== null

// Which beat its wings are at. Climbing it works, sinking it glides.
function beat(it, w) {
  if (w.reduced) return beats[1]
  if (it.ty * it.way > 0.12) return beats[S(it.travel * 0.03) > 0.6 ? 3 : 1]
  return beats[Math.floor(Math.abs(it.travel) / 26) % 4]
}

/**
 * A heron as tall as a gate, with a picnic blanket for a saddle. It waits on one leg and dozes off when nobody
 * comes. It climbs, looks around and sets her down on the other side. Jump lets go, E asks its opinion.
 * Options: `to`, `sag` (how high it climbs, below 0; it knows by itself), `from`, `far`, `when`, `halfway`,
 * `sets`. It needs open air all the way: it never goes through rock.
 */
export const bird = ride({
  w: 44,
  h: 70,
  word: 'Climb on',
  call: 'Whistle',
  ring: 'whistle',
  toot: 'heron',
  stance: 'sit',
  seat: { x: -3, y: 45 },
  bore: null,
  brisk: 0.85,
  pull: 0.5,
  sag: (points) => {
    const [a, z] = [points[0], points.at(-1)]
    return -Math.min(110, 30 + Math.hypot(z.x - a.x, z.y - a.y) * 0.12)
  },
  run: (it) => (it.ty * it.way > 0.12 ? 'gust' : 'wings'),
  stride: 104,
  start(it, w) {
    it.lone = w.time
  },
  step(it, w) {
    it.guest = Math.hypot(w.hero.x - it.x, w.hero.y - it.y)
    if (aloft(it) || it.guest < 120) it.lone = w.time
  },
  depart: feathers,
  arrive: feathers,
  paint(it, b, w) {
    const side = facing(it)
    const flip = side < 0
    if (aloft(it)) {
      const [far] = beat(it, w)
      far(b.ctx, it.x + side * 5, it.y - 4, { flip })
      poses.fly(b.ctx, it.x, it.y, { flip })
      return
    }
    const asleep = w.time - it.lone > 6
    const awake = it.guest < 70 ? 'stand' : 'wait'
    poses[asleep ? 'doze' : awake](b.ctx, it.x, it.y, { flip })
    if (asleep && !w.reduced) {
      const u = (w.time * 0.35) % 1
      const [x, y] = [R(it.x + side * (18 + 9 * u)), R(it.y - 58 - 16 * u)]
      const size = 2 + R(2 * u)
      b.d(cream, x, y, size + 1)
      b.line(cream, x + size, y, x, y + size)
      b.d(cream, x, y + size, size + 1)
    }
  },
  near(it, b, w) {
    if (!aloft(it)) return
    const flip = facing(it) < 0
    beat(it, w)[1](b.ctx, it.x, it.y, { flip })
  },
})

function feathers(it, w) {
  w.noise('wings', it.x, it.y - 40)
  w.puff({
    x: it.x,
    y: it.y - 34,
    wide: 20,
    count: 9,
    size: 2,
    vy: -24,
    spread: 46,
    gravity: 34,
    drag: 2.4,
    life: 1.5,
    colors: [down.light, down.face, cream],
  })
}

// ---- the leaf ----

const blade = art.sprite(
  78,
  22,
  art.inked((b) => {
    for (let u = 2; u < 76; u++) {
      const k = (u - 39) / 37
      const half = 5.5 * Math.sqrt(Math.max(0, 1 - k * k)) + 1
      const y = 13 - 7 * k * k * (k > 0 ? 1.1 : 0.8)
      const nick = u % 11 === 0 ? 1 : 0
      b.d(red, u, y - half * 0.5 + nick, 1, half)
      b.d('#c9604f', u, y - half * 0.5 + nick, 1, half * 0.55)
      b.d(peach, u, y - half * 0.5 + nick, 1, 1)
      b.d('#6d3945', u, y + half * 0.5, 1, 1)
      if (u % 8 === 3) b.line('#7a3f52', u, y, u + 4, y + half * 0.45)
    }
    b.line('#6d3945', 70, 5, 76, 1, 2)
  }),
)
const lip = art.sprite(
  78,
  22,
  art.inked((b) => {
    for (let u = 9; u < 68; u++) {
      const k = (u - 39) / 37
      const y = 14 - 7 * k * k
      b.d(u % 11 ? '#a45658' : '#7a3f52', u, y, 1, 3 - R(2 * Math.abs(k)))
      b.d(rose, u, y, 1, 1)
    }
  }),
)

const flies = 7
const leafHigh = (it) => (it.ends[0].y <= it.ends[1].y ? 0 : 1)
const lowering = (it) => it.ty * it.way > 0

/**
 * A leaf as big as a bed, on three vines. She lies down and does nothing: fireflies settle on it one by one
 * and it sinks. Whoever fidgets with Left and Right scares them off and it hardly moves; Up shakes them off for
 * good and it springs back. Jump rolls off.
 * Options: `to` (`[0, 14]`, straight down), `from`, `far`, `when`, `halfway`, `sets`.
 */
export const leaf = ride({
  w: 62,
  h: 24,
  word: 'Lie down',
  call: 'Shake',
  ring: 'rustle',
  stance: 'lie',
  seat: { y: 9 },
  deck: { half: 27, up: 8 },
  bore: { w: 88, h: 58 },
  bare: true,
  brisk: 0.72,
  pull: 0,
  run: 'creak',
  stride: 74,
  start(it, w) {
    const { x, y } = it.ends[leafHigh(it)]
    const roof = surfaceFrom(w, x, y - 60, 130, -1)
    it.knot = roof === null ? y - 84 : roof
    it.hung = roof !== null
    it.calm = 0
    it.settled = 0
  },
  pace(it, w, h, input) {
    const fidget = input.left || input.right
    if (fidget && it.calm > 0.3 && lowering(it)) w.noise('rustle', it.x, it.y)
    it.calm = fidget ? 0 : Math.min(1, it.calm + (it.v > 0 ? 0.018 : 0))
    if (!lowering(it)) return fidget ? 2 : 1.5
    // The first three land at once, so it dips before she can wonder.
    return fidget ? 0.25 : 0.7 + 1.1 * it.calm
  },
  step(it, w, dt) {
    if (!it.trip) it.calm = Math.min(1, it.calm + dt * 0.4)
    const deep = Math.abs(it.y - it.ends[leafHigh(it)].y) / Math.max(1, it.line.length)
    const goal = it.trip && !lowering(it) ? 0 : it.calm ? Math.min(flies, 3 + 5 * deep) : 0
    it.settled += Math.max(-9 * dt, Math.min(7 * dt, goal - it.settled))
  },
  light: (it) => ({ x: it.x, y: it.y - 12, radius: 34 + 9 * it.settled }),
  arrive(it, w) {
    w.puff({ x: it.x, y: it.y, wide: 30, count: 8, colors: ['#91ac76', peach, rose] })
  },
  paint(it, b, w, t) {
    const x = R(it.x)
    const y = R(it.y)
    vine(b, x + 2, it.knot, y - 8, x)
    blade(b.ctx, x, y - 1)
    for (let n = 0; n < flies; n++) {
      // On the rim while it is calm, in a cloud around it when it is not.
      const rest = Math.max(0, Math.min(1, it.settled - n))
      const [u, v] = [-30 + n * 10, -13 - Math.abs(n - 3) * 1.5]
      const swing = w.reduced ? n * 0.9 : t * (0.7 + n * 0.13) + n * 0.9
      const px = x + u * (1 + 0.5 * (1 - rest)) + (1 - rest) * 22 * S(swing)
      const py = y + v - (1 - rest) * (26 + 13 * S(swing * 1.7 + 1))
      const glow = w.reduced ? 1 : 0.7 + 0.3 * S(t * 1.6 + n * 2)
      b.d(ink, R(px) - 1, R(py) - 1, 4, 3)
      b.d(glow > 0.6 ? cream : peach, R(px), R(py), 2, 2)
      emit(b.ctx, px, py, 15 + 7 * glow, undefined, 0.35 + 0.3 * rest)
    }
  },
  near(it, b) {
    const x = R(it.x)
    const y = R(it.y)
    vine(b, x - 25, it.knot, y - 6, x - 8)
    vine(b, x + 26, it.knot, y - 8, x + 9)
    lip(b.ctx, x, y - 1)
  },
  post(b, end, it) {
    if (end.which !== leafHigh(it) || it.hung) return
    // Two logs that lean on each other hold it where there is no roof.
    const x = end.x
    for (const side of [-1, 1]) {
      b.line(ink, x + side * 52 - 4, end.y + 3, x - side * 7 - 4, it.knot - 9, 8)
      b.line(wood.dark, x + side * 52 - 3, end.y + 2, x - side * 7 - 3, it.knot - 9, 6)
      b.line(
        side < 0 ? wood.light : wood.face,
        x + side * 52 - 3,
        end.y + 2,
        x - side * 7 - 3,
        it.knot - 9,
        2,
      )
    }
    for (let i = 0; i < 4; i++) b.d(i % 2 ? '#91ac76' : '#46625c', x - 7, it.knot - 1 + i * 2, 15, 2)
    b.d(ink, x - 7, it.knot + 7, 15, 1)
  },
})

// A vine with small leaves, from its knot to the rim of the leaf.
function vine(b, x, from, to, top) {
  const { f } = b.ctx.getTransform()
  const first = Math.max(from, R(-f) - 4)
  const slant = (y) => {
    const near = Math.min(1, (y - from) / 70)
    return R(top + (x - top) * near)
  }
  for (let y = first; y < to; y++) {
    b.d(ink, slant(y) - 1, y, 3, 1)
    b.d(y % 9 < 5 ? '#46625c' : '#5f8268', slant(y), y)
    if ((y - from) % 23 === 6) {
      const side = (y - from) % 46 === 6 ? 1 : -1
      b.d(ink, slant(y) + (side > 0 ? 1 : -5), y - 1, 5, 4)
      b.d('#91ac76', slant(y) + (side > 0 ? 1 : -4), y, 4, 2)
    }
  }
}

// ---- the mole tunnel ----

const deepUnder = 30
const thin = 46

// The floor right above a place in the earth, or null when the earth is too thick to show anything.
function roofOf(w, x, y) {
  for (let v = y; v > y - thin; v -= 2) if (openAt(w, x, v)) return footAt(w, x, v, 6)
  return null
}

function heap(b, x, y, half, tall, cap) {
  for (let i = 0; i < tall; i++) {
    const w = R(half * Math.sqrt(1 - ((tall - i) / (tall + 1)) ** 2))
    b.d(ink, x - w - 1, y - tall + i, 2 * w + 2)
    b.d(i < tall * 0.45 ? '#8a5262' : '#533951', x - w, y - tall + i, 2 * w)
    if (i < 2) b.d(cap, x - w, y - tall + i, 2 * w)
    else b.d(rose, x - w, y - tall + i, 2)
  }
}

/**
 * A mole's tunnel. She crawls into a hill and scoots through the earth: from above only a bulge runs along,
 * from the side the burrow shows where it goes deep. Holding Up she looks out where the earth is thin.
 * Options: `to` (the other hill; points in between where it should go another way than straight), `from`,
 * `when`, `halfway`, `sets`.
 */
export const tunnel = ride({
  w: 30,
  h: 26,
  rooted: true,
  clings: true,
  word: 'Crawl in',
  stance: 'lie',
  bore: { w: 36, h: 27, open: true },
  hidden: true,
  bare: true,
  brisk: 1.15,
  pull: 0.2,
  run: 'dig',
  stride: 58,
  toot: 'mole',
  lay(it, w, points) {
    if (it.bore === undefined) it.bore = (x, y) => !openAt(w, x, y) && roofOf(w, R(x), R(y)) === null
    const line = [points[0]]
    for (let i = 1; i < points.length; i++) {
      const [a, z] = [points[i - 1], points[i]]
      const steps = Math.max(1, R(Math.abs(z.x - a.x) / 24))
      for (let n = i > 1 ? 0 : 1; n < steps; n++) {
        const u = n / steps
        const x = R(a.x + (z.x - a.x) * u)
        const y = R(a.y + (z.y - a.y) * u)
        // Under open ground it keeps just below the surface, wherever that goes.
        const floor = openAt(w, x, y) ? surfaceFrom(w, x, y, 90) : roofOf(w, x, y)
        line.push({ x, y: (floor ?? y) + deepUnder, bend: 24 })
      }
    }
    return [...line, points.at(-1)]
  },
  pace: (it, w, h, input) => (input.up && it.above !== null ? 0.5 : 1),
  aboard(it, w, h, input) {
    // Looked up every few pixels: the earth above does not change.
    const place = R(it.s / 4)
    if (place !== it.place) {
      it.place = place
      it.above = roofOf(w, R(it.x), R(it.y) - 8)
    }
    it.trip.hidden = it.above !== null || !it.line.at(it.s).ty
    it.peeks = !!input.up && it.above !== null
    if (it.above !== null && w.ticks % 10 === 0)
      w.puff({
        x: it.x,
        y: it.above - 6,
        wide: 10,
        count: 2,
        vy: -60,
        spread: 34,
        life: 0.5,
        gravity: 260,
      })
  },
  live(it, b, w) {
    const { trip } = it
    if (trip?.phase !== 'go' || w.rewinding) return
    // The bulge, and the earth settling behind it.
    for (const [behind, half, tall] of [
      [46, 8, 2],
      [30, 11, 4],
      [15, 14, 7],
      [0, 17, 11],
    ]) {
      const at = it.line.at(it.s - it.way * behind)
      const y = roofOf(w, R(at.x), R(at.y) - 8)
      if (y === null) continue
      const x = R(at.x)
      if (!behind && it.peeks) art.face(b, x, y - tall - 3, w.hero.dir)
      heap(b, x, y + 2, half, tall, peach)
      if (behind) continue
      b.tuft(x - 5, y - tall + 3, 4)
    }
  },
  post(b, end, it) {
    const out = end.which ? 1 : -1
    const side = out * (Math.sign(it.ends[1].x - it.ends[0].x) || 1)
    const { x, y } = end
    heap(b, x - side * 3, y + 3, 29, 21, peach)
    heap(b, x + side * 22, y + 3, 13, 9, peach)
    // The hole, worn smooth, with a mat somebody put there.
    for (let i = 0; i < 17; i++) {
      const w = R(11 * Math.sqrt(1 - ((16 - i) / 17) ** 2))
      b.d(ink, x - w, y - 14 + i, 2 * w)
      if (i > 5) b.d('#1b1730', x - w + 2, y - 14 + i, 2 * w - 4)
    }
    b.d(ink, x - 13, y + 1, 26, 4)
    b.d('#a45658', x - 12, y + 2, 24, 2)
    for (let u = -10; u < 12; u += 4) b.d(peach, x + u, y + 2, 2, 1)
    // A spoon, for digging.
    const u = x + side * 21
    b.line(ink, u - 1, y - 21, u - 1, y - 4, 3)
    b.d('#a9a2c0', u, y - 14, 1, 11)
    b.disk(ink, u, y - 19, 4, 5)
    b.disk('#a9a2c0', u, y - 19, 3, 4)
    b.d(cream, u - 1, y - 21, 1, 3)
    b.d(violet, u + 1, y - 19, 1, 3)
  },
})
