import { plot } from '../../kit/parts/loads/pictures.js'
import { bootTones, upright } from '../parts/boot.js'
import { airs } from '../look/distance.js'

// Long before one can get there one sees it from below: a nest on the highest tree there is, and against the evening
// something red with a round back and a short stick that somebody has hung up to dry.
const R = Math.round
const S = Math.sin
const { body, shade, rim } = airs.far
// The colours of the gift in the nest, with the evening behind them.
const [red, gold, shadow, dark] = ['#8f3b50', '#d99a5e', '#5c2840', '#171433']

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
    d(dark, x, y - 24, 2, 4)
    // The same red cloth with its gold panel and the same short stick as up there.
    for (let v = 0; v < 13; v++) {
      const half = [3, 6, 9, 11, 12, 13, 14, 14, 15, 15, 15, 15, 14][v]
      const at = x + R((lean * v) / 8)
      d('#ffd9a0', at - half - 1, y - 21 + v, half * 2 + 3)
      d(v < 12 ? red : dark, at - half, y - 21 + v, half * 2 + 1)
      if (v === 12) continue
      d(gold, at - Math.min(half, 5), y - 21 + v, Math.min(half, 5) * 2)
      if (v > 5) d(shadow, at + half - 5, y - 21 + v, 4)
    }
    d(dark, x + lean, y - 8, 2, 8)
    d(dark, x + lean, y - 1, 5, 3)
  },
}

export const earlySight = (options) => ({ act, ...options })
