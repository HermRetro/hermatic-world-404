import { still } from '../../kit/paint/decor.js'

// On the wall of the room behind the Wind Door: how wind is made. A small old woman shakes a tablecloth out of a
// window, and half the sky is on it.
const paint = (b, w, h) => {
  const { d, disk, line, rnd } = b
  // Colours laid on boards long ago, worn away at the edges.
  const worn = (x, y) => Math.min(x, w - x, y * 1.4, (h - y) * 1.4) + 5 * Math.sin(x * 0.4) + 4 * Math.sin(y * 0.7 + x * 0.1)
  const put = (tone, x, y, a = 1, c = 1) => {
    for (let i = 0; i < a; i++) for (let j = 0; j < c; j++) if (worn(x + i, y + j) > 5) d(tone, x + i, y + j)
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (worn(x, y) > 5 && rnd() > 0.03) d(y < 26 ? '#4a4668' : y < 48 ? '#6b5270' : '#8a5a68', x, y)
  // The house at the right, one window, her two arms.
  put('#5b3044', 96, 12, 44, 66)
  put('#7d4a52', 98, 14, 40, 64)
  for (let v = 20; v < 76; v += 7) put('#5b3044', 98, v, 40, 1)
  put('#2a1c33', 100, 24, 24, 26)
  put('#ffbe74', 102, 26, 20, 22)
  disk('#e9e2cf', 113, 32, 5)
  disk('#f0c0a0', 111, 34, 4)
  disk('#e9e2cf', 116, 28, 3)
  d('#2a1c33', 109, 34, 1, 1)
  d('#2a1c33', 112, 35, 2, 1)
  put('#2f7f97', 107, 39, 12, 10)
  line('#f0c0a0', 107, 41, 97, 38, 2)
  line('#f0c0a0', 108, 45, 98, 46, 2)
  put('#d48a59', 98, 50, 28, 3)
  // The cloth: checked where she holds it, sky where it ends.
  for (let i = 0; i < 88; i++) {
    const x = 98 - i
    const u = i / 88
    const middle = 42 + 9 * Math.sin(u * 7) * u - 6 * u
    const half = 4 + 25 * u
    for (let v = -half; v < half; v++) {
      const y = Math.round(middle + v)
      const square = ((i >> 3) + ((v + 64) >> 3)) % 2
      const sky = u + 0.13 * Math.sin(v * 0.3) > 0.5
      const edge = v < -half + 1.5 || v > half - 2
      const tone = edge ? '#2a1c33' : sky ? (square ? '#86a9c0' : '#a9d3d8') : square ? '#c2453f' : '#f0dcb4'
      put(tone, x, y)
    }
  }
  // What falls out of it are clouds, leaves and one spoon.
  for (const [x, y, r] of [[18, 24, 6], [26, 27, 5], [12, 28, 5], [34, 58, 5], [27, 61, 4], [42, 61, 4]]) disk('#f3dfc4', x, y, r, r * 0.6)
  for (const [x, y] of [[8, 44], [15, 52], [22, 70], [40, 73], [54, 70], [64, 66], [10, 64]]) {
    d('#6fa05c', x, y, 4, 2)
    d('#b9c46a', x + 1, y, 2, 1)
  }
  line('#d48a59', 72, 68, 78, 73, 2)
  disk('#d48a59', 70, 66, 2, 3)
} // prettier-ignore

const draw = still(144, 84, paint)
const kind = {
  layer: -4,
  start(it, w) {
    it.seen = w.on(it.land, it.since) ? 1 : 0
  },
  step(it, w, dt) {
    if (w.on(it.land, it.since)) it.seen = Math.min(1, it.seen + dt / 3)
  },
  paint(it, { ctx }) {
    if (!it.seen) return
    ctx.globalAlpha = it.seen
    draw(ctx, it.x, it.y)
    ctx.globalAlpha = 1
  },
}

/** Painted on the wall; its square is the floor under it. It comes out of the dark after the signal `since`. */
export const mural = (more) => ({ kind, w: 144, h: 84, ...more })
