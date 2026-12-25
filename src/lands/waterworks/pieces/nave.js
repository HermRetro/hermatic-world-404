import { ink } from '../../../art/brush.js'
import { decor, still } from '../../kit/paint/decor.js'
import { levelOf, named } from '../parts/house.js'
import { held } from '../parts/pulse.js'
import { brass, drum, flange, green, iron } from './metal.js'

// The three great things in the Nave: the wheel of the main, the organ and the hoops of lamps over the water.
const R = Math.round
const [round, frames] = [208, 8]

/** The wheel alone, `n` eighths of the way from one spoke to the next. It looks the same after eight. */
function spoked(n) {
  return still(round, round, ({ d, disk, line }) => {
    const c = round / 2
    // The rim, row by row, so that the water line can be seen on it.
    for (let v = -100; v <= 100; v++) {
      const out = R(Math.sqrt(100 * 100 - v * v))
      const into = Math.abs(v) < 84 ? R(Math.sqrt(84 * 84 - v * v)) : 0
      for (const side of [-1, 1]) {
        const x = side < 0 ? c - out : c + into
        const w = out - into
        d(ink, x - 1, c + v, w + 2)
        d(green.body, x, c + v, w)
        d(green.light, side < 0 ? x : x + w - 2, c + v, 2)
        if (into) d(green.dark, side < 0 ? x + w - 4 : x, c + v, 4)
        if (v < -60) d(green.rim, x, c + v, Math.min(w, 3))
      }
    }
    const turn = ((n / frames) * Math.PI) / 4
    for (let i = 0; i < 8; i++) {
      const a = turn + (i * Math.PI) / 4
      const [x, y] = [Math.cos(a), Math.sin(a)]
      line(ink, c + x * 20 - 5, c + y * 20 - 5, c + x * 85 - 5, c + y * 85 - 5, 10)
      line(green.body, c + x * 20 - 4, c + y * 20 - 4, c + x * 85 - 4, c + y * 85 - 4, 8)
      line(green.rim, c + x * 20 - 4, c + y * 20 - 4, c + x * 85 - 4, c + y * 85 - 4, 1)
      disk(ink, c + x * 92, c + y * 92, 5)
      disk(brass.rim, c + x * 92, c + y * 92, 3)
      disk('#ffcc87', c + x * 92, c + y * 92 - 1, 1)
      // Handles for hands nobody has.
      disk(ink, c + x * 101, c + y * 101, 3)
    }
    // Barnacles, thicker towards the bottom, and weed.
    for (let i = 0; i < 150; i++) {
      const a = (i * 2.399) % (2 * Math.PI)
      const r = 86 + ((i * 7) % 12)
      const y = Math.sin(a) * r
      if (y > -20 + ((i * 13) % 60)) d(i % 3 ? '#5fb7a2' : '#93cbb9', c + Math.cos(a) * r, c + y, 2, 2)
    }
  })
}
const turning = Array.from({ length: frames }, (_, n) => spoked(n))

