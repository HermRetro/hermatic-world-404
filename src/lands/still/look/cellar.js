import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { decor } from '../../kit/paint/decor.js'
import { block, brass, dark, face, gold, ink, light, linen, R, rim, stone, wood, worn } from './tones.js'

// The cellar of the Long Table. The steward went down for the good bottle and left a candle on every pier, so he
// means to be back in a moment.

/** A cask as high as a room, on two beams. Its tap has been dripping since before the beginning. */
export const tun = ({ mark = 0 } = {}) => ({
  w: 92,
  h: 70,
  kind: decor({
    w: 92,
    h: 70,
    layer: -4,
    paint({ d, disk }) {
      disk(ink, 46, 34, 40, 33)
      disk('#5a3142', 46, 34, 39, 32)
      disk('#3b2336', 46, 34, 34, 28)
      disk('#5e3645', 46, 34, 33, 27)
      for (let u = 16; u < 78; u += 8) {
        const half = R(27 * Math.sqrt(Math.max(0, 1 - ((u - 46) / 33) ** 2)))
        d('#3b2336', u, 34 - half, 1, 2 * half)
      }
      // The bar across its head, and the light of a candle on the left.
      d(ink, 12, 30, 68, 8)
      d(dark, 14, 31, 64, 6)
      d('#8a5257', 14, 31, 64, 1)
      for (let v = 8; v < 60; v++) {
        const half = R(38 * Math.sqrt(Math.max(0, 1 - ((v - 34) / 31) ** 2)))
        d('#8f4d49', 46 - half, v, 2, 1)
      }
      // Three strokes and a grape, burned in.
      for (let n = 0; n <= mark; n++) d('#8a5257', 36 + n * 5, 16, 2, 7)
      disk('#8a5257', 54, 19, 2)
      disk('#8a5257', 58, 18, 2)
      disk('#8a5257', 56, 22, 2)
      d(ink, 41, 47, 11, 6)
      d(brass, 42, 48, 9, 4)
      d(gold, 42, 48, 9, 1)
      d(ink, 45, 52, 4, 5)
      d(ink, 44, 44, 5, 4)
      for (const u of [16, 62]) block({ d }, u, 60, 14, 10, '#4a2b3e', dark, '#8a5257')
    },
    live(it, { d }, w) {
      // Out of the tap it falls into a saucer, one drop in two seconds of T.
      const u = ((((it.land.kept.t + mark) / 2) % 1) + 1) % 1
      const [x, y] = [R(it.x), R(it.y)]
      d(ink, x - 5, y - 3, 13, 3)
      d('#7f6474', x - 4, y - 3, 11, 1)
      if (u < 0.5) d('#a45658', x + 1, y - 13 + R(40 * u * u), 1, 2)
      else if (u < 0.6 && !w.reduced) for (const s of [-3, 4]) d('#a45658', x + s, y - 5, 1, 1)
    },
  }),
})

/** Bottles, lying with their necks to the front. Where one is missing the dust has kept its place. */
export const rack = () => ({
  w: 58,
  h: 58,
  kind: decor({
    w: 58,
    h: 58,
    layer: -4,
    paint(b) {
      const { d, disk } = b
      block(b, 1, 1, 56, 56, dark, wood, face)
      d('#2f1f36', 4, 4, 50, 51)
      for (let r = 0; r < 4; r++) {
        d(wood, 4, 4 + r * 13 + 11, 50, 2)
        d(face, 4, 4 + r * 13 + 11, 50, 1)
        for (let c = 0; c < 5; c++) {
          const [u, v] = [9 + c * 10, 10 + r * 13]
          const n = (r * 5 + c * 3) % 7
          if (r * 5 + c === 7 || r * 5 + c === 13) continue
          disk(ink, u, v, 4)
          disk(['#6d3945', '#5e5470', '#4f5a5e'][n % 3], u, v, 3)
          disk(n % 2 ? '#a45658' : gold, u, v, 1)
          d(worn, u - 2, v - 2, 1, 1)
        }
      }
    },
  }),
})

