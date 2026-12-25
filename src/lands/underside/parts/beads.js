import { ink } from '../../../art/brush.js'
import { sense } from '../../kit/sense.js'

// What hung there before there was a waterfall: a doorway with strings of beads in it, for a draught that came
// from the lake. On the old page water is only water, and this is not even water.
const R = Math.round
const tones = ['#ffb29a', '#8cc7b0', '#ffcc87', '#e0706a', '#dfe8c4']
const [dark, brown, light] = ['#5c344a', '#a85c50', '#ffcc87']

const kind = {
  layer: 5,
  start: (it) => Object.assign(it, { sway: 0, speed: 0 }),
  step(it, w, dt) {
    const h = w.hero
    const middle = h.y - sense(h) * 17
    const inside = Math.abs(h.x - it.x) < it.w / 2 + 6 && middle > it.y - it.h && middle < it.y
    if (inside && h.old && Math.abs(h.vx) > 20) {
      it.speed += h.vx * 2.4 * dt
      if (!it.inside) w.noise('glass-tap', it.x, middle, { volume: 0.5 })
    }
    it.inside = inside
    it.speed += (-it.sway * 30 - it.speed * 2) * dt
    it.sway = Math.max(-9, Math.min(9, it.sway + it.speed * dt))
  },
  paint(it, b, w, t) {
    const [left, top] = [R(it.x - it.w / 2), R(it.y - it.h)]
    const near = (u) => Math.exp(-(((left + u - w.hero.x) / 22) ** 2))
    for (let u = 4; u < it.w - 3; u += 5) {
      const lane = (u * 13) % 7
      const long = it.h - 10 - (lane % 3) * 3
      const lean = w.reduced ? 0 : it.sway * near(u) * 1.6 + 0.7 * Math.sin(t * 0.9 + u)
      b.d(dark, left + u, top + 5, 1, 3)
      for (let v = 8; v < long; v += 4) {
        const x = left + u + R(lean * (v / long) ** 1.5)
        const tone = tones[(lane + (v >> 4)) % tones.length]
        b.d(ink, x - 1, top + v, 3, 3)
        b.d(tone, x - 1, top + v, 2, 2)
      }
    }
    // The frame: two posts and a rail with a scalloped cloth on it.
    for (const x of [left - 5, left + it.w]) {
      b.d(ink, x - 1, top, 7, it.h)
      b.d(brown, x, top, 5, it.h)
      b.d(light, x, top, 1, it.h)
    }
    b.d(ink, left - 7, top, it.w + 14, 8)
    b.d(brown, left - 6, top + 1, it.w + 12, 6)
    b.d(light, left - 6, top + 1, it.w + 12, 1)
    for (let u = 0; u < it.w; u += 8) b.d(tones[(u >> 3) % 2 ? 1 : 4], left + u, top + 7, 7, 4)
  },
}

/** Stands on the letter's square: `wide` and `tall` in squares. Only on the old page. */
export const beads = ({ wide, tall, ...more }) => ({
  kind,
  w: wide * 16,
  h: tall * 16,
  era: 'then',
  ...more,
})
