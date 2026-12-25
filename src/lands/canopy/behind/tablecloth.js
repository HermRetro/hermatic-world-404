import { alongOf, seen, sound } from '../../kit/behind/stage.js'
import { toward } from '../../kit/behind/marks.js'

// Since the round door has let the wind through, a tablecloth goes along the Street on windy evenings, held by
// nobody. It takes its time, looks into a window or two, and is gone. Whoever shakes it out does not run short.
const R = Math.round
const S = Math.sin
const [wide, high] = [44, 26]

const act = {
  name: 'tablecloth',
  passes: true,
  fade: 1,
  lasts: 9,
  begin(it, w) {
    it.x = alongOf(it, w) * it.layer.rate + (w.reduced ? 90 : 400)
    it.y = (w.hero.y - 44) * it.layer.rate - 60
    it.slow = 1
    sound(it, w, 'cloth', { volume: 0.5 })
  },
  hold() {},
  step(it, w, dt) {
    // It would like to be sat at.
    it.slow = toward(it.slow, w.quiet >= 1 ? 0.25 : 1, dt * 0.6)
    it.x -= 62 * it.slow * dt
    it.y += 9 * S(it.age * 0.9) * dt
    if (seen(it, w).x < -400) it.over = true
  },
  paint(it, { d }, s) {
    const t = s.w.reduced ? 0 : it.age * 3.2
    for (let u = 0; u < wide; u += 2) {
      const a = u * 0.17 + t
      const y = it.y + 6 * S(a) + (u / wide) * 9
      const tall = high * (0.72 + 0.2 * Math.cos(a * 0.7))
      const back = Math.cos(a) < -0.35
      for (let v = 0; v < 4; v++) {
        const red = ((u >> 3) + v) % 2
        d(red ? (back ? '#7a2f45' : '#b5455a') : back ? '#a58ba0' : '#ecd9c2', it.x + u, R(y + (v * tall) / 4), 2, R(tall / 4) + 1) // prettier-ignore
      }
      d('#2a2243', it.x + u, R(y + tall), 2, 1)
    }
  },
}

export const tablecloth = (options) => ({ act, ...options })
