import { cream, ink, peach } from '../../../art/brush.js'
import { write } from '../../kit/text/write.js'
import { done } from '../../kit/parts/finds/done.js'

// A stamp that says that everything is in order. It leaves its mark on the wall beside it, and by the next time she
// comes somebody with a pencil has asked something underneath.
const R = Math.round
const lasts = 0.5
const mark = [34, -34]

const visit = (w) => w.visits('unfinished')

const kind = {
  layer: 1,
  reach: 12,
  touchedBy: { key: true },
  start: (it) => (it.at = -9),
  prompt: (it, w) => (w.time - it.at < 1 ? null : 'Press'),
  wants: () => null,
  use(it, w) {
    it.at = w.time
    it.pressed = false
    return 'operate'
  },
  step(it, w) {
    if (it.at < 0 || it.pressed || w.time - it.at < lasts * 0.5) return
    it.pressed = true
    // Heavy enough for whoever sleeps behind the paper to turn over.
    w.call('stamp', it.x, it.y, it, 420)
    w.shake = 0.12
    w.puff({
      x: it.x + mark[0],
      y: it.y + mark[1],
      wide: 14,
      spread: 20,
      count: 8,
      colors: ['#6fa4d8', '#a9cdf0'],
    })
    if (it.land.kept.stamped) return
    it.land.kept.stamped = Math.max(1, visit(w))
    done(w, it)
  },
  paint(it, b, w) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    const { stamped } = it.land.kept
    if (stamped) {
      const [u, v] = [x + mark[0], y + mark[1]]
      const tone = '#c9747a'
      // Twice round and a little crooked, as they come.
      for (const [n, half, high] of [
        [0, 17, 10],
        [2, 15, 8],
      ])
        for (let i = -half; i <= half; i++) {
          const lean = R(i * -0.12)
          if ((i * 5 + n) % 7) d(tone, u + i, v - high + lean, 1, 1)
          if ((i * 3 + n) % 8) d(tone, u + i, v + high + lean, 1, 1)
          if (Math.abs(i) === half) d(tone, u + i, v - high + lean, 1, 2 * high)
        }
      write(b, it.text, u, v - 4, { align: 'center', font: 'bold', color: tone })
      if (visit(w) > stamped)
        write(b, it.reply, u + 2, v + 17, { align: 'center', font: 'lean', color: '#8b8fa8' })
    }
    // Down on the wall and back on its pad.
    const age = (w.time - it.at) / lasts
    const u = age < 1 && !w.reduced ? Math.sin(age * Math.PI) : 0
    const [a, c] = [x + R(mark[0] * u), y - 4 + R((mark[1] + 14) * u)]
    d(ink, x - 11, y - 4, 22, 4)
    d('#234a83', x - 10, y - 4, 20, 2)
    d('#c9747a', x - 8, y - 4, 16, 1)
    d(ink, a - 8, c - 5, 16, 5)
    d('#a85c50', a - 7, c - 4, 14, 3)
    d(peach, a - 7, c - 4, 14, 1)
    d(ink, a - 3, c - 13, 6, 9)
    d('#9f514b', a - 2, c - 12, 4, 8)
    d(ink, a - 5, c - 18, 10, 7)
    d('#c57351', a - 4, c - 17, 8, 5)
    d(cream, a - 3, c - 17, 4, 1)
  },
}
/** `text` what it says, `reply` what stands below it from the next visit on. */
export const stamp = (options) => ({ kind, w: 22, h: 22, ...options })
