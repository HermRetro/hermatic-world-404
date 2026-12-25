import { ink } from '../../../art/brush.js'
import { sling } from '../../kit/paint/fittings.js'
import { size } from '../../kit/tiles.js'

const R = Math.round

const looks = {
  rope(b, x, top, foot) {
    sling(b, x, top, foot)
    b.d(ink, x - 3, foot - 3, 7, 4)
    b.d('#d08a5c', x - 2, foot - 2, 5, 2)
  },
  /** A root out of the roof that has grown round what it holds. */
  root(b, x, top, foot) {
    const [from, to] = [top - 8, foot + 30]
    for (let y = from; y < to; y++) {
      const part = (y - top) / (foot - top)
      const half = 5 + 3 * Math.abs(2 * part - 0.9) ** 2.4
      const at = R(x + 4 * Math.sin(y * 0.05 + x) + 2 * Math.sin(y * 0.13))
      // It goes into the rock with a round end, not with a cut one.
      const end = Math.sqrt(Math.min(1, (Math.min(y - from, to - y) + 1) / 16))
      const wide = Math.max(1, R(Math.min(half, 11) * end))
      b.d(ink, at - wide - 1, y, 2 * wide + 2, 1)
      b.d('#54303f', at - wide, y, 2 * wide, 1)
      b.d('#7b4442', at - wide, y, R(wide * 1.3), 1)
      b.d('#a65d4a', at - wide, y, R(wide * 0.6), 1)
      b.d('#ffcc87', at - wide, y, 1, 1)
      if (y % 23 > 4) b.d('#35203a', at + 1 + R(Math.sin(y * 0.2)), y, 1, 1)
    }
  },
  /** The pillar that stood where the great root stands now. */
  pillar(b, x, top, foot) {
    for (let y = top; y < foot; y += 8) {
      const wide = 72 + (y - top < 24 || foot - y < 33 ? 6 : 0)
      const shift = ((y - top) / 8) % 2 ? 7 : 0
      b.d('#41234b', x - wide, y, 2 * wide, 8)
      for (let u = -wide - shift; u < wide; u += 14) {
        const [from, to] = [Math.max(-wide, u), Math.min(wide, u + 13)]
        const far = Math.abs(u + 20) / wide
        b.d(far > 0.75 ? '#452b3e' : far > 0.4 ? '#5f3444' : '#6d3945', x + from, y, to - from, 7)
        if (far < 0.35) b.d('#8d4c47', x + from, y, to - from, 1)
      }
    }
  },
  /** A turned column with a foot and a head. */
  post(b, x, top, foot) {
    b.d(ink, x - 5, top, 10, foot - top)
    b.d('#6d3945', x - 4, top, 8, foot - top)
    b.d('#9f514b', x - 4, top, 5, foot - top)
    b.d('#ed965b', x - 4, top, 1, foot - top)
    for (const y of [top, top + 9, foot - 13, foot - 5]) {
      b.d(ink, x - 7, y, 14, 5)
      b.d('#9f514b', x - 6, y + 1, 12, 3)
      b.d('#ffcc87', x - 6, y + 1, 12, 1)
    }
  },
}

const kind = {
  layer: -5,
  paint: (it, b) => looks[it.look](b, it.x, it.y - it.h, it.y),
}

/**
 * Holds up what would hang in the air otherwise. Its square is the one its foot is in.
 * @param {{ tall: number, look?: 'rope' | 'root' | 'post' | 'pillar', [more: string]: any }} options `tall` squares
 */
export const stay = ({ tall, look = 'rope', ...more }) => ({
  kind,
  look,
  w: 20,
  h: tall * size,
  free: true,
  ...more,
})