const mane = still(64, 64, ({ d, disk, line }) => {
  const c = 32
  // A lion of stone that has looked at the water for so long that it has gone green about the mouth.
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    disk(ink, c + Math.cos(a) * 21, c + Math.sin(a) * 21, 9)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    disk('#4f6677', c + Math.cos(a) * 21, c + Math.sin(a) * 21, 7)
    disk('#6f8894', c + Math.cos(a) * 21 - 1, c + Math.sin(a) * 21 - 2, 5)
  }
  for (const side of [-1, 1]) {
    disk(ink, c + side * 14, c - 16, 6)
    disk('#6f8894', c + side * 14, c - 16, 4)
    disk('#435769', c + side * 14, c - 15, 2)
  }
  disk(ink, c, c, 20, 21)
  disk('#6f8894', c, c, 18, 19)
  disk('#9db4b8', c - 1, c - 5, 13, 11)
  // Brows that meet over a broad nose, two calm eyes, cheeks full of whiskers.
  for (const side of [-1, 1]) {
    line('#34475a', c + side * 3, c - 6, c + side * 13, c - 11, 2)
    d(ink, c + side * 9 - 3, c - 6, 7, 4)
    d('#cfeadb', c + side * 9 - 2, c - 6, 5, 3)
    d(ink, c + side * 9, c - 6, 2, 3)
    disk(ink, c + side * 7, c + 9, 8, 7)
    disk('#9db4b8', c + side * 7, c + 9, 7, 6)
    for (const v of [7, 11]) for (const u of [5, 9]) d('#435769', c + side * u, c + v, 1, 1)
  }
  d('#9db4b8', c - 4, c - 7, 8, 12)
  d('#6f8894', c + 2, c - 6, 2, 11)
  for (let v = 0; v < 5; v++) d(ink, c - 6 + v, c + 3 + v, 13 - 2 * v)
  d(ink, c, c + 8, 1, 5)
  // Its mouth stands open, and water has run out of it.
  d(ink, c - 5, c + 14, 11, 7)
  d('#1f424d', c - 4, c + 16, 9, 4)
  for (const [u, n] of [[-3, 9], [1, 12], [4, 7]]) d('#5fb7a2', c + u, c + 18, 1, n) // prettier-ignore
})

const main = {
  // Behind the rope of the coat hanger.
  layer: -8,
  always: true,
  start(it, w) {
    it.turned = it.shakes = 0
    it.axle = it.y - it.hub
    // How fast it goes round and how much comes out of the lion, 0 to 1: at once if it was long ago.
    it.pours = w.meets(it) ? 1 : 0
  },
  step(it, w, dt) {
    const strains = held(named(it.land, 'rod'))
    it.shakes = strains
    if (w.reduced) {
      it.pours = w.meets(it) ? 1 : 0
      return
    }
    // The lime of all those years comes off before it moves.
    if (strains > 0.4 && w.ticks % 14 === 0) {
      const a = (w.ticks * 2.399) % 6.28
      const [x, y] = [it.x + 92 * Math.cos(a), it.axle + 92 * Math.sin(a)]
      w.puff({ x, y, count: 2, wide: 8, spread: 16, vy: 8, gravity: 90, life: 1.4, colors: ['#f3f7e2', '#93b3ab', '#5fb7a2'] }) // prettier-ignore
    }
    if (!w.meets(it)) return
    it.pours = Math.min(1, it.pours + dt / 5)
    it.turned = (it.turned + dt * 1.2 * it.pours) % frames
    const low = levelOf(it.land, 'n')
    if (it.pours > 0.15)
      w.hold('water', { id: 'lion', gain: 0.35 * it.pours, x: it.x, y: low, range: 520 })
    if (it.pours > 0.3 && w.ticks % 9 === 0)
      w.puff({ x: it.x, y: low, count: 1, wide: 14, vy: -46, spread: 40, life: 0.4, colors: ['#d8f4ff', '#a5f3ee'] }) // prettier-ignore
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y - it.h)]
    // The pipe by which water came in from outside, from the roof to the floor.
    drum(b, x - 28, y, 56, it.h, green)
    drum(b, x - 28, y, 56, it.dry, iron)
    for (let v = 10; v < it.h; v += 92) flange(b, x - 36, y + v, 72, v < it.dry ? iron : green, 12)
    flange(b, x - 36, R(it.y) - 12, 72, green, 12)
    for (let n = 0; n < 40; n++) {
      const v = it.dry + ((n * 53) % (it.h - it.dry - 8))
      b.d(green.rim, x - 25 + ((n * 17) % 48), y + v, 2, 2)
    }
    b.d('#f3f7e2', x - 29, y + it.dry - 2, 58, 2)
    b.d('#c9d9cc', x - 29, y + it.dry, 58, 3)
    // Under the strain it gives by a hair and springs back.
    const gives = it.shakes > 0.3 ? (Math.floor(w.time * 5) % 2) * 1 : 0
    turning[(Math.floor(it.turned) + gives) % frames](b.ctx, x, R(it.axle) + round / 2)
    mane(b.ctx, x, R(it.axle) + 32)
    if (it.pours > 0.05) pour(it, b, w, x)
  },
}
// Out of the lion's mouth, for good.
function pour(it, { d }, w, x) {
  const [from, low] = [R(it.axle) + 17, R(levelOf(it.land, 'n'))]
  const to = Math.min(low, from + R((low - from) * it.pours * 2.4))
  const half = 1 + R(3 * it.pours)
  if (to <= from) return
  d('#2f7f97', x - half, from, 2 * half + 1, to - from)
  d('#5fb7c6', x - half + 1, from, half, to - from)
  const run = w.reduced ? 0 : R(w.time * 190) % 26
  for (let v = from + run - 26; v < to; v += 26) {
    const top = Math.max(from, v)
    if (to > top) d('#d8f4ff', x - half + 1, top, 2, Math.min(10, to - top))
  }
  if (to === low) d('#f3f7e2', x - 9, low - 1, 19, 2)
}

