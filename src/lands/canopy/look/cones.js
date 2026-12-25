import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { col0, row0, xOf, yOf } from '../squares.js'

// Cones as high as a house, stuck in the needles where they came down. Nobody has ever seen the tree.
// They stand behind everything, in the dim colours of what is no way.
const [edge, deep, wood, light, rim] = ['#17122b', '#24172f', '#35203f', '#4d2c48', '#8d4c47']

// Foot (it goes on below the needles), height, half its width, how far the tip leans over, all in squares.
const giants = [
  { at: [35.4, 72.6], high: 7.6, wide: 2.5, lean: 1.5 },
  { at: [84.6, 74], high: 8.6, wide: 2.8, lean: -1.9 },
  { at: [63.6, 74.6], high: 5.2, wide: 1.7, lean: 0.9 },
].map(({ at: [c, r], high, wide, lean }) => ({
  x: xOf(c),
  y: yOf(r),
  high: high * 16,
  wide: wide * 16,
  lean: lean * 16,
}))

/** What of a cone is at a pixel: `v` counts from the tip downwards. */
function tone({ x, y, high, wide, lean }, px, py) {
  const v = py - (y - high)
  if (v < 0 || v > high) return null
  const t = v / high
  const half = wide * Math.min(1, 1.25 * Math.sqrt(t) * (1.12 - 0.42 * t))
  const u = px - (x + lean * (1 - t) ** 1.4)
  // Scales, closer together toward the tip, bent round the body.
  const line = v - 0.16 * Math.sqrt(Math.max(0, half * half - u * u))
  const row = Math.floor(line / 13)
  const step = Math.max(9, half * 0.62)
  const over = u + (row % 2 ? step / 2 : 0)
  const n = Math.floor(over / step)
  const w = (over - n * step) / step - 0.5
  const down = line - row * 13
  const brow = 9 - 22 * w * w
  // Every scale stands out a little at the edge.
  const out = half + 3 * Math.max(0, 1 - Math.abs(down - 8) / 5)
  if (Math.abs(u) > out) return null
  if (Math.abs(u) > out - 1.6) return u < 0 && t < 0.8 ? rim : edge
  if (down > brow) return down < brow + 2 ? edge : deep
  const side = u / half
  if (down > brow - 2 && side < 0.35) return side < -0.3 ? rim : light
  return side > 0.45 ? deep : side < -0.35 || speck(n, row, 110) < 0.15 ? light : wood
}

export function giantCones(b, s, k) {
  const solid = s.flags & k.solid
  if (solid && s.stuff !== 6) return
  for (const one of giants) {
    const middle = s.x - one.x
    if (
      Math.abs(middle) > one.wide + Math.abs(one.lean) + 16 ||
      s.y > one.y ||
      s.y + 16 < one.y - one.high
    )
      continue
    for (let u = 0; u < 16; u++) {
      const end = solid ? s.floor(u) : s.y + 16
      for (let y = s.y; y < end; y++) {
        const own = tone(one, s.x - 8 + u, y)
        if (own) b.d(own, s.x - 8 + u, y, 1, 1)
      }
    }
  }
}
giantCones.along = giantCones.across = 1

// Ink caps come up overnight wherever it is warm below. Too thin to stand on, and they know it.
const [skin, shade, glow] = ['#c9a9a0', '#80586a', '#fff3bb']
const beds = new Map([[21, 4], [30, 3], [38, 3], [66, 4], [77, 5], [87, 3], [91, 4]]) // prettier-ignore
export function inkcaps(b, s, k) {
  const many = beds.get(s.col - col0)
  if (!many || s.stuff !== 6 || s.row - row0 > 74 || !(s.flags & k.solid) || !s.is(0, -1, k.air)) return
  for (let n = 0; n < many; n++) {
    const u = 1 + (n * 14) / many
    const high = 12 + Math.round(speck(n, s.col, 111) * 24)
    const lean = (n - (many - 1) / 2) * 0.16
    const [x, y] = [s.x - 8 + u, s.floor(u)]
    for (let v = 0; v < high; v++) b.d(v < high - 9 ? shade : skin, x + lean * v * (v / high), y - v, 2)
    const [cx, cy] = [Math.round(x + lean * high), y - high - 6]
    const long = 8 + (n % 2) * 3
    for (let v = 0; v < long; v++) {
      const half = Math.round(1 + 3.6 * Math.sqrt(v / long))
      b.d(ink, cx - half, cy + v, half * 2 + 3)
      b.d(shade, cx - half + 1, cy + v, half * 2 + 1)
      b.d(v < 3 ? glow : skin, cx - half + 1, cy + v, half)
    }
    b.d(ink, cx - 4, cy + long, 11)
  }
}
inkcaps.along = 3
inkcaps.across = 1
