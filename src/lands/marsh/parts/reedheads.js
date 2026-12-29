import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { sitting } from './onlooker.js'
import { edgeOf } from './spot.js'

// Three reeds beside the carousel are thicker than all others and have never flowered: there was nobody to
// flower for. Once bees live in the canopy their heads open by day, as broad as plates, and bear her. At night
// they shut, slowly enough to step off. On the pond lilies do the same, each with a frog that has come to look.
const R = Math.round
const S = Math.sin
const [from, to] = [7, 18.4]
const slow = 2.6
const wide = 46
const [stem, light, dark, leaf] = ['#44634f', '#a9b27a', '#27443f', '#6f8a5e']

const awake = (w) => !!w.on(null, 'canopy/bees') && w.hour() >= from && w.hour() < to

function opens(it, w, dt) {
  const goal = awake(w) || it.warmed>w.time ? 1 : 0
  const before = it.open
  it.open += Math.max(-dt / slow, Math.min(dt / slow, goal - it.open))
  if (before === 0 && it.open > 0) w.noise('rustle', it.x, it.y, { soft: true })
}

// Each has one that comes by, sits, and has forgotten something.
function bee(b, w, x, y, n, t) {
  const u = w.reduced ? 0.3 : t * 0.9 + n * 2.1
  const [dx, dy] = [22 * S(u) + 7 * S(u * 2.7), 5 * S(u * 1.9) - 9]
  const [px, py] = [R(x + dx), R(y + dy)]
  b.d(ink, px - 2, py - 1, 5, 4)
  b.d('#ffcc87', px - 1, py, 3, 2)
  b.d(ink, px, py, 1, 2)
  b.d('#dff2d2', px - 1, py - 2 + (Math.floor(t * 6) % 2 && !w.reduced ? 1 : 0), 2, 1)
}

const reed = {
  layer: 2,
  // After the bees arrive a little borrowed light makes one bud
  // think it is day. Climb by moving the light up the stalks.
  touchedBy:{lens(it,w) {
    it.warmed=w.time+9
    w.noise('light',it.x,it.y-5)
    return 'operate'
  }},
  acceptsTool:(it,w)=>!awake(w) && w.on(null,'canopy/bees') && !(it.warmed>w.time),
  light:(it,w)=>it.warmed>w.time?{x:it.x,y:it.y-6,radius:56,hot:false}:null,
  start(it, w) {
    it.open = awake(w) ? 1 : 0
    it.dip = 0
    it.root = edgeOf(it.land, it.foot)
  },
  box: (it) =>
    it.open > 0.6 && {
      left: it.x - wide / 2 + 2,
      right: it.x + wide / 2 - 2,
      top: it.y - 6,
      bottom: it.y,
      ledge: true,
    },
  landed(it, w) {
    it.dip = 1
    w.puff({
      x: it.x,
      y: it.y - 8,
      vy: -26,
      spread: 40,
      wide,
      count: 8,
      gravity: 20,
      colors: ['#ffcc87', '#fff3bb'],
    })
    w.noise('rustle', it.x, it.y)
    if (it.last) done(w, it)
  },
  step(it, w, dt) {
    opens(it, w, dt)
    it.dip = Math.max(0, it.dip - dt * 2)
    // It gives way when she brushes past, bud or not.
    const h = w.hero
    if (Math.abs(h.x - it.x) < 12 && Math.abs(h.vx) > 60 && h.y > it.y - 20)
      it.dip = Math.max(it.dip, 0.6)
  },
  paint(it, b, w, t) {
    const sway = w.reduced ? 0 : 1.4 * S(t * 0.8 + it.n * 2) * (1 - it.open * 0.6)
    const top = R(it.y + 3 * it.dip * S(it.dip * 5))
    const tall = it.root - top
    // A stem as thick as an arm, with a leaf at every joint.
    for (let v = 0; v < tall; v++) {
      const u = R(it.x + sway * (1 - v / tall) + it.bend * S((v / tall) * Math.PI))
      const thick = v > tall * 0.6 ? 6 : 5
      b.d(ink, u - 3, top + v, thick + 2, 1)
      b.d(v % 26 === 9 ? dark : stem, u - 2, top + v, thick, 1)
      b.d(v % 26 === 10 ? light : leaf, u - 2, top + v, 1, 1)
    }
    for (let v = 24, n = 0; v < tall - 14; v += 26, n++) {
      const side = (n + it.n) % 2 ? 1 : -1
      const u = R(it.x + it.bend * S((v / tall) * Math.PI))
      for (let i = 0; i < 24; i++)
        b.d(
          i > 15 ? leaf : stem,
          u + side * (3 + i),
          top + v - i * 0.8 + (i / 24) ** 2 * 18,
          2,
          4 - i / 8,
        )
    }
    head(it, b, R(it.x + sway), top)
    if (it.open > 0.9) bee(b, w, it.x, top, it.n, t)
  },
}

