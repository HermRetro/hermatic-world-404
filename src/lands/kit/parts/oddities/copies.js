import { ink, red, peach, cream } from '../../../../art/brush.js'
import { plate, mend, make } from './shared.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { prompts } from '../../../words.js'

const R = Math.round

const things = {
  mushroom: plate(26, 26, ({ d, disk }) => {
    d(ink, 9, 12, 8, 14)
    d('#5fbab5', 10, 12, 6, 14)
    d('#337286', 14, 13, 2, 13)
    disk(ink, 13, 9, 12, 8)
    disk('#2f8f92', 13, 9, 11, 7)
    disk('#4fbfae', 12, 7, 8, 4)
    d('#d8ffe0', 8, 4, 3, 2)
    d('#d8ffe0', 15, 6, 3, 2)
    d('#d8ffe0', 5, 9, 2, 1)
    d('#a8f4cb', 6, 3, 8, 1)
    d('#173445', 3, 13, 20, 1)
  }),
  stone: plate(26, 26, (b) => {
    b.rock(13, 25, 12, 19)
    b.d('#a8f4cb', 6, 6, 8, 1)
    b.d('#52b19b', 5, 7, 11, 1)
    b.d(ink, 15, 12, 1, 5)
    b.d(ink, 16, 16, 1, 3)
  }),
  bush: plate(26, 26, ({ d, disk }) => {
    disk(ink, 13, 17, 13, 9)
    disk('#173445', 13, 17, 12, 8)
    disk('#2d5a5c', 10, 14, 8, 5)
    disk('#4f8468', 9, 12, 5, 3)
    disk('#2d5a5c', 19, 17, 5, 4)
    for (const [x, y] of [
      [7, 18],
      [13, 14],
      [18, 19],
    ]) {
      d(red, x, y, 2, 2)
      d(peach, x, y, 1, 1)
    }
    // The one broken twig.
    d('#6d3945', 20, 6, 1, 6)
    d('#6d3945', 21, 5, 3, 1)
  }),
}
const alike = {
  layer: -1,
  start(it, w) {
    it.bow = 0
    it.done = w.kept(it)
    it.w = (it.count - 1) * it.gap + 26
  },
  // Which of them she stands at.
  prompt(it, w) {
    return it.odd && !it.done && oddAt(it, w.hero.x) ? prompts.tap : null
  },
  use(it, w) {
    it.done = true
    mend(it, w, 'pop')
    const x = placeOf(it, it.odd - 1)
    w.puff({ x, y: it.y - 12, count: 12, vy: -50, spread: 40, colors: [cream, peach, '#a8f4cb'] })
  },
  step(it, w, dt) {
    const near = Math.abs(w.hero.x - it.x) < it.w / 2 && Math.abs(w.hero.y - it.y) < 30
    const goal = near ? clamp(w.hero.vx / 60, -3, 3) : 0
    it.bow += (goal - it.bow) * Math.min(1, dt * 9)
  },
  paint(it, b, w) {
    const image = things[it.of]()
    const bow = R(it.bow)
    for (let i = 0; i < it.count; i++) {
      if (it.done && i === it.odd - 1) continue
      const x = R(placeOf(it, i)) - 13
      // They all bow for the same step, wherever she put it down.
      b.ctx.drawImage(image, 0, 13, 26, 13, x, it.y - 12, 26, 13)
      b.ctx.drawImage(image, 0, 0, 26, 13, x + bow, it.y - 25, 26, 13)
      // One of them looks, when she is not moving.
      if (i !== it.odd - 1 || Math.abs(w.hero.vx) > 1 || w.time % 4.1 < 0.2) continue
      for (const u of [9, 15]) {
        b.d(ink, x + u - 1, it.y - 14, 4, 4)
        b.d(cream, x + u, it.y - 13, 2, 2)
      }
    }
  },
}
const placeOf = (it, i) => it.x + (i - (it.count - 1) / 2) * it.gap
const oddAt = (it, x) => Math.abs(placeOf(it, it.odd - 1) - x) < 14
/**
 * The same thing several times over, down to the same broken twig, and all of them bow when she passes
 * one. `of` mushroom, stone or bush, `count`, `gap` in pixels. With `odd` (1 is the first) one of them
 * is not the same: it opens its eyes when she stands still, and a tap makes it pop. `sets`
 */
export const copies = make(alike, { h: 24, of: 'bush', count: 3, gap: 34, odd: 0 })
