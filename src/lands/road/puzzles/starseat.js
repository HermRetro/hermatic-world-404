import { ink, plum, violet, cream } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { speck } from '../../kit/paint/raster.js'
import { at, clear, eased, near, night, sits } from '../secrets/watch.js'

// A cleft in the mountain, just wide enough for one, with a seat in it. On a clear night the stars fall past it, one
// after another, for as long as somebody sits there and looks.
const R = Math.round
const seat = {
  layer: -1,
  start: (it) => Object.assign(it, { shown: 0 }),
  step(it, w, dt) {
    const looks = clear(w) && night(w) && sits(w.hero) && near(w.hero, it.x, it.y, 22, 14)
    it.shown = eased(it.shown, looks, dt, 2)
  },
  paint(it, b, w) {
    const { d, line, ctx } = b
    const [x, y] = [R(it.x), R(it.y) + 2]
    if (it.shown)
      for (let n = 0; n < 5; n++) {
        const age = w.reduced ? 0.5 : (w.time / 2.3 + n * 0.37) % 1.9
        if (age > 1) continue
        const turn = w.reduced ? n : Math.floor((w.time / 2.3 + n * 0.37) / 1.9) * 5 + n
        const from = [x - 190 + 330 * speck(turn, 1), y - 205 + 70 * speck(turn, 2)]
        const [u, v] = [from[0] + 62 * age, from[1] + 38 * age]
        ctx.globalAlpha = it.shown * Math.sin(age * Math.PI)
        line('#8ca0dd', u - 18, v - 11, u, v)
        d(cream, u, v, 2, 2)
        emit(ctx, u, v, 12, '#cfe0ff', it.shown * Math.sin(age * Math.PI))
        ctx.globalAlpha = 1
      }
    for (let v = 0; v < 52; v++) {
      const half = R(18 * Math.sqrt(1 - (v / 53) ** 2) + 3 * speck(v >> 2, 4))
      d(ink, x - half - 1, y - v, 2 * half + 2)
      d('#1a1c3c', x - half + 2, y - v, 2 * half - 5)
    }
    d(plum, x - 13, y - 9, 26, 9)
    d(violet, x - 14, y - 11, 28, 3)
    d('#b9b2d8', x - 7, y - 11, 13, 1)
  },
}

export const starseat = [{ kind: seat, id: 'star-seat', x: 9290, y: at(9290), w: 36, h: 52 }]
