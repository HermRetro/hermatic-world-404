import { emit } from '../../../lighting/lights.js'
import { speck } from '../../kit/paint/raster.js'

// The stars at the bottom of the Eye. They are not above it. They come up slowly, one behind the other, the
// large ones faster, and what light they have falls upwards over the rim.
const count = 52
const night = '#0a1230'
const tones = ['#5fb7c6', '#a5f3ee', '#eafff6', '#fff3bb']

const kind = {
  layer: 7,
  over(it, b, w, t) {
    const { d } = b
    emit(b.ctx, it.x, it.y - it.h + 10, 110, 0x9fe8ff, 0.7)
    const [left, top] = [Math.round(it.x - it.w / 2), Math.round(it.y - it.h)]
    // Below the first arm's length it is night down there.
    d(night, left, top + 48, it.w, it.h - 48)
    for (let v = 32; v < 48; v += 2)
      for (let u = v % 4; u < it.w; u += v < 40 ? 8 : 4) d(night, left + u, top + v, 2, 2)
    for (let n = 0; n < count; n++) {
      const near = speck(n, 1, 31)
      const long = it.h - 10
      const y = (((speck(n, 2, 31) * long - t * (2 + 5 * near)) % long) + long) % long
      const x = 4 + speck(n, 3, 31) * (it.w - 9)
      if (y < 34 * near) continue
      // A slow breath, never a flicker.
      const bright = near * 2 + 0.9 + 0.8 * Math.sin(t * 0.7 + n)
      const c = tones[Math.max(0, Math.min(3, Math.floor(bright)))]
      const [px, py] = [Math.round(left + x), Math.round(top + 6 + y)]
      d(c, px, py)
      if (near > 0.72) for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) d(tones[1], px + i, py + j) // prettier-ignore
    }
  },
}

/** Its square is the lowest left one of the pool. */
export const stars = ({ wide, tall, ...more }) => ({
  kind,
  w: wide * 16,
  h: tall * 16,
  dx: (wide - 1) * 8,
  free: true,
  ...more,
})
