import { sided } from '../../kit/parts/creatures/art.js'
import { done } from '../../kit/parts/finds/done.js'
import { between } from '../tower/times.js'

// Two doves that sat in the arch of the belfry when the roof came in. They fly to their hole in the Loft, by T like all
// that moves here, and a bird that hangs in the air is as firm as a stone. It only looks at whoever stands on it.
const R = Math.round
const [ink, shade, face, light, rim, beak] = [
  '#2a2440',
  '#96747a',
  '#d5c3a4',
  '#f1e6c8',
  '#fff3bb',
  '#c57351',
]
/** The middle of each and the height of its back, by T. */
const ways = [
  [
    [3, 27.4, 23.2],
    [5, 25, 32],
    [7, 21, 32],
    [9, 16.9, 27.3],
  ],
  [
    [3, 26.2, 23.2],
    [4.5, 23, 29],
    [7.5, 19, 30],
    [9, 14, 27.3],
  ],
]
const [half, thick] = [16, 4]
const [from, to] = [3, 9]
const flies = (t) => t > from && t < to
export const doveAt = (n, t) => {
  const way = ways[n]
  return [
    between(
      way.map(([at, col]) => [at, col]),
      t,
    ),
    between(
      way.map(([at, , row]) => [at, row]),
      t,
    ),
  ]
}

// How far the ends of the wings are over or under the back, one beat in a third of a second of T.
const beats = [-9, -4, 2, 6, 2, -4]

const dove = {
  always: true,
  layer: 3,
  steps: 'cloth',
  touchedBy: {
    flag(it, w) {
      it.called = w.time
      w.noise('bird', it.x, it.y)
    },
  },
  acceptsTool: (it) => flies(it.land.kept.t),
  box(it) {
    if (!flies(it.land.kept.t)) return null
    const [x, y] = [R(it.x), R(it.y)]
    return { left: x - half, right: x + half, top: y, bottom: y + thick, ledge: true }
  },
  paint(it, b, w) {
    const { t } = it.land.kept
    const [x, y] = [R(it.x), R(it.y)]
    const on = w.hero.ground === it
    if (!flies(t)) return perched(b, x, y + 11, t >= to ? 1 : -1, on ? 0 : t)
    const turned = on && w.hero.sit < 0.2
    const d = sided(b, x, y, -1)
    // The body, under the back; the tail behind, the head before it.
    d(ink, -8, 0, 17, 8)
    d(face, -7, 1, 15, 5)
    d(shade, -5, 5, 11, 2)
    d(light, -7, 0, 14, 1)
    d(ink, -17, 0, 10, 5)
    d(light, -16, 1, 9, 2)
    d(shade, -16, 3, 7, 1)
    d(ink, 7, -3, 8, 8)
    d(light, 8, -2, 6, 6)
    d(ink, turned ? 9 : 11, on ? -1 : 0, 2, 2)
    d(beak, turned ? 5 : 14, 1, 3, 2)
    // Under her both wings are spread and hold still.
    const lift =
      on || w.reduced || w.time - it.called < 2.5
        ? 0
        : beats[Math.floor(t * 18 + it.n * 2) % beats.length]
    for (const way of [-1, 1])
      for (let i = 0; i < 13; i++) {
        const v = R((lift * i * i) / 144)
        b.d(ink, x + way * (3 + i) - (way < 0 ? 1 : 0), y + v - 1, 2, 5 - (i >> 2))
        b.d(i > 9 ? shade : light, x + way * (3 + i) - (way < 0 ? 1 : 0), y + v, 2, 3 - (i >> 2))
      }
  },
}

function perched(b, x, foot, dir, t) {
  const d = sided(b, x, foot, -dir)
  const nods = Math.sin(t * 5) > 0.7 ? 1 : 0
  d(ink, -8, -10, 14, 9)
  d(face, -7, -9, 12, 7)
  d(light, -6, -9, 9, 2)
  d(shade, -11, -6, 8, 3)
  d(ink, 2, -15 + nods, 7, 8)
  d(light, 3, -14 + nods, 5, 6)
  d(ink, 6, -12 + nods, 1, 2)
  d(beak, 9, -11 + nods, 2, 1)
  d(beak, -1, -1, 1, 1)
  d(beak, 2, -1, 1, 1)
}

const bird = (n) => ({
  kind: dove,
  id: 'dove-' + n,
  n,
  driven: true,
  blocked: 'stop',
  x: 0,
  y: 0,
  free: true,
  w: 2 * half,
  h: thick,
  span: [from, to],
  path(it, w, t) {
    const [col, row] = doveAt(n, t)
    return [it.land.left + 16 * col, it.land.top + 16 * row]
  },
})

// ---- what they fly home to

const hatches = 20
const nest = {
  layer: 1,
  reach: 12,
  start: (it) => ((it.touched = null), (it.real = -9)),
  prompt: () => 'Look',
  use(it, w) {
    it.touched = it.land.kept.t
    it.real = w.time
    w.noise(it.touched >= hatches ? 'bird' : 'knock-back', it.x, it.y - 8)
    return 'operate'
  },
  touch: (it, w) => void done(w, it),
  paint(it, b, w) {
    const { t } = it.land.kept
    const [x, y] = [R(it.x), R(it.y)]
    const woken = w.time - it.real < 1.1
    // An egg, the crack in it, and what comes of it.
    if (t < hatches) {
      const rocks = woken && !w.reduced ? R(Math.sin((w.time - it.real) * 14)) : 0
      b.d(ink, x - 5 + rocks, y - 14, 10, 11)
      b.d(ink, x - 4 + rocks, y - 16, 8, 3)
      b.d(light, x - 4 + rocks, y - 14, 8, 10)
      b.d(rim, x - 3 + rocks, y - 15, 5, 5)
      if (t > hatches - 6)
        for (let i = 0; i < Math.min(7, (t - hatches + 6) * 1.3); i++)
          b.d(ink, x - 4 + i + rocks, y - 10 + (i % 2))
    } else {
      const grown = Math.min(1, (t - hatches) / 14)
      const top = y - 11 - R(5 * grown) - (woken ? 2 : 0)
      b.d(ink, x - 5, top, 11, y - 4 - top)
      b.d(w.kept(it) ? '#ffcc87' : light, x - 4, top + 1, 9, y - 5 - top)
      b.d(ink, x - 2, top + 3, 1, 2)
      b.d(ink, x + 3, top + 3, 1, 2)
      b.d(beak, x - 1, top + 4, 3, woken ? 4 : 2)
      b.d(rim, x - 1, top - 2, 1, 2)
    }
    // The nest is made of what fell from the roots, and one spoon.
    b.d(ink, x - 13, y - 7, 27, 7)
    b.d('#8f4d49', x - 12, y - 6, 25, 5)
    for (let u = -12; u < 13; u += 3)
      b.d(u % 2 ? '#d99a5f' : '#c57351', x + u, y - 6 + ((u & 3) % 3), 5, 1)
    b.d(rim, x + 7, y - 8, 8, 1)
    b.d(rim, x + 14, y - 9, 3, 3)
  },
}

export const doves = [bird(0), bird(1)]
export const doveNest = () => ({ kind: nest, id: 'nest', w: 28, h: 18 })
