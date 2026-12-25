import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'

const [wide, tall] = [210, 126]
// The leg hangs down from the needles, and at the heel the foot begins. Rows and stitches are 5 px.
const [left, top, leg, heel, whole] = [40, 22, 13, 11, 19]
const wool = ['#9f514b', '#8a4849']

/** One stitch: a small heart that leans on the next one. */
function stitch(b, tone, dark, x, y) {
  b.d(dark, x, y, 5, 5)
  b.d(tone, x, y, 2, 4)
  b.d(tone, x + 3, y, 2, 4)
  b.d(tone, x + 1, y + 1, 3, 4)
  b.d(dark, x + 2, y, 1, 2)
}

/** The first and the last stitch of a row. The foot is not finished: its toe is still open. */
function rowOf(r) {
  if (r < heel) return [0, leg]
  const n = r - heel
  return [n > 5 ? n - 5 : 0, leg + Math.min(15, 2 + n * 4) - (r === heel ? 1 : 0)]
}

function toneOf(r, c) {
  if (r < 3) return c % 2 ? '#c57351' : '#7a3f49'
  if (r === 5 || r === 8 || (r < 8 && r > 5 && (c + r) % 3 === 0)) return '#fff3bb'
  // A patch of another wool where it would wear through.
  if (r >= heel && c + (r - heel) < 7) return '#d08a5c'
  return wool[r % 2]
}

const sock = still(wide, tall, (b) => {
  for (let r = 0; r < whole; r++) {
    const [from, to] = rowOf(r)
    b.d(ink, left + from * 5 - 2, top + r * 5, (to - from) * 5 + 4, 5)
    for (let c = from; c < to; c++) {
      const tone = toneOf(r, c)
      stitch(b, tone, tone === '#fff3bb' ? '#c9a27a' : '#4a2742', left + c * 5, top + r * 5)
    }
    // It hangs in one soft fold.
    const fold = left + 22 + Math.round(3 * Math.sin(r * 0.6))
    if (r > 2 && r < heel + 3) b.d('#4a2742', fold, top + r * 5, 1, 5)
  }
  const [from] = rowOf(whole - 1)
  b.d(ink, left + from * 5, top + whole * 5, 70, 1)
  // The toe waits with open loops for the next row, and the thread hangs from the last of them.
  for (let r = heel + 2; r < whole; r++)
    b.disk('#ed965b', left + rowOf(r)[1] * 5 + 2, top + r * 5 + 2, 2, 1)
  // Two needles as thick as young trees.
  for (const [x0, y0, x1, y1] of [
    [8, 32, 186, 12],
    [22, 8, 196, 28],
  ]) {
    b.line(ink, x0 - 1, y0 - 1, x1 - 1, y1 - 1, 8)
    b.line('#8d5a4c', x0, y0, x1, y1, 6)
    b.line('#d08a5c', x0, y0, x1, y1, 3)
    b.line('#ffcc87', x0, y0, x1, y1, 1)
  }
  for (const [x, y] of [
    [10, 34],
    [198, 30],
  ]) {
    b.disk(ink, x, y, 9, 9)
    b.disk('#a04a68', x, y, 8, 8)
    b.disk('#d07a80', x - 2, y - 3, 3, 3)
  }
  for (let c = 0; c < leg; c++) b.d(c % 2 ? '#c57351' : '#9f514b', left + c * 5 + 1, top - 8, 3, 9)
})

/**
 * The sock somebody very large has been waiting for, as long as anybody can remember, on two needles that hang
 * from the roof on ropes. Its square is the one under the roof in the middle.
 */
export const needles = (more = {}) => ({
  hang: true,
  w: wide,
  h: 0,
  kind: {
    layer: -5,
    paint(it, b) {
      const [x, y] = [Math.round(it.x), Math.round(it.y)]
      for (const u of [-80, 78]) {
        b.d('#452b3e', x + u - 1, y - 2, 3, 28)
        b.d('#d48a59', x + u, y - 2, 1, 28)
      }
      sock(b.ctx, x, y + 14 + tall)
    },
  },
  ...more,
})
