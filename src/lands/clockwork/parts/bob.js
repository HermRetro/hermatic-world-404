import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { sweep } from '../../kit/parts/machinery.js'

// The pendulum of the great clock. Its bob is a house of brass, nine squares across, and somebody lives in it. It
// swings to and fro in four seconds, for ever, and takes no notice of anybody. She rides on its roof.
const ink = '#17101c'
const [deep, dark, face, light, rim, cream] = [
  '#5c344a', '#85494a', '#a85c50', '#d07f4f', '#ffcc87', '#fff3bb',
] // prettier-ignore
const R = Math.round
const radius = 72
// The ridge she stands on, half as wide as it is long, and how far above the middle it lies.
const ridge = { half: 56, up: 73 }

const rod = (b, x0, y0, x1, y1, wide) => {
  // It hardly leans, so it is drawn row by row.
  const n = Math.max(1, R(y1 - y0))
  for (let v = 0; v < n; v += 2) {
    const x = R(x0 + ((x1 - x0) * v) / n)
    b.d(ink, x - wide - 1, y0 + v, 2 * wide + 2, 2)
    b.d(face, x - wide, y0 + v, 2 * wide, 2)
    b.d(light, x - wide, y0 + v, 2, 2)
    b.d(rim, x - wide, y0 + v, 1, 2)
  }
}

const house = still(180, 190, ({ d, disk, line }, w, h) => {
  const [cx, cy] = [w / 2, h - radius - 6]
  // Ribs run from the rod over the roof like the wires of a lampshade.
  for (const u of [-62, -34, 34, 62]) {
    line(ink, cx - 1, cy - 112, cx + u - 1, cy - 66 + Math.abs(u) * 0.35, 5)
    line(face, cx, cy - 111, cx + u, cy - 65 + Math.abs(u) * 0.35, 3)
    line(rim, cx, cy - 111, cx + u, cy - 65 + Math.abs(u) * 0.35, 1)
  }
  disk(ink, cx, cy, radius + 2)
  disk(rim, cx, cy, radius)
  disk(light, cx, cy + 1, radius - 1)
  disk(face, cx + 1, cy + 3, radius - 4)
  disk(dark, cx + 4, cy + 9, radius - 12)
  disk(face, cx + 1, cy + 3, radius - 15)
  // Plates, and the rivets that hold them.
  for (const v of [-34, 30]) d(dark, cx - Math.sqrt((radius - 5) ** 2 - v * v), cy + v, 2 * Math.sqrt((radius - 5) ** 2 - v * v), 1) // prettier-ignore
  for (let n = 0; n < 28; n++) {
    const a = (n * Math.PI) / 14 + 0.1
    d(ink, cx + (radius - 7) * Math.cos(a) - 1, cy + (radius - 7) * Math.sin(a) - 1, 4, 4)
    d(rim, cx + (radius - 7) * Math.cos(a) - 1, cy + (radius - 7) * Math.sin(a) - 1, 2, 2)
  }
  // The roof is flat on top, for whoever sweeps the chimney.
  d(ink, cx - ridge.half - 2, cy - ridge.up - 1, 2 * ridge.half + 4, 13)
  d(deep, cx - ridge.half, cy - ridge.up, 2 * ridge.half, 11)
  d(face, cx - ridge.half, cy - ridge.up, 2 * ridge.half, 8)
  d(light, cx - ridge.half, cy - ridge.up, 2 * ridge.half, 4)
  d(cream, cx - ridge.half, cy - ridge.up, 2 * ridge.half, 2)
  for (let u = -ridge.half + 8; u < ridge.half; u += 16) d(ink, cx + u, cy - ridge.up + 4, 2, 2)
  // The chimney with its lid.
  d(ink, cx + 17, cy - ridge.up - 22, 30, 23)
  d(dark, cx + 19, cy - ridge.up - 20, 26, 20)
  d(face, cx + 19, cy - ridge.up - 20, 14, 20)
  d(light, cx + 19, cy - ridge.up - 20, 3, 20)
  d(ink, cx + 14, cy - ridge.up - 26, 36, 7)
  d(light, cx + 15, cy - ridge.up - 25, 34, 5)
  d(cream, cx + 15, cy - ridge.up - 25, 34, 1)
  // Two windows, a door between them and a mat before it.
  for (const u of [-44, 24]) {
    d(ink, cx + u - 3, cy - 15, 26, 30)
    d(rim, cx + u - 1, cy - 13, 22, 26)
    d('#ffb35c', cx + u + 1, cy - 11, 18, 22)
    d('#fff3bb', cx + u + 1, cy - 11, 18, 7)
    d(deep, cx + u + 9, cy - 11, 2, 22)
    d(deep, cx + u + 1, cy - 2, 18, 2)
    d(ink, cx + u - 5, cy + 14, 30, 4)
    d(light, cx + u - 4, cy + 15, 28, 1)
  }
  d(ink, cx - 13, cy - 18, 27, 51)
  d('#4e2d4c', cx - 11, cy - 16, 23, 48)
  d('#6d3f63', cx - 11, cy - 16, 23, 2)
  d('#6d3f63', cx - 11, cy - 16, 2, 48)
  for (const v of [-11, 9]) {
    d('#331c38', cx - 7, cy + v, 15, 16)
    d('#5c3556', cx - 6, cy + v + 1, 13, 14)
  }
  d(rim, cx + 6, cy + 5, 3, 3)
  d(ink, cx - 26, cy + 33, 53, 7)
  d(light, cx - 25, cy + 34, 51, 2)
  d('#8a4a43', cx - 15, cy + 31, 31, 3)
  d(rim, cx - 15, cy + 31, 31, 1)
}) // prettier-ignore

