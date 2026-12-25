import { lineOf } from '../line.js'
import { toward } from '../../kit/numbers.js'
import { alongOf, sound } from '../../kit/behind/stage.js'

// Close before the roofs a telegraph pole goes by, nearly black and nearly too fast. It belongs to the country, so
// when that stands it stands as well.
const dark = '#080a1a'
const soft = '#1b2042'
const faster = 1.6
const edge = 430
const R = Math.round

export const pole = {
  name: 'pole',
  passes: true,
  fade: 0.4,
  lasts: 5,
  begin(it, w) {
    it.x = alongOf(it, w) * it.layer.rate + (w.reduced ? 210 : edge)
    it.gone = 0
  },
  hold() {},
  step(it, w, dt) {
    const way = lineOf(it.land).speed * faster * dt
    it.x -= way
    if (it.gone < edge && it.gone + way >= edge) sound(it, w, 'whoosh', { volume: 0.5 })
    it.gone += way
    it.waited = toward(it.waited ?? 0, way ? 0 : 1, dt / 20)
    if (it.gone > 2 * edge || it.waited === 1) it.over = true
  },
  paint(it, { d }, s) {
    const x = R(it.x)
    d(dark, x - 6, s.top, 12, s.bottom - s.top)
    d(soft, x + 4, s.top, 1, s.bottom - s.top)
    for (const v of [54, 82]) {
      const y = s.top + v
      d(dark, x - 46, y, 92, 7)
      for (const u of [-42, -22, 16, 36]) d(dark, x + u, y - 9, 6, 10)
    }
  },
}
