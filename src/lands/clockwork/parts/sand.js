import { speck } from '../../kit/paint/raster.js'
import { still } from '../../kit/paint/decor.js'

// Sand that has been running out of a crack in the roof, and stands. The heap under it is as high as it was.
const [wide, tall] = [150, 170]
const stream = still(wide, tall, ({ d }) => {
  const x = wide / 2
  // The heap.
  for (let v = 0; v < 26; v++) {
    const half = 4 + v * 1.5 + 3 * Math.sin(v * 0.5)
    d('#7d6a5e', x - half, tall - 26 + v, 2 * half)
    d('#c9a97e', x - half, tall - 26 + v, half * 1.1)
    d('#ffe3a0', x - half, tall - 26 + v, 3)
  }
  // The stream, in threads.
  for (let y = 0; y < tall - 24; y++) {
    const half = 3 + (y / tall) * 4
    for (let u = -half; u < half; u++) {
      const on = speck(Math.round(u) + 40, y >> 2, 71)
      if (on < 0.24) continue
      d(u < -half * 0.4 ? '#fff0c0' : u < half * 0.4 ? '#e6c48e' : '#a88a6c', x + u, y)
    }
  }
  // What sprang aside when it landed.
  for (let n = 0; n < 40; n++) {
    const u = (speck(n, 1, 72) - 0.5) * 70
    d('#ffe3a0', x + u, tall - 26 - speck(n, 2, 72) * (26 - Math.abs(u) * 0.5) + Math.abs(u) * 0.35)
  }
})

const kind = { layer: -3, paint: (it, b) => stream(b.ctx, it.x, it.y + 2) }

export const sand = (more) => ({ kind, w: wide, h: tall, free: true, ...more })
