import { alongOf, seen, sound } from '../../kit/behind/stage.js'

// Between her and whoever looks on. What is so near is too large for its dots: it has hardly any.

const size = 32
const [dark, dim] = ['#0a0e20', '#1a2140']
const legs = [
  ['KK    KK', 'KK    KK', 'KKK  KK ', ' KK  KK ', ' KKK KKK'],
  ['  KK KK ', '  KK KK ', '  KKKK  ', '  KKKK  ', '  KKKKKK'],
  ['KK    KK', ' KK  KK ', ' KK   KK', 'KK    KK', 'KKK   KKK'],
  ['  KK KK ', '  KKKK  ', '  KKKK  ', '   KKK  ', '  KKKKK '],
]

const act = {
  name: 'close',
  large: true,
  passes: true,
  fade: 0.5,
  lasts: 4,
  begin(it, w) {
    it.x = alongOf(it, w) * it.layer.rate - it.way * (w.reduced ? 210 : 560)
    it.walked = 0
  },
  hold() {},
  step(it, w, dt) {
    const before = Math.floor(it.walked / 64)
    it.x += it.way * 190 * dt
    it.walked += 190 * dt
    if (Math.floor(it.walked / 64) !== before) sound(it, w, 'step square', { volume: 1 })
    if (seen(it, w).x * it.way > 560) it.over = true
  },
  paint(it, { d }, s) {
    const rows = legs[Math.floor(it.walked / 64) % 4]
    const wide = 9
    // On the lines of the picture itself, not on those of the land.
    const x = Math.round((it.x - s.left) / size) * size + s.left
    for (const [r, line] of rows.entries())
      for (let c = 0; c < wide; c++) {
        if (line[it.way < 0 ? wide - 1 - c : c] !== 'K') continue
        const [u, v] = [x + (c - 4) * size, s.bottom - (rows.length - r) * size]
        d(dark, u, v, size, size)
        d(dim, u, v, size, 1)
      }
  },
}

/** Somebody walks past so close that only the legs are in the picture. */
export const strideBy = (options) => ({ act, depth: -0.3, way: 1, ...options })