/**
 * The main with its wheel, which turns `when`. Its square is on the floor under its middle, `tall` says how
 * high the pipe goes, `hub` how high the middle of the wheel sits, `dry` how much of it stands over the line of lime.
 */
export const mainWheel = ({ tall, ...more }) => ({ kind: main, w: 216, h: tall, ...more })

const [broad, high] = [124, 100]
const ranks = decor({
  w: broad,
  h: high,
  layer: -7,
  paint({ d, disk, line }) {
    const c = broad / 2
    // Two towers of pipes, tallest outside, that lean on a carved back.
    d(ink, 6, 18, broad - 12, high - 18)
    d('#2b1f36', 8, 20, broad - 16, high - 20)
    for (const side of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const x = c + side * (52 - i * 6.4) - 3
        const top = 4 + i * 6
        d(ink, x - 1, top - 1, 7, 64 - top)
        d('#9db4b8', x, top, 5, 62 - top)
        d('#e6eee6', x + 1, top, 1, 62 - top)
        d('#4f6677', x + 4, top, 1, 62 - top)
        d(ink, x + 1, 50, 3, 4)
        d('#ffcc87', x + 1, 54, 3, 1)
      }
    // Between them stand four empty sockets for something of glass, each with its sign.
    d(ink, c - 21, 26, 42, 38)
    d('#0d2034', c - 20, 27, 40, 37)
    for (let i = 0; i < 4; i++) {
      const x = c - 18 + i * 10
      d(brass.rim, x, 58, 6, 2)
      d(brass.body, x, 60, 6, 3)
      d('#7fd0cf', x, 34, 1, 24)
      d('#23646f', x + 1, 34, 4, 24)
      d('#d8f4ff', x + 5, 36, 1, 16)
    }
    const sign = '#ffcc87'
    d(sign, c - 18, 29, 1, 3) // a tub
    d(sign, c - 13, 29, 1, 3)
    d(sign, c - 18, 31, 6, 1)
    d(sign, c - 8, 29, 6, 1) // an arch
    d(sign, c - 8, 29, 1, 3)
    d(sign, c - 3, 29, 1, 3)
    for (const [u, v] of [
      [3, 29],
      [4, 29],
      [2, 30],
      [5, 30],
      [3, 31],
      [4, 31],
    ])
      d(sign, c + u, v) // a ring
    d(sign, c + 12, 29, 6, 1) // a window
    d(sign, c + 12, 31, 6, 1)
    for (const u of [12, 14, 17]) d(sign, c + u, 29, 1, 3)
    // The case: a cornice, the keys, the stops, the bellows' board.
    d(ink, 2, 62, broad - 4, 5)
    d(brass.light, 3, 63, broad - 6, 3)
    d(brass.rim, 3, 63, broad - 6, 1)
    d(ink, 8, 67, broad - 16, high - 67)
    d('#6d3945', 9, 67, broad - 18, high - 68)
    d('#54303f', 9, 84, broad - 18, high - 85)
    for (const x of [13, broad - 39]) {
      d('#3a2530', x, 71, 26, 24)
      d('#8a4d4c', x, 71, 26, 1)
      line('#a85c50', x + 3, 83, x + 13, 76)
      line('#a85c50', x + 13, 76, x + 23, 83)
    }
    d(ink, c - 21, 72, 42, 8)
    for (let u = -19; u < 19; u += 3) d('#fff3bb', c + u, 74, 2, 4)
    for (let u = -17; u < 18; u += 6) d(ink, c + u, 74, 1, 2)
    for (const u of [-17, -11, 9, 15]) disk('#ffcc87', c + u, 69, 1)
    d('#a85c50', c - 12, 95, 24, 3)
    // On top a wave that breaks to both sides.
    for (let u = 0; u < 52; u++) {
      const v = R(24 - 9 * Math.abs(Math.sin(u * 0.12)) - u * 0.24)
      if (u < 20) for (const side of [-1, 1]) (d(ink, c + side * u, v - 1, 1, 8), d(brass.rim, c + side * u, v, 1, 2), d(brass.light, c + side * u, v + 2, 1, 4)) // prettier-ignore
    }
  },
})
/** The organ. What is played on it stands before it. Its square is on the loft under its middle. */
export const organ = (more = {}) => ({ kind: ranks, w: broad, h: high, ...more })

