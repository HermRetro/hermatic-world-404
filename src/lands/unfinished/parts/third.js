import { write } from '../../kit/text/write.js'
import { boxIn, joined, measure, room } from '../look/joined.js'

// What the pencil draws beside the two versions once somebody has been in the room between them.
const lead = '#c9d4e8'
const lasts = 5
const scale = 4

const kind = {
  layer: -3,
  start(it, w) {
    it.drawn = w.meets(it) ? 1 : 0
  },
  step(it, w, dt) {
    if (it.drawn === 1 || !w.meets(it)) return
    // Not before she can see it.
    if (Math.abs(w.hero.x - it.x) > 300 || Math.abs(w.hero.y - it.y) > 170) return
    const beat = Math.floor(it.drawn * 8)
    it.drawn = Math.min(1, it.drawn + dt / lasts)
    if (Math.floor(it.drawn * 8) !== beat) w.noise('pencil', it.x, it.y)
  },
  paint(it, b, w) {
    if (!it.drawn) return
    const u = w.reduced ? 1 : it.drawn
    const [x, y] = [Math.round(it.x - (measure[0] * scale) / 2), Math.round(it.y - measure[1] * scale)]
    joined(b, x, y, scale, lead, { u })
    if (u < 1) return
    const [a, c, m, n] = boxIn(room, x, y, scale)
    b.d('#ffcc87', a + 9, c + 4, m - 18, n - 7)
    write(b, it.text, x + 14, y + measure[1] * scale + 5, { color: '#a9cdf0', font: 'lean' })
  },
}

/** `text` what is written under it, `when` the signal for it. */
export const third = (options) => ({
  kind,
  w: Math.round(measure[0] * scale),
  h: Math.round(measure[1] * scale),
  free: true,
  ...options,
})
