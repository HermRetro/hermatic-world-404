import { once, smooth } from '../../kit/behind/marks.js'
import { speck } from '../../kit/paint/raster.js'

// Nearer than she is, and nearly black: a hand on the glass between her and us, and a pail that goes by on a chain.
const R = Math.round
const [dark, edge, rim] = ['#07121c', '#12303c', '#2f6f70']

const palm = once(104, 116, ({ disk, d }) => {
  const finger = (x, y, u, v) => {
    for (let n = 0; n <= 12; n++) disk(dark, x + (u * n) / 12, y + (v * n) / 12, 7)
    disk(dark, x + u, y + v, 11)
    // The pads are pressed flat and pale.
    disk(edge, x + u, y + v, 9)
    disk(rim, x + u, y + v - 1, 5)
    disk(edge, x + u, y + v, 4)
  }
  finger(40, 66, -28, -18)
  finger(46, 58, -14, -44)
  finger(58, 58, 10, -46)
  finger(66, 66, 26, -24)
  disk(dark, 53, 74, 24, 21)
  disk(edge, 53, 73, 17, 13)
  disk(dark, 53, 72, 12, 8)
  d(dark, 40, 88, 27, 28)
  d(edge, 41, 88, 2, 28)
})
/** Laid on the picture from outside once she has sat for a while, on the side she does not look at. */
export const hand = (options) => ({
  act: {
    name: 'hand',
    passes: true,
    fade: 0.5,
    lasts: 6,
    begin(it, w) {
      it.side = -w.hero.dir
      w.noise('muffled', w.hero.x + it.side * 200, w.hero.y - 40, { soft: true })
    },
    hold() {},
    step(it) {
      if (it.age > 11) it.over = true
    },
    paint(it, { ctx, d }, s) {
      const { w } = s
      const age = w.reduced ? 2 : it.age
      const x = it.side > 0 ? s.right - 112 : s.left + 8
      const y = s.top + 96
      const on = Math.min(smooth(age / 0.7), 1 - smooth((age - 5) / 0.9))
      // What it leaves on the glass runs down and dries.
      const wet = Math.min(smooth((age - 4.6) / 0.6), 1 - smooth((age - 8.5) / 2.2))
      const { globalAlpha } = ctx
      if (wet > 0) {
        ctx.globalAlpha = globalAlpha * wet
        for (const [n, [u, v]] of [
          [12, 48],
          [32, 14],
          [68, 12],
          [92, 42],
          [44, 76],
          [62, 80],
        ].entries()) {
          const run = R((age - 4.6) * (1.5 + 5 * speck(n, 1, 9)))
          const [l, top] = [x + u, y + v]
          // The print of a finger is round, with a brighter rim below where the water gathers.
          for (const [dy, half] of [
            [-4, 2],
            [-3, 4],
            [-2, 5],
            [2, 4],
            [3, 2],
          ])
            // prettier-ignore
            d('#a5f3ee38', l - half, top + dy, 2 * half + 1, dy === -2 ? 4 : 1)
          d('#d8f4ff70', l - 2, top + 3, 5, 1)
          if (run < 3) continue
          d('#a5f3ee30', l, top + 4, 1, run)
          d('#d8f4ff80', l - 1, top + 3 + run, 3, 2)
          d('#d8f4ff80', l, top + 5 + run, 1, 1)
        }
      }
      if (on > 0) {
        ctx.globalAlpha = globalAlpha * on * 0.94
        const at = y + R((1 - on) * 10)
        ctx.drawImage(palm(), x, at)
        // Its arm comes up from below, thicker the nearer it is.
        for (let v = at + 116; v < s.bottom; v += 4) {
          const more = R((v - at - 116) / 9)
          d(dark, x + 40 - more, v, 27 + 2 * more, 4)
          d(edge, x + 41 - more, v, 2, 4)
        }
      }
      ctx.globalAlpha = globalAlpha
    },
  },
  ...options,
})

const pail = once(58, 78, ({ d, disk, line }) => {
  line(dark, 6, 44, 28, 24, 2)
  line(dark, 52, 44, 30, 24, 2)
  d(dark, 27, 0, 5, 27)
  // Somebody's boot sticks out of it, the sole up.
  d(dark, 31, 20, 11, 28)
  d(dark, 31, 14, 20, 9)
  d(rim, 31, 14, 20, 1)
  d(edge, 32, 24, 2, 20)
  for (let v = 0; v < 32; v++) {
    const half = 25 - v * 0.2
    d(dark, 29 - half, 44 + v, 2 * half, 1)
    d(edge, 31 - half, 44 + v, 4, 1)
  }
  for (const v of [44, 60]) d(edge, 5, v, 48, 2)
  d(rim, 4, 44, 50, 1)
  disk(dark, 29, 76, 6, 2)
})
export const pailBy = (options) => ({
  act: {
    name: 'pail',
    passes: true,
    fade: 0.8,
    lasts: 7,
    begin(it, w) {
      it.side = -w.hero.dir
      it.up = 0
      w.noise('chain', w.hero.x + it.side * 260, w.hero.y, { soft: true })
    },
    hold(it) {
      it.up = 210
    },
    step(it, w, dt) {
      it.up += 62 * dt
      if (it.up > 560) it.over = true
    },
    paint(it, { ctx, d }, s) {
      const sway = s.w.reduced ? 0 : 3 * Math.sin(s.t * 1.3)
      const x = R((it.side > 0 ? s.right - 66 : s.left + 8) + sway)
      const y = R(s.bottom + 20 - it.up)
      for (let v = s.top; v < s.bottom; v += 11) {
        if (v > y - 6 && v < y + 74) continue
        const k = v - ((v - y) % 11)
        d(dark, x + 26, k, 7, 8)
        d(edge, x + 28, k + 2, 3, 4)
        d(dark, x + 28, k + 8, 3, 3)
      }
      ctx.drawImage(pail(), x, y)
      for (let n = 0; n < 3; n++) {
        const fall = s.w.reduced ? 14 : (s.t * 120 + n * 47) % 140
        d('#3d8f88', x + 12 + n * 15, y + 78 + fall, 1, 5)
      }
    },
  },
  ...options,
})