function head(it, b, x, top) {
  const u = it.open
  const half = R(6 + (wide / 2 - 6) * u)
  const high = R(26 - 18 * u)
  // Green leaves that hold it from below, and then what has been folded up in them for so long.
  for (let v = 0; v < 9; v++) {
    const reach = R((half - 3) * Math.sqrt(1 - v / 9))
    b.d(ink, x - reach - 1, top - 1 + v, 2 * reach + 2, 1)
    b.d(v < 3 ? light : leaf, x - reach, top - 1 + v, 2 * reach, 1)
  }
  for (let v = 0; v < high; v++) {
    const part = v / high
    const reach = R(
      half * (u > 0.5 ? 1 - 0.1 * (part * 2 - 1) ** 2 : S((0.12 + part * 0.86) * Math.PI) ** 0.6),
    )
    b.d(ink, x - reach - 1, top - v, 2 * reach + 2, 1)
    b.d(part > 0.7 ? '#fff3bb' : part > 0.3 ? '#e2c79a' : '#c57351', x - reach, top - v, 2 * reach, 1)
  }
  // Folds, or petals side by side.
  for (let p = -half + 4; p < half - 2; p += u > 0.5 ? 6 : 4)
    b.d(u > 0.5 ? '#c57351' : '#9f514b', x + p, top - high + 2, 1, high - 1)
  b.d(ink, x - (u > 0.5 ? half - 2 : 2), top - high, u > 0.5 ? 2 * half - 4 : 4, 1)
  if (u < 0.5) b.d('#ffcc87', x - 1, top - high - 2, 2, 3)
  else for (let p = -half + 5; p < half - 4; p += 5) b.d('#ffcc87', x + p, top - high - 1, 2, 1)
}

const lily = {
  layer: 2,
  start(it, w) {
    it.open = awake(w) ? 1 : 0
  },
  step: opens,
  paint(it, b, w, t) {
    const x = R(it.x)
    const y = R(w.levelAt(it.x, it.y + 4) ?? it.y) + (w.reduced ? 0 : R(0.6 * S(t * 1.1 + it.n)))
    b.d(ink, x - 19, y - 3, 38, 4)
    b.d('#6f8a5e', x - 18, y - 2, 36, 2)
    b.d('#a9b27a', x - 16, y - 2, 22, 1)
    // Pointed petals: those outside bend down as it opens, those inside stay up.
    const [u, foot] = [x + 7, y - 3]
    const petals = [-3, 3, -2, 2, -1, 1, 0]
    for (const n of petals) {
      const [far, high] = [n * (1 + 2.4 * it.open), 11 - Math.abs(n) * (0.6 + 1.9 * it.open)]
      const tone = Math.abs(n) > 1 ? '#c3a0b8' : n ? '#e2c7d0' : '#fff3f0'
      for (const grow of [1, 0])
        for (let i = 0; i <= high; i++) {
          const half = 2.6 * S((0.18 + 0.78 * (i / high)) * Math.PI) + grow
          b.d(grow ? ink : tone, u + (far * i) / high - half, foot - i - grow, 2 * half, 1 + grow)
        }
    }
    if (it.open < 0.8) return
    b.d('#ffcc87', u - 1, foot - 6, 3, 3)
    sitting(it, b, w, t, { x: x - 10, y: y - 2, dir: w.hero.x < x ? -1 : 1 })
  },
}

/** A reed whose head is a step by day. `foot` is the row it grows from, `last` the one that ends the way up. */
export const reedHead = (options) => ({ kind: reed, free: true, bend: 0, w: wide, h: 26, ...options })
/** A lily that opens in the same hour. */
export const lilyBud = (options) => ({ kind: lily, free: true, w: 38, h: 12, ...options })
