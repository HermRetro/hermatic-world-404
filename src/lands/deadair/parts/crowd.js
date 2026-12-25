import { alive } from '../../kit/screen/alive.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { xOf, yOf } from '../places.js'

// Forty people on the terraces. Each is a head, shoulders and two hands, and nobody has ever counted them but the
// one who set out the chairs.
const looks = 4
// Coat, face and hat, for whoever sees them without snow.
const dressed = [
  ['#3f62a8', '#ed965b', '#24387a'],
  ['#694459', '#e0a06c', '#a86a4a'],
  ['#605878', '#c57351', '#a9a2c0'],
  ['#8d4a4c', '#ed965b', '#1a2b66'],
]
function figure({ d, disk }, n, way, hands) {
  const [coat, face, hat] = dressed[n]
  d(coat, 7, 13, 7, 4)
  d(coat, 3, 16, 15, 18)
  disk(face, 10 + way, 8, 5 + (n % 2), 6)
  if (n === 1) d(hat, 3 + way, 5, 14, 3)
  if (n === 2) disk(hat, 10 + way, 2, 3)
  if (n === 3) d(hat, 5 + way, 0, 10, 6)
  if (hands === 1) for (const x of [1, 16]) d(face, x, 8, 4, 10)
  if (hands === 2) d(face, 6, 15, 8, 6)
}
const person = (n, way, hands) => ({
  snowy: alive(20, 34, (b) => figure(b, n, way, hands), { seed: 11 + n * 3 + hands }),
  plain: still(20, 34, (b) => figure(b, n, way, hands)),
})
const people = Array.from({ length: looks }, (_, n) =>
  [-2, 0, 2].map((way) => [0, 1, 2].map((hands) => person(n, way, hands))),
)

// Where they sit: `[column, row of the floor, how many, how far above it]`.
const rows = [
  [98.4, 74, 5, 12],
  [102.4, 72, 7, 14],
  [108.6, 74, 5, 12],
  [98, 74, 5, 0],
  [102, 72, 8, 0],
  [108, 74, 5, 0],
  [92.6, 76, 5, 0],
]
const seats = rows.flatMap(([col, row, many, up], j) =>
  Array.from({ length: many }, (_, i) => ({
    x: xOf(col) + 8 + i * (many > 7 ? 12.5 : 14),
    y: yOf(row) - up,
    look: Math.floor(speck(i, j, 5) * looks),
    beat: speck(i, j, 9),
  })),
)

const kind = {
  layer: -3,
  start(it) {
    it.claps = it.stands = 0
    it.looks = null
  },
  hear(it, w, { name }) {
    if (name === 'applause') it.claps = Math.max(it.claps, 4)
  },
  step(it, w, dt) {
    it.claps = Math.max(0, it.claps - dt)
    it.stands = Math.max(0, Math.min(1, it.stands + (it.rises ? dt : -dt)))
    if (it.claps && w.ticks % 40 === 0) w.noise('clap', it.x, it.y - 20)
  },
  paint(it, { ctx }, w, t) {
    const goal = it.looks ?? w.hero.x
    const seen = w.on(it.land, 'colour') ? 'plain' : 'snowy'
    for (const { x, y, look, beat } of seats) {
      const way = goal < x - 40 ? 0 : goal > x + 40 ? 2 : 1
      // They clap twice a second, everybody in a time of their own.
      const claps =
        it.claps > beat * 0.6 ? (w.reduced ? 2 : 1 + (Math.floor(t * 2.6 + beat * 2) % 2)) : 0
      const up = Math.round(it.stands * 11)
      people[look][way][claps][seen](ctx, x, y - up + (up ? 0 : 6))
    }
  },
}

/** `looks` is where all of them look, by itself at her; `rises` lets them stand up. The call `applause` makes them clap. */
export const crowd = (options) => ({ kind, w: 230, h: 60, keen: 900, ...options })
