import { plot } from '../../kit/parts/loads/pictures.js'
import { bootTones, upright } from '../parts/boot.js'
import { airs } from '../look/distance.js'

// Long before one can get there one sees it from below: a nest on the highest tree there is, and against the evening
// something with a round back and a crooked handle that somebody has hung up to dry.
const R = Math.round
const S = Math.sin
const { body, shade, rim } = airs.far
const black = '#171433'

const act = {
  name: 'earlysight',
  paint(it, { d, disk, line }, s) {
    const [x, y] = [R(it.x), R(it.y)]
    const { t, w } = s
    for (let v = 0; v < 300; v++) {
      const half = 4 + v * 0.03
      d(shade, x + 14 * S(v * 0.008) - half, y + v, half * 2)
      d(body, x + 14 * S(v * 0.008) - half, y + v, half * 1.3)
      d(rim, x + 14 * S(v * 0.008) - half, y + v, 1)
    }
    for (let n = 0; n < 13; n++) {
      const u = -21 + n * 3.4
      line(n % 3 ? shade : rim, u + x - 4, y - 3 + (n % 4), u + x + 6, y - 1 - (n % 3), 2)
    }
    disk(shade, x, y + 1, 20, 5)
    for (const side of [-1, 1]) line(shade, x + side * 15, y, x + side * 14, y - 24, 1)
    line(rim, x - 14, y - 24, x + 14, y - 24, 1)
    if (w.found.has('gear:umbrella')) return plot({ d }, upright, bootTones, x - 5, y - 22)
    const lean = w.reduced ? 0 : R(1.4 * S(t * 1.1))
    // It hangs open from the line, and the evening comes through its cloth from behind.
    d(black, x, y - 24, 2, 5)
    for (let v = 0; v < 12; v++) {
      const half = [3, 6, 9, 11, 12, 13, 14, 14, 15, 15, 15, 14][v]
      const at = x + R((lean * v) / 8)
      d('#ffd9a0', at - half - 1, y - 20 + v, half * 2 + 3)
      d(black, at - half, y - 20 + v, half * 2 + 1)
      if (v > 1) for (const u of [-0.55, 0, 0.55]) d('#6a3f5e', at + half * u, y - 20 + v)
      if (v === 11) for (const u of [-14, -5, 5, 14]) d(black, at + u, y - 8, 1, 2)
    }
    d(black, x + lean, y - 8, 2, 7)
    d(black, x + lean - 4, y - 2, 5, 2)
  },
}

export const earlySight = (options) => ({ act, ...options })
