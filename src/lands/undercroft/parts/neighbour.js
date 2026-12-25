import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { toward } from '../../kit/parts/machinery.js'
import { still } from '../../kit/paint/decor.js'

// Whoever lives across the lane is seen by one hand. It waters a plant that is larger at every visit and flowers
// at the fourth. Sit down, and it waves: twice, and then it points to where the old balcony was.
const R = Math.round
const [ink, frame, light] = ['#1c1936', '#6c628a', '#ffcc87']
const [sleeve, cuff, skin] = ['#6d4a72', '#a9626a', '#f0c4a0']
const [wide, tall] = [30, 34]

const pane = still(wide + 10, tall + 12, ({ d }, w, h) => {
  d(ink, 3, 0, wide + 4, tall + 6)
  d(frame, 4, 1, wide + 2, tall + 4)
  d(ink, 5, 2, wide, tall)
  d('#c97f56', 6, 3, wide - 2, tall - 2)
  d(light, 6, 3, wide - 2, 22)
  d('#ffe29c', 9, 4, wide - 9, 9)
  // A shelf with cups, and a lamp that hangs a little too low.
  d('#8a4a5b', 22, 14, 11, 1)
  for (const x of [23, 27, 31]) d('#8a4a5b', x, 11, 2, 3)
  d('#8a4a5b', 13, 3, 1, 5)
  d('#9f514b', 10, 8, 7, 2)
  d(ink, 0, h - 6, w, 6)
  d(frame, 1, h - 5, w - 2, 3)
  d('#8d82a6', 1, h - 5, w - 2)
})

function plant({ d, line, disk }, x, y, size) {
  d(ink, x - 5, y - 8, 11, 8)
  d('#9f514b', x - 4, y - 7, 9, 7)
  d('#c57351', x - 4, y - 7, 9, 1)
  const high = 5 + size * 5
  line('#2b4a58', x + 1, y - 8, x + 1, y - 8 - high)
  line('#3f8a8a', x, y - 8, x, y - 8 - high)
  for (let n = 0; n <= size * 2; n++) {
    const side = n % 2 ? 1 : -1
    d('#3f8a8a', side > 0 ? x + 1 : x - 4, y - 11 - n * 3, 4, 2)
    d('#7fc0a0', side > 0 ? x + 3 : x - 5, y - 12 - n * 3, 2, 1)
  }
  if (size < 3) return
  disk('#ed965b', x, y - 11 - high, 4)
  d('#fff3bb', x - 1, y - 12 - high, 3, 3)
}

const kind = {
  layer: -3,
  start(it, w) {
    it.arm = it.near = 0
    it.seen = w.time
    it.size = Math.min(3, Math.max(0, w.visits(it.land.id) - 1))
  },
  step(it, w, dt) {
    const h = w.hero
    const close = Math.abs(h.x - it.x) < 230 && Math.abs(h.y - it.y) < 130
    it.near = close && h.sit > 1 ? it.near + dt : 0
    const pours = !it.near && (w.time + 5) % 17 < 5
    it.arm = toward(it.arm, it.near || pours ? 1 : 0, dt * 1.8)
  },
  paint(it, b, w, t) {
    const { d, line, ctx } = b
    const x = R(it.x)
    const sill = R(it.y) - 6
    pane(ctx, it.x, it.y)
    emit(ctx, x, sill - 18, 54, warm, 0.6)
    plant(b, x - 7, sill, it.size)
    if (it.arm <= 0.05) return
    if (!it.near) {
      // A can as small as a cup. The thread of water only while it leans.
      const hx = x + 16 - R(12 * it.arm)
      const lean = it.arm === 1 ? 2 : 0
      d(sleeve, hx + 4, sill - 20, x + 15 - hx - 4, 6)
      d(cuff, hx + 3, sill - 20, 3, 6)
      d(skin, hx, sill - 19, 3, 4)
      d(ink, hx - 7, sill - 19 + lean, 8, 7)
      d('#6fa0b4', hx - 6, sill - 18 + lean, 6, 5)
      line('#6fa0b4', hx - 6, sill - 15 + lean, hx - 10, sill - 18 + lean * 2)
      if (lean)
        for (let n = 0; n < 3; n++) d('#a9d3d8', hx - 11, sill - 13 + ((R(t * 14) + n * 4) % 9), 1, 2)
      return
    }
    // Two waves and a finger, over and over.
    const beat = w.reduced ? 3 : it.near % 5
    const points = beat > 2.4
    const up = points ? 3 : 13 + R(2.4 * Math.sin(beat * 5.2))
    const from = x + 12
    const reach = R(13 * it.arm)
    line(ink, from, sill - 9, from + reach, sill - 9 - up * 0.7, 7)
    line(sleeve, from, sill - 8, from + reach, sill - 8 - up * 0.7, 5)
    const [hx, hy] = [from + reach + 3, sill - 9 - R(up * 0.8)]
    d(cuff, hx - 2, hy - 1, 3, 7)
    d(ink, hx, hy - 2, 8, 8)
    d(skin, hx + 1, hy - 1, 6, 6)
    if (points) d(skin, hx + 7, hy, 6, 2)
    else for (const n of [1, 3, 5]) d(skin, hx + n, hy - 4, 1, 4)
  },
}

export const neighbour = (options) => ({
  kind,
  w: wide,
  h: tall + 12,
  free: true,
  era: 'now',
  ...options,
})
