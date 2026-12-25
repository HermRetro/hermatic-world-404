import { still } from '../../kit/paint/decor.js'
import { roofOver } from '../../kit/parts/movers/machinery.js'

// The two weights that drive the great clock, as large as wardrobes. While one goes down the other comes up, a
// little on every beat, and nobody has ever seen either of them arrive.
const R = Math.round
const ink = '#17101c'
const [deep, dark, face, light, rim] = ['#3a2030', '#6d3a40', '#a8624a', '#ed965b', '#fff0c0']
const [wide, tall] = [56, 96]
// Seconds for the way down.
const long = 48

const weight = still(wide, tall, ({ d, disk }) => {
  const m = wide / 2
  disk(ink, m, 8, 9)
  disk(light, m, 8, 7)
  disk(ink, m, 8, 4)
  d(ink, 2, 14, wide - 4, tall - 14)
  d(dark, 3, 15, wide - 6, tall - 16)
  d(face, 3, 15, 36, tall - 16)
  d(light, 6, 15, 9, tall - 16)
  d(rim, 9, 15, 2, tall - 18)
  for (const y of [14, 40, tall - 12]) {
    d(ink, 0, y, wide, 11)
    d(face, 1, y + 1, wide - 2, 9)
    d(light, 1, y + 1, wide - 2, 3)
    d(rim, 1, y + 1, wide - 12, 1)
    for (let u = 6; u < wide - 4; u += 11) d(deep, u, y + 6, 2, 2)
  }
  // Its number, or how much it weighs.
  for (const u of [-9, -3, 3]) {
    d(deep, m + u, 58, 3, 17)
    d(rim, m + u, 58, 1, 17)
  }
})

const kind = {
  layer: -3,
  start(it, w) {
    it.roof = roofOver(w, it.homeX, it.homeY - it.most - tall, 20) ?? it.homeY - 200
  },
  paint(it, b, w) {
    const t = w.time
    // It goes in small steps, and rests between them.
    const steps = Math.floor(t) + (w.reduced ? 0 : Math.min(1, (t % 1) / 0.2))
    const part = (steps / long + it.first) % 2
    const down = part < 1 ? part : 2 - part
    const y = R(it.homeY - it.most * (1 - down))
    const x = R(it.homeX)
    const top = it.roof - 6
    for (let v = top + (((y % 10) + 10) % 10) - 10; v < y - tall + 4; v += 10) {
      if (v < top) continue
      b.d(ink, x - 5, v, 10, 7)
      b.d(face, x - 4, v + 1, 8, 5)
      b.d(light, x - 4, v + 1, 2, 5)
      b.d(ink, x - 1, v + 2, 2, 3)
      b.d(ink, x - 2, v + 6, 4, 5)
      b.d(dark, x - 1, v + 6, 2, 5)
    }
    weight(b.ctx, x, y)
    // Where the chain goes into the rock there is a collar.
    b.d(ink, x - 14, it.roof - 5, 28, 9)
    b.d('#605878', x - 13, it.roof - 4, 26, 6)
    b.d('#a9a2c0', x - 13, it.roof - 4, 26, 1)
  },
}

/**
 * `first` is where it begins, 0 above and 1 below; `most` how far it goes.
 * @param {any} [options]
 */
export const hanging = ({ first = 0, most = 56, ...more } = {}) => ({
  kind,
  w: wide,
  h: tall,
  free: true,
  first,
  most,
  ...more,
})
