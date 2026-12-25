import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { roofOver } from '../../kit/parts/movers/machinery.js'
import { toward } from '../../kit/numbers.js'

// The sky as a clock would have it: a lamp for a sun on a rod from the roof, and round it on brass arms everything
// that goes round, a step on every beat. One of them is not a ball. And one, black and white, does not go round at
// all: it is always on the side where she is.
const R = Math.round
const full = 2 * Math.PI
const ink = '#17101c'
const [dark, face, light, rim, cream] = ['#5c344a', '#a8624a', '#d98a52', '#ffcc87', '#fff3bb']
const flat = 0.3

/** `more(b, x, y, r)` adds to it. */
const ball = (r, tones, more = (_b, _x, _y, _r) => {}) =>
  still(2 * r + 16, 2 * r + 4, (b, w, h) => {
    const [x, y] = [w / 2, h / 2]
    b.disk(ink, x, y, r + 1)
    b.disk(tones[2], x, y, r)
    b.disk(tones[1], x - 1, y - 1, r - 1)
    b.disk(tones[0], x - r * 0.35, y - r * 0.35, r * 0.45)
    more(b, x, y, r)
  })

// Where each goes: how far from the lamp, how high its arm sits, how many beats it takes to come round.
const planets = [
  { far: 26, up: -6, beats: 12, draw: ball(4, ['#fff3bb', '#ffcc87', '#c57351']) },
  {
    far: 40,
    up: 2,
    beats: 28,
    draw: ball(6, ['#a9d3d8', '#4fa088', '#2f6d63'], ({ d }, x, y) => {
      d('#e4f1ea', x - 4, y - 1, 5, 1)
      d('#e4f1ea', x, y + 2, 4, 1)
    }),
  },
  {
    far: 55,
    up: 10,
    beats: 60,
    // It has a ring, and the ring has teeth.
    draw: ball(6, ['#ffcc87', '#c57351', '#85494a'], ({ d }, x, y) => {
      d(ink, x - 13, y, 26, 4)
      d(rim, x - 12, y + 1, 24, 1)
      for (let u = -12; u < 12; u += 4) d(light, x + u, y + 2, 2, 2)
      d('#c57351', x - 5, y - 2, 10, 2)
    }),
  },
  {
    far: 69,
    up: 18,
    beats: 100,
    // Sixteen by sixteen, less the ink.
    draw: still(16, 16, ({ d }) => {
      d(ink, 1, 1, 14, 14)
      d('#35507c', 2, 2, 12, 12)
      d('#68b3bf', 2, 2, 12, 2)
      d('#4b7ea6', 2, 4, 3, 10)
      d('#a9d3d8', 3, 3, 3, 2)
    }),
  },
]
const hers = ball(5, ['#ffffff', '#f4f1ea', '#c3c8d8'], ({ d, disk }, x, y) => {
  disk(ink, x + 1, y, 5, 5)
  d('#ffffff', x - 3, y - 1, 3, 5)
  d('#ffffff', x - 5, y - 5, 2, 2)
})
const own = { far: 82, up: 26 }

const sun = still(44, 48, ({ d, disk }) => {
  disk(ink, 22, 24, 16)
  disk(light, 22, 24, 15)
  disk(rim, 22, 24, 13)
  disk(cream, 20, 22, 9)
  // A cage of brass, so that nobody burns himself.
  for (const u of [-10, 0, 10]) for (let v = -14; v <= 14; v++) d(face, 22 + u * Math.sqrt(1 - (v / 15) ** 2), 24 + v)
  d(ink, 7, 23, 31, 1)
  d(ink, 18, 4, 8, 6)
  d(face, 19, 4, 6, 5)
  d(ink, 18, 38, 8, 9)
  d(face, 19, 38, 6, 8)
}) // prettier-ignore

