import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
const { round, sin, cos, abs } = Math

// A thin upward trace connects each source with the walk above. Walking
// through never commits the player. Jumping fires a single larger pulse.
export function thermal(b, p, pad, t, age) {
  const { x, ground, landing, kind, radius: r } = pad
  const y = round(ground.surface(x))
  const dim = blend(p.near, p.mid, 0.49)
  const light = blend(p.rim, p.light, 0.32)
  const { line, d, disk } = b
  const rise = y - landing.surface(x)
  const burst = age < 0.8 ? 1 - age / 0.8 : 0
  for (let i = -r; i <= r; i++) {
    const v = round(ground.surface(x + i))
    const rim = abs(i) > r - 4
    const h = round(3 + 9 * (1 - (i / r) ** 2))
    d(dim, x + i, v, 1, h + 2)
    d(rim ? p.light : p.mid, x + i, v, 1, h)
    d(light, x + i, v, 1, 2)
    if (i % 9 === 0) d(p.rim, x + i, v + 3, 2, 3)
  }
  halo(b.ctx, x, y, 18 + 26 * burst, light)
  for (let i = 0; i < 9; i++) {
    const f = (t * 0.48 + i / 9) % 1
    const v = y - 6 - f * Math.min(rise - 23, 77) - burst * age * 90
    const a = i * 35.41 + sin(t + i)
    const u = x + round(sin(a) * 19 * (1 - f * 0.56))
    const col = light + (f > 0.69 ? '60' : 'bc')
    switch (kind) {
      case 'origami':
        if (i % 2 === 0) {
          const k = 3 + 2 * sin(t * 4 + i)
          line(col, u - 5, v - k, u, v, 2)
          line(col, u, v, u + 5, v - k)
        }
        break
      case 'static':
        d(col, u - 4, v, 8, 2)
        d(p.rim, u + 3, v - 3, 3)
        break
      case 'pixel':
        d(col, u - 2, v - 2, 4, 4)
        d(p.mid, u - 1, v - 1, 2, 2)
        break
      case 'gravity':
        disk(dim, u, v, (i % 3) + 2)
        d(col, u - 1, v - (i % 3) - 2, 3, 2)
        break
      case 'ripple':
        disk(col, u, v, 3, 3)
        disk(p.mid, u, v - 1, 2, 2)
        d(p.light, u - 1, v - 2)
        break
      case 'thermal':
        line(col, u, v, u + cos(a) * 4, v - 5, 1)
        break
    }
  }
  for (const k of [-1, 1]) {
    const u = x + k * r,
      v = ground.surface(u)
    if (kind === 'origami') {
      for (let i = 0; i < 14; i++) d(i < 7 ? light : p.rim, u - i * k, v - i, 1, i + 1)
    } else if (kind === 'static') {
      d(p.near, u - 4, v - 22, 9, 22)
      d(p.mid, u - 2, v - 19, 4, 18)
      disk(light, u, v - 22, 4)
      disk(p.light, u, v - 23, 2)
    } else if (kind === 'gravity') {
      disk(p.near, u, v - 5, 7, 8)
      disk(p.mid, u, v - 7, 6, 5)
      disk(light, u, v - 10, 3)
    } else if (kind === 'pixel') {
      d(dim, u - 5, v - 10, 11, 10)
      d(light, u - 4, v - 10, 9, 2)
    } else {
      line(p.mid, u, v, u + k * 9, v - 14, 4)
      line(light, u - 1, v, u + k * 9 - 1, v - 14, 1)
    }
  }
  if (burst) {
    const v = y - rise * (1 - burst * burst)
    for (let i = 0; i < 11; i++)
      disk(light + 'ac', x + sin(i * 4.3) * 23, v + sin(i * 5.3) * 10, 1 + burst)
  }
}