/** Wet soles. They come out of the wine room, and there are none that go in. */
export const footprints = () => ({
  w: 70,
  h: 3,
  kind: decor({
    w: 70,
    h: 3,
    layer: 1,
    paint({ d }) {
      for (let n = 0; n < 6; n++) {
        const u = 4 + n * 11
        const tone = ['#5a4350', '#5a4350', '#66505a', '#7e6258', '#8f7264', '#9b7f6c'][n]
        d(tone, u, n % 2, 5, 2)
        d(tone, u + 6, n % 2, 2, 2)
      }
    },
  }),
})

/** A candle in an iron ring, `lift` over the floor. Dark for as long as `out` says of the time. */
export const sconce = ({ lift = 44, out = null, power = 0.75 } = {}) => ({
  w: 16,
  h: 20,
  lift,
  kind: {
    layer: -3,
    paint(it, { d, ctx }, w) {
      const { t } = it.land.kept
      const [x, y] = [R(it.x), R(it.y) - lift]
      d(ink, x - 2, y + 4, 5, 9)
      d(brass, x - 1, y + 5, 2, 7)
      d(ink, x - 6, y + 1, 13, 4)
      d(gold, x - 5, y + 2, 11, 1)
      d(ink, x - 3, y - 7, 6, 8)
      d(linen, x - 2, y - 6, 4, 7)
      d(worn, x + 1, y - 4, 1, 5)
      if (out?.(t)) return void d(stone, x, y - 9, 1, 2)
      const lick = w.reduced ? 0 : R(Math.sin(t * 6 + it.x))
      d(light, x - 1, y - 11, 3, 4)
      d(rim, x + (lick > 0 ? 1 : 0), y - 13 - Math.abs(lick), 1, 5)
      emit(ctx, x, y - 10, 104, warm, power)
    },
  },
})

/** One pier of rough stone, set here to carry the floor of the hall where the vault has fallen in. */
export const pier = ({ high }) => ({
  w: 24,
  h: high,
  kind: decor({
    w: 24,
    h: high,
    layer: -4,
    paint(b) {
      const { d } = b
      d(ink, 5, 0, 14, high)
      d(face, 6, 0, 12, high)
      d(wood, 9, 0, 9, high)
      // Courses of two stones, which have settled a little against each other.
      for (let v = 12, n = 0; v < high - 8; v += 11, n++) {
        d(ink, 6, v, 12, 1)
        d(worn, 6, v + 1, n % 2 ? 5 : 8, 1)
        d(ink, n % 2 ? 11 : 14, v - 10, 1, 10)
      }
      // It spreads under what it carries, and stands on a broader stone.
      block(b, 1, 0, 22, 6, wood, dark, light)
      block(b, 3, 6, 18, 4, wood, dark, face)
      block(b, 1, high - 8, 22, 8, wood, dark, face)
    },
  }),
})

/** The steward's hand truck and his apron, hung over its handle. */
export const truck = () => ({
  w: 34,
  h: 42,
  kind: decor({
    w: 34,
    h: 42,
    paint(b) {
      const { d, line, disk } = b
      for (const u of [0, 8]) {
        line(ink, 7 + u, 38, 15 + u, 3, 4)
        line(face, 7 + u, 37, 15 + u, 4, 2)
      }
      for (let n = 0; n < 4; n++) d(ink, 9 + n * 2, 31 - n * 8, 9, 2)
      d(ink, 1, 36, 16, 4)
      d(gold, 2, 37, 14, 1)
      disk(ink, 19, 37, 5)
      disk(dark, 19, 37, 4)
      disk(gold, 19, 37, 1)
      d(ink, 14, 4, 13, 18)
      d(linen, 15, 5, 11, 15)
      d(worn, 21, 5, 2, 15)
    },
  }),
})