const hooped = decor({
  w: 96,
  h: 40,
  layer: -7,
  light: { x: 0, y: -16, radius: 74, color: 0xffb46a, power: 0.6 },
  paint({ d, disk, line }, w) {
    const c = w / 2
    for (const side of [-1, 1]) {
      line(ink, c, 0, c + side * 40, 20, 3)
      line(brass.light, c, 1, c + side * 40, 21, 1)
    }
    // Two hoops, one inside the other, seen from below.
    for (const [r, y, t] of [
      [44, 24, 5],
      [24, 30, 4],
    ]) {
      d(ink, c - r - 1, y - 1, 2 * r + 2, t + 2)
      d(brass.body, c - r, y, 2 * r, t)
      d(brass.rim, c - r, y, 2 * r, 1)
      d(brass.dark, c - r, y + t - 1, 2 * r, 1)
    }
    line(brass.light, c - 24, 24, c - 24, 30)
    line(brass.light, c + 24, 24, c + 24, 30)
    for (const [x, y] of [
      [-40, 24],
      [-22, 24],
      [0, 24],
      [22, 24],
      [40, 24],
      [-12, 30],
      [12, 30],
    ]) {
      // prettier-ignore
      d(ink, c + x - 2, y - 9, 5, 9)
      d('#ed965b', c + x - 1, y - 8, 3, 7)
      d('#fff3bb', c + x, y - 7, 1, 4)
    }
    disk(ink, c, 36, 3)
    disk(brass.rim, c, 35, 2)
  },
})
/** Hoops of brass with bulbs on them. Its square is the one it hangs down to; the chain is the look's. */
export const hoops = (more = {}) => ({ kind: hooped, w: 96, h: 40, free: true, ...more })

