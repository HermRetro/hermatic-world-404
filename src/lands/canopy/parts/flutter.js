import { ink } from '../../../art/brush.js'
import { poses } from '../../kit/behind/marks.js'
import { windAt } from '../../kit/parts/currents/winds.js'

// Small things that show the wind just where they are: rags on the posts, pennants, a wheel on a stick, spoons on
// a hoop. They hang down in the lee, and all of them ask the same air as she does.
const R = Math.round
const S = Math.sin
const usual = 200
const often = 6

/** A kind that knows in `it.air` how hard it blows (1 is the wind of the Street) and in `it.turn` how much went by. */
/** @param {*} more */
const airy = (paint, more = {}) => ({
  layer: -1,
  start(it) {
    it.air = it.goal = it.turn = 0
  },
  step(it, w, dt) {
    if (w.ticks % often === 0) it.goal = windAt(w, it.x, it.y - it.up) / usual
    it.air += (it.goal - it.air) * Math.min(1, dt * 3)
    if (!w.reduced) it.turn += it.air * dt
    more.lives?.(it, w, dt)
  },
  paint: (it, b, w) => paint(it, b, R(it.x), R(it.y) - it.up, w.reduced ? 0 : w.time),
})

/** Cloth `long` px from (x, y): it hangs, or it flies. `half(u)` is how wide it is, `tone(u)` its colour. */
function flies(b, x, y, long, air, t, half, tone) {
  const flat = Math.min(1, Math.abs(air))
  let [u, v] = [x, y]
  for (let i = 0; i < long; i++) {
    const out = Math.sign(air) * flat * 0.98
    u += out
    v += Math.sqrt(Math.max(0, 1 - out * out)) + 0.55 * flat * S(i * 0.45 - t * 9)
    const wide = half(i / long)
    if (flat > 0.55) b.d(tone(i / long), R(u), R(v - wide / 2), 1, Math.max(1, R(wide)))
    else b.d(tone(i / long), R(u - wide / 2), R(v), Math.max(1, R(wide)), 1)
  }
}

const rag = airy((it, b, x, y, t) => {
  b.d(ink, x - 3, y - 1, 6, 4)
  b.d('#c2453f', x - 2, y, 4, 2)
  flies(b, x, y + 1, it.long, it.air * 1.1, t + x, () => 3, (u) => (u < 0.5 ? '#c2453f' : '#e0685a')) // prettier-ignore
  flies(
    b,
    x,
    y + 1,
    it.long * 0.6,
    it.air * 0.9,
    t + x + 2,
    () => 2,
    () => '#8a2f3c',
  )
})
/** A red rag round a post, its knot `up` px over the floor.
 * @param {*} [options] */
export const ribbon = ({ up = 26, long = 15, ...more } = {}) => ({
  kind: rag,
  up,
  long,
  w: 12,
  h: 30,
  ...more,
})

const dyes = [
  ['#c2453f', '#e0685a'],
  ['#efa855', '#ffcc87'],
  ['#2f7f97', '#5fb7c6'],
  ['#e6d3bd', '#fff3bb'],
  ['#4d7a56', '#8fae62'],
]
const line = airy((it, b, x, y, t) => {
  const [from, to] = [x - it.w / 2, x + it.w / 2]
  const sag = (u) => R(y + it.sag * 4 * u * (1 - u) + 2 * it.air * S(u * 9 - t * 3) * (1 - u) * u * 4)
  if (it.pole) {
    b.d(ink, from - 2, y - 5, 5, it.up + 5)
    b.d('#9f514b', from - 1, y - 4, 3, it.up + 4)
    b.d('#d48a59', from - 1, y - 4, 1, it.up + 4)
  }
  for (let u = from; u < to; u += 3) b.d('#d48a59', u, sag((u - from) / it.w), 3, 1)
  for (let u = from + 9, n = it.first; u < to - 6; u += 17, n++) {
    const [dark, light] = dyes[n % dyes.length]
    flies(b, u, sag((u - from) / it.w), it.long, it.air, t + n, (v) => 9 * (1 - v), (v) => (v < 0.3 ? light : dark)) // prettier-ignore
  }
})
/** Pennants on a line `w` px long, both ends `up` px over its square. Something has to be there at both
 * ends; with `pole` it brings its own on the left.
 * @param {*} [options] */
