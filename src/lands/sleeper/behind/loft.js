import { ink } from '../../../art/brush.js'
import { sheet } from '../country/sheet.js'
import { evenings } from '../country/pieces.js'
import { printed } from '../line.js'

// Between the Works and the funnel hangs the rest of the store: a rack on four ropes, and on it the evenings that
// were painted before these, rolled up. Out of each hangs a corner by which one knows it. One place is empty.
const [wide, high] = [330, 220]
const R = Math.round
const bar = 96
const step = 24

const rope = sheet(4, 100, ({ d }, w, h) => {
  d('#2a2648', 0, 0, w, h)
  for (let v = 0; v < h; v += 5) {
    d('#8a7a88', 1, v, 2, 3)
    d('#6a5a70', 1, v + 3, 2, 2)
  }
})

const store = sheet(wide, high, ({ d, disk, line }) => {
  const letters = [...printed].filter((letter) => evenings[letter])
  for (const [n, letter] of letters.entries()) {
    const [glow, deep] = evenings[letter]
    const x = 26 + n * step + (n > 7 ? step * 0.8 : 0)
    const r = 9 + (n % 3)
    const y = bar - r - 1
    // End on: canvas, wound round and round a pole.
    disk(ink, x, y, r + 1)
    disk('#c9b8a0', x, y, r)
    for (let a = 0; a < 6.283 * 2.4; a += 0.14) {
      const far = 2 + (a / 15.1) * (r - 3)
      d('#7a6a78', x + Math.cos(a) * far, y + Math.sin(a) * far)
    }
    disk('#5c344a', x, y, 2)
    // Its corner.
    const long = 28 + ((n * 17) % 34)
    for (let v = 0; v < long; v++) {
      const w = 13 - Math.max(0, R((v - long + 9) * 1.2))
      const u = x + r - 12 + R(2 * Math.sin(v * 0.11 + n))
      d(ink, u - 1, y + v, w + 2, 1)
      d(v < long * 0.45 ? deep : glow, u, y + v, w, 1)
      d('#241f3c', u + w - 3, y + v, 3, 1)
      if (v > long * 0.7) d('#262a58', u, y + v, w - 2 - ((v * 7) % 5), 1)
    }
  }
  d(ink, 6, bar, 318, 9)
  d('#7c4650', 7, bar + 1, 316, 6)
  d('#a85c50', 7, bar + 1, 316, 1)
  // A ladder leans on it, for whoever has to get at them, and a brush hangs from a nail.
  for (let v = bar + 9; v < high - 30; v += 11) line('#5c344a', 232, v, 246, v, 2)
  for (const x of [230, 246]) {
    d(ink, x - 1, bar - 14, 5, high - bar - 14)
    d('#7c4650', x, bar - 13, 3, high - bar - 16)
  }
  d('#8a7a88', 292, bar + 9, 1, 8)
  d(ink, 289, bar + 16, 7, 26)
  d('#a5743c', 291, bar + 17, 3, 15)
  d('#8993ae', 290, bar + 31, 5, 3)
  d('#3f8a7a', 290, bar + 34, 5, 7)
})

export const loft = {
  name: 'loft',
  step() {},
  paint(it, { ctx }, s) {
    if (it.x - wide / 2 > s.right || it.x + wide / 2 < s.left) return
    // Whatever hangs on such long ropes is never quite still.
    const left = it.x - wide / 2 + 2 * Math.sin(s.t * 0.4)
    // The ropes come from so far up that nobody has seen the end of them.
    for (let y = it.y; y > s.top; y -= rope.h)
      for (const x of [16, 112, 214, 312]) rope.flat(ctx, left + x - 1, y - rope.h)
    store.flat(ctx, left, it.y - bar)
  },
}