const [lies, stands] = [
  { w: 128, h: 48 },
  { w: 64, h: 48 },
]
const broken = decor({
  w: lies.w,
  h: lies.h + stands.h,
  layer: -3,
  paint({ d, line }, w, h) {
    // One piece of the shaft lies, with a ring round it that has held.
    d('#1f424d', 0, stands.h, lies.w, lies.h)
    for (const [v, tall, tone] of /** @type {[number, number, string][]} */ ([
      [3, 11, '#4a8583'],
      [15, 8, '#3a7577'],
      [24, 8, '#2f6167'],
      [33, 7, '#29545c'],
    ]))
      d(tone, 0, stands.h + v, lies.w, tall)
    for (const u of [34, 88]) {
      d(ink, u - 1, stands.h, 14, lies.h)
      d('#5fa39a', u, stands.h + 2, 12, 14)
      d('#3a7577', u, stands.h + 16, 12, 18)
      d('#1f424d', u, stands.h + 34, 12, 14)
      d('#79b8a8', u + 1, stands.h + 3, 2, 30)
    }
    // Where it broke it is lighter, and it has cracked from there.
    for (let v = 0; v < lies.h; v += 3) {
      const deep = 3 + ((v * 7) % 8)
      d('#79b8a8', 0, stands.h + v, deep, 3)
      d('#4a8583', w - deep, stands.h + v, deep, 3)
    }
    line(ink, 8, stands.h + 12, 20, stands.h + 22)
    line(ink, 20, stands.h + 22, 27, stands.h + 41)
    line(ink, w - 9, stands.h + 30, w - 19, stands.h + 19)
    // Its head came down on top and stands as if it had been put there: five rings, the widest above.
    const c = w / 2
    for (let n = 0; n < 4; n++) {
      const [half, v] = [32 - (n % 2) * 2, n * 7]
      d(ink, c - half, v, 2 * half, 8)
      d('#3a7577', c - half + 1, v + 1, 2 * half - 2, 6)
      d('#79b8a8', c - half + 1, v + 1, 2 * half - 2, 1)
      d('#5fa39a', c - half + 2, v + 2, 8, 4)
      d('#29545c', c + half - 13, v + 2, 12, 5)
    }
    d(ink, c - 32, 28, 64, 20)
    d('#2f6167', c - 31, 28, 62, 20)
    d('#4a8583', c - 28, 28, 9, 20)
    d('#1f424d', c + 15, 28, 16, 20)
    for (const u of [-14, -4, 6, 16]) d('#1f424d', c + u, 28, 1, 20)
    for (let n = 0; n < 8; n++) d('#79b8a8', c - 31 + n * 8, 45 - ((n * 5) % 4), 7, 3)
    // One can stand on both, so both have the light edge of every floor here.
    for (const [x, y, wide] of [
      [0, stands.h, 32],
      [96, stands.h, 32],
      [c - 32, 0, 64],
    ]) {
      d('#cfeadb', x, y, wide)
      d('#79b8a8', x, y + 1, wide, 2)
    }
    for (let i = 0; i < 40; i++) {
      const [x, y] = [(i * i * 11 + i * 29) % w, stands.h + 6 + ((i * i * 7 + i * 13) % 40)]
      d(i % 3 ? '#5fb7a2' : '#93cbb9', x, y, 2, 2)
    }
    d(ink, 0, h - 1, w)
  },
})
/** A pillar that fell long ago: a piece of its shaft and, on top of it, its head. The maps hold what is solid. */
export const fallen = (more = {}) => ({
  kind: broken,
  w: lies.w,
  h: lies.h + stands.h,
  free: true,
  ...more,
})

const small = decor({
  w: 26,
  h: 20,
  layer: -4,
  paint({ d }) {
    d(ink, 1, 0, 24, 7)
    d('#5d3560', 2, 1, 22, 3)
    d('#8b5a7d', 3, 1, 20, 1)
    d(brass.body, 2, 4, 22, 2)
    for (const x of [4, 18]) {
      d(ink, x - 1, 7, 6, 13)
      d(brass.dark, x, 7, 4, 13)
      d(brass.light, x, 7, 1, 12)
    }
    d(ink, 6, 13, 14, 3)
    d(brass.dark, 7, 14, 12, 1)
    // Weed has made itself at home on it.
    for (const [x, tall] of [[5, 4], [7, 6], [20, 5]]) d(green.rim, x, 6, 1, tall) // prettier-ignore
  },
})
/** The stool of whoever plays down here. */
export const stool = (more = {}) => ({ kind: small, w: 26, h: 20, ...more })
