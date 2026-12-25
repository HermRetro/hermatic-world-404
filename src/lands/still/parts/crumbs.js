import { speck } from '../../kit/paint/raster.js'

// What flies when a floor or a wall gives way: stones as large as a hand that fall faster and faster and come
// apart into dust. It hangs when T stands, and comes together again when it runs back.
const R = Math.round
const long = 1.5
const tones = [
  ['#2a2440', '#b8926f', '#ffe3a3'],
  ['#2a2440', '#7e6258', '#e6c28a'],
  ['#2a2440', '#96747a', '#e9c98f'],
]

export function crumbs(it, b, w) {
  const age = w.lands.get('still').kept.t - it.until
  if (age <= 0 || age > long || w.reduced) return
  const [left, top] = [R(it.x) - it.w / 2, R(it.y) - it.h]
  for (let v = 0; v < it.h; v += 16)
    for (let u = 0; u < it.w; u += 8) {
      const [a, c, e] = [speck(u, v, 1), speck(u, v, 2), speck(u, v, 3)]
      const part = 1 - age / (long * (0.6 + 0.4 * e))
      if (part <= 0) continue
      const size = Math.max(1, R(9 * part * (0.6 + 0.5 * c)))
      const x = R(left + u + 4 + (a - 0.5) * 90 * age * (1.2 - 0.4 * age))
      const y = R(top + v + 8 + 40 * age * (c - 0.3) + 90 * age * age)
      const [dark, face, light] = tones[Math.floor(e * tones.length)]
      if (size > 3) b.d(dark, x - 1, y - 1, size + 2, size + 2)
      b.d(face, x, y, size, size)
      b.d(light, x, y, size, 1)
    }
}
