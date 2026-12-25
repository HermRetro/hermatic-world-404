import * as art from '../../kit/parts/rides/art.js'
import { staves } from '../../kit/parts/rides/bucket.js'
import { openAt } from '../../kit/parts/rides/path.js'
import { along } from '../../kit/parts/rides/rails.js'
import { ink } from '../../../art/brush.js'
import { prompts } from '../../words.js'
import { lift } from './shaft.js'

// A barrel in the old overflow of the falls. The water carries it up, and when somebody pulls the plug it goes
// down with the water.
const R = Math.round
const { iron, wood } = art
const wet = ['#dffcf4', '#a5f3ee', '#5fb7c6']

const inside = art.sprite(36, 40, (b) => {
  b.d(ink, 3, 14, 30, 10)
  b.d(wood.deep, 4, 15, 28, 9)
  b.d(wood.dark, 4, 15, 28, 2)
})
const outside = art.sprite(36, 40, (b) => {
  staves(b, 4, 19, 28, 20)
  b.d(ink, 2, 23, 32, 11)
  b.d(wood.face, 3, 24, 30, 9)
  b.d(wood.light, 3, 24, 9, 9)
  b.d(wood.dark, 25, 24, 8, 9)
  for (const u of [9, 15, 21, 27]) b.d(wood.deep, u, 24, 1, 9)
  for (const v of [20, 34]) {
    b.d(ink, 3, v - 1, 30, 4)
    b.d(iron.face, 4, v, 28, 2)
    b.d(iron.light, 4, v, 9, 1)
  }
  b.d('#ffcc87', 4, 19, 28, 1)
})

/** Where it runs through the open cave the water needs boards under it, and something that holds them. */
function flume(b, it, from, to, w) {
  const open = ({ x, y }) => openAt(w, R(x), R(y) - 30) && openAt(w, R(x), R(y) + 8)
  along(
    it.line,
    from - 40,
    to + 40,
    (at, s) => s > 30 && open(at) && art.hold(b, w, at.x, at.y, { depth: 6 }),
    44,
  )
  along(
    it.line,
    from,
    to,
    (at) => {
      if (!open(at)) return
      const [x, y] = [R(at.x), R(at.y)]
      b.d(ink, x, y - 19, 2, 27)
      b.d(wood.dark, x, y - 18, 2, 4)
      b.d(wood.face, x, y, 2, 6)
      b.d(wood.light, x, y, 2, 1)
    },
    2,
  )
}

/** Water standing in the pipe to half its height, from `from` to `to` pixels of its line. */
export function filled(b, it, from, to, w) {
  flume(b, it, from, to, w)
  along(
    it.line,
    from,
    to,
    ({ x, y, tx }) => {
      const steep = Math.abs(tx) < 0.6
      if (steep) b.d('#245a74', R(x) - 22, R(y) - 2, 44, 5)
      else b.d('#245a74', R(x) - 2, R(y) - 15, 5, 14)
    },
    4,
  )
}

/** The same water with a skin that is always on the move. */
export function moving(b, it, from, to, w, t) {
  const shift = w.reduced ? 0 : t * 46
  along(
    it.line,
    from,
    to,
    ({ x, y, tx }, s) => {
      const n = (((s - shift * (it.way || 1)) % 48) + 48) % 48
      const steep = Math.abs(tx) < 0.6
      const tone = n < 12 ? '#a5f3ee' : '#4f9aa0'
      if (steep) {
        if (n < 20) for (const u of [-16, 3, 14]) b.d(tone, R(x) + u, R(y) + ((u * 7) % 13), 1, 6)
      } else b.d(tone, R(x) - 2, R(y) - 15, 5, n < 12 ? 2 : 1)
    },
    5,
  )
}

/** What goes with the water, splashing as it goes. */
export const afloat = {
  soil: 'teal',
  bare: true,
  pull: 0,
  bore: { w: 58, h: 60 },
  run: 'pour',
  stride: 260,
  step(it, w) {
    it.dy = w.reduced || !(it.v > 10) ? 0 : Math.sin(it.travel * 0.05) * 1.5
    if (w.reduced || it.v < 40 || w.ticks % 5) return
    w.puff({
      x: it.x,
      y: it.y,
      wide: 22,
      count: 1,
      spread: 50,
      vy: -60,
      gravity: 260,
      colors: wet,
    })
  },
}

export const barrel = lift({
  ...afloat,
  w: 34,
  h: 36,
  word: prompts.climbIn,
  seat: { y: 5 },
  track: filled,
  live(it, b, w, t) {
    moving(b, it, 0, it.line.length, w, t)
    const { x, y } = it.ends[1]
    if (it.s < it.line.length - 60) return
    // The hole it goes down by, turning.
    for (let i = 0; i < 4; i++) {
      const a = (w.reduced ? 0 : t * 4) + i * 1.57
      b.d(wet[i % 3], R(x + Math.cos(a) * 20) - 3, R(y + 3 + Math.sin(a) * 3), 6, 1)
    }
  },
  paint: (it, b) => inside(b.ctx, it.x, it.y + 2),
  near(it, b) {
    outside(b.ctx, it.x, it.y + 2)
    const x = R(it.x),
      y = R(it.y)
    b.d('#245a74', x - 23, y - 6, 46, 6)
    b.d('#4f9aa0', x - 20, y - 5, 40, 3)
    for (const u of [-21, -6, 10]) b.d('#a5f3ee', x + u, y - 6, 11)
  },
})
