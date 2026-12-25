import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'

// The Fourth Room: a rug, a stove, a rail round the hole, and a window that does not look at the mountain. Outside
// it is evening at the Edge, all white, and now and then a square falls by.
const ink = '#17101c'
const [dark, face, light, rim] = ['#5c344a', '#a8624a', '#ed965b', '#ffe3a0']
const [wide, tall] = [26, 40]

const frame = still(wide + 14, tall + 16, ({ d }, w) => {
  d(ink, 0, 0, w, tall + 16)
  d(face, 1, 1, w - 2, tall + 14)
  d(light, 1, 1, w - 2, 2)
  d(rim, 1, 1, w - 2, 1)
  d(dark, w - 4, 3, 3, tall + 12)
  d(ink, 6, 6, wide + 2, tall + 2)
  d(ink, 0, tall + 9, w, 1)
  d(light, 0, tall + 10, w, 4)
  d(rim, 0, tall + 10, w, 1)
})
const evening = still(wide, tall, ({ d }) => {
  const tones = ['#c9cfe4', '#d8d6e6', '#e8dde2', '#f3e6de', '#fbf1e4']
  for (let v = 0; v < tall; v++)
    for (let u = 0; u < wide; u++) d(tones[Math.min(4, Math.floor((v + speck(u, v, 3) * 6) / 9))], u, v)
  // Where the land ends there it ends in steps.
  for (const [u, v] of [[0, 30], [6, 33], [11, 36]]) d('#b9b6cf', u, v, 7, 12) // prettier-ignore
  d('#8f8db0', 0, 30, 6, 1)
  d('#8f8db0', 6, 33, 5, 1)
  d('#8f8db0', 11, 36, 7, 1)
})

const stove = still(26, 62, ({ d }) => {
  d(ink, 9, 0, 8, 40)
  d('#3c3548', 10, 0, 6, 40)
  d('#605878', 10, 0, 2, 40)
  d(ink, 1, 36, 24, 24)
  d('#3c3548', 2, 37, 22, 21)
  d('#605878', 2, 37, 22, 2)
  d('#a9a2c0', 2, 37, 14, 1)
  d(ink, 6, 43, 14, 10)
  for (const u of [3, 20]) d(ink, u, 59, 3, 3)
})
const rail = still(14, 26, ({ d }) => {
  d(ink, 4, 0, 6, 26)
  d(face, 5, 1, 4, 25)
  d(light, 5, 1, 1, 25)
  d(ink, 2, 0, 10, 5)
  d(light, 3, 1, 8, 3)
  d(rim, 3, 1, 8, 1)
})
const rug = still(46, 3, ({ d }, w) => {
  d(ink, 0, 0, w, 3)
  d('#9f514b', 1, 0, w - 2, 2)
  for (let u = 4; u < w - 4; u += 6) d('#ffcc87', u, 0, 3, 2)
})

const kind = {
  layer: -3,
  light: (it) => ({ x: it.x + 60, y: it.y - 30, radius: 120 }),
  paint(it, b, w, t) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    // Its square is over the middle of the hole.
    rug(b.ctx, x - 58, y + 1)
    for (const u of [-37, 37]) rail(b.ctx, x + u, y)
    const [u, v] = [x + 100, y - 18]
    frame(b.ctx, u, v + 8)
    evening(b.ctx, u, v)
    if (!w.reduced) {
      // One every nine seconds, each at another place.
      const n = Math.floor(t / 9)
      const down = (t % 9) * 16 - 6
      if (down < tall) b.d('#17171c', u - 10 + Math.floor(speck(n, 4, 6) * 17), v - tall + Math.max(0, down), 3, Math.min(3, tall - down)) // prettier-ignore
    }
    b.d(ink, u - 1, v - tall, 2, tall)
    emit(b.ctx, u, v - 20, 74, 0xe8dff0, 0.9)
    stove(b.ctx, x + 56, y)
    const flame = w.reduced ? 0 : Math.floor(t * 5) % 3
    b.d('#c4552f', x + 50, y - 16, 12, 6)
    b.d('#ed965b', x + 51 + flame, y - 15, 8, 5)
    b.d('#fff3bb', x + 53 + flame, y - 13, 4, 3)
    emit(b.ctx, x + 56, y - 14, 70, 0xff9a4c, 0.85)
  },
}
export const fourthRoom = (options) => ({ kind, w: 210, h: 70, free: true, ...options })
