import { done } from '../../kit/parts/finds/done.js'
import { write } from '../../kit/text/write.js'
import { chalk, silk } from '../look/tones.js'

// Somebody has drawn a hopping pitch on the road, eight fields to the sky. Each has its note, and she plays it
// by coming down on it. Whoever comes down on all of them without a step between has reached the sky.
const R = Math.round
const field = 16
const many = 8
const lasts = 1.2

const kind = {
  layer: -5,
  start: (it) => Object.assign(it, { next: 0, lit: Array(many).fill(-9), air: false }),
  step(it, w) {
    const h = w.hero
    const n = Math.floor((h.x - it.x + it.w / 2) / field)
    const on = h.ground && Math.abs(h.y - it.y) < 3 && n >= 0 && n < many
    const came = on && it.air
    it.air = !h.ground
    if (!came) return
    it.lit[n] = w.time
    w.play(it, Math.min(5, R((n * 5) / (many - 1))), { name: 'hop', sound: 'pluck', up: 40 })
    // Two fields at once are allowed. Whoever begins anywhere else begins again.
    it.next = n >= it.next && n - it.next <= 1 ? n + 1 : n === 0 ? 1 : 0
    if (it.next < many) return
    it.next = 0
    w.puff({
      x: h.x,
      y: it.y - 6,
      count: 14,
      vy: -60,
      spread: 40,
      life: 1.2,
      colors: [...silk, chalk[0]],
    })
    done(w, it, { x: h.x, y: it.y - 10 })
  },
  paint(it, b, w) {
    const { d } = b
    const [x0, y] = [R(it.x - it.w / 2), R(it.y)]
    const sky = w.kept(it)
    for (let n = 0; n < many; n++) {
      const x = x0 + n * field
      const age = w.time - it.lit[n]
      const tone = age < lasts ? silk[0] : chalk[0]
      // One sees it from the side: strokes on the upper edge of the paving, and the numbers below.
      d(tone, x + 1, y, field - 2, 2)
      d(tone, x, y + 1, 1, 9)
      if (n === many - 1) {
        d(tone, x + field - 1, y + 1, 1, 9)
        // The last one is the sky. It has a sun once somebody was there.
        d(sky ? silk[1] : tone, x + 5, y + 4, 6, 5)
        if (sky) for (const u of [2, 13]) d(silk[1], x + u, y + 6, 1, 2)
        continue
      }
      write(b, String(n + 1), x + 8, y + 4, { align: 'center', font: 'small', color: tone })
    }
  },
}

/** Its square is the fourth field of eight. */
export const hopscotch = (options) => ({
  kind,
  free: true,
  era: 'now',
  dx: 8,
  w: many * field,
  h: 4,
  ...options,
})