export const bunting = ({
  w = 160,
  up = 70,
  sag = 10,
  long = 12,
  first = 0,
  pole = false,
  ...more
} = {}) => ({
  kind: line,
  w,
  h: 24,
  up,
  sag,
  long,
  first,
  pole,
  ...more,
})

/** Four folded sails, `r` px long, at one of sixteen turns. */
const sails = (r, first) =>
  poses(r * 2 + 6, r * 2 + 6, (b, n) => {
    const turn = (n / 16) * Math.PI * 2
    const at = (u, v) => {
      const long = Math.hypot(u, v)
      if (long > r) return null
      const a = (Math.atan2(v, u) - turn + Math.PI * 6) / (Math.PI / 2)
      const part = a % 1
      // Each sail is a triangle: wide where it was folded over, narrow at the hub.
      return part < 0.62 - (long / r) * 0.12 ? [Math.floor(a) % 4, part] : null
    }
    for (let v = -r - 1; v <= r + 1; v++)
      for (let u = -r - 1; u <= r + 1; u++) {
        const here = at(u, v)
        if (here) {
          const [dark, light] = dyes[(here[0] + first) % dyes.length]
          b.d(here[1] < 0.3 ? light : dark, u, v)
        } else if (at(u + 1, v) || at(u - 1, v) || at(u, v + 1) || at(u, v - 1)) b.d(ink, u, v)
      }
    b.d(ink, -2, -2, 5, 5)
    b.d('#fff3bb', -1, -1, 2, 2)
  })
const drawn = new Map()
function sailsOf(r, first) {
  const key = r * 10 + first
  if (!drawn.has(key)) drawn.set(key, sails(r, first))
  return drawn.get(key)
}

const wheel = airy((it, b, x, y) => {
  if (it.stick) {
    b.d(ink, x - 2, y, 4, it.up)
    b.d('#9f514b', x - 1, y, 1, it.up)
    b.d('#d48a59', x, y, 1, it.up)
  }
  const step = Math.floor((it.turn * 5 * 8) / Math.PI)
  sailsOf(it.r, it.first)(b.ctx, x, y, ((step % 16) + 16) % 16)
})
/** A wheel of four sails on a stick, `r` px from hub to tip.
 * @param {*} [options] */
export const whirl = ({ up = 40, r = 10, stick = true, first = 0, ...more } = {}) => ({
  kind: wheel,
  up,
  r,
  stick,
  first,
  w: r * 2,
  h: up,
  ...more,
})

const spoons = airy(
  (it, b, x, y, t) => {
    b.d(ink, x - 1, y - it.cord, 2, it.cord)
    b.d(ink, x - 11, y - 1, 23, 3)
    b.d('#d48a59', x - 10, y, 21, 1)
    for (let n = 0; n < 5; n++) {
      const lean = R(it.air * (5 + 2 * S(t * 4 + n * 1.3)))
      const u = x - 9 + n * 4.5
      const long = 7 + ((n * 5) % 7)
      for (let v = 0; v < long; v++) b.d('#8a7f9e', u + (lean * v) / long, y + 2 + v, 1, 1)
      b.d(ink, u + lean - 2, y + 1 + long, 5, 7)
      b.d(n % 2 ? '#d48a59' : '#b9b0b8', u + lean - 1, y + 2 + long, 3, 5)
      b.d('#fff3bb', u + lean - 1, y + 2 + long, 1, 2)
    }
  },
  {
    // In a gust they touch.
    lives(it, w) {
      const wind = Math.abs(it.air)
      if (wind < 0.85) it.touching = false
      if (wind < 0.93 || it.touching) return
      it.touching = true
      it.last = ((it.last ?? 0) * 7 + 3) % 11
      w.noise('spoon', it.x, it.y - it.up, {
        pitch: 0.8 + (it.last % 5) * 0.05,
        volume: 0.35,
        range: 260,
      })
    },
  },
)
/** Five spoons on a hoop, on a cord of `cord` px to whatever is above.
 * @param {*} [options] */
export const chimes = ({ up = 40, cord = 12, ...more } = {}) => ({
  kind: spoons,
  up,
  cord,
  w: 26,
  h: up,
  ...more,
})
