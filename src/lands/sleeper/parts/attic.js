import { cream, ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { emit } from '../../../lighting/lights.js'

// Under the roof of the yellow house Odile keeps the summer: a deck chair, a parasol, a bucket. She has never been
// away with any of it.
const R = Math.round

const things = still(196, 58, ({ d, disk, line }, w, h) => {
  // Racks along the slope with jam that has been labelled for years to come.
  d(ink, 112, h - 32, 58, 4)
  d('#d4825f', 113, h - 31, 56, 1)
  for (let n = 0; n < 7; n++) {
    const x = 115 + n * 8
    d(ink, x - 1, h - 41, 7, 9)
    d(['#a45658', '#dca440', '#7a4260'][n % 3], x, h - 39, 5, 7)
    d(cream, x, h - 41, 5, 2)
  }
  for (const x of [114, 164]) d(ink, x, h - 28, 3, 28)
  // The parasol, shut, in a stand.
  d(ink, 22, h - 50, 3, 50)
  for (let v = 0; v < 30; v++) {
    const half = R(1 + v * 0.17)
    d(ink, 23 - half - 1, h - 48 + v, 2 * half + 3, 1)
    d(v % 8 < 4 ? '#c75b55' : cream, 23 - half, h - 48 + v, 2 * half + 1, 1)
  }
  disk(ink, 23, h - 3, 9, 3)
  // A bucket for a beach, and a spade that has never been wet.
  d(ink, 40, h - 12, 14, 12)
  d('#3f8a7a', 41, h - 11, 12, 10)
  d('#7fb6a0', 41, h - 11, 12, 1)
  line(ink, 48, h - 22, 48, h - 11, 3)
  line('#dca440', 48, h - 21, 48, h - 11, 1)
  // A trunk of straw hats.
  d(ink, 172, h - 18, 24, 18)
  d('#a5743c', 173, h - 17, 22, 16)
  d('#e0b070', 173, h - 17, 22, 1)
  disk(ink, 184, h - 20, 12, 3)
  disk('#e8c99a', 184, h - 20, 11, 2)
  disk('#e8c99a', 184, h - 23, 6, 3)
  d('#c75b55', 178, h - 22, 12, 1)
})

export const summer = {
  layer: -2,
  paint(it, b) {
    things(b.ctx, R(it.x), R(it.y))
    // A lamp in a paper shade hangs from the ridge; it is what one sees from the lane.
    const [x, y] = [R(it.x) - 8, R(it.y) - 62]
    b.d(ink, x, y - 34, 1, 34)
    b.disk(ink, x, y + 4, 8, 6)
    b.disk('#ffdf85', x, y + 4, 7, 5)
    b.d(peach, x - 7, y + 4, 15, 1)
    emit(b.ctx, x, y + 6, 96, 0xffb060, 1)
  },
}

/** The deck chair. Unfolded it holds for a moment, and then it does not. For a `toy`. */
export const deckchair = {
  w: 40,
  h: 30,
  lasts: 2.4,
  busy: 0.9,
  does: (it, w) => void w.noise('creak', it.x, it.y - 10),
  lives(it, w) {
    const age = w.time - it.at
    if (age > 1.5 && it.fell !== it.at) {
      it.fell = it.at
      if (age > 3) return
      w.noise('clap', it.x, it.y - 6)
      w.puff({ x: it.x, y: it.y, vy: -16, spread: 34, count: 6, colors: ['#a08090', '#c9a0a8'] })
    }
  },
  paint({ d, line }, x, y, u) {
    const up = u && u < 0.62 ? Math.min(1, u * 8) : 0
    const top = y - 6 - R(24 * up)
    const left = x - 18 + R(6 * up)
    for (const [tone, thick] of /** @type {[string, number][]} */ ([
      [ink, 4],
      ['#d4825f', 2],
    ])) {
      line(tone, left, top, x + 16, y - 2, thick)
      line(tone, x - 16, y - 2, x + 15 - R(5 * up), y - 6 - R(9 * up), thick)
    }
    for (let n = 0; n < 24; n++) {
      const k = n / 24
      const sag = R(5 * up * Math.sin(k * Math.PI))
      d(
        n % 6 < 3 ? '#4a6a9a' : cream,
        left + 2 + R((x + 10 - left) * k),
        top + 1 + R((y - 6 - top) * k) + sag,
        2,
        3,
      )
    }
  },
}
