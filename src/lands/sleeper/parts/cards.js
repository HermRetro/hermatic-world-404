import { cream, ink } from '../../../art/brush.js'
import { sizeOfText } from '../../kit/parts/notes/shared.js'
import { write } from '../../kit/text/write.js'

// A card in the pigeonholes. E pulls it out far enough to be read; let go, it slides back by itself.
const lasts = 5
const R = Math.round

const kind = {
  layer: 1,
  reach: 9,
  sign: { x: 0, y: -44 },
  start: (it) => (it.out = it.left = 0),
  prompt: (it) => (it.left > 0 ? null : 'Read'),
  use(it, w) {
    it.left = lasts
    w.noise('paper', it.x, it.y - 20)
    w.beside = { text: it.text, until: w.time + lasts }
    return 'read'
  },
  step(it, w, dt) {
    if (it.left > 0) {
      it.left -= dt
      if (Math.abs(w.hero.x - it.x) > 60 || Math.abs(w.hero.y - it.y) > 60) it.left = 0
      if (it.left <= 0) w.noise('paper', it.x, it.y - 20, { soft: true })
    }
    const goal = it.left > 0 ? 1 : 0
    it.out = w.reduced ? goal : it.out + (goal - it.out) * Math.min(1, dt * 12)
  },
  paint(it, b) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y) - 30]
    if (it.out < 0.05) {
      // Its corner looks out of the hole, with the letter it is filed under.
      d(ink, x - 6, y - 3, 13, 11)
      d(cream, x - 5, y - 2, 11, 9)
      d('#a93a3c', x - 5, y + 5, 11, 2)
      write(b, it.letter, x + 1, y - 1, { font: 'small', color: '#41234b', align: 'center' })
      return
    }
    const [wide, high] = [R((it.wide + 10) * (0.3 + 0.7 * it.out)), it.high + 9]
    const top = y - 8 - R((high + 4) * it.out)
    d(ink, x - (wide >> 1) - 1, top - 1, wide + 2, high + 2)
    d('#f3e0bb', x - (wide >> 1), top, wide, high)
    d(cream, x - (wide >> 1), top, wide, 1)
    d('#a93a3c', x - (wide >> 1) + 3, top + high - 3, wide - 6, 1)
    if (it.out > 0.9)
      write(b, it.text, x, top + 4, { font: 'small', color: '#41234b', align: 'center', width: it.wrap })
  },
}

export function pigeonCard({ text, letter, ...more }) {
  const wrap = 96
  const { w: wide, h: high } = sizeOfText(text, 'small', wrap)
  return { kind, text, letter, wrap, wide, high, era: 'now', w: 14, h: 40, ...more }
}
