import { ink } from '../../../art/brush.js'
import { beam, body, face, light, pole } from './timber.js'

// The Rope Walk: one rope is as long as the hall, so the hall was built as long as the rope. Its strands lie on
// posts that have one, two, three and four rings.
const R = Math.round

/** The great wheel that lays the strands together. */
function wheel(b, x, y) {
  const [cx, cy, r] = [x, y - 28, 34]
  beam(b, cx - 26, y + 16, cx - 2, cy, 5)
  beam(b, cx + 26, y + 16, cx + 2, cy, 5)
  for (let n = 0; n < 8; n++) {
    const a = (n * Math.PI) / 8 + 0.2
    const [u, v] = [Math.cos(a) * r, Math.sin(a) * r]
    b.line(ink, cx - u, cy - v, cx + u, cy + v, 4)
    b.line(body, cx - u, cy - v, cx + u, cy + v, 2)
  }
  for (let n = 0; n < 200; n++) {
    const a = (n * Math.PI) / 100
    const [u, v] = [Math.cos(a), Math.sin(a)]
    b.d(ink, cx + u * (r + 2) - 2, cy + v * (r + 2) - 2, 5, 5)
    b.d(
      v < -0.2 ? light : n % 25 < 2 ? '#41234b' : face,
      cx + u * (r + 1) - 1,
      cy + v * (r + 1) - 1,
      3,
      3,
    )
  }
  b.disk(ink, cx, cy, 8)
  b.disk('#6b7ba6', cx, cy, 6)
  for (const u of [-3, 0, 3]) b.d('#dfe3da', cx + u, cy - 1 + Math.abs(u) * -1, 2, 3)
}

/** The strands from one post to the next. They sag, and lie in the shade near the floor. */
const strands = (cols) => (b, x, y) => {
  const wide = cols * 16
  for (const [n, tone] of ['#5a3745', '#7a4a4c', '#8a5a4c'].entries())
    for (let u = 0; u < wide; u++) {
      const t = u / wide
      const Y = R(y - 4 + n * 4 + 4 * (5 + n * 2) * t * (1 - t))
      b.d(ink, x + u, Y + 1, 1, 2)
      b.d((u + n * 2) % 6 < 4 ? tone : '#452b3e', x + u, Y, 1, 2)
    }
}

const ringed = (rings) => (b, x, y) => {
  pole(b, x - 3, y - 14, y + 18, 6)
  for (let n = 0; n < rings; n++) {
    b.d(ink, x - 5, y - 11 + n * 6, 11, 4)
    b.d('#dfe3da', x - 4, y - 10 + n * 6, 9, 2)
  }
}

/** A coil as high as her knees, with its end hanging out. */
function coil(b, x, y) {
  for (let n = 0; n < 4; n++) {
    const top = y + 11 - n * 5
    const wide = 15 - (n % 2) - (n === 3 ? 2 : 0)
    b.d(ink, x - wide - 1, top - 1, 2 * wide + 2, 7)
    b.d('#8a5a4c', x - wide, top, 2 * wide, 5)
    for (let u = -wide; u < wide; u += 5) b.d('#d48a59', x + u, top, 3, 1)
    b.d('#5a3745', x - wide, top + 4, 2 * wide, 1)
  }
  b.line('#8a5a4c', x + 14, y + 2, x + 21, y + 14, 2)
}

export const ropery = [
  { at: [8, 54], draw: strands(11) },
  { at: [19, 54], draw: strands(8) },
  { at: [27, 54], draw: strands(8) },
  { at: [35, 54], draw: strands(6) },
  { at: [7, 55], draw: wheel },
  ...[19, 27, 35, 41].map((col, n) => ({ at: [col, 55], draw: ringed(n + 1) })),
  { at: [23, 55], draw: coil },
  { at: [44, 55], draw: coil },
]
