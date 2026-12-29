import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { iron, sprite } from '../../kit/parts/rides/art.js'
import { tones } from '../look/stones.js'
import { pushed } from './passing.js'

// Small needles on cords in a row, just as high as the ears of somebody who walks past. One is missing: there
// is a hole in the wall in its place, and only a loose square fits it.
const [apart, down] = [10, 26]
const heights = [32, 29, 27, 24, 22, 19]
const R = Math.round

const needle = (tall, t) =>
  sprite(9, tall, ({ d }) => {
    for (let y = 0; y < tall; y++) {
      const half = y < 3 ? 1 : Math.max(0.5, 3 * (1 - (y - 3) / (tall - 2)))
      d(ink, 4 - half - 1, y, 2 * half + 2)
      d(t[2], 4 - half, y, 2 * half)
      d(t[1], 4 + half * 0.3, y, half * 0.7)
      d(t[4], 4 - half, y, 1)
    }
  })
const drawn = heights.map((tall) => [needle(tall, tones.high.dull), needle(tall, tones.high.lit)])

const xOf = (it, n) => it.x + (n - (heights.length - 1) / 2) * apart
const missing = (it, w, n) => n === it.gap && !w.meets(it, it.whole)

function brush(it,w,n) {
  if (missing(it,w,n) || w.time-it.rung[n] <= 0.4) return
  it.rung[n] = w.time
  const where = { up: it.h - down, aside: xOf(it, n) - it.x, over: 34 }
  w.play(it, n, { name: 'chime', sound: 'glass-note', voice: 'high', range: 200, ...where })
}

const kind = {
  layer: -3,
  touchedBy: {
    umbrella(it,w,h) {
      it.blow = { dir: h.dir, at: w.time, n: 0 }
    }
  },
  step(it,w) {
    const a = it.blow
    if (!a || w.time < a.at + a.n * 0.09) return
    brush(it,w,a.dir > 0 ? a.n : it.scale-1-a.n)
    if (++a.n === it.scale) it.blow = null
  },
  start(it) {
    it.rung = heights.map(() => -99)
    it.blow = null
  },
  touch(it, w, h) {
    for (const n of heights.keys()) {
      if (Math.abs(h.x - xOf(it, n)) > 5 || missing(it, w, n)) continue
      if (h.low || (Math.abs(h.vx) < 30 && Math.abs(h.vy) < 60)) continue
      brush(it,w,n)
    }
  },
  paint(it, b, w) {
    const top = it.y - it.h
    const [left, right] = [R(xOf(it, 0)) - 8, R(xOf(it, heights.length - 1)) + 8]
    // Two hooks in the wall, and an iron rod on them.
    for (const x of [left + 4, right - 6]) {
      b.d(ink, x - 1, top - 5, 5, 9)
      b.d(iron.face, x, top - 4, 3, 7)
      b.d(iron.light, x, top - 4, 1, 7)
    }
    b.d(ink, left - 1, top - 1, right - left + 2, 4)
    b.d(iron.face, left, top, right - left, 2)
    b.d(iron.light, left, top, right - left, 1)
    for (const [n, tall] of heights.entries()) {
      const x = R(xOf(it, n))
      b.d(ink, x - 2, top - 1, 4, 5)
      if (missing(it, w, n)) {
        // A bit of cord is all that is left.
        b.d('#a9a2c0', x, top + 3, 1, 6)
        b.d('#605878', x + 1, top + 8, 1, 3)
        continue
      }
      const past = w.time - it.rung[n]
      const aside = R(pushed({ reached: it.rung[n] }, w, 4, 1.4))
      for (let k = 0; k < 6; k++) b.d('#a9a2c0', x + R((aside * k) / 12), top + 3 + k)
      const lit = past < 0.6
      drawn[n][lit ? 1 : 0](b.ctx, x + aside, top + 8 + tall)
      if (lit) emit(b.ctx, x, top + 14, 30, tones.high.glow, 0.7)
    }
    emit(b.ctx, it.x, top + 16, 56, tones.high.glow, 0.25)
  },
}

/** `gap` which of the six is missing, counted from 0, until the signal `whole` is on. */
export const needles = (options) => ({
  kind,
  scale: heights.length,
  w: heights.length * apart,
  h: down + 34,
  ...options,
})
