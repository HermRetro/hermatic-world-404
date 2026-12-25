import * as art from '../../kit/parts/rides/art.js'
import { staves } from '../../kit/parts/rides/bucket.js'
import { ink } from '../../../art/brush.js'
import { gantry, lift, top, foot, twinY } from './shaft.js'

// A tub that sinks because it is full and rises because it is empty. A pipe from the lake fills it at the
// top, and at the bottom somebody has left the plug out.
const R = Math.round
const { iron, brass, wood } = art
const high = 78
const aside = 30
const wet = ['#a5f3ee', '#5fb7c6', '#2f7f97']

const back = (b) => {
  b.line(ink, 4, 36, 16, 5, 3)
  b.line(ink, 29, 36, 17, 5, 3)
  b.line(iron.light, 5, 36, 17, 5)
  b.line(iron.face, 29, 36, 18, 5)
  b.disk(ink, 17, 4, 4)
  b.disk(iron.light, 17, 4, 3)
  b.d(ink, 1, 36, 32, 10)
  b.d(wood.deep, 2, 37, 30, 9)
}
const full = art.sprite(34, 56, (b) => {
  back(b)
  b.d('#2f7f97', 3, 38, 28, 6)
  b.d('#a5f3ee', 3, 38, 28, 1)
})
const empty = art.sprite(34, 56, back)
const front = art.sprite(34, 56, (b) => {
  staves(b, 2, 40, 30, 14, { light: '#4f9aa0', face: '#30546a', dark: '#22384f', deep: '#1a2843' })
  for (const y of [42, 49]) {
    b.d(ink, 1, y - 1, 32, 4)
    b.d(brass.face, 1, y, 32, 2)
    b.d(brass.light, 1, y, 12, 1)
  }
})

/** Whether her tub is the heavy one: from the pipe at the top until it stands on the ground. */
const heavy = (it) => (it.trip || it.bound !== null ? it.way > 0 : it.s < 1)

export const tub = lift({
  soil: 'teal',
  bore: { w: 76, x: 14 },
  seat: { y: 5 },
  run: 'chain',
  stride: 30,
  depart(it, w) {
    w.noise('pour', it.x, it.y)
    splash(it, w)
  },
  arrive: splash,
  step(it, w) {
    if (!w.reduced && heavy(it) && w.ticks % (it.v > 40 ? 12 : 80) === 0)
      w.puff({ x: it.x, y: it.y, wide: 12, count: 1, vy: 10, gravity: 300, colors: wet })
  },
  live(it, b, w, t) {
    const { x } = it.ends[0]
    const y = top(it)
    gantry(b, w, it.ends[0], high, 30)
    art.chain(b, x, y - high + 6, it.y - 52, it.y)
    art.chain(b, x + aside, y - high + 6, twinY(it) - 52, -it.y)
    art.wheel(b, x + aside / 2, y - high + 6, 15, -it.y / 15, brass, 8)
    const v = twinY(it)
    ;(heavy(it) ? empty : full)(b.ctx, x + aside, v)
    front(b.ctx, x + aside, v)
    spout(b, x - 34, y - 62, it, t, w)
    drain(b, it, t, w)
  },
  paint: (it, b) => (heavy(it) ? full : empty)(b.ctx, it.x, it.y + 1),
  near: (it, b) => front(b.ctx, it.x, it.y + 1),
})

function splash(it, w) {
  if (w.reduced) return
  w.puff({ x: it.x, y: it.y - 14, wide: 16, count: 10, spread: 40, gravity: 300, colors: wet })
}

// The pipe comes over the frame and runs as long as a tub stands under it.
function spout(b, x, y, it, t, w) {
  b.d(ink, x, y - 1, 30, 7)
  b.d(brass.face, x, y, 29, 5)
  b.d(brass.light, x, y, 29, 1)
  b.d(ink, x + 24, y - 1, 9, 12)
  b.d(brass.face, x + 25, y, 7, 10)
  b.d(brass.light, x + 25, y, 2, 10)
  if (it.s > 1 || it.trip) return
  const to = it.ends[0].y - 16
  for (let i = 0; i < 4; i++) b.d(wet[i % 3], x + 26 + i, y + 11, 1, to - y - 11)
  const drop = w.reduced ? 6 : (t * 90) % 24
  for (let v = y + 11 + drop; v < to; v += 24) b.d('#dffcf4', x + 27, R(v), 1, 6)
}

// A hole in its foot, and a gutter that leads the water off under the planks.
function drain(b, it, t, w) {
  if (it.s < it.line.length - 1) return
  const y = foot(it)
  for (const u of [-9, 8]) {
    b.d('#5fb7c6', it.x + u, y - 3, 2, 5)
    b.d('#a5f3ee', it.x + u, y - 3 + (w.reduced ? 1 : R(t * 8) % 4), 2, 1)
  }
}