// The band with the hours of the year, in two halves: one is behind everything, one in front.
const [wide, high] = [92, 27]
function band(b, x, y, front) {
  for (let u = -wide; u <= wide; u += 1) {
    const v = R((front ? 1 : -1) * high * Math.sqrt(1 - (u / wide) ** 2))
    const tall = front ? 6 : 4
    b.d(ink, x + u, y + v - 1, 1, tall + 2)
    b.d(front ? face : dark, x + u, y + v, 1, tall)
    b.d(front ? rim : face, x + u, y + v, 1, 1)
  }
  for (let n = 0; n < 12; n++) {
    const a = ((n + 0.5) / 12) * full
    if (Math.sin(a) > 0 !== front) continue
    b.d(
      front ? ink : '#3a2030',
      x + R(wide * Math.cos(a)),
      y + R(high * Math.sin(a)) + 1,
      2,
      front ? 4 : 2,
    )
  }
}

const kind = {
  layer: -3,
  start(it, w) {
    it.roof = roofOver(w, it.homeX, it.homeY, 9) ?? it.homeY - 90
    it.to = 0.4
  },
  step(it, w, dt) {
    // Hers comes round the front, unhurried.
    const goal = w.hero.x < it.x ? Math.PI - 0.5 : 0.5
    it.to = toward(it.to, goal, dt * 1.3)
  },
  light: (it) => ({ x: it.x, y: it.y, radius: 150 }),
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const { ctx } = b
    b.d(ink, x - 4, it.roof - 5, 8, y - it.roof + 5)
    b.d(face, x - 3, it.roof - 5, 6, y - it.roof + 5)
    b.d(rim, x - 3, it.roof - 5, 1, y - it.roof + 5)
    b.d(ink, x - 15, it.roof - 6, 30, 8)
    b.d(light, x - 14, it.roof - 5, 28, 5)
    b.d(rim, x - 14, it.roof - 5, 28, 1)
    // The rod goes on below the lamp and ends in a weight, and the arms sit on it one under the other.
    b.d(ink, x - 3, y + 14, 6, 24)
    b.d(face, x - 2, y + 14, 4, 23)
    b.d(rim, x - 2, y + 14, 1, 23)
    b.disk(ink, x, y + 41, 6)
    b.disk(light, x, y + 41, 5)
    b.disk(rim, x - 1, y + 40, 2)
    band(b, x, y + 8, false)
    // Three wires hold the band.
    for (const u of [-60, 60]) b.line(ink, x + R(u / 9), y - 30, x + u, y + 8 - R(high * 0.75), 1)
    const beat = Math.floor(w.time) + (w.reduced ? 0 : Math.min(1, (w.time % 1) / 0.2))
    const all = planets.map((one, n) => {
      const a = (beat / one.beats) * full + n * 2.3
      return { ...one, a }
    })
    all.push({ ...own, draw: hers, a: it.to, beats: 0 })
    all.sort((one, other) => Math.sin(one.a) - Math.sin(other.a))
    let lit = false
    for (const { far, up, a, draw } of all) {
      const near = Math.sin(a) > 0
      if (near && !lit) {
        sun(ctx, x, y + 24)
        lit = true
      }
      const [u, v] = [x + R(far * Math.cos(a)), y + up + R(far * flat * Math.sin(a))]
      b.line(ink, x, y + up + 13, u, v + 13, 3)
      b.line(near ? light : dark, x, y + up + 13, u, v + 13, 1)
      b.d(ink, u - 1, v + 2, 3, 12)
      b.d(near ? light : dark, u, v + 3, 1, 10)
      draw(ctx, u, v + 9)
    }
    if (!lit) sun(ctx, x, y + 24)
    band(b, x, y + 8, true)
    emit(ctx, x, y, 170, 0xffc27a, w.time % 1 < 0.2 && !w.reduced ? 1 : 0.92)
  },
}

/** `at` is the square of the lamp in its middle; it hangs from the roof over it. */
export const orrery = (more) => ({ kind, w: 184, h: 90, free: true, ...more })
