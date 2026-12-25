import * as art from './art.js'
import { ride } from '../../ride.js'
import { ink, peach, cream } from '../../../../art/brush.js'
import { iron, brass } from './art.js'
import { high } from './bucket.js'
import { prompts } from '../../../words.js'

const R = Math.round

/**
 * A brass pole through a hole in the floor: down in a moment, up hand over hand.
 * Options: `to` (`[0, 12]` or `[0, -12]`), `from`, `when`, `halfway`, `sets`.
 */
export const pole = ride({
  w: 14,
  h: 36,
  rooted: true,
  word: (it, which) => (which === high(it) ? prompts.slide : prompts.climb),
  stance: 'climb',
  pull: 0.2,
  bore: { w: 42, h: 46 },
  run: 'grip',
  stride: 26,
  pace: (it) => (it.ty * it.way > 0 ? 1.35 : Math.min(1, 210 / it.fast)),
  aboard(it, w, h) {
    it.trip.stance = it.ty * it.way > 0 ? 'hang' : 'climb'
    if (it.v > 220 && w.ticks % 12 === 0)
      w.puff({ x: h.x, y: h.y - 30, count: 1, vy: -20, life: 0.3, colors: [peach, cream], glow: true })
  },
  live(it, b) {
    const { f } = b.ctx.getTransform()
    const top = it.ends[high(it)]
    const foot = it.ends[1 - high(it)]
    const from = Math.max(top.y - 62, -f - 4)
    const to = Math.min(foot.y, b.ctx.canvas.height - f + 4)
    if (to > from) {
      b.d(ink, top.x - 3, from, 6, to - from)
      b.d(brass.dark, top.x - 2, from, 4, to - from)
      b.d(brass.face, top.x - 2, from, 3, to - from)
      b.d(brass.light, top.x - 1, from, 1, to - from)
    }
    // It leans on a bracket at the top and stands in a foot at the bottom.
    b.disk(ink, top.x, top.y - 63, 5)
    b.disk(brass.face, top.x, top.y - 63, 4)
    b.d(peach, top.x - 2, top.y - 66, 3, 1)
    art.beam(b, top.x + 21, top.y - 58, top.y + 4, 5)
    art.boards(b, top.x - 5, top.y - 58, 29, 4)
    b.d(ink, foot.x - 9, foot.y - 4, 18, 6)
    b.d(iron.face, foot.x - 8, foot.y - 3, 16, 3)
    b.d(iron.light, foot.x - 8, foot.y - 3, 16, 1)
    for (let v = R(from / 40) * 40; v < to; v += 40) {
      if (v < top.y || v > foot.y - 12) continue
      b.d(ink, top.x - 4, v, 8, 4)
      b.d(brass.face, top.x - 3, v + 1, 6, 2)
      b.d(brass.light, top.x - 3, v + 1, 3, 1)
    }
  },
})
