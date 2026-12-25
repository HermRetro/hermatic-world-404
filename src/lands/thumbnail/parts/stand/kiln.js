import { ink } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { still } from '../../../kit/paint/decor.js'

// Luz's kiln, a beehive of the same bricks as her floor. Its mouth is as high as her eyes, and that is also the
// height its light has to come from: any lower or higher and the rope in the hole beside it reaches the cellar.
const mouth = 50
const [wide, high] = [92, 196]
const R = Math.round
const bricks = ['#8a4d45', '#9c5847', '#7a4440', '#a7624b']

const hive = still(wide, high, ({ d, disk }) => {
  const mid = wide / 2
  const foot = high
  // The pipe goes up into the rock, and is held to it twice.
  d(ink, mid - 8, 0, 16, high - 88)
  d('#4f5a72', mid - 7, 0, 14, high - 88)
  d('#8da0c0', mid - 6, 0, 2, high - 88)
  d('#343c58', mid + 3, 0, 4, high - 88)
  for (const y of [22, 74]) {
    d(ink, mid - 11, y, 22, 6)
    d('#c57351', mid - 10, y + 1, 20, 4)
    d('#ffcc87', mid - 10, y + 1, 20, 1)
  }
  // How wide the hive is at each height over the floor.
  const half = (up) => (up < 14 ? 40 : R(36 * Math.sqrt(Math.max(0, 1 - ((up - 14) / 82) ** 2))))
  for (let up = 0; up < 96; up++) d(ink, mid - half(up) - 1, foot - up - 1, 2 * half(up) + 2, 1)
  for (let up = 1; up < 95; up++) {
    const w = half(up) - 1
    const row = up >> 3
    if (up % 8 === 0) {
      d('#3d2433', mid - w, foot - up - 1, 2 * w, 1)
      continue
    }
    for (let x = -w; x < w;) {
      const from = Math.floor((x + (row % 2) * 8 + 160) / 16)
      const to = Math.min(w, (from + 1) * 16 - (row % 2) * 8 - 160)
      d(bricks[(from * 7 + row * 5) % 4], mid + x, foot - up - 1, to - x - 1, 1)
      d('#3d2433', mid + to - 1, foot - up - 1, 1, 1)
      if (up % 8 === 7) d('#d08a5e', mid + x, foot - up - 1, to - x - 1, 1)
      x = to
    }
    // The side away from the lamp.
    for (let x = w - R(w * 0.3); x < w; x += 2) d('#3d2433', mid + x + (up % 2), foot - up - 1, 1, 1)
  }
  // A hoop of iron, since it once came apart.
  d(ink, mid - 38, foot - 24, 76, 5)
  d('#4f5a72', mid - 37, foot - 23, 74, 3)
  d('#8da0c0', mid - 37, foot - 23, 40, 1)
  // The mouth, and the hole for the ashes under it.
  disk(ink, mid, foot - mouth, 17, 15)
  disk('#c57351', mid, foot - mouth, 15, 13)
  disk('#ed965b', mid, foot - mouth, 12, 10)
  d(ink, mid - 12, foot - 16, 24, 14)
  d('#5a2b33', mid - 11, foot - 15, 22, 12)
  for (let x = -8; x < 9; x += 4) d('#c57351', mid + x, foot - 6 - (x % 3), 3, 2)
  // Her pipe lies in it, with a pear of glass at the hot end, and rests on a fork.
  d(ink, 3, foot - 48, 4, 48)
  d('#4f5a72', 4, foot - 47, 2, 46)
  d(ink, 1, foot - 51, 8, 4)
})

const heat = ['#ffcc87', '#ffe2a0', '#fff3bb', '#ffe2a0']

const kind = {
  layer: -3,
  light: (it) => ({ x: it.x, y: it.y - mouth, radius: it.radius }),
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    hive(b.ctx, x, y)
    const slow = w.reduced ? 0 : w.time * 2.2 + it.phase
    const n = Math.floor(slow) % 4
    b.disk(heat[n], x + 1, y - mouth + 1, 9 + (n % 2), 7 + (n >> 1))
    b.disk('#fffdf2', x + 2, y - mouth + 2, 5, 4)
    // Turned all the time, by nobody.
    const pear = 7 + (n % 2)
    b.d(ink, x - 46, y - mouth + 1, 34, 3)
    b.d('#8da0c0', x - 46, y - mouth + 1, 34, 1)
    b.disk('#e5875a', x - 8, y - mouth + 2, pear, 6)
    b.disk('#ffcc87', x - 9, y - mouth + 1, pear - 3, 4)
    b.d('#fffdf2', x - 11 + (n % 2), y - mouth - 2, 3, 2)
    emit(b.ctx, x, y - mouth, it.radius, 0xffb070, 1)
    emit(b.ctx, x, y - 9, 26, 0xff8a4a, 0.5)
  },
}

/** `radius` in pixels. It burns by day and by night, for hot glass must not get cold at once. */
export const kiln = (options) => ({ kind, w: wide, h: high, always: true, ...options })
