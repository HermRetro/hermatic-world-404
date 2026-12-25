import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'

// The barrel of a musical box, as large as a barn. It lies along the picture on two trestles, and over it hangs
// the comb. Set with pins, which are folded in as long as it stands. On every beat it gives a small jerk: it would
// like to.
const R = Math.round
const ink = '#17101c'
const [deep, dark, face, light, rim, cream] = [
  '#4a2836', '#6d3a40', '#a8624a', '#d98a52', '#ffcc87', '#fff3bb',
] // prettier-ignore
const [wide, radius] = [224, 94]
const tones = ['#5b2f3b', '#6d3a40', '#85494a', '#a35a48', '#bd6d4c', '#d98a52', '#ed965b', '#d98a52', '#b0644a', '#8a4d45', '#6d3a40', '#54303d'] // prettier-ignore

const body = still(wide + 40, 2 * radius + 4, ({ d }) => {
  const m = radius + 2
  for (let v = -radius; v < radius; v++) {
    // Light falls on it from above: bands along its length, each a little narrower towards its edges.
    const a = Math.acos(Math.max(-1, Math.min(1, -v / radius))) / Math.PI
    const at = a * tones.length
    const n = Math.min(tones.length - 1, Math.floor(at))
    for (let x = 0; x < wide; x += 2) {
      const soft = at - n > 0.72 && (x / 2 + v) & 1 ? 1 : 0
      d(tones[Math.min(tones.length - 1, n + soft)], 20 + x, m + v, 2, 1)
    }
  }
  for (const x of [0, 52, 108, 164, wide - 12]) {
    d(ink, 20 + x - 1, m - radius - 1, 14, 2 * radius + 2)
    for (let v = -radius; v < radius; v++) {
      const a = Math.acos(Math.max(-1, Math.min(1, -v / radius))) / Math.PI
      d(a < 0.2 ? light : a < 0.5 ? cream : a < 0.62 ? rim : a < 0.8 ? face : dark, 20 + x, m + v, 12, 1)
    }
    for (let n = 1; n < 12; n++) d(ink, 20 + x + 5, m - radius * Math.cos((n * Math.PI) / 12), 3, 2)
  }
  // Its axle comes out on both sides.
  for (const x of [0, wide + 20]) {
    d(ink, x, m - 12, 20, 24)
    d(face, x, m - 11, 20, 22)
    d(rim, x, m - 9, 20, 3)
  }
})

const trestle = still(64, 104, ({ d }) => {
  for (let v = 0; v < 104; v++) {
    const u = 6 + v * 0.19
    for (const side of [-1, 1]) {
      d(ink, 32 + side * u - 6, v, 12, 1)
      d('#4e2d3c', 32 + side * u - 5, v, 10, 1)
      d('#8a4a43', 32 + side * u - 5, v, 4, 1)
      d('#dd9a62', 32 + side * u - 5, v, 1, 1)
    }
  }
  for (const v of [0, 60]) {
    d(ink, 8, v, 48, 13)
    d('#6d3945', 9, v + 1, 46, 11)
    d('#dd9a62', 9, v + 1, 46, 1)
  }
})

// Nineteen teeth, the longest on the left. Six in the middle have been taken out for the shaft from the room above.
const comb = still(232, 86, ({ d }) => {
  for (const [x, w] of [
    [0, 65],
    [135, 97],
  ]) {
    d(ink, x, 0, w, 15)
    d('#605878', x + 1, 1, w - 2, 12)
    d('#a9a2c0', x + 1, 1, w - 2, 3)
  }
  for (let n = 0; n < 19; n++) {
    const [x, long] = [4 + n * 12, 56 - n * 1.8]
    if (x > 60 && x < 135) continue
    d(ink, x, 13, 11, long)
    d('#46506e', x + 1, 13, 9, long - 1)
    d('#8a84a6', x + 1, 13, 6, long - 1)
    d('#e4f1ea', x + 1, 13, 2, long - 1)
    d(ink, x + 4, 6, 3, 3)
    d('#e4f1ea', x + 1, 11 + long, 9, 1)
  }
})

// Where its pins sit: a tune, for whoever can read it.
const pins = Array.from({ length: 64 }, (_, n) => ({
  x: 18 + Math.floor(speck(n, 3, 91) * 17) * 12,
  a: speck(n, 5, 92) * 2 * Math.PI,
}))

const kind = {
  layer: -5,
  paint(it, b, w) {
    const { ctx, d } = b
    const [x, foot] = [R(it.x), R(it.y)]
    const y = foot - radius - 6
    const jerk = !w.reduced && w.time % 1 < 0.12 ? 0.012 : 0
    for (const u of [-wide / 2 - 8, wide / 2 + 8]) trestle(ctx, x + u, foot)
    body(ctx, x, y + radius + 2)
    for (const pin of pins) {
      const a = pin.a + jerk + (it.turned ?? 0)
      if (Math.sin(a) < 0.12) continue
      const v = y - radius * Math.cos(a)
      const h = Math.max(2, 6 * Math.sin(a))
      d(deep, x - wide / 2 + pin.x, v + 1, 9, h)
      d(rim, x - wide / 2 + pin.x, v, 9, h - 1)
      d(cream, x - wide / 2 + pin.x, v, 9, 1)
    }
    comb(ctx, x, it.roof + 86)
  },
  start(it) {
    it.roof = it.homeY - 16 * 16
    it.turned = 0
  },
}

/** Its foot is the floor it stands on. The comb hangs 16 squares over that from the roof. */
export const barrel = (more) => ({ kind, w: wide + 40, h: 2 * radius, free: true, ...more })