const where = (it, time) => {
  const a = it.lean * Math.sin((time / it.period) * 2 * Math.PI)
  return [it.homeX + it.long * Math.sin(a), it.homeY + it.long * Math.cos(a)]
}

const kind = {
  always: true,
  layer: -1,
  grip: 1,
  steps: 'metal',
  start(it, w) {
    ;[it.x, it.y] = where(it, w.time)
    it.side = 0
  },
  box(it) {
    const [x, y] = [R(it.x), R(it.y)]
    return { left: x - ridge.half, right: x + ridge.half, top: y - ridge.up, bottom: y - ridge.up + 6, ledge: true } // prettier-ignore
  },
  step(it, w) {
    const before = it.x
    sweep(w, it, ...where(it, w.time))
    const side = Math.sign(it.x - before) || it.side
    if (side !== it.side && it.side) w.noise(side > 0 ? 'tick' : 'tock', it.x, it.y, { range: 700 })
    it.side = side
  },
  light: (it) => [-34, 34].map((u) => ({ x: it.x + u, y: it.y, radius: 90 })),
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    rod(b, it.homeX, it.homeY - 40, x, y - 110, 5)
    house(b.ctx, x, y + radius + 6)
    for (const u of [-34, 34]) emit(b.ctx, x + u, y, 96, 0xffb35c, 0.9)
    // Smoke stays behind a little when the house goes on.
    for (let n = 0; n < 5; n++) {
      const age = w.reduced ? n / 5 : (t * 0.35 + n / 5) % 1
      const [u] = where(it, w.time - age * 0.9)
      const s = 3 + R(age * 5)
      b.ctx.globalAlpha = 0.5 * (1 - age)
      b.d('#d9cfc6', R(u) + 30 + R(3 * Math.sin(age * 6 + n)), y - ridge.up - 28 - R(age * 44), s, s)
    }
    b.ctx.globalAlpha = 1
  },
}

/**
 * `long` pixels from its nail to the middle of the bob, `far` pixels to each side, `period` seconds to and fro.
 * @param {any} [options]
 */
export const bob = ({ long = 27 * 16, far = 14 * 16, period = 4, ...more } = {}) => ({
  kind,
  w: 2 * radius,
  h: 2 * radius,
  free: true,
  long,
  period,
  lean: Math.asin(far / long),
  ...more,
})
