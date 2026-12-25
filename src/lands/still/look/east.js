import { cool, warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { decor } from '../../kit/paint/decor.js'
import { tower } from './pictures.js'
import {
  block,
  brass,
  dark,
  face,
  gold,
  grey,
  ink,
  light,
  linen,
  part,
  R,
  rim,
  stone,
  wood,
  worn,
} from './tones.js'

// The solid side: the Lip, where somebody paints, the Stop, and the room with one chair.

/** The easel. What stands on it is the view from here, a moment before it happens. */
export const easel = ({ ahead = 0.7 } = {}) => ({
  w: 64,
  h: 60,
  kind: decor({
    w: 64,
    h: 60,
    layer: -2,
    paint(b) {
      const { d, line } = b
      for (const [u, v] of [
        [8, 56],
        [32, 56],
        [54, 56],
      ]) {
        line(ink, 32, 2, u, v, 4)
        line(face, 32, 2, u, v, 2)
      }
      d(ink, 7, 6, 50, 34)
      d(linen, 8, 7, 48, 32)
      d(ink, 5, 40, 54, 4)
      d(light, 6, 41, 52, 1)
      // Rags, a palette, and brushes in a jar.
      d('#a45658', 12, 44, 7, 6)
      d(worn, 14, 44, 2, 5)
      d(ink, 38, 36, 9, 5)
      for (const [n, tone] of ['#96747a', gold, '#5e5470'].entries()) d(tone, 39 + n * 3, 34, 2, 5)
    },
    live(it, b, w) {
      const [x, y] = [R(it.x) - 23, R(it.y) - 52]
      const { t } = it.land.kept
      tower(b, x, y, 46, 30, Math.min(40, t + ahead))
      // The brush is still at it, and nobody holds it.
      const u = w.reduced ? 0 : t * 1.7
      const [px, py] = [x + 23 + R(13 * Math.sin(u)), y + 15 + R(7 * Math.sin(u * 1.7))]
      b.line(ink, px, py, px + 9, py - 8, 2)
      b.d(light, px + 6, py - 6, 2, 1)
      b.d(['#dbb588', '#5e5470', rim][((Math.floor(t) % 3) + 3) % 3], px - 1, py, 2, 2)
    },
  }),
})

/** Finished ones, leaning at the wall and at each other, each of its own time. */
export const canvases = ({ times }) => ({
  w: 30 * times.length,
  h: 36,
  kind: decor({
    w: 30 * times.length + 8,
    h: 36,
    layer: -3,
    paint(b) {
      for (const [n, t] of times.entries()) {
        const high = 22 + ((n * 5) % 9)
        const [u, v] = [3 + n * 28, 35 - high]
        b.d(ink, u - 1, v - 1, 34, high + 2)
        b.d(worn, u, v, 32, high)
        b.d(linen, u, v, 32, 1)
        tower(b, u + 2, v + 2, 28, high - 5, t)
        b.d(ink, u + 3, 34, 4, 2)
      }
    },
  }),
})

/** A wheel of some older tower's clock, that far in the dust. */
export const sunkenWheel = ({ r = 26, turn = 0.2 } = {}) => ({
  w: 2 * r + 12,
  h: r + 4,
  kind: decor({
    w: 2 * r + 12,
    h: r + 4,
    layer: -2,
    paint({ d, disk, line }) {
      const [c, foot] = [r + 6, r + 4 + R(r * 0.3)]
      for (let n = 0; n < 16; n++) {
        const a = turn + (n * Math.PI) / 8
        disk(ink, c + R(Math.cos(a) * r), foot + R(Math.sin(a) * r), 5)
        disk(brass, c + R(Math.cos(a) * r), foot + R(Math.sin(a) * r), 3)
      }
      disk(ink, c, foot, r)
      disk(brass, c, foot, r - 1)
      disk(gold, c - 1, foot - 1, r - 3)
      disk(brass, c, foot, r - 5)
      disk('#423852', c, foot, r - 7)
      for (let n = 0; n < 5; n++) {
        const a = turn + (n * 2 * Math.PI) / 5
        line(ink, c, foot, c + Math.cos(a) * (r - 5), foot + Math.sin(a) * (r - 5), 6)
        line(brass, c, foot, c + Math.cos(a) * (r - 5), foot + Math.sin(a) * (r - 5), 4)
      }
      disk(ink, c, foot, 7)
      disk(gold, c, foot, 5)
    },
  }),
})

/** Down the shaft runs the whole scale, forty strokes, and a brass hand goes down it as the tower does. */
export const plumb = ({ long }) => ({
  w: 24,
  h: long,
  kind: {
    layer: -4,
    paint(it, { d, ctx }) {
      const { t } = it.land.kept
      const [x, top] = [R(it.x), R(it.y) - long]
      const step = long / 40
      const from = Math.max(0, Math.floor((-ctx.getTransform().f - top) / step) - 1)
      for (let n = from; n <= 40 && top + n * step < top + long + 1; n++) {
        const y = top + R(n * step)
        const wide = n % 5 ? 5 : 11
        d('#75636a', x, y, wide, 1)
        if (n % 5 === 0) d(grey, x, y, 4, 1)
      }
      d('#574a60', x - 1, top, 1, long)
      const y = top + R(part(t, 0, 40) * long)
      d(ink, x + 1, top - 6, 1, y - top + 6)
      d(ink, x - 3, top - 8, 9, 4)
      d(ink, x - 3, y - 4, 10, 9)
      d(gold, x - 2, y - 3, 8, 6)
      d(rim, x - 2, y - 3, 8, 1)
      d(ink, x, y + 5, 4, 3)
      d(brass, x + 1, y + 4, 2, 3)
    },
  },
})

/** Where people wait. Somebody has left a hat box string, a glove and half a sandwich. */
export const bench = () => ({
  w: 46,
  h: 32,
  kind: decor({
    w: 46,
    h: 32,
    paint(b) {
      const { d } = b
      for (const u of [4, 38]) block(b, u, 8, 4, 24, dark, wood, wood)
      for (const v of [4, 10]) block(b, 2, v, 42, 4, wood, face, light)
      block(b, 1, 19, 44, 4, wood, face, light)
      d(ink, 26, 15, 11, 4)
      d(linen, 27, 16, 9, 3)
      d('#c57351', 27, 17, 9, 1)
      d('#5e5470', 10, 17, 8, 2)
      d('#7f6474', 16, 15, 3, 2)
    },
  }),
})

/** What travellers put down for a moment. */
export const luggage = ({ small = false } = {}) => ({
  w: small ? 30 : 52,
  h: small ? 22 : 40,
  kind: decor({
    w: 52,
    h: 40,
    paint(b) {
      const { d, disk } = b
      block(b, 12, 20, 30, 20, '#8f4d49', face, light)
      for (const u of [17, 34]) d(ink, u, 20, 3, 20)
      d(ink, 22, 17, 10, 3)
      d(gold, 23, 28, 5, 4)
      d(linen, 28, 32, 6, 4)
      if (small) return
      block(b, 16, 8, 21, 11, '#5e5470', '#7f6474', worn)
      d(ink, 22, 5, 9, 3)
      d(gold, 25, 13, 3, 2)
      disk(ink, 47, 34, 5, 6)
      disk('#a45658', 47, 34, 4, 5)
      // A net with an umbrella through it.
      b.line(ink, 5, 39, 11, 6, 3)
      b.line('#a45658', 5, 38, 11, 12, 1)
      d(ink, 9, 3, 5, 3)
    },
  }),
})

/** The machine that punches tickets. `lit` is its lamp, once there is power. */
export const punch = () => ({
  w: 22,
  h: 40,
  kind: decor({
    w: 22,
    h: 40,
    paint(b) {
      const { d } = b
      block(b, 9, 24, 5, 15, dark, wood, wood)
      d(ink, 5, 37, 13, 3)
      block(b, 3, 6, 16, 19, '#a45658', '#c57351', light)
      d(ink, 6, 10, 10, 3)
      d(linen, 7, 14, 8, 4)
      for (const u of [8, 11, 13]) d(ink, u, 15 + (u % 2), 1, 1)
      d(ink, 19, 10, 3, 8)
      d(gold, 19, 9, 3, 2)
      d(ink, 8, 2, 6, 4)
    },
    live(it, { d, ctx }, w) {
      const on = w.on(it.land, 'tram')
      const [x, y] = [R(it.x), R(it.y) - 37]
      d(on ? rim : stone, x - 2, y, 4, 2)
      if (on) emit(ctx, x, y, 26, warm, 0.7)
    },
  }),
})

/** A lamp on an arm. It waits for the current like everything at the Stop. */
export const waiting = ({ long = 20 } = {}) => ({
  w: 24,
  h: 24,
  long,
  kind: {
    layer: -4,
    paint(it, { d, ctx }, w) {
      const on = w.on(it.land, 'tram')
      const [x, y] = [R(it.x), R(it.y)]
      d(ink, x - 1, y - long, 3, long)
      d(brass, x, y - long, 1, long)
      d(ink, x - 4, y - long - 2, 9, 4)
      d(ink, x - 9, y, 19, 5)
      d('#7f6474', x - 8, y + 1, 17, 3)
      d(worn, x - 8, y + 1, 17, 1)
      d(ink, x - 4, y + 5, 9, 5)
      d(on ? rim : '#5e5470', x - 3, y + 5, 7, 4)
      if (on) emit(ctx, x, y + 10, 120, warm, 0.8)
    },
  },
})

/** Small lamps on top of the rail. They come on one after the other once the tram has its spark. */
export const signals = ({ cols, row }) => ({
  free: true,
  x: 0,
  y: 0,
  kind: {
    always: true,
    layer: -5,
    start(it, w) {
      it.since = w.on(it.land, 'tram') ? -99 : null
      const { land } = it
      Object.assign(it, { x: land.left + 80 * 16, y: land.top + row * 16, w: 160 * 16, h: 30 })
    },
    step(it, w) {
      if (it.since === null && w.on(it.land, 'tram')) it.since = w.time
    },
    paint(it, { d, ctx }, w) {
      const left = -ctx.getTransform().e
      for (const [n, col] of cols.entries()) {
        const x = it.land.left + col * 16
        if (x < left - 60 || x > left + ctx.canvas.width + 60) continue
        const on = it.since !== null && w.time - it.since > (cols.length - n) * 0.35
        d(ink, x - 1, it.y - 7, 3, 7)
        d(ink, x - 5, it.y - 17, 11, 11)
        d(dark, x - 4, it.y - 16, 9, 9)
        d(ink, x - 3, it.y - 19, 7, 2)
        d(on ? '#bfe3df' : '#5e5470', x - 2, it.y - 14, 5, 5)
        if (on) emit(ctx, x, it.y - 12, 46, cool, 0.7)
      }
    },
  },
})

/** The lamp somebody read by, with the paper of every Tuesday beside it. */
export const reading = () => ({
  w: 30,
  h: 58,
  kind: decor({
    w: 30,
    h: 58,
    paint({ d }) {
      d(ink, 11, 12, 3, 44)
      d(brass, 12, 12, 1, 44)
      d(ink, 6, 54, 13, 4)
      d(gold, 7, 55, 11, 1)
      for (let v = 0; v < 13; v++) {
        const half = 5 + R(v * 0.55)
        d(ink, 12 - half - 1, 1 + v, 2 * half + 3, 1)
        d(v > 10 ? light : '#a45658', 12 - half, 1 + v, 2 * half + 1, 1)
        d('#c57351', 12 - half, 1 + v, 3, 1)
      }
      d(ink, 6, 0, 13, 1)
    },
    live(it, { ctx, d }, w) {
      if (!it.land.state.fireside) return
      const [x, y] = [R(it.x) - 3, R(it.y) - 44]
      d(rim, x - 5, y, 11, 2)
      emit(ctx, x, y + 6, 78, warm, 0.7)
    },
  }),
})

/** What he has read, before his chair. */
export const papers = () => ({
  w: 12,
  h: 14,
  kind: decor({
    w: 12,
    h: 14,
    layer: 0,
    paint({ d }) {
      for (let n = 0; n < 6; n++) {
        d(ink, n % 2, 11 - n * 2, 11, 3)
        d(n % 2 ? linen : worn, 1 + (n % 2), 12 - n * 2, 9, 1)
      }
    },
  }),
})

/** For somebody who comes and goes by the ledges. */
export const bowl = ({ letter }) => ({
  w: 18,
  h: 8,
  kind: decor({
    w: 18,
    h: 8,
    paint({ d }) {
      d(ink, 0, 1, 18, 7)
      d('#7f6474', 1, 2, 16, 5)
      d(linen, 2, 2, 14, 2)
      if (letter === 'M.')
        for (const [u, v, h] of [
          [6, 4, 3],
          [7, 4, 1],
          [8, 5, 1],
          [9, 4, 1],
          [10, 4, 3],
          [12, 6, 1],
        ])
          d(ink, u, v, 1, h)
    },
  }),
})
