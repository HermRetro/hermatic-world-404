import { once } from '../../kit/behind/marks.js'
import * as far from '../../kit/behind/index.js'
import { breathOf } from '../parts/breath.js'

// Between her and whoever is watching: nearly black, soon gone or only at the edges.
const R = Math.round
const S = Math.sin
const [dark, edge, rim] = ['#140c1a', '#2f1c33', '#5a3546']

/** From the hat to the shoulders; the rest of him is below the picture. */
const back = once(250, 200, ({ d, disk, rnd }, w, h) => {
  // A back like a sack of flour, in a jacket that somebody has let out twice.
  for (let u = 0; u < 170; u++) {
    const s = (u - 78) / 92
    const y = 74 + 56 * s * s + 2 * S(u * 0.3)
    d(dark, 20 + u, y, 1, h - y)
    if (rnd() < 0.8) d(rim, 20 + u, y, 1, 1)
    if (rnd() < 0.3) d(edge, 20 + u, y + 3 + rnd() * 30, 1, 4 + rnd() * 9)
  }
  for (let v = 92; v < h; v += 7) d(edge, 86 + S(v * 0.1) * 3, v, 2, 4)
  // Head, snout, whiskers.
  disk(dark, 174, 88, 34, 30)
  for (let k = 0; k < 34; k++) d(dark, 196 + k, 92 + k * 0.5, 2, 26 - k * 0.6)
  disk(rim, 231, 112, 5, 4)
  for (const [u, v] of [[24, -3], [26, 3], [23, 8]]) b2(d, 216, 114, u * 0.8, v)
  // A hat with a lamp that is out.
  for (let u = 0; u < 72; u++) {
    const s = (u - 35) / 36
    const y = 64 - 34 * Math.sqrt(Math.max(0, 1 - s * s))
    d(dark, 136 + u, y, 1, 70 - y)
    if (u % 9) d(rim, 136 + u, y, 1, 1)
  }
  d(dark, 126, 64, 98, 9)
  d(rim, 126, 64, 98, 1)
  d(dark, 192, 38, 14, 16)
  d(edge, 194, 41, 10, 9)
}) // prettier-ignore
const b2 = (d, x, y, u, v) => {
  for (let k = 0; k < 20; k++) d(rim, x + (u * k) / 20, y + (v * k) / 20, 1, 1)
}

/**
 * Once in every visit somebody walks by so near that only his back and his hat get into the picture. He belongs to
 * his `rooms`: as soon as she has left them he is gone.
 */
export function neighbour(more) {
  const one = far.passing({ paint: () => {}, wide: 250, pace: 92, y: 0, calls: 'footfall', calling: 64, ...more })
  const { step, hold } = one.act
  const here = ({ hero: { x, y } }) =>
    more.rooms.some((a) => x > a.left && x < a.right && y > a.top && y <= a.bottom)
  one.act.step = (it, w, dt) => {
    step(it, w, dt)
    it.left = Math.max(0, Math.min(1, (it.left ?? 0) + (here(w) ? -dt : dt) / 0.5))
    if (it.left === 1) it.over = true
    it.clear = 1 - it.left
  }
  one.act.hold = (it, w) => {
    hold(it)
    if (!here(w)) it.clear = 0
  }
  one.act.paint = (it, { ctx }, s) => {
    const step = it.gone / 64
    // He rises a little with every step, and no farther than up to her waist.
    const y = s.bottom - 128 - R(4 * Math.abs(S(step * Math.PI)))
    ctx.save()
    ctx.globalAlpha *= it.clear ?? 1
    ctx.drawImage(back(), R(it.x) - 125, R(y))
    ctx.restore()
  }
  return one
} // prettier-ignore

/** Roots in front of the picture, thick as an arm. They hang from above and lean as every lamp here leans. */
export const strands = (more) => ({
  act: {
    name: 'strands',
    paint(it, b, s) {
      const breath = breathOf(s.w)
      const lean = s.w.reduced || !breath ? 0 : breath.way * breath.level * 5
      for (const [u, long, thick] of it.many) {
        const x = R(it.x + u)
        if (x < s.left - 40 || x > s.right + 40) continue
        const end = R(it.y + long)
        for (let y = Math.max(R(s.top) - 2, R(it.y - 60)); y < Math.min(end, s.bottom); y++) {
          const v = (y - it.y) / long
          const r = Math.max(1, thick * (1 - 0.8 * Math.max(0, v)) + 1.2 * S(y * 0.09 + u))
          const at = x + 7 * S(y * 0.026 + u) + lean * Math.max(0, v) ** 2
          b.d(dark, at - r, y, 2 * r)
          if ((y * 7) % 11 < 7) b.d(rim, at - r, y, 1)
          if (y % 37 === 5)
            for (let k = 0; k < 13; k++) b.d(dark, at + (u % 2 ? k : -k), y + k * 0.8, 2, 1)
        }
      }
    },
  },
  ...more,
})
